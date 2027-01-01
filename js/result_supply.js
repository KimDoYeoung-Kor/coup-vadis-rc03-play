/* 쿠를 하자! S01 — 정식 결과 공급기 (S01 서사 결과 공급). DOM·시계 없음.
 * BRANCH-01 (S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §8, 2026-12-04 사용자 승인): 정식 결과 5종은 결행 갈림길 판정(CoupXF.resolve)이 고른다.
 *   · 엔진은 X-01 보고가 끝난 뒤(X-02 진입 시) 불변 Snapshot 과 갈림길 판정 객체를 함께 넘긴다(deferToX02).
 *   · 비결행 말기 선언(CAP)은 별도 결과표 대신 갈림길 보정(XF-01·XF-04 −15)으로 반영된다(CH-12).
 *   · 갈림길 판정이 없으면(구 경로·시험) 기존 방식 — 승인 시연 규칙(Engine.fixtureOutcome) 3분류 + 경로표 — 그대로 고른다.
 * 결과는 이 판에서 한 번만 확정된다(엔진 acceptOfficialResolution). */
(function (G) {
  var BASE = { 'FX-SEIZE': 'SEIZURE', 'FX-DUAL': 'DUAL_POWER', 'FX-FAIL': 'SEIZURE_FAILED' };
  var LAST_CHOICE = { 'FX-SEIZE': 'SEIZURE_COUNTERSTRIKE_REMAINS', 'FX-DUAL': 'POWER_VACUUM', 'FX-FAIL': 'SEIZURE_FAILED' };
  var SYSTEM = 'S01-NARRATIVE-RESULT-1', SYSTEM_XF = 'S01-NARRATIVE-RESULT-XF-1';
  function classify(snap, xf) {
    if (xf && typeof xf.resultId === 'string') return { resultId: xf.resultId, stage: 'XF-' + xf.stage, route: snap.declaration ? snap.declaration.source : null, xf: true };
    var E = G.CoupEngine, fx = E.fixtureOutcome(snap, null).classification;
    var table = snap.declaration && snap.declaration.source === 'CAP' ? LAST_CHOICE : BASE;
    return { resultId: table[fx], stage: fx, route: snap.declaration ? snap.declaration.source : null };
  }
  function supply(snap, xf) {
    var C = G.CoupResult; if (!C || !G.CoupEngine) return null;
    var c = classify(snap, xf); if (!c.resultId || !C.RESULTS[c.resultId]) return null;
    var r = C.create().confirm({
      schemaVersion: C.SCHEMA_VERSION, contractVersion: C.CONTRACT_VERSION, resultId: c.resultId, runResult: C.RESULTS[c.resultId].runResult,
      origin: 'UPSTREAM_EXECUTION', source: { system: c.xf ? SYSTEM_XF : SYSTEM, executionId: 'S01-' + C.digest(snap), originalClassification: c.stage + '/' + c.route }, snapshot: snap
    });
    return r.ok ? r.resolution : null;
  }
  supply.deferToX02 = !!G.CoupXF;        // 갈림길 판정 모듈이 있으면 X-01 뒤에 부른다
  G.CoupResultSupply = { SYSTEM: SYSTEM, SYSTEM_XF: SYSTEM_XF, classify: classify, supply: supply, BASE: BASE, LAST_CHOICE: LAST_CHOICE };
})(typeof window !== 'undefined' ? window : globalThis);
