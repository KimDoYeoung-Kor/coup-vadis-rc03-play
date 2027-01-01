/* 쿠를 하자! — 시나리오 등록기 (이행 P1). DOM·저장소 접근 없음.
 * 시나리오 한 편을 묶어 등록하고, 틀린 묶음은 등록하지 않는다. S01 은 현행 전역을 그대로 감싸 기본값으로 등록한다(전역 이름은 바꾸지 않는다). */
(function (G) {
  var ENGINE_API = 1, list = [], byId = {};

  /* 적재 검사: 문제 목록을 돌려준다. 빈 배열이면 통과 */
  function check(sc) {
    var err = [], E;
    if (!sc || typeof sc !== 'object') return ['시나리오가 객체가 아니다'];
    if (!/^[a-z0-9-]+$/.test(sc.id || '')) err.push('id 는 소문자·숫자·하이픈');
    if (!sc.contentVersion) err.push('contentVersion 없음');
    if (sc.engineApi !== ENGINE_API) err.push('engineApi 불일치: ' + sc.engineApi);
    var sv = sc.save || {};
    ['dbName', 'lockName'].forEach(function (k) {
      if (!sv[k]) return err.push('save.' + k + ' 없음');
      list.forEach(function (o) { if (o !== sc && o.id !== sc.id && o.save[k] === sv[k]) err.push('save.' + k + ' 가 ' + o.id + ' 와 겹친다'); });
    });
    var D = sc.data, C = sc.config, F = sc.flow;
    if (!D || !C || !F || !sc.rules) return err.concat('config 와 data 와 flow 와 rules 가 있어야 한다');
    ['branch', 'contract', 'conditions', 'snapshotEvents', 'snapshotTags', 'input', 'report', 'resultLabels', 'supply'].forEach(function (k) { if (!sc.rules[k]) err.push('rules.' + k + ' 없음'); });
    var cards = D.cards || {}, ops = D.ops || {};
    function has(id, from) { if (id && !Object.prototype.hasOwnProperty.call(cards, id)) err.push(from + ' 가 없는 카드를 가리킨다: ' + id); }
    ['startCard', 'declareCard', 'reportCard', 'resultCard'].forEach(function (k) { if (!F[k]) err.push('flow.' + k + ' 없음'); has(F[k], 'flow.' + k); });
    Object.keys(F.handoff || {}).forEach(function (k) { has(F.handoff[k], 'flow.handoff.' + k); });
    Object.keys(F.checkpoints || {}).forEach(function (id) { has(id, 'flow.checkpoints'); });
    (D.timeline || []).forEach(function (e, i) { if (e.card) has(e.card, 'timeline[' + i + ']'); });
    try { E = G.CoupEngine.forScenario(sc); } catch (x) { return err.concat('엔진을 만들지 못함: ' + x.message); }
    Object.keys(cards).forEach(function (id) {
      var c = cards[id];
      has(c.then, id + '.then'); has(c.fallback, id + '.fallback');
      (c.parts || []).forEach(function (p) {
        ((p.choice && p.choice.options) || []).forEach(function (o) { eff(o.effects, id); });
        eff(p.effects, id);
      });
      eff(c.effects, id);
    });
    function eff(a, from) { (Array.isArray(a) ? a : []).forEach(function (f) { if (f && f.type && E.EFFECT_TYPES.indexOf(f.type) < 0) err.push(from + ' 의 모르는 효과: ' + f.type); if (f && f.type === 'SYS_SCHEDULE') has(f.card, from + ' 의 예약'); }); }
    Object.keys(ops).forEach(function (id) {
      var o = ops[id];
      if (o.onDone) has(o.onDone.card, id + '.onDone');
      if (!o.nis && o.effect) try { E.checkOpData(o); } catch (x) { err.push(id + ': ' + x.message); }
    });
    return err;
  }
  /* 연출 연결 검사: 삽화·소리 표가 가리키는 카드·제목·물음이 원고에 실제로 있는가. 문구가 바뀌면 연출은 오류 없이 빠지므로 시험이 이것을 부른다 */
  function lint(sc) {
    var err = [], cards = sc.data.cards, P = sc.presentation || {}, I = P.illust, A = P.audio;
    function all(c) { var o = []; (c.parts || []).forEach(function (p) { o.push(p); ((p.choice && p.choice.options) || []).forEach(function (op) { (op.parts || []).forEach(function (q) { o.push(q); }); }); }); return o; }
    function pic(id, from) { if (id && !I.tier[id]) err.push(from + ' 가 없는 그림을 가리킨다: ' + id); }
    if (I) {
      Object.keys(I.card).forEach(function (id) { if (!cards[id]) err.push('illust.card 의 없는 카드: ' + id); pic(I.card[id], 'illust.card.' + id); });
      Object.keys(I.part).forEach(function (id) {
        var ps = cards[id] && all(cards[id]); if (!ps) return err.push('illust.part 의 없는 카드: ' + id);
        Object.keys(I.part[id]).forEach(function (k) {
          var i = k.indexOf(':'), f = k.slice(0, i), v = k.slice(i + 1); pic(I.part[id][k], 'illust.part.' + id);
          if (f === 'index' ? +v >= ps.length : !ps.some(function (p) { return (p[f] || '') === v; })) err.push('illust.part.' + id + ' 의 끊긴 연결: ' + k);
        });
      });
      Object.keys(I.feed).forEach(function (k) {
        var b = k.split('|'), c = cards[b[0]]; pic(I.feed[k], 'illust.feed.' + k);
        if (!c || (b[1] && JSON.stringify(c).indexOf(b[1]) < 0)) err.push('illust.feed 의 끊긴 연결: ' + k);
      });
      ['result', 'gameover', 'spot', 'portrait'].forEach(function (g) { Object.keys(I[g] || {}).forEach(function (k) { pic(I[g][k], 'illust.' + g + '.' + k); }); });
    }
    ((A && A.choiceTone) || []).forEach(function (r) {
      var ok = cards[r[0]] && all(cards[r[0]]).some(function (p) { return p.choice && String(p.choice.prompt || '').indexOf(r[1]) >= 0 && p.choice.options.some(function (o) { return o.value === r[2]; }); });
      if (!ok) err.push('audio.choiceTone 의 끊긴 연결: ' + r.slice(0, 3).join(' '));
    });
    return err;
  }
  function register(sc) {
    if (sc && byId[sc.id]) throw new Error('이미 등록된 시나리오: ' + sc.id);
    var err = check(sc);
    if (err.length) throw new Error('시나리오 등록 실패 ' + (sc && sc.id) + ' — ' + err.join(' / '));
    list.push(sc); byId[sc.id] = sc; return sc;
  }

  G.CoupScenarios = { ENGINE_API: ENGINE_API, check: check, lint: lint, register: register, get: function (id) { return byId[id] || null; }, 
    /* 지금 켜진 시나리오. 화면을 불러오기 전에 COUP_SCENARIO_ID 로 고른다. 고르지 않으면 S01 */
    active: function () { var id = G.COUP_SCENARIO_ID || 's01'; if (!byId[id]) throw new Error('등록되지 않은 시나리오: ' + id); return byId[id]; },
    ids: function () { return list.map(function (s) { return s.id; }); } };

  var s01 = G.CoupEngine.scenario;                                    // 엔진이 이미 쓰는 바로 그 객체에 머리 정보만 더한다
  s01.contentVersion = '1.0.0'; s01.engineApi = 1; s01.title = '쿠오바디스 — 서명한 사람';
  s01.save = { dbName: G.CoupPersist.DEFAULTS.dbName, lockName: G.CoupPersist.DEFAULTS.lockName };
  register(s01);
})(typeof window !== 'undefined' ? window : globalThis);
