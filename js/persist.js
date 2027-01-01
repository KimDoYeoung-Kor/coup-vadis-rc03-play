/* 쿠를 하자! S01 — G2-A 일반 저장·복원 기반 (CoupPersist). 단일 저장 소유자.
 * 하는 일: 안정 경계의 엔진 상태를 IndexedDB 에 최근·이전 2점으로 보존하고, 검증을 통과한 점만 복원한다.
 * 하지 않는 일: 게임 규칙·결과 판정·콘텐츠 원고·UI(시작/재접속/종료 화면은 G2-B). 어디에서도 자동으로 열리지 않는다 — 호출자가 create() 해야 저장소를 연다.
 * 안전 계약(요약):
 *  · 신규 후보는 별도 키에 먼저 쓰고 → 다시 읽어 무결성·스키마·격리 복원(scratch Engine)을 검증 → 쓰기 권한·revision 을 다시 확인한 뒤 한 번의 트랜잭션으로 포인터를 교체한다.
 *    포인터 교체 전에는 기존 최근·이전 점을 건드리지 않는다. 확정 전 후보는 정상 점으로 취급하지 않는다.
 *  · 쓰기 권한 = Web Locks 단일 작성자. 잠금이 없거나 거부되면 쓰기 금지. 대기하다 승격된 탭도 claim()(명시 선택) 전에는 쓰지 않는다.
 *    잠금과 별개로 meta.revision 비교(CAS)를 트랜잭션 안에서 한다 — 잠금이 우회되어도 덮어쓰지 않는다.
 *  · 손상·비호환 자료는 자동 삭제하지 않는다(quarantine 표시로 보존). 정상 롤링에서 밀려난 유효 점만 정리한다.
 *  · 저장 시각·revision 은 동일성 판정에서 제외한다(상태 내용의 digest 만 비교) — 같은 상태는 중복 저장하지 않는다.
 *  · 누적 감상 이력은 별도 레코드(history)이며 진행 상태·롤링·복원과 독립이다(실패해도 진행에 영향 없음).
 * 저장 주기·허용 진행 손실 수치는 정하지 않는다(OPEN) — 호출자가 안정 경계마다 save() 하는 것을 기본으로만 지원한다. 스키마 버전은 기술 구현용이다. */
(function (G) {
  var SCHEMA = 'coup-save-1';
  var DEFAULTS = { dbName: 'coup-s01-save-v1', lockName: 'coup-s01-writer-v1' };      // 실제 게임 이름. 시험은 반드시 다른 이름/어댑터를 주입한다

  /* ---------- 무결성 (결정적 직렬화 + FNV-1a 두 시드; 보안용 아님) ---------- */
  function stable(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    return '{' + Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  }
  function digestOf(str) {
    var out = '';
    [0x811c9dc5, 0x01000193 ^ 0x5bd1e995].forEach(function (h) {
      for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      out += ('00000000' + (h >>> 0).toString(16)).slice(-8);
    });
    return out;
  }
  function isInt(n, min) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= min; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- 저장소 어댑터: IndexedDB ---------- */
  function idbAdapter(dbName) {
    var dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        var r;
        try { r = indexedDB.open(dbName, 1); } catch (e) { dbp = null; return rej(e); }
        r.onupgradeneeded = function () { var db = r.result; if (!db.objectStoreNames.contains('records')) db.createObjectStore('records', { keyPath: 'key' }); };
        r.onsuccess = function () { var db = r.result; db.onversionchange = function () { db.close(); dbp = null; }; res(db); };
        r.onerror = function () { dbp = null; rej(r.error || new Error('IDB_OPEN_FAILED')); };
      });
      return dbp;
    }
    /* fn(store, setOut) — 트랜잭션이 완전히 커밋(oncomplete)된 뒤에만 resolve. 오류·중단은 reject (부분 반영 없음) */
    function tx(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var t, out;
          try { t = db.transaction('records', mode, { durability: 'strict' }); } catch (e) { try { t = db.transaction('records', mode); } catch (e2) { return rej(e2); } }
          t.oncomplete = function () { res(out); };
          t.onerror = function () { rej(t.error || new Error('IDB_TX_ERROR')); };
          t.onabort = function () { rej(t.error || new Error('IDB_TX_ABORT')); };
          try { fn(t.objectStore('records'), function (v) { out = v; }); } catch (e3) { try { t.abort(); } catch (e4) { /* 이미 종료 */ } rej(e3); }
        });
      });
    }
    return {
      kind: 'idb',
      get: function (key) { return tx('readonly', function (st, set) { var q = st.get(key); q.onsuccess = function () { set(q.result || null); }; }); },
      put: function (rec) { return tx('readwrite', function (st) { st.put(rec); }); },
      del: function (key) { return tx('readwrite', function (st) { st['delete'](key); }); },
      keys: function () { return tx('readonly', function (st, set) { var q = st.getAllKeys(); q.onsuccess = function () { set(q.result || []); }; }); },
      update: function (key, fn) {            // 한 트랜잭션 안의 읽기-수정-쓰기 (감상 이력 병합용)
        return tx('readwrite', function (st, set) { var q = st.get(key); q.onsuccess = function () { var nx = fn(q.result || null); if (nx) st.put(nx); set(!!nx); }; });
      },
      transact: function (op) {               // 원자적 포인터 교체: meta.revision 이 기대값과 같을 때만 puts/dels 를 한꺼번에 반영
        return tx('readwrite', function (st, set) {
          var q = st.get('meta');
          q.onsuccess = function () {
            var cur = q.result ? q.result.revision : 0;
            if (cur !== op.expectRevision) { set({ ok: false, reason: 'REVISION_CONFLICT' }); return; }
            (op.puts || []).forEach(function (r) { st.put(r); });
            (op.dels || []).forEach(function (k) { st['delete'](k); });
            set({ ok: true });
          };
        });
      },
      close: function () { if (!dbp) return Promise.resolve(); var p = dbp; dbp = null; return p.then(function (db) { db.close(); }, function () {}); },
      destroy: function () {
        var self = this;
        return self.close().then(function () { return new Promise(function (res) { var r = indexedDB.deleteDatabase(dbName); r.onsuccess = r.onerror = r.onblocked = function () { res(); }; }); });
      }
    };
  }

  /* ---------- 저장소 어댑터: 메모리 (시험·지원 불가 환경 대비). hooks 로 실패·손상을 주입한다 ---------- */
  function memoryAdapter() {
    var store = {}, hooks = { before: null, mutatePut: null };
    function run(op, arg) { return new Promise(function (res, rej) { Promise.resolve().then(function () { if (hooks.before) hooks.before(op, arg); return res(); }).catch(rej); }); }
    function putRec(r) { var c = clone(r); if (hooks.mutatePut) c = hooks.mutatePut(c) || c; store[c.key] = c; }
    return {
      kind: 'memory', hooks: hooks, raw: store,
      get: function (key) { return run('get', key).then(function () { return store[key] ? clone(store[key]) : null; }); },
      put: function (rec) { return run('put', rec).then(function () { putRec(rec); }); },
      del: function (key) { return run('del', key).then(function () { delete store[key]; }); },
      keys: function () { return run('keys').then(function () { return Object.keys(store); }); },
      update: function (key, fn) { return run('update', key).then(function () { var nx = fn(store[key] ? clone(store[key]) : null); if (nx) putRec(nx); return !!nx; }); },
      transact: function (op) {
        return run('transact', op).then(function () {
          var cur = store.meta ? store.meta.revision : 0;
          if (cur !== op.expectRevision) return { ok: false, reason: 'REVISION_CONFLICT' };
          (op.puts || []).forEach(putRec); (op.dels || []).forEach(function (k) { delete store[k]; });
          return { ok: true };
        });
      },
      close: function () { return Promise.resolve(); },
      destroy: function () { Object.keys(store).forEach(function (k) { delete store[k]; }); return Promise.resolve(); }
    };
  }

  function defaultLocks() {
    try { return (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function' && (typeof isSecureContext === 'undefined' || isSecureContext)) ? navigator.locks : null; } catch (e) { return null; }
  }
  function defaultAdapter(dbName) { try { return (typeof indexedDB !== 'undefined' && indexedDB) ? idbAdapter(dbName) : null; } catch (e) { return null; } }

  /* ---------- 저장 체계 ---------- */
  function create(opts) {
    opts = opts || {};
    var sc = opts.scenario || null, names = sc ? sc.save : DEFAULTS;                  // 이행 P1: 시나리오를 주면 그 이름과 그 엔진을 쓴다. 주지 않으면 S01 그대로
    if (!names || !names.dbName || !names.lockName) throw new Error('시나리오에 저장 이름이 없다');
    var cfg = { dbName: opts.dbName || names.dbName, lockName: opts.lockName || names.lockName };
    var adapter = opts.adapter !== undefined ? opts.adapter : defaultAdapter(cfg.dbName);
    var locks = opts.locks !== undefined ? opts.locks : defaultLocks();
    var EngineC = opts.Engine || (sc ? G.CoupEngine.forScenario(sc) : G.CoupEngine);
    var now = opts.now || function () { return Date.now(); };
    var rnd = opts.random || Math.random;

    var ws = 'UNINIT';             // UNINIT | WRITER | READONLY | PROMOTION_PENDING | CONFLICT | UNSUPPORTED | NO_LOCKS | STORAGE_ERROR | DISPOSED
    var holding = false, releaseHold = null, ac = null, disposed = false;
    var knownRevision = 0, chain = Promise.resolve(), pendingReplace = false, counter = 0, ownCands = [];
    var stats = { consecutiveFailures: 0, lastError: null, lastSuccessAt: null, lastSaveResult: null };
    var subs = [];

    function setWS(v) { if (ws === 'DISPOSED' && v !== 'DISPOSED') return; if (ws !== v) { ws = v; notify(); } }
    function notify() { subs.slice().forEach(function (f) { try { f(status()); } catch (x) { /* 구독자 오류 무시 */ } }); }
    function status() { return { writeState: ws, revision: knownRevision, pendingReplace: pendingReplace, consecutiveFailures: stats.consecutiveFailures, lastError: stats.lastError, lastSuccessAt: stats.lastSuccessAt, lastSaveResult: stats.lastSaveResult }; }
    function subscribe(fn) { subs.push(fn); return function () { subs = subs.filter(function (f) { return f !== fn; }); }; }
    function ok(extra) { var r = { ok: true }; if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; }); return r; }
    function fail(reason, detail, countFailure) {
      if (countFailure) { stats.consecutiveFailures++; stats.lastError = reason + (detail ? ':' + detail : ''); }
      var r = { ok: false, reason: reason }; if (detail !== undefined) r.detail = detail;
      if (countFailure) { stats.lastSaveResult = r; notify(); }
      return r;
    }
    function msg(e) { return String(e && e.message || e); }
    function enqueue(fn) { var p = chain.then(fn); chain = p.then(function () {}, function () {}); return p; }

    /* --- 쓰기 권한 (Web Locks) --- */
    function watchPromotion() {          // 거부된 탭: 잠금이 풀리면 PROMOTION_PENDING 이 될 뿐, 쓰기는 claim() 전까지 금지
      var o = {}; if (ac) o.signal = ac.signal;
      try {
        locks.request(cfg.lockName, o, function () {
          if (disposed) return undefined;
          holding = true; setWS('PROMOTION_PENDING');
          return new Promise(function (rel) { releaseHold = rel; });
        }).then(function () {}, function () {});
      } catch (e) { /* 대기 불가 */ }
    }
    function acquire() {
      return new Promise(function (resolve) {
        try {
          ac = (typeof AbortController !== 'undefined') ? new AbortController() : null;
          locks.request(cfg.lockName, { ifAvailable: true }, function (lock) {
            if (!lock) { setWS('READONLY'); resolve(); watchPromotion(); return undefined; }
            holding = true; setWS('WRITER'); resolve();
            return new Promise(function (rel) { releaseHold = rel; });
          }).then(function () {}, function (e) { stats.lastError = 'LOCK_ERROR:' + msg(e); setWS('NO_LOCKS'); resolve(); });
        } catch (e) { stats.lastError = 'LOCK_ERROR:' + msg(e); setWS('NO_LOCKS'); resolve(); }
      });
    }

    /* --- meta --- */
    function emptyMeta() { return { key: 'meta', schema: SCHEMA, revision: 0, recent: null, previous: null, quarantine: [] }; }
    function readMeta() {                // → { meta } | { error }  (저장소 예외는 reject)
      return adapter.get('meta').then(function (rec) {
        if (!rec) return { meta: emptyMeta() };
        if (typeof rec !== 'object' || rec.key !== 'meta' || !isInt(rec.revision, 0) || !Array.isArray(rec.quarantine) ||
            (rec.recent !== null && typeof rec.recent !== 'string') || (rec.previous !== null && typeof rec.previous !== 'string')) return { error: 'META_CORRUPT' };
        if (rec.schema !== SCHEMA) return { error: 'META_INCOMPATIBLE' };
        return { meta: rec };
      });
    }
    function slotKey(id) { return 'slot:' + id; }
    function readSlot(id) { return id ? adapter.get(slotKey(id)) : Promise.resolve(null); }

    /* 저장 레코드 검증: 스키마 → 상태 버전 → 무결성 → 상태 완전 검증 → 격리(scratch) 복원 + 재내보내기 일치 */
    function verifySlot(rec) {
      if (!rec || typeof rec !== 'object') return { ok: false, reason: 'MISSING' };
      if (rec.schema !== SCHEMA) return { ok: false, reason: 'INCOMPATIBLE', detail: 'schema' };
      var p = rec.payload;
      if (!p || typeof p !== 'object') return { ok: false, reason: 'CORRUPT', detail: 'payload' };
      if (p.version !== EngineC.STATE_VERSION) return { ok: false, reason: 'INCOMPATIBLE', detail: 'state-version' };
      var str = stable(p);
      if (rec.digest !== digestOf(str) || rec.len !== str.length) return { ok: false, reason: 'CORRUPT', detail: 'digest' };
      var v = EngineC.validateState(p);
      if (!v.ok) return { ok: false, reason: v.reason === 'STATE_NOT_OBJECT' ? 'CORRUPT' : v.reason === 'STATE_TERMINAL' ? 'TERMINAL' : 'INCOMPATIBLE', detail: v.reason + (v.detail ? ':' + v.detail : '') };
      try {
        var scratch = new EngineC(), r = scratch.importState(p);
        if (!r.ok) return { ok: false, reason: 'RESTORE_FAILED', detail: r.reason };
        var ex = scratch.exportState(); ex.s.userPaused = p.s.userPaused;       // 복원은 항상 일시정지이므로 그 칸만 맞춘다
        if (digestOf(stable(ex)) !== rec.digest) return { ok: false, reason: 'RESTORE_FAILED', detail: 'roundtrip' };
      } catch (e) { return { ok: false, reason: 'RESTORE_FAILED', detail: msg(e) }; }
      return { ok: true, reason: 'OK' };
    }
    function cmpDigest(snap) { var n = { version: snap.version, s: Object.assign({}, snap.s, { userPaused: false }), engine: snap.engine }; return digestOf(stable(n)); }       // 동일성: 일시정지 칸(복원 직후 항상 켜짐)·저장 시각·revision 은 제외한 상태 내용
    function info(id, rec, v) { return id ? { id: id, savedAt: rec ? rec.savedAt : null, gameDay: rec && rec.payload && rec.payload.s ? rec.payload.s.day : null, valid: !!(v && v.ok), reason: v ? v.reason : 'MISSING' } : null; }
    function newId() { counter++; return now().toString(36) + '-' + counter + '-' + Math.floor(rnd() * 1e9).toString(36); }
    function bestEffortDel(key) { return adapter.del(key).then(function () { return true; }, function () { return false; }); }

    /* --- 초기화 --- */
    function init() {
      if (disposed) return Promise.resolve(status());
      if (!adapter) { setWS('UNSUPPORTED'); return Promise.resolve(status()); }
      var lockStep = locks ? acquire() : (setWS('NO_LOCKS'), Promise.resolve());
      return lockStep.then(function () { return readMeta(); }).then(function (m) {
        if (m.error) { stats.lastError = m.error; setWS('STORAGE_ERROR'); }
        else knownRevision = m.meta.revision;
        return status();
      }, function (e) { stats.lastError = 'STORAGE_ERROR:' + msg(e); setWS('STORAGE_ERROR'); return status(); });
    }
    function claim() {                    // 명시적 사용자 선택 뒤에만 호출한다. 저장본의 현재 revision 을 다시 읽고 작성자가 된다
      if (ws === 'WRITER') return Promise.resolve(ok({ revision: knownRevision }));
      if (!holding || (ws !== 'PROMOTION_PENDING' && ws !== 'CONFLICT')) return Promise.resolve({ ok: false, reason: 'CANNOT_CLAIM', detail: ws });
      return enqueue(function () {
        return readMeta().then(function (m) {
          if (m.error) { setWS('STORAGE_ERROR'); return { ok: false, reason: m.error }; }
          knownRevision = m.meta.revision; setWS('WRITER'); return ok({ revision: knownRevision });
        }, function (e) { return { ok: false, reason: 'STORAGE_ERROR', detail: msg(e) }; });
      });
    }
    function dispose() {
      disposed = true; var w = ws; ws = 'DISPOSED'; holding = false;
      try { if (ac) ac.abort(); } catch (e) { /* 이미 중단 */ }
      if (releaseHold) { try { releaseHold(); } catch (e2) { /* 무시 */ } releaseHold = null; }
      if (w !== 'DISPOSED') notify();
    }

    /* --- 저장 --- */
    function save(engine, o) {
      if (ws !== 'WRITER') return Promise.resolve(fail('NOT_WRITER', ws));
      var block = engine.saveBlockReason(); if (block) return Promise.resolve(fail('BLOCKED', block));
      var snap; try { snap = engine.exportState(); } catch (e) { return Promise.resolve(fail('EXPORT_INVALID', msg(e), true)); }        // 호출 시점의 상태를 즉시 고정한다
      return enqueue(function () { return doSave(snap); });
    }
    function doSave(snap) {
      var cand = null, stage = 'init';
      function cleanupCand() { return cand ? bestEffortDel(cand.key).then(function (okd) { if (okd) ownCands = ownCands.filter(function (k) { return k !== cand.key; }); return okd; }) : Promise.resolve(true); }
      if (ws !== 'WRITER') return Promise.resolve(fail('NOT_WRITER', ws));
      var v = EngineC.validateState(snap); if (!v.ok) return Promise.resolve(fail('EXPORT_INVALID', v.reason + (v.detail ? ':' + v.detail : ''), true));
      var str = stable(snap), dg = digestOf(str), len = str.length, cmp = cmpDigest(snap);
      return readMeta().then(function (m) {
        if (m.error) { stats.lastError = m.error; setWS('STORAGE_ERROR'); return fail(m.error, undefined, true); }
        var meta = m.meta;
        if (meta.revision !== knownRevision) { setWS('CONFLICT'); return fail('REVISION_CONFLICT', 'stale-before-write'); }
        return Promise.all([readSlot(meta.recent), readSlot(meta.previous)]).then(function (recs) {
          var rRec = recs[0], pRec = recs[1];
          var rV = meta.recent ? verifySlot(rRec) : null, pV = meta.previous ? verifySlot(pRec) : null;
          if (rV && rV.ok && rRec.cmp === cmp && !pendingReplace) { stats.consecutiveFailures = 0; stats.lastError = null; stats.lastSaveResult = ok({ skipped: 'DUPLICATE' }); notify(); return ok({ skipped: 'DUPLICATE' }); }
          var id = newId(), savedAt = now();
          cand = { key: slotKey(id), id: id, schema: SCHEMA, savedAt: savedAt, gameDay: snap.s.day, stateVersion: snap.version, digest: dg, len: len, cmp: cmp, payload: snap };
          ownCands.push(cand.key);
          stage = 'write';
          return adapter.put(cand).then(function () { stage = 'reread'; return adapter.get(cand.key); }).then(function (rr) {
            var vv = verifySlot(rr);
            if (!vv.ok || rr.digest !== dg) return cleanupCand().then(function () { return fail('VERIFY_FAILED', vv.ok ? 'digest-diff' : vv.reason, true); });
            if (ws !== 'WRITER') return cleanupCand().then(function () { return fail('NOT_WRITER', ws); });           // 확정 직전 권한 재확인
            var quarantine = meta.quarantine.slice(), drop = [], newPrev = null;
            function quar(id2, v2) { if (id2 && v2 && v2.reason !== 'MISSING') quarantine.push({ id: id2, reason: v2.reason, at: savedAt }); }
            if (pendingReplace) {                               // 새 게임 첫 유효점: 이전 판의 정상 점은 이 확정과 함께 정리, 손상·비호환은 보존
              if (meta.recent) { if (rV && rV.ok) drop.push(slotKey(meta.recent)); else quar(meta.recent, rV); }
              if (meta.previous) { if (pV && pV.ok) drop.push(slotKey(meta.previous)); else quar(meta.previous, pV); }
            } else {
              if (rV && rV.ok) {
                newPrev = meta.recent;
                if (meta.previous) { if (pV && pV.ok) drop.push(slotKey(meta.previous)); else quar(meta.previous, pV); }
              } else {
                if (meta.recent) quar(meta.recent, rV);
                if (meta.previous) {
                  if (pV && pV.ok && pRec.cmp !== cmp) newPrev = meta.previous;
                  else if (pV && pV.ok) drop.push(slotKey(meta.previous));          // 새 점과 내용이 같은 이전점은 '서로 다른' 점이 아니므로 정리
                  else quar(meta.previous, pV);
                }
              }
            }
            var nm = { key: 'meta', schema: SCHEMA, revision: meta.revision + 1, recent: id, previous: newPrev, quarantine: quarantine };
            stage = 'commit';
            return adapter.transact({ expectRevision: meta.revision, puts: [nm], dels: drop }).then(function (r) {
              if (!r.ok) { setWS('CONFLICT'); return cleanupCand().then(function () { return fail('REVISION_CONFLICT', 'stale-at-commit'); }); }
              knownRevision = nm.revision; pendingReplace = false;
              stats.consecutiveFailures = 0; stats.lastError = null; stats.lastSuccessAt = savedAt;
              var res = ok({ id: id, savedAt: savedAt, revision: nm.revision }); stats.lastSaveResult = res;
              var stale = ownCands.filter(function (k) { return k !== cand.key; }); ownCands = [];          // 확정된 후보는 더 이상 '미확정'이 아니다 — 남은 것은 이번 세션의 실패·중단 시도뿐
              notify();
              return Promise.all(stale.map(bestEffortDel)).then(function () { return res; });                       // 우리가 남긴 미확정 후보(중단된 이전 시도)만 정리
            });
          }).catch(function (e) {
            return cleanupCand().then(function () { return fail(stage === 'commit' ? 'COMMIT_FAILED' : stage === 'reread' ? 'VERIFY_FAILED' : 'WRITE_FAILED', msg(e), true); });
          });
        });
      }).catch(function (e) { return fail('STORAGE_ERROR', msg(e), true); });
    }
    function attach(engine) {            // 안정 경계마다 저장 시도. 결과는 status()/subscribe 로 노출, 게임 진행을 막지 않는다
      return engine.onBoundary(function () { save(engine).then(function () {}, function () {}); });
    }

    /* --- 목록 --- */
    function list() {
      if (!adapter) return Promise.resolve({ ok: false, reason: 'UNSUPPORTED' });
      return readMeta().then(function (m) {
        if (m.error) return { ok: false, reason: m.error };
        var meta = m.meta;
        return Promise.all([readSlot(meta.recent), readSlot(meta.previous), adapter.keys()]).then(function (a) {
          var refs = {}; if (meta.recent) refs[slotKey(meta.recent)] = 1; if (meta.previous) refs[slotKey(meta.previous)] = 1;
          meta.quarantine.forEach(function (q) { refs[slotKey(q.id)] = 1; });
          var orphans = a[2].filter(function (k) { return typeof k === 'string' && k.indexOf('slot:') === 0 && !refs[k]; });
          return { ok: true, revision: meta.revision, recent: info(meta.recent, a[0], meta.recent ? verifySlot(a[0]) : null), previous: info(meta.previous, a[1], meta.previous ? verifySlot(a[1]) : null),
                   quarantine: meta.quarantine.slice(), orphans: orphans.length };
        });
      }).catch(function (e) { return { ok: false, reason: 'STORAGE_ERROR', detail: msg(e) }; });
    }

    /* --- 복원 --- */
    function restore(engine, which, o) {                                 // o.expectId: 사용자가 본 후보 ID — 그 사이 바뀌었으면 복원하지 않는다(STALE_POINT)
      which = which === 'previous' ? 'previous' : 'recent';
      if (!adapter) return Promise.resolve({ ok: false, reason: 'UNSUPPORTED' });
      return enqueue(function () {
        var stage = 'read';
        return readMeta().then(function (m) {
          if (m.error) return { ok: false, reason: m.error };
          var meta = m.meta, id = meta[which];
          if (!id) return { ok: false, reason: 'NO_POINT' };
          if (o && o.expectId && o.expectId !== id) return { ok: false, reason: 'STALE_POINT' };
          return readSlot(id).then(function (rec) {
            var v = verifySlot(rec);
            if (!v.ok) return { ok: false, reason: v.reason, detail: v.detail };                           // 실패: 기록·현재 상태 모두 불변
            var step;
            if (which === 'previous') {
              if (ws !== 'WRITER') return { ok: false, reason: 'NOT_WRITER', detail: ws };
              if (meta.revision !== knownRevision) { setWS('CONFLICT'); return { ok: false, reason: 'REVISION_CONFLICT' }; }
              step = readSlot(meta.recent).then(function (oldRec) {
                var ov = meta.recent ? verifySlot(oldRec) : null, quarantine = meta.quarantine.slice(), drop = [];
                if (meta.recent) { if (ov && ov.ok) drop.push(slotKey(meta.recent)); else if (ov && ov.reason !== 'MISSING') quarantine.push({ id: meta.recent, reason: ov.reason, at: now() }); }
                var nm = { key: 'meta', schema: SCHEMA, revision: meta.revision + 1, recent: id, previous: null, quarantine: quarantine };
                stage = 'commit';
                return adapter.transact({ expectRevision: meta.revision, puts: [nm], dels: drop }).then(function (r) {
                  if (!r.ok) { setWS('CONFLICT'); return { ok: false, reason: 'REVISION_CONFLICT' }; }
                  knownRevision = nm.revision; return null;
                });
              });
            } else step = Promise.resolve(null);
            return step.then(function (stop) {
              if (stop) return stop;
              var ir = engine.importState(rec.payload);                                                     // 검증된 같은 내용 — 일괄 반영 + 일시정지
              if (!ir.ok) return { ok: false, reason: 'RESTORE_FAILED', detail: ir.reason };
              pendingReplace = false;
              return ok({ which: which, id: id, savedAt: rec.savedAt, gameDay: rec.gameDay });
            });
          });
        }).catch(function (e) { return { ok: false, reason: stage === 'commit' ? 'COMMIT_FAILED' : 'STORAGE_ERROR', detail: msg(e) }; });
      });
    }

    function cancelPendingReplace() { pendingReplace = false; }          // 나가기 등으로 새 게임 교체 보류를 취소한다(저장 자료는 건드리지 않음)

    /* --- 새 게임 --- */
    function startNewGame(engine, o) {
      if (!o || o.confirmed !== true) return Promise.resolve({ ok: false, reason: 'NOT_CONFIRMED' });       // 확인 없이는 아무것도 바꾸지 않는다
      return enqueue(function () {
        if (ws === 'WRITER') pendingReplace = true;                  // 이전 기록은 새 판의 최초 유효점이 확정될 때에만 정리된다
        engine.reset();
        if (!o || o.begin !== false) engine.start();
        return ok({ saving: ws === 'WRITER', writeState: ws });
      });
    }

    /* --- 누적 감상 이력: 진행 상태·롤링·복원과 독립. 실패는 진행과 무관 --- */
    function validContentId(id) { return typeof id === 'string' && /^[A-Za-z0-9_.:-]{1,80}$/.test(id); }
    function recordViewed(contentId) {
      if (!adapter) return Promise.resolve({ ok: false, reason: 'UNSUPPORTED' });
      if (!validContentId(contentId)) return Promise.resolve({ ok: false, reason: 'BAD_CONTENT_ID' });
      var corrupt = false, t = now();
      return adapter.update('history', function (rec) {
        if (rec && (typeof rec !== 'object' || rec.schema !== SCHEMA || !rec.items || typeof rec.items !== 'object' || Array.isArray(rec.items))) { corrupt = true; return null; }          // 손상 이력은 덮어쓰지 않는다
        var h = rec ? rec : { key: 'history', schema: SCHEMA, items: {} };
        var it = h.items[contentId]; h.items[contentId] = it ? { first: it.first, last: t, count: (it.count || 0) + 1 } : { first: t, last: t, count: 1 };
        return h;
      }).then(function () { return corrupt ? { ok: false, reason: 'HISTORY_CORRUPT' } : ok(); }, function (e) { return { ok: false, reason: 'STORAGE_ERROR', detail: msg(e) }; });
    }
    function getViewed() {
      if (!adapter) return Promise.resolve({ ok: false, reason: 'UNSUPPORTED', items: {} });
      return adapter.get('history').then(function (rec) {
        if (!rec) return { ok: true, items: {} };
        if (typeof rec !== 'object' || rec.schema !== SCHEMA || !rec.items || typeof rec.items !== 'object') return { ok: false, reason: 'HISTORY_CORRUPT', items: {} };
        return { ok: true, items: clone(rec.items) };
      }, function (e) { return { ok: false, reason: 'STORAGE_ERROR', detail: msg(e), items: {} }; });
    }

    return { init: init, claim: claim, dispose: dispose, status: status, subscribe: subscribe, canWrite: function () { return ws === 'WRITER'; },
             save: save, attach: attach, list: list, restore: restore, startNewGame: startNewGame, cancelPendingReplace: cancelPendingReplace, recordViewed: recordViewed, getViewed: getViewed,
             idle: function () { return chain.then(function () {}); },          // 지금까지 대기 중인 저장·복원 작업이 끝날 때까지 (시험·종료 처리용)
             config: function () { return { dbName: cfg.dbName, lockName: cfg.lockName }; }, adapter: adapter };
  }

  G.CoupPersist = { SCHEMA: SCHEMA, DEFAULTS: DEFAULTS, create: create, idbAdapter: idbAdapter, memoryAdapter: memoryAdapter, digest: function (o) { return digestOf(stable(o)); } };
})(typeof window !== 'undefined' ? window : globalThis);
