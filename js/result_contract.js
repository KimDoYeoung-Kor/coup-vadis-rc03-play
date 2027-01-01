/* 쿠를 하자! S01 — G7-A 정식 결과 데이터 계약 (CoupResult). DOM·난수·시계 접근 없음.
 * 하는 일: 상류(정식 Execution/Outcome)가 이미 분류해 넘긴 권위 있는 결과를 받아 검증 → 확정 → 보존한다. 결과를 판정하지 않는다.
 * 하지 않는 일: 정변 성패 판정, 결과 계산, 후일담·엔딩 원고, 시연 결과(FX-*) 승격. 게임 진행(engine.js)과 연결하지 않는다 — 실제 상류 결과가 아직 없다(upstreamStatus 참조).
 * 정식 결과 식별자는 이 계약이 정한 로컬 식별자다(상류 명명 확정 전). 결과 5종과 Run Result 대응은 LOCK. */
(function (G) {
  var SCHEMA_VERSION = 'result-schema-1';
  var CONTRACT_VERSION = 'G7A-1';

  /* 정식 결과 5종 ↔ Run Result 고정 대응 (LOCK) */
  var RESULTS = deepFreeze({
    SEIZURE:                       { label: '권력장악',                      runResult: 'SUCCESS' },
    SEIZURE_COUNTERSTRIKE_REMAINS: { label: '권력장악 — 즉각반격 잔존',      runResult: 'PARTIAL' },
    DUAL_POWER:                    { label: '이중권력',                      runResult: 'PARTIAL' },
    POWER_VACUUM:                  { label: '권력공백',                      runResult: 'FAILURE' },
    SEIZURE_FAILED:                { label: '권력장악 실패',                 runResult: 'FAILURE' }
  });
  var RUN_RESULTS = ['SUCCESS', 'PARTIAL', 'FAILURE'];
  var ORIGINS = ['UPSTREAM_EXECUTION', 'TEST_INPUT'];          // TEST_INPUT 은 allowTestInput 으로 만든 확정기에서만 받는다 (시험 전용)

  function deepFreeze(o) {
    Object.freeze(o);
    Object.keys(o).forEach(function (k) { var v = o[k]; if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v); });
    return o;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function stable(v) {         // 키 순서와 무관한 직렬화 (결정성)
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  }
  function digest(v) {         // FNV-1a 32 비트 두 가지 시드 — 무결성 확인용(보안용 아님)
    var s = stable(v), out = '';
    [0x811c9dc5, 0x01000193 ^ 0x5bd1e995].forEach(function (h) {
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      out += ('00000000' + (h >>> 0).toString(16)).slice(-8);
    });
    return out;
  }
  function str(x) { return typeof x === 'string' && x.replace(/\s/g, '').length > 0; }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

  /* 입력 검증. 이 함수는 상태를 바꾸지 않는다. errors: [{ code, field }] */
  function validate(input, opts) {
    var errs = [], allowTest = !!(opts && opts.allowTestInput);
    function e(code, field) { errs.push({ code: code, field: field }); }
    if (!isObj(input)) { e('INPUT_NOT_OBJECT', ''); return { ok: false, errors: errs }; }
    if (input.schemaVersion !== SCHEMA_VERSION) e('SCHEMA_VERSION_MISMATCH', 'schemaVersion');
    if (input.contractVersion !== CONTRACT_VERSION) e('CONTRACT_VERSION_MISMATCH', 'contractVersion');
    if (!str(input.resultId)) e('RESULT_ID_MISSING', 'resultId');
    else if (/^FX-/.test(input.resultId)) e('PROTOTYPE_RESULT_NOT_OFFICIAL', 'resultId');
    else if (!Object.prototype.hasOwnProperty.call(RESULTS, input.resultId)) e('RESULT_ID_UNKNOWN', 'resultId');
    if (!str(input.runResult)) e('RUN_RESULT_MISSING', 'runResult');
    else if (RUN_RESULTS.indexOf(input.runResult) < 0) e('RUN_RESULT_INVALID', 'runResult');
    else if (Object.prototype.hasOwnProperty.call(RESULTS, input.resultId) && RESULTS[input.resultId].runResult !== input.runResult) e('RUN_RESULT_MISMATCH', 'runResult');
    if (!str(input.origin)) e('ORIGIN_MISSING', 'origin');
    else if (ORIGINS.indexOf(input.origin) < 0) e('ORIGIN_INVALID', 'origin');
    else if (input.origin === 'TEST_INPUT' && !allowTest) e('TEST_INPUT_NOT_ALLOWED', 'origin');
    var s = input.source;
    if (!isObj(s)) e('SOURCE_MISSING', 'source');
    else {
      if (!str(s.system)) e('SOURCE_SYSTEM_MISSING', 'source.system');
      if (!str(s.executionId)) e('SOURCE_EXECUTION_ID_MISSING', 'source.executionId');
      if (!str(s.originalClassification)) e('SOURCE_CLASSIFICATION_MISSING', 'source.originalClassification');
    }
    var sn = input.snapshot;
    if (!isObj(sn)) e('SNAPSHOT_MISSING', 'snapshot');
    else {
      if (!isObj(sn.createdAt) || typeof sn.createdAt.dayValue !== 'number' || !isFinite(sn.createdAt.dayValue)) e('SNAPSHOT_CREATED_AT_INVALID', 'snapshot.createdAt');
      if (!isObj(sn.declaration) || !str(sn.declaration.source)) e('SNAPSHOT_DECLARATION_MISSING', 'snapshot.declaration');
      if (input.snapshotDigest !== undefined && input.snapshotDigest !== digest(sn)) e('SNAPSHOT_DIGEST_MISMATCH', 'snapshotDigest');
    }
    return { ok: errs.length === 0, errors: errs };
  }

  /* 검증된 입력 → 불변 Result Resolution Snapshot. 시각·난수를 쓰지 않으므로 같은 입력은 같은 결과(결정성) */
  function buildResolution(input) {
    var def = RESULTS[input.resultId];
    var core = {
      schemaVersion: SCHEMA_VERSION, contractVersion: CONTRACT_VERSION,
      resultId: input.resultId, label: def.label, runResult: def.runResult,
      origin: input.origin,
      source: clone({ system: input.source.system, executionId: input.source.executionId, originalClassification: input.source.originalClassification,
                      outcomeId: input.source.outcomeId === undefined ? null : input.source.outcomeId }),
      snapshotRef: { digest: digest(input.snapshot), dayValue: input.snapshot.createdAt.dayValue, declarationSource: input.snapshot.declaration.source }
    };
    core.resolutionDigest = digest(core);
    return deepFreeze(core);
  }
  function verifyResolution(r) {         // 복원용: 계약·대응·무결성 재검증
    if (!isObj(r)) return false;
    var copy = clone(r), d = copy.resolutionDigest; delete copy.resolutionDigest;
    if (copy.schemaVersion !== SCHEMA_VERSION || copy.contractVersion !== CONTRACT_VERSION) return false;
    if (!Object.prototype.hasOwnProperty.call(RESULTS, copy.resultId)) return false;
    var def = RESULTS[copy.resultId];
    if (copy.runResult !== def.runResult || copy.label !== def.label) return false;
    if (ORIGINS.indexOf(copy.origin) < 0 || !isObj(copy.source) || !str(copy.source.system) || !str(copy.source.executionId) || !str(copy.source.originalClassification)) return false;
    if (!isObj(copy.snapshotRef) || !str(copy.snapshotRef.digest)) return false;
    return d === digest(copy);
  }

  /* 확정기: 결과 데이터(data, 불변)와 표시 상태(view, 가변)를 분리해 보관한다. 확정은 검증 통과 뒤 한 번의 대입으로만 일어난다. */
  function create(opts) {
    var allowTest = !!(opts && opts.allowTestInput), data = null, view = { expanded: false, reviewed: false };
    return {
      isConfirmed: function () { return data !== null; },
      get: function () { return data; },                                  // 확정 전 null, 확정 뒤 동결된 같은 객체
      confirm: function (input) {
        if (data !== null) return { ok: false, reason: 'ALREADY_CONFIRMED', errors: [] };         // 중복 확정 차단 — 같은 입력이어도 상태 불변
        var v = validate(input, { allowTestInput: allowTest });
        if (!v.ok) return { ok: false, reason: 'INVALID_INPUT', errors: v.errors };                 // 불완전 입력은 확정하지 않는다
        var r = buildResolution(input);
        data = r;                                                          // 원자적 확정: 여기서 한 번만 대입
        return { ok: true, reason: 'CONFIRMED', resolution: r };
      },
      serialize: function () { return data === null ? null : JSON.stringify(data); },
      restore: function (text) {            // 저장된 확정 결과 복원: 판정은 다시 하지 않고 검증만 한다
        if (data !== null) return { ok: false, reason: 'ALREADY_CONFIRMED' };
        var obj; try { obj = JSON.parse(text); } catch (x) { return { ok: false, reason: 'RESTORE_PARSE_ERROR' }; }
        if (!verifyResolution(obj)) return { ok: false, reason: 'RESTORE_INVALID' };
        if (obj.origin === 'TEST_INPUT' && !allowTest) return { ok: false, reason: 'TEST_INPUT_NOT_ALLOWED' };
        data = deepFreeze(obj);
        return { ok: true, reason: 'RESTORED', resolution: data };
      },
      view: function () { return { expanded: view.expanded, reviewed: view.reviewed }; },     // 표시 상태 (결과 데이터와 무관)
      setView: function (patch) { if (patch && typeof patch.expanded === 'boolean') view.expanded = patch.expanded; if (patch && typeof patch.reviewed === 'boolean') view.reviewed = patch.reviewed; return this.view(); }
    };
  }

  /* 상류 연결 상태: 정식 Execution/Outcome 이 아직 없어 권위 있는 결과 입력이 존재하지 않는다. 필요한 인터페이스만 명시한다. */
  function upstreamStatus() {
    return { connected: false, confirmedByGame: false,
      missing: ['정식 Execution: ExecutionStartSnapshot 을 받아 정식 결과 5종 중 하나를 분류하는 상류 구성요소',
                '정식 결과 식별자(상류 명명) ↔ 이 계약의 resultId 5종 대응 확정',
                'source.system·executionId·originalClassification 을 채워 CoupResult 확정기에 입력하는 호출 지점(engine 결과 진입 경로)'] };
  }

  G.CoupResult = { SCHEMA_VERSION: SCHEMA_VERSION, CONTRACT_VERSION: CONTRACT_VERSION, RESULTS: RESULTS, RUN_RESULTS: RUN_RESULTS, ORIGINS: ORIGINS,
                   validate: validate, create: create, digest: digest, upstreamStatus: upstreamStatus };
})(typeof window !== 'undefined' ? window : globalThis);
