/* 쿠를 하자! S01 — R5 승인 삽화 본선 반영 (S01-ILL-R5-MAINLINE, 2026-12-18).
 * 표시 전용 매핑: 어떤 화면·카드·쪽에 어떤 삽화를 놓는지만 정한다. 게임 규칙·저장·원고·카드 데이터는 읽기만 하고 바꾸지 않는다.
 * 근거: I1 카드 전수 배정표(§6) + I2 Manifest 대상카드·처리 방식(REUSE/SCENEREF) + R5 Manifest(109장, 파일·SHA256).
 * 원본 PNG(1536×864, PT23 1152×1536)를 그대로 쓴다 — 후처리·재압축 없음, 표시 크기는 CSS(art/illust.css)로만 정한다.
 * 제외·보호(삽화 없음 또는 대체 매핑): KV01(R4 V2 별도 보호 — B-001은 I2 대상카드의 OB07), ED01 HOLD(X-00은 I2의 OB07),
 * ED18 HOLD(X-01 「합류」 비트는 그림 없음), SC01 → KV01 병합(별도 그림 없음).
 * PT00 승인 22인 초상: S01-ART-PRESENTATION-02 에서 대화·인물 카드 초상으로 등록(원본 바이트 그대로, art/portrait/).
 * 재사용·장면 대용은 I2 처리 방식 그대로 R5 원본 ID로 바꿔 둔다(예: SC12→SC11, DL21→DL07, SC32→OB01, BG14→SC25). */
(function (G) {
  /* ===== S01 의 표. 아래쪽 코드는 표를 이름으로 알지 못한다(이행 P4) ===== */
  var BASE = 'art/illust/';
  /* R5 109장: ID → 분위기 등급(M1~M6, 목표 도트 6/8/5/4/4/4.5px — 이력 보존용 표시 속성, 이미지에는 손대지 않는다) */
  var TIER = {
    KV02: 'M1', KV03: 'M1', KV04: 'M4', KV05: 'M1',
    BG01: 'M4', BG02: 'M4', BG04: 'M1', BG05: 'M1', BG08: 'M4', BG10: 'M1', BG13: 'M1', BG15: 'M1', BG19: 'M4', BG23: 'M1',
    OB01: 'M2', OB02: 'M1', OB03: 'M1', OB04: 'M1', OB05: 'M1', OB07: 'M1',
    PT23: 'M6',
    DL01: 'M2', DL02: 'M1', DL03: 'M1', DL04: 'M2', DL05: 'M2', DL06: 'M1', DL07: 'M1', DL08: 'M3', DL09: 'M3', DL10: 'M3', DL11: 'M3',
    DL13: 'M1', DL15: 'M2', DL16: 'M2', DL17: 'M2', DL18: 'M1', DL18B: 'M2', DL19: 'M2', DL20: 'M4',
    SC02: 'M3', SC03: 'M4', SC04: 'M3', SC05: 'M3', SC06: 'M2', SC07: 'M3', SC08: 'M3', SC09: 'M3', SC10: 'M3', SC11: 'M3',
    SC13: 'M3', SC14: 'M3', SC15: 'M3', SC16: 'M3', SC17: 'M2', SC18: 'M1', SC19: 'M3', SC20: 'M2', SC21: 'M3', SC22: 'M3',
    SC23: 'M3', SC24: 'M1', SC25: 'M3', SC26: 'M3', SC27: 'M2', SC28: 'M4', SC30: 'M3', SC31: 'M1', SC33: 'M3', SC34: 'M2',
    SC35: 'M3', SC37: 'M3', SC38: 'M1', SC39: 'M2', SC40: 'M4',
    NP01: 'M5', NP02: 'M5', NP03: 'M5', NP04: 'M5', NP05: 'M5', NP06: 'M5', NP07: 'M5', NP08: 'M5', NP09: 'M5', NP10: 'M5',
    NP11: 'M5', NP12: 'M5', NP13: 'M5', NP14: 'M5', NP15: 'M5', NP16: 'M5', NP17: 'M5', NP18: 'M5',
    ED02: 'M2', ED03: 'M4', ED04: 'M2', ED05: 'M2', ED06: 'M2', ED07: 'M2', ED08: 'M2', ED09: 'M2', ED10: 'M2', ED11: 'M2',
    ED12: 'M2', ED13: 'M2', ED14: 'M1', ED15: 'M2', ED16: 'M4', ED17: 'M1',
    /* S01-ART-USER-QA-01 사용자 승인 15장(§928·§930). 원본 그대로, 등급은 대체한 R5 삽화의 것을 따른다 */
    U30F1R_CLEAR: 'M2', U30F1R_STAY: 'M2', U30F5R_AGAIN: 'M2', U30D2R_THANKS: 'M3', R2B01: 'M2', R2PD11: 'M1', CFMEM2_PIER: 'M3', CFMEM2_RETURN: 'M3',
    R2Q6: 'M3', R2L01: 'M1', FUEC04: 'M1', SC39R_A: 'M2'
  };
  /* QA01 승인본 파일명(R5 규칙 S01_ILL_<ID>_R5.png 와 다른 것만). R2 수정본은 _QA01R2 */
  var QAFILE = { U30F1R_CLEAR: 'QA01R2', U30F5R_AGAIN: 'QA01R2', R2Q6: 'QA01R2', R2L01: 'QA01R2', U30F1R_STAY: 'QA01', U30D2R_THANKS: 'QA01', R2B01: 'QA01',
    R2PD11: 'QA01', CFMEM2_PIER: 'QA01', CFMEM2_RETURN: 'QA01', FUEC04: 'QA01', SC39R_A: 'QA01' };

  /* 카드의 첫 쪽(partIndex 0) 머리 삽화. 카드 ID → 삽화 ID */
  var CARD = {
    'B-002': 'NP01', 'B-003': 'SC02', 'B-003R': 'SC03', 'B-005': 'OB05', 'B-006': 'OB01', 'B-009': 'OB05', 'B-012': 'NP05',
    'B-013': 'SC04', 'B-017': 'SC05', 'B-018': 'SC06', 'B-019': 'SC07', 'B-020': 'NP07', 'B-021': 'OB04', 'B-023': 'OB05',
    'B-025': 'SC08', 'IF-N01': 'SC07', 'B-027': 'OB05', 'B-028': 'OB05', 'B-031': 'SC10', 'B-032': 'OB05', 'B-034': 'SC09',
    'B-036': 'OB04', 'B-038': 'SC11', 'B-040': 'SC11', 'B-041': 'NP14', 'B-042': 'OB05', 'B-043': 'SC13', 'B-046F': 'OB05',
    'B-045': 'NP12', 'B-047': 'OB04', 'B-048': 'SC14', 'B-048D': 'OB05', 'B-049T': 'OB05', 'B-049': 'SC15', 'B-051': 'SC16',
    'B-052': 'SC17', 'X-00': 'OB07', 'X-01': 'ED02', 'NG-A1-25': 'SC38', 'B-053': 'OB05', 'B-054': 'ED11', 'B-055': 'SC18', 'IF-H01': 'ED17',
    'CF-ACT1': 'KV02', 'CF-ACT2': 'KV03', 'CF-ACT3': 'KV04', 'CF-ACT4': 'KV05',
    'CF-K1': 'SC22', 'CF-B029R': 'DL07', 'CF-K2': 'SC23', 'CF-B046P': 'OB04', 'CF-B055W': 'OB03', 'CF-MEM1': 'NP02',
    'G5-F1': 'DL01', 'G5-F2': 'DL02', 'G5-F3': 'DL03', 'G5-F4': 'DL04', 'G5-F5': 'DL05', 'G5-F6': 'DL06', 'G5-F7': 'DL07',
    'G5-D1': 'DL08', 'G5-D2': 'DL09', 'G5-D3': 'DL10', 'G5-D4': 'DL11', 'G5-D5': 'DL05',
    'U30-F1R': 'DL01', 'U30-F5R': 'DL05',
    'HIF1-01': 'OB05', 'HIF1-02': 'SC19', 'HIF2-01': 'OB04', 'HIF2-L': 'OB04', 'HIF3-01': 'SC20', 'HIF5-01': 'SC21',
    'HIF5-02': 'OB04', 'HIF5-03': 'OB01',
    'R2-P01': 'DL19', 'R2-M01': 'SC25', 'R2-L01': 'R2L01', 'LV-02': 'DL15', 'LV-03': 'SC37', 'LV-04': 'DL17', 'LV-05': 'DL16',
    'C1-STOP': 'DL13', 'R2-Q3': 'SC26', 'R2-PD06': 'DL18', 'R2-Q4': 'SC27', 'R2-Q5': 'SC28', 'R2-Q6': 'R2Q6', 'R2-Q7': 'SC30',
    'R2-Q7B': 'OB04', 'R2-Q7C': 'SC31', 'R2-Q8A': 'OB01', 'R2-Q8B': 'OB04', 'R2-PD11': 'R2PD11', 'R2-Q10A': 'SC33', 'R2-A02': 'SC34',
    'R2-Q10B': 'SC35', 'R2-B01': 'R2B01', 'R2-H2': 'SC14', 'R2-PD12': 'DL18B',
    'FU-EC02': 'SC39R_A', 'FU-B025A': 'BG23', 'FU-B036A': 'OB05', 'FU-EC04': 'FUEC04', 'FU-EC05': 'SC40'
  };
  /* 쪽 단위 삽화(갈림·분기 장면, 문서 뒤 장면, 결행 밤 보고 묶음). 'title:' 쪽 제목 / 'label:' 쪽 칩 / 'index:' 쪽 순번. 첫 쪽 규칙보다 앞선다.
   * 값 null = 그 쪽에는 삽화를 두지 않는다(HOLD 등) */
  var PART = {
    'U30-F1R': { 'title:개수대의 그릇': 'U30F1R_CLEAR', 'title:상보 아래': 'U30F1R_STAY' },
    'U30-F5R': { 'title:먼저 건 전화': 'U30F5R_AGAIN' },
    'B-002': { 'index:1': 'NP02', 'index:2': 'BG13', 'index:3': 'OB03' },      // 신문 1(NP01, 첫 쪽) · 신문 2 · 내부보고(넬 사령관실) · 수첩
    'B-006': { 'title:할름 대위의 인사': 'OB04' },
    'B-027': { 'title:남부야전군 사령부': 'SC23' },
    'R2-Q8B': { 'index:1': 'BG05' },
    'CF-LAST': { 'title:휴가 길': 'SC24', 'title:형편없는 차': 'SC24', 'title:작은 가방': 'SC24', 'title:다림질': 'ED11' },
    'CF-MEM2': { 'title:유족회의 편지': 'OB04', 'title:부두의 저녁': 'CFMEM2_PIER', 'title:귀대 보고': 'CFMEM2_RETURN' },
    'CF-SELF': { 'title:다시 찾은 면회소': 'BG19', 'title:안부': 'BG15', 'title:사복': 'DL20' },
    'U30-D2R': { 'title:위병소의 이름': 'BG08', 'title:식당 창문': 'U30D2R_THANKS' },
    /* X-01 「그날 밤의 보고」: 보고 묶음(칩)마다 머리 그림. 같은 묶음의 비트는 같은 그림을 되풀이한다(I1 §4). 합류(ED18) HOLD */
    'X-01': { 'label:그날 밤': 'ED02', 'label:광장': 'ED16', 'label:수첩': 'OB03', 'label:라디오': 'OB02', 'label:빈 집무실': 'ED09',
              'title:아침의 도시': 'ED03', 'title:정류장': 'BG02', 'title:광장': 'ED16', 'label:집': 'ED05', 'label:지휘소': 'ED04',
              'label:다시, 밤': 'ED04', 'label:합류': null }
  };
  /* 뉴스 피드 문서 팝업(신문·소식·동정·내부보고·편지). 카드 ID(+제목 일부) → 삽화 ID */
  var FEED = {
    'B-008': 'NP03', 'B-010': 'NP04', 'B-011': 'NP03', 'B-012': 'NP05', 'B-016': 'NP06', 'B-020': 'NP07', 'B-022': 'NP08',
    'B-024': 'NP09', 'B-026': 'NP10', 'B-029|예편 처분': 'NP07', 'B-030': 'BG10', 'B-033': 'NP11', 'B-035': 'NP12',
    'B-037|혁명 1주년 앞두고': 'NP13', 'B-039': 'NP13', 'B-046': 'OB04', 'B-050': 'OB04',
    'IF-N02': 'OB05', 'IF-N03': 'OB02', 'IF-N04': 'NP10', 'IF-N05': 'NP06', 'IF-N06': 'OB03', 'IF-N07': 'OB03',
    'G5-N1': 'NP15', 'G5-N2': 'NP02', 'G5-N3': 'NP16', 'G5-N4': 'NP17', 'G5-N5': 'NP18', 'G5-N6': 'NP15', 'G5-N7': 'NP17', 'G5-N8': 'BG02',
    'HIF1-R': 'BG04', 'HIF1-N': 'NP09', 'HIF2-BD': 'BG01', 'HIF2-BL': 'OB04', 'HIF3-P': 'BG04', 'HIF4-F': 'NP12', 'HIF5-RL': 'OB04',
    'FU-EC01': 'OB05', 'FU-EC03': 'OB05'
  };
  /* 결과(X-02) 정식 결과 5종 · 시연 결과 · 비결행 종료 · Game Over · 시작 화면 · 결과 화면 안의 블록 */
  var RESULT = { SEIZURE: 'ED06', SEIZURE_COUNTERSTRIKE_REMAINS: 'ED07', DUAL_POWER: 'ED08', POWER_VACUUM: 'ED09', SEIZURE_FAILED: 'ED10',
                 'FX-SEIZE': 'ED06', 'FX-DUAL': 'ED08', 'FX-FAIL': 'ED10' };
  var GAMEOVER = { 'GO-B': 'ED12', 'DE-1': 'ED13', 'DE-2': 'ED14', 'DE-4': 'ED15', 'DE-5': 'ED16' };
  var SPOT = { start: 'OB07', noexec: 'ED11', lastPage: 'OB03', failRecall: 'ED02' };
  /* 인물 초상: R5 PT23 = 오토 레만.
   * S01-ART-PRESENTATION-02: 승인 초상 22인(PT00, r5/refs/cref22_objects.json 의 SHA256 과 바이트 일치 확인한 원본 그대로)을 대화·인물 카드에 쓴다.
   * 파일은 art/portrait/S01_CHAR_<값>.png. 게임 인물 ID LIDA(리다) = 승인 초상 RIDA */
  var PORTRAIT = { LEHMANN: 'PT23' };
  var PT00 = { VALEK: 'VALEK_SHAPE_R7_B_A', SORN: 'SORN_SHAPE_R6_C', HAGEL: 'HAGEL_SHAPE_R6_A', LIDA: 'RIDA_QA01_A', EDA: 'EDA_SHAPE_R6_B',
    HALM: 'HALM_SHAPE_R6_A', BECK: 'BECK_QA01_B', ROCH: 'ROCH_P02_B1', BRANDT: 'BRANDT_B01_B1', ELS: 'ELS_P02_A2',
    WEISS: 'WEISS_P02_A2', KRAN: 'KRAN_SHAPE_R6_B', OTEN: 'OTEN_SHAPE_R6_B', BARN: 'BARN_SHAPE_R6_B', KAS: 'KAS_SHAPE_R7_B_C',
    MAREN: 'MAREN_P02_C1', DREGER: 'DREGER_SHAPE_R6_A', SEVERIN: 'SEVERIN_SHAPE_R6_A', NOERN: 'NOERN_SHAPE_R6_A', HOLT: 'HOLT_SHAPE_R6_A',
    PAL: 'PAL_QA01_A', OST: 'OST_SHAPE_R6_B' };
  G.COUP_PRESENTATION.illust = { tier: TIER, card: CARD, part: PART, feed: FEED, result: RESULT, gameover: GAMEOVER, spot: SPOT, portrait: PORTRAIT, pt00: PT00,
    file: function (id) { return BASE + 'S01_ILL_' + id + '_' + (QAFILE[id] || 'R5') + '.png'; },
    portraitFile: function (name) { return 'art/portrait/S01_CHAR_' + name + '.png'; },
    tall: function (id) { return id === 'PT23'; }, press: function (id) { return /^NP/.test(id); } };      // 세로 초상 · 신문 그림
})(window);

(function (G) {
  var PRES = G.CoupScenarios.active().presentation, T = PRES.illust; if (!T) return;      // 삽화 표가 없는 시나리오는 그림 없이 돈다
  var TIER = T.tier, CARD = T.card, PART = T.part, FEED = T.feed, RESULT = T.result, GAMEOVER = T.gameover, SPOT = T.spot, PORTRAIT = T.portrait || {}, PT00 = T.pt00 || {};
  function ptSrc(pid) { return PT00[pid] ? T.portraitFile(PT00[pid]) : PORTRAIT[pid] ? src(PORTRAIT[pid]) : null; }

  function src(id) { return T.file(id); }
  function has(id) { return !!id && Object.prototype.hasOwnProperty.call(TIER, id); }

  /* 그림 틀. 같은 화면(stage)이 다시 그려질 때는 같은 요소를 다시 붙여 깜빡임 없이 유지한다. 대화상자는 매번 새로 만든다 */
  var stageCache = {};
  function figure(id, opt) {
    if (!has(id)) return null;
    opt = opt || {};
    var key = id + '|' + (opt.cls || '');
    if (opt.reuse && stageCache[key]) return stageCache[key];
    var fig = document.createElement('figure');
    fig.className = 'ill' + (T.tall(id) ? ' ill-portrait' : ' ill-wide') + (T.press(id) ? ' ill-press' : '') + (opt.cls ? ' ' + opt.cls : '');
    fig.setAttribute('data-ill', id);
    fig.setAttribute('data-tier', TIER[id]);
    var img = document.createElement('img');
    img.src = src(id);
    img.alt = '';                                   // 장식 삽화: 본문(승인 원고)이 내용을 전하므로 새 설명문을 만들지 않는다
    img.setAttribute('width', T.tall(id) ? '1152' : '1536');
    img.setAttribute('height', T.tall(id) ? '1536' : '864');
    img.decoding = 'async';
    fig.appendChild(img);
    if (opt.reuse) stageCache[key] = fig;
    return fig;
  }

  function forPart(cardId, part, partIndex) {
    if (!cardId || !part) return null;
    var pm = PART[cardId], k;
    if (pm) {
      var keys = ['title:' + (part.title || ''), 'label:' + (part.label || ''), 'index:' + partIndex];
      for (var i = 0; i < keys.length; i++) { k = keys[i]; if (Object.prototype.hasOwnProperty.call(pm, k)) return pm[k]; }
    }
    return partIndex === 0 ? (CARD[cardId] || null) : null;
  }
  function forFeed(f) {
    if (!f || !f.card) return null;
    var hay = (f.title || '') + ' ' + (f.text || '');
    var keys = Object.keys(FEED);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], bar = k.indexOf('|');
      if (bar < 0 ? k === f.card : (k.slice(0, bar) === f.card && hay.indexOf(k.slice(bar + 1)) >= 0)) return FEED[k];
    }
    return null;
  }
  function forResult(ex) {
    if (!ex) return null;
    var o = ex.officialResult;
    if (o && RESULT[o.resultId]) return RESULT[o.resultId];
    var r = ex.result;
    return r && RESULT[r.classification] ? RESULT[r.classification] : null;
  }

  /* 초상 등록(표시 데이터만): 인물 카드는 portrait 가 있으면 3:4 초상 배치를 켠다(characters.js 설계). 원본 데이터 파일은 그대로 둔다 */
  var CC = PRES.characters();
  if (CC && CC.characters) Object.keys(PORTRAIT).concat(Object.keys(PT00)).forEach(function (pid) {
    var c = CC.characters[pid];
    if (c && !c.portrait && !Object.isFrozen(c)) c.portrait = ptSrc(pid);
  });
  /* 대사 화자(원고의 who: 짧은 이름) → 인물 ID·초상. 이름 전체 또는 마지막 낱말이 같은 인물만. 이름 없는 화자(부관·여단 작전참모 등)는 초상 없음 */
  var speakerCache = {};
  function forSpeaker(who) {
    if (!who) return null;
    if (Object.prototype.hasOwnProperty.call(speakerCache, who)) return speakerCache[who];
    var hit = null, chars = (CC && CC.characters) || {};
    Object.keys(chars).some(function (pid) {
      var n = chars[pid].name || '';
      if (n === who || n.split(' ').pop() === who || chars[pid].speaker === who) { hit = pid; return true; }
      return false;
    });
    var r = hit && ptSrc(hit) ? { id: hit, src: ptSrc(hit), name: chars[hit].name } : null;
    if (!r && T.speaker && Object.prototype.hasOwnProperty.call(T.speaker, who)) r = { id: T.speaker[who], src: src(T.speaker[who]), name: who };      // 인물 카드는 없고 초상만 있는 화자(시나리오 표에 있을 때만)
    speakerCache[who] = r;
    return r;
  }

  G.CoupIllust = {
    figure: figure, src: src, has: has, tier: function (id) { return TIER[id] || null; },
    forPart: forPart, forFeed: forFeed, forResult: forResult,
    forGameOver: function (contentId) { return GAMEOVER[contentId] || null; },
    spot: function (name) { return SPOT[name] || null; },
    portraitId: function (pid) { return PORTRAIT[pid] || (PT00[pid] ? 'PT00:' + PT00[pid] : null); },
    forSpeaker: forSpeaker,
    table: { tier: TIER, card: CARD, part: PART, feed: FEED, result: RESULT, gameover: GAMEOVER, spot: SPOT, portrait: PORTRAIT, pt00: PT00 }      // 관찰·QA 용
  };
})(window);
