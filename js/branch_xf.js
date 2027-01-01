/* 쿠를 하자! S01 — 결행 성패 갈림길(XF) 판정 · S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §8 (2026-12-04 사용자 승인)
 * 원칙: 역사 성공요인마다 준비 노드(기존 공작)가 있다. 준비한 요인은 유리한 쪽으로 확보되고, 준비하지 않은 요인은 확률 노드가 된다.
 *       확률은 기본값에서 15%씩 가감한다(범위 5~95). 정교한 계산은 하지 않는다. 확률 결과가 X-01 보고 비트와 결과 노드를 바꾼다.
 * 근거: References/Coup_S01_HistoryRef_516_ExecutionDay_R0.md §4 (XF-01~12), Background R0 (원인 3차원).
 * 난수: 판마다 한 번 정하는 RUN_SEED(태그)와 갈림길 ID 의 해시로 정한다. 같은 판·같은 선택이면 같은 결과다(되풀이 재생·시험 가능).
 * H13-REPLAY-FOLLOWUP-01 (2026-12-14 사용자 지시, 미반영 4건 수행):
 *   · 추가 요구 2 「성공 노드를 분기시스템이 아니라 퍼센트로 적용해서 결론 분기 시스템으로 변경」 — 갈림길은 더 이상 결과를 끊지 않는다.
 *     밤새 갈림길은 모두 지나가고(광장 점거만 예외), 갈림길마다 확보하지 못하면 결론 퍼센트에서 15를 뺀다. 결론은 퍼센트 한 번으로 고른다.
 *   · DESIGN-01 접촉 노드 15% — 세력기반 접촉 공작(CONTACTS)을 끝낼 때마다 결론 퍼센트 +15.
 *   · DESIGN-02 실패 확률 하향 — 결론 기본 95, 누설 기본 95, 권력장악 실패는 퍼센트에서 35 넘게 모자랄 때만.
 *   · 추가 요구 1 브란트 가담 역전 — 첫 밤이 무너졌어도(XF03 실패 또는 XF01·XF04 모두 실패) 브란트 접촉을 끝냈으면 브란트 여단이 강을 건너와 판을 뒤집는다(XFR).
 *     역전한 판은 다리(XF06)를 확보하고 결론 퍼센트 +30. 역사 근거: ED §4 — 상륙 부대가 다리의 저지선을 넘으며 흐름이 바뀌었다.
 *   · 마지막 % 요구 「브란트 노드 회유 성공 시 무조건 결행 성공률 100%로 확보」 — 브란트 접촉(SB_BRANDT)을 끝낸 판은
 *     어떤 갈림길 결과에서도 결론 퍼센트 100, 결론 ① 권력장악(Run Result 성공)으로 고정한다(sure).
 *   · 절대 실패 지시: 결행일이 시청 앞 집회(54주 6일~55주 0일, 광장 점거)와 겹친 판만은 브란트 판이어도 언제나 ⑤로 끝난다.
 *   · 이어진 지시 「브란트 접촉 누르면 성공확률 95% 이상으로 고정」 — 브란트 접촉을 시작만 한 판(started, 끝나지 않음)도 결론 퍼센트 하한 95,
 *     퍼센트 95에서 장악(①②)은 95%, 나머지 5%는 ③(touched). 광장 점거는 예외 없이 ⑤.
 *   · 누설 지시 「15% 이상이면 놔두고 아니면 누설도 막을 것」 + 정정 「20%·35%도 다 막으라는 의미」 — 브란트 판(touched)은 결행 전 누설을 모두 막는다(leak).
 * H4-QA-FOLLOWUP-01 (2026-12-15 사용자 지시 「브란트 접촉시 무조건 결행 성공이 되어야 하나 실패로 끝났다. 원인 분석 후 수정해서 원하는 결론이 도출되게 하라」,
 *   HISTORY 02 §867 「정치 패널에서 브란트 접촉을 누르면 무조건 성공」): 위 절대 실패·하한 95 규칙을 대체한다.
 *   · 브란트 접촉을 누른 판과 끝낸 판(touched)은 모두 결론 퍼센트 100, 결론 ① 권력장악(sure)으로 고정한다.
 *   · 시청 앞 집회와 겹친 결행(광장 점거)도 브란트 판에서는 ⑤로 끊지 않는다. 갈림길은 여느 판처럼 모두 지나간다. 절대 실패는 브란트 접촉이 없는 판에만 남는다.
 *   · 접촉을 누르기만 하고 끝내지 못한 판에서 첫 밤이 무너져도 「남은 사람들」(NIGHT)을 띄우지 않는다(결론이 ①인데 포위 장면이 나오지 않도록). 역전 장면(REVERSAL)은 B-034 약속을 되받는 대사라 접촉을 끝낸 판에만 둔다.
 * 이 파일은 DOM·엔진 상태를 바꾸지 않는다. 입력 객체만 읽고 판정 객체를 돌려준다. 확률·판정이라는 말은 화면에 쓰지 않는다(표시는 보고 문장만). */
(function (G) {
  var STEP = 15, MIN = 5, MAX = 95;
  var BASE_P = 95;                // 결론 퍼센트 기본값(DESIGN-02)
  var CONTACTS = ['SB_YOUNG', 'SB_HAGEL', 'SB_ROCH', 'SB_BROADCAST', 'SB_BRANDT', 'SB_ELS'];   // 접촉 노드(DESIGN-01). 엘스 재접촉은 엘스로 센다
  var EXPOSURE_HIGH = 6;          // 방첩대(CIC)가 쥔 기록 수가 이 이상이면 「노출 높음」(기획 §8.2 −15 보정)

  function clamp(p) { return Math.max(MIN, Math.min(MAX, p)); }
  /* FNV-1a 32bit → [0,1). 같은 문자열이면 같은 값 */
  function unit(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function newSeed() { return 'S' + Math.floor(Math.random() * 1e9).toString(36) + Date.now().toString(36).slice(-4); }

  /* 입력: { prep: [완료 공작 ID], tags: {}, cic: 방첩대 보유 기록 수, cap: 비결행 말기 선언(B-055) 여부, plaza: 광장 점거 여부, seed } */
  function ctx(inp) {
    var prep = {}; (inp.prep || []).forEach(function (id) { prep[id] = true; });
    var t = inp.tags || {};
    if (prep.SB_ELS_RE) prep.SB_ELS = true;
    var started = {}; (inp.started || []).forEach(function (id) { started[id] = true; });
    return { has: function (id) { return !!prep[id]; }, began: function (id) { return !!prep[id] || !!started[id]; }, t: t, reversal: false, expHigh: (inp.cic || 0) >= EXPOSURE_HIGH, cap: !!inp.cap, plaza: !!inp.plaza, seed: String(inp.seed || t.RUN_SEED || 'S0') };
  }
  function b(x) { return x ? 1 : 0; }

  /* 갈림길 정의: prepared(c) → 확보 여부, p(c, f) → 미준비 확률(보정 포함). f 는 앞선 갈림길 결과(같은 판정 안에서 순서대로 채워진다) */
  var FORKS = {
    XF02: { prepared: function (c) { return c.has('S1') && c.has('N2'); },
            p: function (c) { return 95 + STEP * (b(c.has('PE1')) + b(c.has('S1')) + b(c.has('N2')) + b(c.has('SB_HAGEL'))) - STEP * (b(c.t.D701 === 'FULL') + b(c.expHigh)); } },
    XF01: { prepared: function (c) { return c.has('SB_YOUNG'); },
            p: function (c) { return 50 + STEP * (b(c.t.C3 === 'A') + b(c.t.D701 === 'CORE')) - STEP * (b(c.t.D701 === 'FULL') + b(c.expHigh) + b(c.cap)); } },
    XF03: { prepared: function (c) { return c.has('SB_ROCH'); },
            p: function (c) { return 50 + STEP * (b(c.has('SB_HAGEL')) + b(c.t.XC1 === 'GO')) - STEP * b(c.t.C6 === 'B'); } },
    XF04: { prepared: function (c) { return c.has('SB_BRANDT') || c.has('SB_ELS'); },
            p: function (c) { return 50 + STEP * b(c.t.R2_SPLIT === 'HINT' || c.t.R2_SPLIT === 'ASK') - STEP * b(c.cap); } },   // S01-HX-INTEGRATED-01 Q7: 흡연실에서 브란트에게 속을 보인 판은 만나지 않았어도 강 건너가 움직일 여지가 조금 있다
    XF06: { prepared: function (c) { return c.reversal; },          // 역전한 판: 브란트 여단이 다리를 넘었다
            p: function (c, f) { return 50 + STEP * (b(f.XF03) + b(f.XF04) + b(c.has('I2') || c.has('I3'))); } },
    XF05: { prepared: function (c) { return c.has('SB_HAGEL'); },
            p: function (c) { return 50 + STEP * b(c.has('PE1')) - STEP * b(c.t.C6 === 'B'); } },
    XF07: { prepared: function () { return false; },
            p: function (c) { return 65 + STEP * (b(c.has('PE1')) + b(c.t.XC2 === 'SEARCH')); } },
    XF08: { prepared: function (c) { return c.has('SB_BROADCAST'); },
            p: function (c) { return 50 + STEP * (b(c.has('PE3')) + b(c.t.NAME_TAG === 'HAGEL')); } },
    XF09: { prepared: function () { return false; },
            p: function (c) { return 80 + STEP * (b(c.has('PE1')) + b(c.has('PE3')) + b(c.t.XC3 === 'HAGEL')) - STEP * b(c.t.XC3 === 'SELF'); } },
    XF10: { prepared: function () { return false; },
            p: function (c, f) { return 80 + STEP * (b(c.has('PE3')) + b(c.t.NAME_TAG === 'HAGEL')) - STEP * (b(c.t.NAME_TAG === 'VALEK') + b(f.XF09 === false)); } },
    XF11: { prepared: function () { return false; },
            p: function (c, f) { return 80 + STEP * b(f.XF09 === true) - STEP * b(f.XF10 === false); } },
    XF12: { prepared: function () { return false; },
            p: function (c) { return 80 + STEP * b(c.has('PE3')) - STEP * b(c.t.XC2 === 'SEARCH'); } }
  };
  function rollOne(c, id, f) {
    var d = FORKS[id], prepared = d.prepared(c), p = prepared ? 100 : clamp(d.p(c, f)), u = unit(c.seed + '|' + id);
    return { id: id, prepared: prepared, p: p, ok: prepared ? true : u * 100 < p };
  }

  /* 한 갈림길의 확률(보정 포함, 준비했으면 100). 시험·검수용 읽기 전용 */
  function prob(id, inp, f) { var c = ctx(inp), d = FORKS[id]; return d.prepared(c) ? 100 : clamp(d.p(c, f || {})); }
  /* 결행 전 누설(PX-02). 실패하면 Dead End DE-1 「새벽의 연행」 */
  function leak(inp) {
    var c = ctx(inp), r = rollOne(c, 'XF02', {});
    /* 누설 지시(2026-12-14, 정정): 브란트 접촉을 누른·끝낸 판은 누설 확률(5·20·35%…)과 관계없이 누설을 모두 막는다 */
    if (c.began('SB_BRANDT') && !r.prepared) r = { id: 'XF02', prepared: true, p: 100, ok: true, brandt: true };
    return r;
  }

  /* 결행 결론(추가 요구 2). 광장 점거만 바로 ⑤로 끝난다. 그 밖에는 갈림길을 모두 지난 뒤 퍼센트 한 번으로 결론을 고른다.
   *   P = 95 + 15×접촉 노드 − 15×확보하지 못한 갈림길 − 15×(노출 높음·말기 선언) + 30×브란트 역전 (5~95)
   *   굴림 r(0~100): r < P−30 → ① 장악 / r < P → ② 장악·반격 잔존 / 모자람 15 미만 → ③ 이중권력 / 35 미만 → ④ 권력 공백 / 그 밖 → ⑤ 실패
   *   marks: NIGHT(첫 밤이 무너짐, 역전 없음) · REVERSAL(브란트 역전) · DAWN(새벽 갈림길 셋 중 둘 이상 놓침) — X-01 상황 비트 조건 */
  var RESULT_BY_STAGE = { '1': 'SEIZURE', '2': 'SEIZURE_COUNTERSTRIKE_REMAINS', '3': 'DUAL_POWER', '4': 'POWER_VACUUM', '5': 'SEIZURE_FAILED' };
  function contactCount(c) { return CONTACTS.filter(function (id) { return c.has(id); }).length; }
  function stageOf(r, p) {
    if (r < p) return r < p - 2 * STEP ? '1' : '2';
    var m = r - p; return m < STEP ? '3' : m < 35 ? '4' : '5';
  }
  function resolve(inp) {
    var c = ctx(inp), f = {}, forks = {}, stage = null, stop = null, marks = [], crisis = false, touched = c.began('SB_BRANDT'), sure = touched;      // H4-QA-FOLLOWUP-01: 브란트 접촉을 누른 판·끝낸 판 모두 무조건 ①
    function take(id) { var r = rollOne(c, id, f); forks[id] = r; f[id] = r.ok; return r.ok; }
    if (c.plaza && !sure) { stage = '5'; stop = 'PLAZA'; }      // 절대 실패: 시청 앞 집회와 겹친 결행은 ⑤ — H4-QA-FOLLOWUP-01: 브란트 판은 예외(갈림길을 지나 ①)
    if (!stage) {
      take('XF01'); take('XF03'); take('XF04');
      crisis = !f.XF03 || (!f.XF01 && !f.XF04);
      if (crisis) {
        c.reversal = c.has('SB_BRANDT');
        if (c.reversal || !sure) forks.XFR = { id: 'XFR', prepared: c.reversal, p: c.reversal ? 100 : 0, ok: c.reversal };      // H4-QA-FOLLOWUP-01: 접촉을 누르기만 한 브란트 판에는 「끝내 전화가 오지 않았다」 줄을 싣지 않는다
        if (c.reversal) marks.push('REVERSAL'); else if (!sure) { marks.push('NIGHT'); stop = 'NIGHT'; }      // H4-QA-FOLLOWUP-01: 브란트 판(①)에는 포위 장면을 띄우지 않는다
      }
      take('XF06'); take('XF08'); take('XF07'); take('XF05');
      if (b(!f.XF05) + b(!f.XF07) + b(!f.XF08) >= 2) marks.push('DAWN');
      take('XF12'); take('XF09'); take('XF10'); take('XF11');
    }
    var fails = Object.keys(f).filter(function (k) { return !f[k]; }).length, contacts = contactCount(c);
    var p = sure ? 100 : c.plaza ? 0
          : clamp(BASE_P + STEP * contacts - STEP * fails - STEP * (b(c.expHigh) + b(c.cap)) + 2 * STEP * b(c.reversal));      // H4-QA-FOLLOWUP-01: 브란트 접촉(누름·끝냄) → 100
    var roll = unit(c.seed + '|END') * 100;
    if (!stage) stage = sure ? '1' : stageOf(roll, p);      // (브란트 없는 광장 점거는 위에서 이미 ⑤)      // 브란트 접촉: 퍼센트 100, 결론 ① 고정
    return { stage: stage, resultId: RESULT_BY_STAGE[stage], stop: stop, marks: marks, fails: fails, contacts: contacts, p: p, crisis: crisis, reversal: c.reversal, sure: sure, touched: touched, forks: forks };
  }

  /* 이른 예편(DE-2) — 26주 정기 인사 직전의 확률 노드. 방첩대에 남은 이름이 많을수록 위험, 보안 강화가 막는다 */
  function earlyRetire(inp) {
    var c = ctx(inp), t = c.t;
    var p = 95 - STEP * (b(c.expHigh) + b(inp.halmStatement) + b(t.C4 === 'B')) + STEP * b(c.has('S1'));      // 기획 §3.4: 노출 높음 · 할름 진술 · 전출 요청 −15, 보안 강화 +15
    p = clamp(p);
    return { id: 'DE2', p: p, ok: unit(c.seed + '|DE2') * 100 < p };
  }

  /* 발렉의 태도 축(VA, 기획 §3.2). 능동 +1 · 중간 0 · 수동 −1. 화면에는 쓰지 않는다 */
  var VA_TABLE = {
    C1: { B: 1, A: -1 }, C2: { A: 1, B: -1 }, C3: { A: 1 }, C6: { C: 1, B: -1 },
    D701: { CORE: 1, NONE: -1 }, D806: { ON_TIME: 1, RESCHEDULE: 1, INDEFINITE: -1 },
    CF_WHY1: { CAUSE: 1, WAVER: -1 }, CF_WHY2: { CAUSE: 1, WAVER: -1 }, CF_WHY3: { CAUSE: 1, WAVER: -1 },
    HIF5: { REFUSE: 1, ACCEPT: -1 },
    /* S01-HX-INTEGRATED-01 (Q1·Q2·Q4·Q9·Q10): 야심을 드러내고 앞서 나서는 쪽 +1, 물러서는 쪽 −1 */
    R2_AMB: { OPEN: 1 }, R2_TALK: { PROBE: 1, CHECK: -1 }, R2_CM: { STAND: 1, DISTANCE: -1 },
    R2_WAIT: { OWN: 1, NOTYET: -1 }, R2_HAGEL: { ASK: 1, SILENT: -1 }, R2_SOON: { SOON: 1 }
  };
  function attitude(tags) {
    var n = 0; Object.keys(VA_TABLE).forEach(function (k) { var v = tags && tags[k]; if (v != null && VA_TABLE[k][v] != null) n += VA_TABLE[k][v]; });
    return n;
  }
  function attitudeBand(n) { return n >= 3 ? 'ACTIVE' : n <= -2 ? 'PASSIVE' : 'MIDDLE'; }

  /* 「그날의 갈림길」(기획 §3.5) — 결말 뒤 화면 문구. 퍼센트·판정이라는 말 없이 「준비했다 / 그날의 운에 맡겼다」만 쓴다.
   * history: 실제 역사에서 간 쪽(ED §4, 연도·실명 없이). 층위 표기는 ED 근거 열을 따른다 */
  var LEDGER = [
    { id: 'XF02', title: '새어 나간 말', ok: '말은 새어 나갔지만, 누구도 문을 두드리지 않았다.', no: '새벽에 문을 두드리는 소리가 났다.', history: '모의는 여러 번 새어 나갔다. 정부는 위험하지 않다고 보았고, 총장은 물증이 없다며 망설였다.', grade: '확정' },
    { id: 'XF01', title: '약속했던 부대', ok: '약속한 곳에서 차가 나왔다.', no: '오지 않는 부대가 있었다.', history: '상당수 부대가 계획대로 나오지 못했다. 지휘부는 실패를 진지하게 생각했다.', grade: '위키' },
    { id: 'XF03', title: '첫 저지선', ok: '포위하러 온 쪽이 총을 내렸다.', no: '포위는 풀리지 않았다.', history: '체포하러 온 헌병 지휘관이 현장의 설득으로 가담했다. 누가 어떻게 설득했는지는 기록마다 다르다.', grade: '상충' },
    { id: 'XF04', title: '합류', ok: '바다 쪽 사람들이 왔다.', no: '기다리던 차는 끝내 오지 않았다.', history: '전방을 비우고 온 동조 부대의 합류로 지휘부가 한숨을 돌렸다.', grade: '위키' },
    { id: 'XFR', title: '강을 건너온 여단', ok: '모든 것이 끝났다고 여긴 새벽, 브란트의 여단이 강을 건너왔다.', no: '강 건너편에서는 끝내 전화가 오지 않았다.', history: '새벽, 강 건너에서 온 상륙 부대가 다리 위의 저지선을 넘으면서 그날 밤의 흐름이 뒤집혔다.', grade: '확정' },
    { id: 'XF06', title: '다리 앞', ok: '다리를 넘었다. 다친 사람은 없었다.', no: '다리 앞에서 오래 멈춰 있었다.', history: '다리에서 한두 시간 대치한 뒤 넘었다. 대치 시간은 기록마다 다르다.', grade: '상충' },
    { id: 'XF08', title: '라디오', ok: '날이 밝기 전에 목소리가 나갔다.', no: '라디오에서는 한동안 음악만 나왔다.', history: '날이 밝기 전 방송으로 공약이 나갔다. 발표 명의는 총장이었다.', grade: '확정' },
    { id: 'XF07', title: '빈 집무실', ok: '숨은 총리는 아무 데서도 명령을 내리지 않았다.', no: '총리 이름으로 된 전화가 돌았다.', history: '총리는 몸을 피했다가 사흘째 모습을 드러내고 내각 총사퇴를 발표했다.', grade: '확정' },
    { id: 'XF05', title: '총장', ok: '총장은 막지도, 앞장서지도 않았다. 늦은 오후에 이름을 받아들였다.', no: '총장은 진압을 말했다.', history: '총장은 위에는 막고 있다고, 아래에는 기다리라고 했다. 늦은 오후에 위원회 의장을 받아들였다.', grade: '확정' },
    { id: 'XF12', title: '아침의 도시', ok: '사람들은 가판대 앞에서 지켜보았다.', no: '광장에 사람이 모였다.', history: '시민들은 대체로 사태를 지켜보았다. 지지하는 사람도, 아직 이르다고 보는 사람도, 반대하는 사람도 있었다.', grade: '확정' },
    { id: 'XF09', title: '대통령의 응접실', ok: '대통령은 동원에 동의하지 않았다.', no: '대통령이 동원에 동의했다는 말이 돌았다.', history: '국가원수는 진압 동원에 동의하지 않았다. 그 까닭은 증언마다 다르다.', grade: '확정(동기 상충)' },
    { id: 'XF10', title: '바깥의 반응', ok: '본국은 아직 말이 없었다.', no: '본국이 현지 성명을 확인했다.', history: '현지 사령부는 합헌 정부를 지지한다는 입장을 밝혔다. 본국은 사태를 지켜보다가 새 정권을 인정했다.', grade: '확정' },
    { id: 'XF11', title: '야전군', ok: '북쪽은 움직이지 않았다.', no: '야전군이 움직인다는 보고가 들어왔다.', history: '야전군은 움직이지 않았다.', grade: '확정' }
  ];

  G.CoupXF = { STEP: STEP, BASE_P: BASE_P, CONTACTS: CONTACTS, stageOf: stageOf, EXPOSURE_HIGH: EXPOSURE_HIGH, FORKS: FORKS, LEDGER: LEDGER, RESULT_BY_STAGE: RESULT_BY_STAGE,
               unit: unit, newSeed: newSeed, prob: prob, leak: leak, resolve: resolve, earlyRetire: earlyRetire, attitude: attitude, attitudeBand: attitudeBand };
})(typeof window !== 'undefined' ? window : globalThis);

/* 이행 P3: 엔진이 직접 알고 있던 S01 의 규칙. 엔진은 이 묶음만 부른다. 받은 값은 읽기만 하고, 같은 입력이면 같은 출력을 낸다 */
(function (G) {
  var R = G.COUP_RULES = {};
  R.branch = function () { return G.CoupXF; };          // 갈림길 판정. 없으면 엔진이 판정을 끈다
  R.contract = function () { return G.CoupResult; };    // 정식 결과 계약
  R.supply = function () { return G.CoupResultSupply ? G.CoupResultSupply.supply : null; };    // 정식 결과 공급기
  R.conditions = {
    snapFact: function (self, w) { var s = self.s;      // X-01 비트: 불변 Snapshot 의 준비 상태만 본다
      var sn0 = s.executed && s.executed.snapshot; if (!sn0) return false; var f0 = w.snapFact;
      return f0 === 'BRANDT' ? sn0.deployment.unassignedPersons.BRANDT.value >= 1 : f0 === 'ELS' ? sn0.deployment.unassignedPersons.ELS.value >= 1
           : f0 === 'ROCH' ? sn0.actorRelations.CAPITAL_GARRISON.value >= 1 : f0 === 'BROADCAST' ? sn0.actorRelations.STATE_BROADCAST.value >= 1 : false;
    },
    xfSure: function (self, w) { var s = self.s; var xr2 = self.xfResolve(); return !!xr2 && !!xr2.sure === !!w.xfSure; },      // H4-QA-FOLLOWUP-01 R1: 브란트 판(결론 ① 고정) — 서사 표시 조건만, 판정 불변
    xfCrisis: function (self, w) { var s = self.s; var xr3 = self.xfResolve(); return !!xr3 && !!xr3.crisis === !!w.xfCrisis; },      // H4-QA-FOLLOWUP-01 R1: 첫 밤이 무너졌는가(갈림길 결과 그대로)
    xfArrived: function (self, w) { var s = self.s; var xr4 = self.xfResolve(), f4 = xr4 && xr4.forks.XF04; return !!xr4 && (!!(f4 && f4.ok) || !!xr4.crisis) === !!w.xfArrived; },      // H4-QA-FOLLOWUP-01 R1: 함께 오기로 한 부대가 밤사이 왔는가(합류 확보, 또는 첫 밤이 무너져 역전·XB-1 로 강을 건너옴)
    xfPlaza: function (self, w) { var s = self.s; return !!s.executed && !!G.CoupXF && !self.xfLegacy && !!self._xfInput().plaza === !!w.xfPlaza; },      // H4-QA-FOLLOWUP-01 R1: 시청 앞 집회와 겹친 결행
    va: function (self, w) { var s = self.s; var va0 = G.CoupXF ? G.CoupXF.attitude(s.tags) : 0; return (w.va.min == null || va0 >= w.va.min) && (w.va.max == null || va0 <= w.va.max); },      // BRANCH-01: 발렉의 태도 축
    de2Fail: function (self, w) { var s = self.s; return !!G.CoupXF && !self.xfLegacy && !G.CoupXF.earlyRetire(self._xfInput({ seedNoDay: true })).ok === !!w.de2Fail; },      // BRANCH-01: 이른 예편(DE-2) 확률 노드
    multiUnit: function (self, w) { var s = self.s; return (self.participatingUnits().length >= 2) === !!w.multiUnit; }      // 영외 대기가 실제로 여러 부대에 걸쳤는가 (결의 장교들뿐이면 아님)
  };
  R.snapshotEvents = function (self) { return self.plazaOccupiedAt(self.s.day) ? ['PLAZA_OCCUPIED'] : []; };
  R.snapshotTags = function (self, nameTag) {
    var s = self.s;
    return { nameTag: nameTag, c3: s.tags.C3 || null, c5: s.tags.C5 || null, c6: s.tags.C6 || null,
             halm: self._rc('RC05b') ? 'RC05B' : self._rc('RC05a') ? 'RC05A' : 'NONE', judgementUse: false };
  };
  /* 갈림길 판정에 넘길 S01 만의 입력 */
  R.input = function (self, o, sn) {
    var rc5 = self._rc('RC05a');
    o.plaza = sn ? sn.activeEvents.indexOf('PLAZA_OCCUPIED') >= 0 : self.plazaOccupiedAt(self.s.day);
    o.halmStatement = !!rc5 && rc5.holders.indexOf('CIC') >= 0;
  };
  R.report = function (XF, x, r) {
    var cp = x.snapshot.completedPreparations;
    return XF.LEDGER.filter(function (L) { return L.id !== 'XFR' || !!r.forks.XFR; }).map(function (L) {   // H13-FU: 역전 노드는 첫 밤이 무너진 판에서만 싣는다
      var f = L.id === 'XF02' ? { ok: true, prepared: cp.indexOf('S1') >= 0 && cp.indexOf('N2') >= 0 } : r.forks[L.id];
      return { id: L.id, title: L.title, reached: !!f, ok: f ? f.ok : null, prepared: f ? !!f.prepared : false, run: f ? (f.ok ? L.ok : L.no) : '그날, 이 일은 일어나지 않았다.', history: L.history, grade: L.grade };
    });
  };
  R.resultLabels = {      // 정식 결과 5종 (result_contract.js RESULTS 와 같은 대응 — 시험이 일치를 확인)
    SEIZURE: ['권력장악', 'SUCCESS'], SEIZURE_COUNTERSTRIKE_REMAINS: ['권력장악 — 즉각반격 잔존', 'PARTIAL'], DUAL_POWER: ['이중권력', 'PARTIAL'],
    POWER_VACUUM: ['권력공백', 'FAILURE'], SEIZURE_FAILED: ['권력장악 실패', 'FAILURE'] };
  R.install = function (Engine, kit) {
    var DATA = kit.data, OFFICIAL_LABELS = R.resultLabels;
  var FX = { FAIL: { id: 'FX-FAIL', label: '권력장악 실패' }, DUAL: { id: 'FX-DUAL', label: '이중권력' }, SEIZE: { id: 'FX-SEIZE', label: '권력장악' } };
  Engine.fixtureOutcome = function (snap, force) {
    var elig = Object.keys(DATA.actors).filter(function (k) { return DATA.actors[k].activeSupportCandidate; });      // CAPITAL_GARRISON, STATE_BROADCAST
    function ready(id) { return elig.indexOf(id) >= 0 && snap.actorRelations[id].value >= 1; }
    var cap = ready('CAPITAL_GARRISON'), bc = ready('STATE_BROADCAST'), plaza = snap.activeEvents.indexOf('PLAZA_OCCUPIED') >= 0;
    var key = (!cap || plaza) ? 'FAIL' : (!bc ? 'DUAL' : 'SEIZE');                       // 위에서부터 처음 맞는 것
    if (force && FX[force]) key = force;
    return { classification: FX[key].id, label: FX[key].label, prototype: true, banner: Engine.PROTO_BANNER, forced: !!(force && FX[force]),
             basis: { capitalGarrisonReady: cap, plazaOccupied: plaza, broadcastReady: bc } };
  };
  function kor(n) { return ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'][n] || String(n); }
  function joinK(a) { return a.length < 3 ? a.join(', 그리고 ') : a.slice(0, -1).join(', ') + ', 그리고 ' + a[a.length - 1]; }
  /* FB-018 R6 인물 회고(발렉–소른): 실제로 읽고 닫은 가장 후반의 인물 장면 한 단계만 쓴다 (표시 전용 — 결과 판정·Snapshot·기존 문단 불변).
   * C2 를 고르지 않았거나(미선택·확인 불가) 이미 읽은 장면이 없으면 빈 문자열 = 표시하지 않는다. 읽지 않은(skip·미도래) 장면·펼치지 않은 편지는 단정하지 않는다. */
  Engine.prototype._personalMemoir = function () {
    var s = this.s, c2 = s.tags.C2; if (c2 !== 'A' && c2 !== 'B') return '';
    function rd(id) { return s.read[id] === true; }
    var A = c2 === 'A', t;
    if (rd('B-051')) t = A ? '소른은 군을 떠난 뒤에도 안부 정도는 묻는 사이로 남고 싶다고 말했다.' + (rd('G5-D3') ? ' 넬에서 국수를 사겠다는 약속도 잊지 않았다고 했다.' : '')
                           : '발렉은 그때 소른이 무사히 돌아오기를 바랐다고 뒤늦게 털어놓았다. 소른은 그 말을 듣고 싶었다고 답했다.';
    else if (rd('B-038')) t = A ? '소른은 사무실에서 발렉에게 차를 내주었다. 군복을 벗은 후배와 나누었던 짧은 안부가 발렉의 기억에 남았다.'
                                : '소른의 사무실을 찾은 발렉은 무역 일이 어떤지 물었다. 소른은 아직 배울 것이 많다고 답했다.';
    else if (rd('G5-D5')) t = A ? '소른은 첫 거래를 마쳤다며 전화를 걸어왔다. 그는 반가운 어조로 수도에 오면 사무실에 들러 차 한잔하고 가라고 했다.'
                                : '소른은 짧은 편지에 군을 떠난 뒤의 생활을 적어 보냈지만, 발렉은 차마 답장을 쓸 수 없었다.';
    else if (rd('G5-D3')) t = A ? '구내식당에서 소른은 넬 부두의 국숫집 이야기를 꺼냈다. 발렉도 고향의 감자 이야기를 들려주었다. 소른은 다음에는 자신이 넬에서 국수를 사겠다고 했다.'
                                : '구내식당에서 소른은 발렉의 도움을 사양했다. 국수가 불기 전에 드시라는 말을 남기고 먼저 자리에서 일어났다.';
    else if (rd('B-006')) t = A ? '소른은 풀려난 날 저녁 전화를 걸어왔다. 발렉은 그날 수화기 너머로 들려오던 소른의 작은 웃음소리를 기억했다.'
                                : '소른에게서는 풀려난 뒤에도 아무런 연락이 없었다. 발렉 역시 먼저 전화를 걸지는 못했다.';
    else t = A ? '발렉은 소른을 비롯한 장교들의 소식을 기다리는 동안 좀처럼 마음을 놓을 수 없었다.'
               : '발렉은 소른을 비롯한 장교들의 일에 관여하지 않았다. 그렇다고 그들의 안위까지 마음에서 떨쳐낼 수는 없었다.';
    return t;
  };
  /* FB-021 IF-N01 후일담 한 문장: 실제로 읽고 닫은(경험) 뒤 선택(TAG IFN01)한 경우에만. 표시 전용 — 결과·Snapshot 불변 */
  Engine.prototype._ifn01Line = function () {
    var s = this.s; if (s.read['IF-N01'] !== true) return '';
    return s.tags.IFN01 === 'LISTEN' ? '발렉은 항쟁의 날에 관해 소른과 베크가 들려주었던 이야기를 떠올렸다.'
         : s.tags.IFN01 === 'STATE' ? '발렉은 소른과 베크에게 했던 말을 떠올렸다. “같은 날을 겪어도 모두 같은 기억을 갖는 것은 아니겠지.”' : '';
  };
  /* R1·R2 (§15.4): 에다 편지·답장 카드를 실제로 읽고 닫은 경우에만 승인 회고 한 문장. 표시 전용 — 결과·Snapshot 불변 */
  function edaLine(s, cardId, text) { return s.read[cardId] === true ? text : ''; }
  /* G6-C 역사 IF 후일담 슬롯 (표시 전용 — 결과 판정·Snapshot·기존 문장 불변). 문장 후보(DATA.hifAfter)는 각자의 [성립] 조건(TAG·fired 발생 이력)을 통과해야 하고,
   * 슬롯 안에서 rank 순(작을수록 먼저)으로 상한까지만 쓴다. 상한: W 1 · P 2 · N1 1 · N2 1 · N3 1. 종료 유형이 아니라 발생 이력으로 정한다 (F2-3) */
  var HIF_CAP = { W: 1, P: 2, N1: 1, N2: 1, N3: 1 };
  function hifPick(self, key, slot) {
    var out = [];
    if (typeof self.test !== 'function') return out;
    ((DATA.hifAfter && DATA.hifAfter[key]) || []).forEach(function (e, i) {
      if (e.slot !== slot || !self.test(e.when)) return;
      var t = e.text.filter(function (x) { return self.test(x.when); }).map(function (x) { return x.text; }).join(' ');
      if (t) out.push({ rank: e.rank, i: i, id: e.id, text: t, parts: e.text.filter(function (x) { return self.test(x.when); }).map(function (x) { return { text: x.text, para: !!x.para }; }) });
    });
    out.sort(function (a, b) { return a.rank - b.rank || a.i - b.i; });
    return out.slice(0, HIF_CAP[slot]);
  }
  /* 문장 단위 조각 (문단 표시 para 포함) — hifText 와 같은 순서·같은 문장 */
  function hifParts(self, key, slot) { var o = []; hifPick(self, key, slot).forEach(function (c) { o = o.concat(c.parts); }); return o; }
  function hifText(self, key, slot) { return hifPick(self, key, slot).map(function (c) { return c.text; }).join(' '); }
  Engine.prototype.hifSlot = function (key, slot) { return hifPick(this, key, slot); };      // 시험·검수용 읽기 전용 (슬롯에 들어간 후보 id·문장)
  /* 후일담: 기본 문단(결과 분류) + 명의 문장 + 할름 문장 + (엘스 단절 문장) + 맺음 문장. 확정 행동·증거는 실제 선택 이력과 생성된 기록이 있을 때만 쓴다 */
  Engine.prototype._buildAfterword = function () {
    var s = this.s, self = this, sn = s.executed.snapshot, fx = s.executed.result.classification, nm = sn.narrativeTags.nameTag;
    function fired(id) { return s.fired.indexOf(id) >= 0; }
    function has(id) { return !!self._rc(id); }
    var brandt = sn.deployment.unassignedPersons.BRANDT.value >= 1, roch = sn.actorRelations.CAPITAL_GARRISON.value >= 1, solo = sn.deployment.commandForm === 'SOLE';
    var base = [];
    if (fx === 'FX-SEIZE') {
      base.push('헌정은 정지되었고 의회는 문을 닫았다.');
      base.push('시민들의 항쟁으로 구정권이 무너진 뒤, 이제 군인들이 국가의 앞날을 결정하게 되었다.');
      if (fired('B-033')) base.push('감군안의 장성 정원 조항은 그 주에 폐기되었다.');
      if (nm === 'VALEK' && solo) base.push('석 달 뒤, 평의회를 요구하던 장교들 가운데 셋이 "반혁명" 혐의로 조사를 받았다. 조사 서류의 결재란에는 발렉의 서명이 있었다.');
    } else if (fx === 'FX-DUAL') {
      if (brandt) base.push('다리는 건넜다.');
      if (roch) base.push('의사당 앞에서는 총성이 없었다.');
      if (sn.actorRelations.STATE_BROADCAST.value < 1) base.push('방송은 밤새 정부의 목소리로 나갔다.');
      base.push('수도에서는 서로 다른 두 세력이 자신들의 정당성을 주장했다.');
      base.push('정부는 물러나지 않았다. 마렌 차관은 기자들 앞에서 발렉에게 물었다.');
      base.push('“넬에서 자신의 기록을 직접 제출했던 사람이 어째서 이번에는 국민에게 자신의 행동을 설명하지 않는 것입니까?”');
    } else {
      base.push('군의 정변 시도는 실패로 돌아갔다.');
      if (brandt) base.push('다리 앞에서 헌병 초소가 차량을 세웠다.');
      if (fired('B-020')) base.push('군법회의는 연명 사건을 다루던 그 재판정에서 이어졌다.');
      var ev = [];
      if (has('RC02')) ev.push('신원보증서 여덟 장');
      if (has('RC03a')) ev.push('면담 신청 이튿날 날짜의 천거서 여섯 장'); else if (has('RC03b')) ev.push('같은 주에 접수된 전속 청원서 여섯 장');
      if (has('RC07')) ev.push('기념일 전날 밤의 배차 대장');
      if (ev.length && fired('B-020')) base.push('증거로 나온 것은 ' + joinK(ev) + '이었다.');     // 군법회의 회부(23주) 이후에만 "증거" 가 된다 — 기록이 있어도 재판이 없었다면 단정하지 않는다
      base.push('발렉이 군을 바꾸고자 했던 노력은 이제 그가 책임져야 할 과거가 되었다.');
      base.push('그러나 군과 정부 사이의 갈등이 모두 해결된 것은 아니었다.');
      var m = Math.round((sn.createdAt.dayValue / 7 - 17) / 4.345), gov = (fired('B-012') && m >= 1) ? '출범 ' + kor(m) + ' 달 된 정부는' : '정부는';
      base.push(gov + ' 군의 정변 시도를 견뎌 냈' + (fired('B-012') ? '고, 장성 정원 심사를 국방위에서 이어 갔다.' : '다.'));
    }
    var hk = fx === 'FX-SEIZE' ? 'SEIZE' : fx === 'FX-DUAL' ? 'DUAL' : 'FAIL', hw = hifText(this, hk, 'W');
    if (hw) base.push(hw);                                         // 슬롯 W: 결과 문장 뒤·발표 명의 문장 앞 (G6-C)
    var p1 = base.join(' ');
    if (fx !== 'FX-FAIL') {
      p1 += ' ' + nameLine(nm);
      p1 += ' ' + (fx === 'FX-SEIZE' ? '발렉은 자신이 그토록 바라던 변화를 이룰 수 있는 위치에 올랐다. 그러나 권력을 얻는 것과 나라를 바꾸는 것은 같은 일이 아니었다.' : '벨마르 공화국의 미래는 여전히 불확실했다.');
    }
    var L = this._peopleLayers(hk);
    return [p1.trim()].concat(L.halmParas, L.memoirParas, [AFTER_CLOSE]);
  };
  var AFTER_CLOSE = '그날 발렉은 자신의 이름을 남겼다. 역사는 그 서명의 의미를 어떻게 기억하게 될까?';
  function nameLine(nm) {
    return nm === 'VALEK' ? '방송 첫 줄의 이름은 발렉이었다.'
      : nm === 'COUNCIL' ? '방송은 군사평의회의 이름으로 시작했다. 평의회가 몇 명인지 아는 사람은 없었다.'
      : '방송은 총장의 이름으로 시작했다. 하겔은 그날 아침에야 자기 이름을 들었다.';
  }
  /* 인물 층(결과와 무관): 문단 2 할름·엘스·C4 회고(+ HIF P 슬롯, hk 가 있을 때만), 문단 3 인물 회고(소른·IF-N01·에다). 시연·정식 후일담이 같이 쓴다 (MVP-R4 분리, 문장 불변) */
  Engine.prototype._peopleLayers = function (hk) {
    var s = this.s, self = this, sn = s.executed.snapshot;
    function fired(id) { return s.fired.indexOf(id) >= 0; }
    function has(id) { return !!self._rc(id); }
    var halm = has('RC05b') ? '할름 대위는 방첩대에서 두 번 답한 사람으로 기록에 남았다. 세 번째는 없었다.'
      : has('RC05a') ? '할름은 한 번 불려 가 그날 밤 모임이 있었다고만 답했다. 두 번째로 묻는 사람은 없었다.'
      : s.tags.HALM_FIRST_INTERVIEW_DONE ? '할름은 한 차례 불려 가 항쟁 직후 연판과 연명 경위만 답했다. 그날 밤 모임에 관해서는 아무도 묻지 않았다.'
      : '할름은 그때까지 방첩대에 불려 가지 않았다.' + (fired('B-020') ? ' 면담 통지는 이미 받아 둔 채였다.' : '');       // C01: 통지(B-020)와 실제 면담(B-021)을 구분, 종료 뒤를 단정하지 않는다
    var els = '', c4s = '';
    if (sn.deployment.liaison.ELS === 'SILENT') els = '예비사단 참모장은 그날 밤 아무 연락도 받지 못했다.';
    if (s.tags.C4 === 'B') c4s = '발렉은 할름의 전출을 요청하던 날 문 앞에서 건넨 말이 그를 지켜 주었는지 끝내 알지 못했다.';       // C4 분기 회고 (표시 전용 — 판정·Snapshot 불변)
    else if (s.tags.C4 === 'C') c4s = '발렉은 문 앞에서 할름에게 했던 약속을 떠올렸다.';
    var hps = hk ? hifParts(this, hk, 'P') : [];      // 슬롯 P: 문단 2, 할름·엘스 문장 뒤, 상한 2 (G6-C)
    var personal = [this._personalMemoir(), this._ifn01Line()].filter(Boolean).join(' '), eda = edaLine(this.s, 'G5-F2', '에다는 첫 편지에서 항쟁 날 아버지가 한 일을 듣기 전까지는 잘했다고도, 잘못했다고도 말하지 않겠다고 썼다.');       // FB-018 R6: 맺음 문장 앞에 인물 회고 한 문단(없으면 기존 3문단 그대로) + FB-021 IF-N01 한 문장 + R1(G5-F2 읽은 경우, 문단 끝)
    /* 문단 구분(H4-R2-LIT-SCREEN-INTEGRATION-01, §900·§901 사용자 채택): 예비사단 참모장 문장(뒤에 이어질 할름 회고·P 슬롯이 없을 때만)·P 슬롯에서 문단 표시를 단 하겔 편지 문장·에다 편지 문장은 새 문단으로 시작한다. 문장·순서·조건은 불변, 문단 경계만 추가 */
    var hparas = [halm];
    if (els) { if (c4s || hps.length) hparas[hparas.length - 1] += ' ' + els; else hparas.push(els); }
    if (c4s) hparas[hparas.length - 1] += ' ' + c4s;
    hps.forEach(function (q) { if (q.para) hparas.push(q.text); else hparas[hparas.length - 1] += ' ' + q.text; });
    var mparas = [personal, eda].filter(Boolean);
    return { halm: hparas.join(' '), memoir: mparas.join(' '), halmParas: hparas, memoirParas: mparas };
  };
  /* MVP-R4 정식 후일담 층 결합: 문단 1 = §15.2 승인 정식 원고(결과 층) + HIF W(정식 ①③⑤ 만) + 발표 명의 문장(성공·부분성공만),
   * 문단 2·3 = 인물 층(_peopleLayers, 결과 무관), 끝 = §15.2.6 공통 맺음. ②·④ 는 대응하는 HIF 슬롯 원고가 없으므로 W·P 슬롯을 쓰지 않는다(다른 결과 원고 폴백 금지) */
  var OFFICIAL_HIF_KEY = { SEIZURE: 'SEIZE', DUAL_POWER: 'DUAL', SEIZURE_FAILED: 'FAIL' };
  Engine.prototype._buildOfficialAfterword = function (resultId) {
    var base = Engine.officialAfterword(resultId), x = this.s.executed; if (!base || !x) return null;
    var hk = OFFICIAL_HIF_KEY[resultId] || null, p1 = base[0];
    var hw = hk ? hifText(this, hk, 'W') : ''; if (hw) p1 += ' ' + hw;
    if (OFFICIAL_LABELS[resultId][1] !== 'FAILURE') p1 += ' ' + nameLine(x.snapshot.narrativeTags.nameTag);
    var L = this._peopleLayers(hk);
    var lit = (DATA.fuAfterword && this.s.fired.indexOf('FU-ARM') >= 0 && DATA.fuAfterword[resultId]) || [];      // HX-FOLLOWUP-LIT-01: 승인 문학 문단 — 표지(FU-ARM)가 있는 새 판만, 결과별 본문 뒤·공통 맺음 앞
    return [p1].concat(L.halmParas, L.memoirParas, lit, [base[1]]);
  };
  /* 비결행 종료 후일담(PROTOTYPE_ONLY): 실제로 생성된 기록(RC02·RC03a/b)만 언급하고, 보유 기관을 구분한다 */
  Engine.prototype._buildNoExecAfterword = function () {
    var self = this, cic = [], per = [];
    function add(id, t) { var r = self._rc(id); if (r) (r.holders.indexOf('CIC') >= 0 ? cic : per).push(t); }
    add('RC03a', '천거서 여섯 장'); add('RC03b', '전속 청원서 여섯 장'); add('RC02', '신원보증서 여덟 장');
    var n1 = hifText(this, 'NOEXEC', 'N1'), n2 = hifText(this, 'NOEXEC', 'N2'), n3 = hifText(this, 'NOEXEC', 'N3');       // G6-C 슬롯 N1(문단 1 앞)·N2(문단 1 끝)·N3(기록 문장 뒤·맺음 문장 앞)
    var out = [(n1 ? n1 + ' ' : '') + '예편 명령은 예정된 날 발효되었다. 발렉은 군복을 벗고 넬로 돌아갔다. 일 년 전, 그가 군수기지사령관으로 근무했던 도시였다.' + (n2 ? ' ' + n2 : '')], t = [];
    if (cic.length) t.push(cic.join('과 ') + '은 방첩대 철에 그대로 남아 있었다.');
    if (per.length) t.push(per.join('과 ') + '은 인사처 철에 그대로 남아 있었다.');
    if (n3) t.push(n3);
    if (t.length) { t.push('그 철을 다시 펴 보는 사람은 없었다.'); out.push(t.join(' ')); }
    var c4 = this.s.tags.C4, halmLine = this.s.read['B-017'] === true ? ({ A: '발렉은 자신과 의견이 다를 때도 솔직하게 말하던 할름을 이따금 떠올렸다.', B: '발렉은 그날 밤 문 앞에서 할름과 나누었던 이야기를 떠올렸다.', C: '발렉은 문 앞에서 할름에게 했던 약속을 떠올렸다.' })[c4] : null;
    if (halmLine) out.push(halmLine);       // G5 WP8: 할름 장면(B-017 C4)을 실제 읽고 닫은 경우에만, 표시 전용 한 문단
    var memoir = [this._personalMemoir(), this._ifn01Line(), edaLine(this.s, 'G5-F7', '에다에게 쓴 답장에서, 발렉은 군인이 어디에 서야 하는지 아직 정하지 못했다고 썼다.')].filter(Boolean).join(' '); if (memoir) out.push(memoir);       // FB-018 R6: 맺음 문단 앞에 인물 회고 한 문단
    out.push('벨마르 공화국은 발렉이 바라던 모습으로 바뀌지 않았다. 그렇다고 그가 보낸 일 년이 아무런 의미도 없었던 것은 아니다. 그는 더 이상 군인이 아니었다. 이제 군복 밖에서의 삶이 시작될 것이다.');
    return out;
  };
  /* 소집(D-701)에 실제로 참여할 수 있는 서로 다른 부대. 결의 장교·예편자는 하나의 무리다.
   * 접점(수도 인근 6→3)은 상륙여단·예비사단·수도경비사 소속이고, 완료한 접촉(브란트·엘스·로흐)도 각 부대를 더한다. */
  Engine.prototype.participatingUnits = function () {
    var s = this.s, u = { RESOLVED_OFFICERS: 1 };
    if (s.deploy.contactsInCapital > 0) { u.BRIGADE = 1; u.RESERVE_DIV = 1; u.CAPITAL_GUARD_UNIT = 1; }
    if (s.opsDone.indexOf('SB_BRANDT') >= 0) u.BRIGADE = 1;
    if (s.opsDone.indexOf('SB_ELS') >= 0) u.RESERVE_DIV = 1;
    if (s.opsDone.indexOf('SB_ROCH') >= 0) u.CAPITAL_GUARD_UNIT = 1;
    return Object.keys(u);
  };
  /* 시청 앞 광장 점유 창(N-803): 그 시각(일, 실수)에 광장에 사람이 있는가. Layer 5 의 결행 판정이 읽는다 */
  Engine.prototype.plazaOccupiedAt = function (day) {
    var ev = this.s.events.filter(function (x) { return x.id === 'N-803' && x.window; })[0];
    return !!ev && day >= ev.window[0] && day < ev.window[1];
  };
  };
})(typeof window !== 'undefined' ? window : globalThis);
