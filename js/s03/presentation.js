/* 쿠를 하자! S03 — 삽화 표와 현대 음향 연결. js/illust.js, audio/s01_audio_hooks.js가 읽는다. */
(function (G) {
  var P = G.COUP_S03.presentation;
  var A = G.COUP_S03_ART || { tier: {}, card: {}, part: {}, feed: {}, result: {}, gameover: {}, spot: {}, portrait: {}, speaker: {} };

  P.illust = {
    tier: A.tier, card: A.card, part: A.part, feed: A.feed, result: A.result, gameover: A.gameover, spot: A.spot,
    portrait: {}, pt00: A.portrait, speaker: A.speaker,
    file: function (id) { return 'art/s03/' + id + '.png'; },
    portraitFile: function (name) { return 'art/s03/' + name + '.png'; },
    tall: function (id) { return /^PT/.test(id); },
    press: function (id) { return /^NP/.test(id); }
  };

  var LATE = 10;
  function id(S) { return S.card && S.card.id; }
  function pk(S) { return (S.part && S.part.key) || ''; }
  var state = [
    { when: function (S) { return S.key === 'start'; }, bgm: 'S03_BGM_01_TITLE_MODERN_SLATE', amb: null, why: '시작 화면' },
    { when: function (S) { return !!S.s.gameOver; }, bgm: 'S03_BGM_06_DAWN_DEMOCRACY_FAILURE', amb: 'S03_AMB_WINTER_DAWN', why: '탄핵 소추' },
    { when: function (S) { return S.card && (S.card.resultCard || id(S) === 'X-END') && ((S.rd && S.rd.runResult === 'SUCCESS') || (S.s.executed && S.s.executed.xf && S.s.executed.xf.stage === '1') || pk(S) === 'R-1.a' || pk(S) === 'E-4.a'); }, bgm: 'S03_BGM_05_SILENT_CHAMBER_SUCCESS', amb: null, why: '침묵한 의사당' },
    { when: function (S) { return S.card && (S.card.resultCard || id(S) === 'X-END'); }, bgm: 'S03_BGM_06_DAWN_DEMOCRACY_FAILURE', amb: 'S03_AMB_WINTER_DAWN', why: '여섯 시간의 해제와 후일담' },
    { when: function (S) { return pk(S).indexOf('X-10.') === 0; }, bgm: null, amb: null, why: '루카시의 멈춘 발걸음' },
    { when: function (S) { return pk(S) === 'X-06.a'; }, bgm: 'S03_BGM_04_SIX_HOURS_NIGHT', amb: 'S03_AMB_HELI_DISTANT', why: '헬기 착륙' },
    { when: function (S) { return id(S) === 'X-SIGN' || id(S) === 'X-NIGHT' || !!S.s.executed; }, bgm: 'S03_BGM_04_SIX_HOURS_NIGHT', amb: 'S03_AMB_PLAZA_CROWD_LIVE', why: '여섯 시간의 밤' },
    { when: function (S) { return S.week >= LATE || S.s.executeUnlocked; }, bgm: 'S03_BGM_03_AUTUMN_LEAK', amb: 'S03_AMB_BRIEFING_ROOM', why: '소문의 가을과 결단의 겨울' },
    { when: function () { return true; }, bgm: 'S03_BGM_02_SUMMER_DEADLOCK', amb: 'S03_AMB_BRIEFING_ROOM', why: '교착의 여름' }
  ];

  function sceneSfx(S, prev) {
    var p = S.part, c = S.card, same = prev && prev.card && c && prev.card.id === c.id;
    if (S.key === 'start' || !prev || !c) return null;
    if (S.s.gameOver) return 'S03_SFX_GAVEL_STRIKE';
    if (id(S) === 'X-NIGHT' && !same) return 'S03_SFX_STUDIO_REDLIGHT';
    if (pk(S) === 'X-01.a') return 'S03_SFX_EMERGENCY';
    if (pk(S) === 'X-06.a') return 'S03_SFX_DOOR_BARRICADE';
    if (pk(S).indexOf('X-11.') === 0) return 'S03_SFX_GAVEL_STRIKE';
    if (p && p.kind === 'letter') return 'S03_SFX_SMARTPHONE_PING';
    if (p && p.kind === 'news') return prev.part && prev.part.kind === 'news' ? 'S03_SFX_LIVE_REC_BEEP' : 'S03_SFX_NEWS_FLASH';
    return 'S03_SFX_TABLET_SWIPE';
  }

  P.audio = {
    lateWeek: LATE, state: state, sceneSfx: sceneSfx,
    isPhone: function (S) { return !!(S && S.part && S.part.kind === 'letter'); },
    withPhoto: { S03_SFX_STUDIO_REDLIGHT: 'deal', S03_SFX_GAVEL_STRIKE: 'deal', S03_SFX_LIVE_REC_BEEP: 'deal', S03_SFX_EMERGENCY: 'deal' },
    choiceTone: [],
    tension: function (w) { return Math.max(0, Math.min(1, (w - 3) / 14)); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
