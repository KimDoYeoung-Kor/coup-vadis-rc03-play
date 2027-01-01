/* 쿠를 하자! S02 — 삽화 표와 소리 표. 코드는 js/illust.js, audio/s01_audio_hooks.js 가 읽는다. 여기에는 표만 둔다. */
(function (G) {
  var P = G.COUP_S02.presentation;

  /* ===== 삽화: 파일은 art/s02/<ID>.png. 표에 있는 그림만 그린다 ===== */
  var A = G.COUP_S02_ART || { tier: {}, card: {}, part: {}, feed: {}, result: {}, gameover: {}, spot: {}, portrait: {} };
  P.illust = { tier: A.tier, card: A.card, part: A.part, feed: A.feed, result: A.result, gameover: A.gameover, spot: A.spot, portrait: {}, pt00: A.portrait, speaker: A.speaker,
    file: function (id) { return 'art/s02/' + id + '.png'; }, portraitFile: function (name) { return 'art/s02/' + name + '.png'; },
    tall: function (id) { return /^PT/.test(id); }, press: function (id) { return /^NP/.test(id); } };

  /* ===== 소리 ===== */
  var LATE = 11;      // 총성이 난 날부터
  function id(S) { return S.card && S.card.id; }
  function pk(S) { return (S.part && S.part.key) || ''; }
  function txt(p) { return p ? (p.label || '') + ' ' + (p.title || '') : ''; }
  var state = [
    { when: function (S) { return S.key === 'start'; }, bgm: 'S02_BGM_01_TITLE', amb: null, why: '시작 화면' },
    { when: function (S) { return !!S.s.gameOver; }, bgm: 'S02_BGM_06_ENDING_FAILURE', amb: 'S02_AMB_WINTER_SEA', why: '동쪽 바다의 사령부' },
    { when: function (S) { return S.card && S.card.resultCard && S.rd && S.rd.runResult === 'FAILURE'; }, bgm: 'S02_BGM_06_ENDING_FAILURE', amb: null, why: '결말: 실패' },
    { when: function (S) { return pk(S) === 'R-5.a'; }, bgm: 'S02_BGM_06_ENDING_FAILURE', amb: 'S02_AMB_LISTENING_ROOM', why: '지하의 조사실' },
    { when: function (S) { return id(S) === 'X-END' && !/^(R-[123]|E-1)\./.test(pk(S)); }, bgm: 'S02_BGM_06_ENDING_FAILURE', amb: null, why: '빈 줄·조사실·전화가 끊긴 도시·기록·법정' },
    { when: function (S) { return S.card && (S.card.resultCard || id(S) === 'X-END'); }, bgm: 'S02_BGM_05_ENDING_SUCCESS', amb: null, why: '결말' },
    { when: function (S) { return !S.card && !!S.s.executed && !!S.s.read['X-END']; }, bgm: 'KEEP', amb: null, why: '결과로 넘어가는 사이' },
    { when: function (S) { return /^X-10\./.test(pk(S)); }, bgm: null, amb: 'AMB_EXECUTION_NIGHT', why: '초소: 음악을 끊는다' },
    { when: function (S) { return id(S) === 'X-SIGN' || id(S) === 'X-NIGHT' || !!S.s.executed; }, bgm: 'S02_BGM_04_EXECUTION_EVE', amb: 'AMB_EXECUTION_NIGHT', why: '결행의 밤' },
    { when: function (S) { return pk(S) === 'C-108.a'; }, bgm: 'KEEP', amb: 'S02_AMB_LISTENING_ROOM', why: '감청실' },
    { when: function (S) { return S.week >= LATE || S.s.executeUnlocked || id(S) === 'C-201' || id(S) === 'C-202'; }, bgm: 'S02_BGM_03_TENSION_ESCALATION', amb: 'AMB_OFFICE_NIGHT', why: '총성이 난 밤 · 좌천의 소문' },
    { when: function () { return true; }, bgm: 'S02_BGM_02_PREPARATION_DAY', amb: 'AMB_OFFICE_NIGHT', why: '조용한 나라 · 계엄' }
  ];
  var PHONE = { 'C-201': 1, 'C-303': 1, 'C-313': 1, 'C-314': 1 };
  var LINE = /^(X-02\.[ae]|X-05\.a|X-06\.a|X-07\.[be]|X-08\.a|X-09\.a|X-10\.a|R-4\.c|E-2\.a)$/, AIR = /^(R-1\.[cde]|R-3\.a|R-4\.b)$/;      // 전화가 걸려 오는 쪽 · 라디오가 나오는 쪽
  var TYPE = /^(C-101\.a|C-103\.c|C-303\.c|C-304\.b|X-08\.c)$/, TAPE = /^(C-108\.a|X-04\.a|X-05\.c|X-07\.d)$/;      // 타자로 옮기는 쪽 · 녹음기가 도는 쪽
  function isPhone(S) { return !!(S && S.part && (LINE.test(pk(S)) || id(S) !== 'X-NIGHT' && id(S) !== 'X-END' && /전화|통화|수화기/.test(txt(S.part)) || (PHONE[id(S)] && S.v && S.v.partIndex === 0))); }
  function sceneSfx(S, prev) {
    var p = S.part, c = S.card, same = prev && prev.card && c && prev.card.id === c.id;
    if (S.key === 'start' || !prev) return null;
    if (S.s.gameOver) return 'DOC_DOSSIER_CLOSE';
    if (!c) return null;
    if (c.resultCard) return same ? 'DOC_PAGE_TURN' : 'DOC_DOSSIER_CLOSE';
    if (id(S) === 'X-NIGHT' && !same) return 'EVT_CLOCK_CHIME_SOFT';
    if (p && p.kind === 'news') return 'DOC_NEWS_OPEN';
    if (p && p.kind === 'letter') return 'DOC_LETTER_OPEN';
    if (AIR.test(pk(S))) return 'EVT_RADIO_STATIC';
    if (TAPE.test(pk(S))) return 'S02_EVT_TAPE_BUTTON';
    if (TYPE.test(pk(S))) return 'S02_EVT_TYPEWRITER';
    if (isPhone(S)) return 'EVT_PHONE_RING';
    return 'DOC_PAGE_TURN';
  }
  P.audio = { lateWeek: LATE, state: state, sceneSfx: sceneSfx, isPhone: isPhone,
    withPhoto: { EVT_CLOCK_CHIME_SOFT: 'deal', EVT_PHONE_RING: 'deal', EVT_RADIO_STATIC: 'deal', S02_EVT_TYPEWRITER: 'deal', S02_EVT_TAPE_BUTTON: 'deal' },      // 사진이 놓인 뒤에도 내는 소리
    choiceTone: [], tension: function (w) { return (w - 4) / 13; } };
})(typeof window !== 'undefined' ? window : globalThis);
