/* S01-SOUND-01 · 게임 연결 고리 R0 (비침습) + S01-SOUND-USER-QA-01 R1(사진 전환·대화 넘김·시계·선택 암시)
 * 게임 소스를 고치지 않고 붙는다: ① document 캡처 단계 클릭/토글 위임 ② #stage·body MutationObserver
 * ③ COUP.engine.listener 감싸기(원래 리스너를 먼저 호출). 본선 적용 시 index.html 끝에 4줄(css 1 + js 3~4)만 추가.
 * 장면 → 음악 상태표와 효과음 트리거표는 STATE_RULES / SFX_RULES 에서 한눈에 본다.
 */
/* ===== S01 의 표. 아래쪽 코드는 카드와 문구를 이름으로 알지 못한다(이행 P4) ===== */
(function (global) {
  'use strict';
  function txt(p) { return p ? [(p.label || ''), (p.title || '')].join(' ') : ''; }

  /* ── 음악·환경음 상태표 (위에서부터 처음 맞는 규칙) ── */
  var LATE_WEEK = 50;   // CF-ACT4(제4막)·후반 카드 B-040~ 구간
  var STATE_RULES = [
    { when: function (S) { return S.key === 'start'; }, bgm: 'BGM_01_TITLE', amb: null, why: '타이틀·프롤로그' },
    { when: function (S) { return !!S.s.gameOver; }, bgm: 'BGM_06_ENDING_FAILURE', amb: null, why: 'Game Over(실패·이른 예편 등)' },
    { when: function (S) { return S.card && (S.card.endCard || S.card.id === 'X-END-NOEXEC'); }, bgm: 'BGM_06_ENDING_FAILURE', amb: null, why: '비결행 결말' },
    { when: function (S) { return S.card && S.card.resultCard && S.rd && S.rd.runResult === 'FAILURE'; }, bgm: 'BGM_06_ENDING_FAILURE', amb: null, why: '결과: 실패' },
    { when: function (S) { return S.card && S.card.resultCard; }, bgm: 'BGM_05_ENDING_SUCCESS', amb: null, why: '결과: 성공·부분(합류)' },
    { when: function (S) { return S.s.ended && !S.card; }, bgm: 'BGM_06_ENDING_FAILURE', amb: null, why: '판 종료' },
    { when: function (S) { return (S.card && (S.card.id === 'X-00' || S.card.id === 'X-01')) || (S.s.executed && !S.card) || (S.s.execution && S.s.execution.status === 'DECLARED'); },
      bgm: 'BGM_04_EXECUTION_EVE', amb: 'AMB_EXECUTION_NIGHT', why: '결행 선언·결행 밤(X-00/X-01)' },
    { when: function (S) { return S.card && S.card.id === 'FU-EC02'; }, bgm: 'KEEP', amb: 'AMB_HARBOR_RAIN', why: '넬 부두 「부두의 장부」' },
    { when: function (S) { return S.week >= LATE_WEEK || (S.s.regimeResponses && S.s.regimeResponses.length > 0) || S.s.executeUnlocked; },
      bgm: 'BGM_03_TENSION_ESCALATION', amb: 'AMB_OFFICE_NIGHT', why: '후반 긴장(제4막·정권 대응·결행 가능)' },
    { when: function () { return true; }, bgm: 'BGM_02_PREPARATION_DAY', amb: 'AMB_OFFICE_NIGHT', why: '준비기' }
  ];

  /* ── 장면 진입 효과음 (key 가 바뀔 때 한 번) ── */
  function sceneSfx(S, prev) {
    var p = S.part, c = S.card, t = txt(p);
    if (S.key === 'start' || !prev) return null;
    if (S.s.gameOver) return 'DOC_DOSSIER_CLOSE';
    if (c && (c.endCard || c.id === 'X-END-NOEXEC')) return (prev.card && prev.card.id === c.id) ? 'DOC_PAGE_TURN' : 'DOC_DOSSIER_CLOSE';
    if (c && c.resultCard) return (prev.card && prev.card.id === c.id) ? 'DOC_PAGE_TURN' : 'DOC_DOSSIER_CLOSE';      // S01-SIGNATURE-IMPACT-01 R1: 도장 소리는 직인이 보이는 순간에만 쓴다. 결과는 다른 결말과 같이 서류철이 닫히는 소리
    if (!c) return null;
    if (c.id === 'X-01' && !(prev.card && prev.card.id === 'X-01')) return 'EVT_CLOCK_CHIME_SOFT';
    if (p && p.kind === 'news') return 'DOC_NEWS_OPEN';
    if (p && p.kind === 'letter') return 'DOC_LETTER_OPEN';
    if (c.id === 'B-036' && !(prev.card && prev.card.id === 'B-036')) return 'DOC_LETTER_OPEN';
    if (/라디오/.test(t)) return 'EVT_RADIO_STATIC';
    if (/전화|통화/.test(t) || (c.id === 'X-01' && /합류/.test(t))) return 'EVT_PHONE_RING';
    if (p && p.kind === 'act') return 'DOC_DOSSIER_CLOSE';
    return 'DOC_PAGE_TURN';
  }
  function isPhone(S) { return S && S.part && (/전화|통화/.test(txt(S.part)) || (S.card && S.card.id === 'X-01' && /합류/.test(txt(S.part)))); }

  /* ── R1: 선택지 암시음 표 ─────────────────────────────────────────────
   * 게임 데이터에는 선택지의 좋고 나쁨이 없다(역사 IF 의 갈림길). 그래서 소리는 「정답」이 아니라 「이 말·행동이 사람과 신뢰를 지키는 쪽으로 읽히는가(good),
   * 위험·단절·불길 쪽으로 읽히는가(bad)」라는 서사 읽기의 가벼운 분위기 암시다. 표에 없는 선택지(성찰·가치 선택·결행 선언 등 무게가 같은 갈림길)는 암시음 없이 기존 클릭음만 난다.
   * 항목: [카드 ID, 물음 앞머리(중복 구분), 선택값, 'good'|'bad'] — 데이터·원고는 읽기만 한다. 청취·판단 뒤 이 표만 고치면 된다. */
  var CHOICE_TONE = [
    ['B-003', '어떻게 뜻', 'A', 'good'], ['B-003', '어떻게 뜻', 'B', 'bad'],
    ['B-005', '여덟 명', 'A', 'good'], ['B-005', '여덟 명', 'B', 'bad'],
    ['B-017', '할름은', 'A', 'good'], ['B-017', '할름은', 'B', 'bad'],
    ['B-031', '하겔에게', 'B', 'good'], ['B-031', '하겔에게', 'C', 'bad'],
    ['B-036', '엘스에게', 'RESPECT', 'good'], ['B-036', '엘스에게', 'SHARE', 'good'], ['B-036', '엘스에게', 'NONE', 'bad'],
    ['B-040', '기념일', 'CORE', 'good'], ['B-040', '기념일', 'FULL', 'bad'],
    ['B-046F', '조직을', 'KEEP', 'good'], ['B-046F', '조직을', 'RELEASE', 'bad'],
    ['B-051', '두 번째', 'ON_TIME', 'good'], ['B-051', '두 번째', 'INDEFINITE', 'bad'],
    ['B-052', '어떻게 결정', 'DECLARE', 'good'], ['B-052', '어떻게 결정', 'DEFER', 'bad'],
    ['X-01', '총리를', 'SEARCH', 'good'],
    ['G5-F1', '', 'CLEAR', 'good'],
    ['HIF1-01', '건의서', 'BARN', 'good'], ['HIF1-01', '건의서', 'HAGEL', 'good'], ['HIF1-01', '건의서', 'KEEP', 'bad'],
    ['HIF1-02', '마렌의', 'VOICE', 'good'], ['HIF1-02', '마렌의', 'DENY', 'bad'],
    ['HIF2-01', '넬 현장', 'BECK', 'good'], ['HIF2-01', '넬 현장', 'SORN', 'good'], ['HIF2-01', '넬 현장', 'NONE', 'bad'],
    ['HIF3-01', '마렌의', 'NEL', 'good'], ['HIF3-01', '마렌의', 'DENY', 'bad'],
    ['R2-P01', '', 'VEIL', 'good'], ['R2-P01', '', 'OPEN', 'bad'],
    ['R2-M01', '', 'CHECK', 'good'], ['R2-M01', '', 'PROBE', 'bad'],
    ['R2-Q4', '', 'STAND', 'good'], ['R2-Q4', '', 'DISTANCE', 'bad'],
    ['R2-Q5', '', 'TALK', 'good'], ['R2-Q5', '', 'ASK', 'good'], ['R2-Q5', '', 'PASS', 'bad'],
    ['R2-Q6', '', 'ASK', 'good'], ['R2-Q6', '', 'HINT', 'bad'],
    ['R2-Q7', '', 'MEET', 'good'], ['R2-Q7B', '', 'MEET', 'good'], ['R2-Q7B', '', 'NO', 'bad'],
    ['R2-Q8A', '', 'SHIELD', 'good'], ['R2-Q8A', '', 'RELEASE', 'good'], ['R2-Q8A', '', 'STEEL', 'bad'],
    ['R2-Q10A', '', 'TOGETHER', 'good'], ['R2-Q10A', '', 'OWN', 'bad'],
    ['R2-A02', '', 'WAIT', 'good'], ['R2-A02', '', 'FORCE', 'bad']
  ];
  global.COUP_PRESENTATION.audio = { lateWeek: LATE_WEEK, state: STATE_RULES, sceneSfx: sceneSfx, isPhone: isPhone, choiceTone: CHOICE_TONE,
    tension: function (w) { return (w - 8) / 50; } };      // 8주→58주: 긴장이 쌓인다
})(window);

(function (global) {
  'use strict';
  var AU = global.CoupScenarios.active().presentation.audio, LATE_WEEK = AU.lateWeek, STATE_RULES = AU.state, sceneSfx = AU.sceneSfx, isPhone = AU.isPhone, CHOICE_TONE = AU.choiceTone;
  var doc = global.document;

  function q(sel, root) { return (root || doc).querySelector(sel); }

  /* ── 현재 장면 판독 (ui.js render() 의 key 계산과 같은 규칙) ── */
  function readScene(C) {
    var e = C.engine, s = e.s, E = e.constructor;
    var v = s.started && !s.gameOver ? e.currentView() : null;
    var key = !s.started ? 'start' : s.gameOver ? 'gameover:' + s.gameOver.contentId : v ? v.card.id + ':' + v.partIndex : 'idle:' + s.userPaused;
    var week = (E && E.timeParts) ? E.timeParts(s.day || 0).week : 0;
    var rd = null;
    try { if (s.executed && E && E.resultDisplay) rd = E.resultDisplay(s.executed); } catch (x) {}
    return { key: key, s: s, v: v, card: v && v.card, part: v && v.part, week: week, rd: rd };
  }

  /* ── 클릭 효과음 (캡처 단계, 위에서부터 처음 맞는 규칙) ── */
  var SFX_RULES = [
    { sel: '.s01snd-btn, .s01snd-dlg, .s01snd-body', sfx: null },                                  // 음향 UI는 자체 처리
    { sel: '#nb-main-fold > summary, #nb-people-fold > summary', sfx: null },            // toggle 이벤트에서 처리
    { sel: '.feed-item', sfx: null },                                      // 열리는 문서 소리로 대신
    { sel: '.dlg-next, .dlg-skip', sfx: null },                                         // R1: 대화 넘김은 아래 ⑤ 에서 처리
    { sel: '#btn-next', sfx: null },                                                     // 다음 쪽 → 장면 넘김 소리로 대신
    { sel: '[data-choice="SIGN"]', sfx: null },                                         // S01-SIGNATURE-IMPACT-01 R1: 서명은 공용 확정음 대신 펜 소리(아래 ⑧)
    { sel: '#btn-rc-go, #btn-execute, #btn-confirm-ok, #btn-start', sfx: 'UI_CONFIRM_DECISION' },
    { sel: '#btn-feed-news-close, #btn-char-close, #btn-prologue-close, #btn-confirm-cancel, #btn-rc-back, #btn-review-back, #btn-close, #btn-hide, .nb-sheet-close', sfx: 'UI_CANCEL_PAPER', cancel: true },
    { sel: '.pn-head', sfx: 'UI_TAB_SWITCH' },
    { sel: '#speeds .ctl', sfx: 'UI_TOGGLE_TICK' },
    { sel: '#btn-pause', sfx: 'UI_CLIP_SNAP' },
    { sel: 'button.choice', sfx: 'UI_CLICK_PAPER' },
    { sel: 'button, summary, [role="button"], .char-link', sfx: 'UI_CLICK_PAPER' }
  ];
  function ruleFor(el) {
    for (var i = 0; i < SFX_RULES.length; i++) {
      var hit = el.closest(SFX_RULES[i].sel);
      if (hit) return { rule: SFX_RULES[i], el: hit };
    }
    return null;
  }

  function toneFor(S, value) {
    var ch = S && S.part && S.part.choice, cid = S && S.card && S.card.id;
    if (!ch || !cid) return null;
    var pr = String(ch.prompt || '');
    for (var i = 0; i < CHOICE_TONE.length; i++) {
      var r = CHOICE_TONE[i];
      if (r[0] === cid && r[2] === value && pr.indexOf(r[1]) >= 0) return r[3];
    }
    return null;
  }
  /* 시계: 시간이 실제로 흐르는 동안만(엔진 tick 이 계속 오는 동안) 1초 안팎 간격으로 째·깍을 번갈아 낸다. 배속이 오르면 간격이 줄고, 후반 긴장 구간에서는 조금 커진다 */
  var CLOCK_GAP = { 1: 1000, 2: 720, 4: 520 };

  var OVERLAYS = '#feed-news-overlay, #char-overlay, #confirm-overlay, .prologue-overlay, #news-overlay';

  function attach(audio, C, opt) {
    opt = opt || {};
    var prev = null, lastWeek = null, lastWeekSfx = 0, lastCancel = 0, phoneArmed = false, lastFlow = 0, clockPhase = 0, clockTimer = 0;
    var M = audio.manifest.assets;

    function updateMusic(S) {
      for (var i = 0; i < STATE_RULES.length; i++) {
        var r = STATE_RULES[i];
        var ok = false; try { ok = r.when(S); } catch (e) {}
        if (!ok) continue;
        if (r.bgm !== 'KEEP' && M[r.bgm || ''] !== undefined || r.bgm === null) audio.setMusic(r.bgm);
        if (M[r.amb || ''] !== undefined || r.amb === null) audio.setAmbience(r.amb);
        audio.lastRule = r.why;
        return r;
      }
    }

    /* FIX-01: 결행 밤 시계는 사진이 놓인 직후(놓는 소리 뒤), 결과 도장은 사진을 거둬 본문 제자리에 붙는 순간. 그 사이 다른 쪽으로 넘어갔으면 내지 않는다 */
    var WITH_PHOTO = AU.withPhoto || { EVT_CLOCK_CHIME_SOFT: 'deal' };
    function afterPhoto(id, key, el) {
      function later(ms) { setTimeout(function () { if (prev && prev.key === key) audio.play(id, { why: 'scene ' + key + ' (photo)' }); }, ms); }
      if (WITH_PHOTO[id] === 'deal') { later(650); return; }
      var done = false;
      function check() {
        var go = el.classList.contains('is-go'), out = el.classList.contains('is-out');
        if (done || !(go || out)) return;
        done = true; if (ob) ob.disconnect(); later(go ? 620 : 200);      // is-go: 날아가 붙는 시간(ui.js INTRO_FLY)
      }
      var ob = new MutationObserver(check);
      ob.observe(el, { attributes: true, attributeFilter: ['class'] }); check();
    }

    function onScene(force) {
      var S; try { S = readScene(C); } catch (e) { return; }
      if (!force && prev && prev.key === S.key) { updateMusic(S); return; }
      var id = sceneSfx(S, prev);
      var photo = id && (doc.querySelector('#ill-intro:not(.is-go):not(.is-out)') || doc.getElementById('ill-intro'));
      if (photo) {      // R1: 삽화 사진이 먼저 내려앉는 장면은 사진 소리(PHOTO_DEAL)가 장면 넘김 소리를 대신한다
        if (WITH_PHOTO[id] || (id === 'DOC_DOSSIER_CLOSE' && S.card && S.card.resultCard)) afterPhoto(id, S.key, photo);      // FIX-01: 장면의 뜻을 담은 소리(결과 도장 · 결행 밤 시계)는 버리지 않고 사진 뒤에 낸다
        id = null;
      }
      if (phoneArmed && prev && isPhone(prev) && !isPhone(S)) audio.play('EVT_PHONE_PICKUP', { why: 'phone-next' });
      phoneArmed = isPhone(S);
      if (id) audio.play(id, { why: 'scene ' + S.key });
      updateMusic(S);
      prev = S;
      lastWeek = S.week;
    }

    // ① 클릭(캡처: .char-link 의 stopPropagation 보다 먼저)
    doc.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var hit = ruleFor(el);
      if (!hit || !hit.rule.sfx) return;
      if (hit.el.disabled || hit.el.getAttribute('aria-disabled') === 'true') return;
      if (hit.rule.cancel) lastCancel = Date.now();
      audio.play(hit.rule.sfx, { why: 'click ' + (hit.el.id || hit.el.className || hit.el.tagName) });
    }, true);

    // ⑤ R1 인물 대화 넘김: 「계속」·「대화 모두 펼치기」·말하는 자리(쪽지) 클릭. 글자가 찍히는 중 첫 누름은 가볍게, 다음 말로 넘어가면 쪽지 소리(화자가 바뀌면 쪽지를 바꿔 놓는 소리)
    doc.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target : null;
      if (!el) return;
      var box = el.closest('.dialogue.dlg-live'); if (!box) return;
      var isNext = el.closest('.dlg-next'), isAll = el.closest('.dlg-skip'), isLine = !isNext && !isAll && el.closest('.line.is-now') && !el.closest('button, a');
      if (!isNext && !isAll && !isLine) return;
      if ((isNext || isAll) && (isNext || isAll).disabled) return;
      var now = box.querySelector('.line.is-now'), typing = !!(now && now.classList.contains('is-typing')) && !isAll;
      if (isAll) { audio.play('DLG_ALL', { why: 'dialogue all' }); return; }
      if (typing) { audio.play('DLG_NEXT', { gain: 0.55, why: 'dialogue finish-typing' }); return; }
      var who0 = now && (now.querySelector('.dlg-name') || {}).textContent;
      setTimeout(function () {      // dlgAdvance 가 끝난 뒤의 화자 표시(spk-enter)로 판별
        var cur = box.querySelector('.line.is-now'), who1 = cur && (cur.querySelector('.dlg-name') || {}).textContent;
        var changed = cur && (cur.classList.contains('spk-enter') || (who0 && who1 && who0 !== who1));
        audio.play(changed ? 'DLG_SPK' : 'DLG_NEXT', { why: 'dialogue next' });
      }, 0);
    }, true);

    // ⑥ R1 선택지 암시음: 누르는 순간 클릭음 뒤에 밝은/어두운 두 음을 살짝 얹는다(표에 없는 선택지는 암시 없음)
    doc.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button.choice[data-choice]') : null;
      if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('rc-go') || b.classList.contains('rc-back')) return;
      if (!audio.settings.hintEnabled) return;
      var S; try { S = readScene(C); } catch (x) { return; }
      var tone = toneFor(S, b.getAttribute('data-choice'));
      if (!tone) return;
      setTimeout(function () { audio.play(tone === 'good' ? 'CHOICE_GOOD' : 'CHOICE_BAD', { why: 'choice-hint ' + tone }); }, 110);
    }, true);

    // ⑧ S01-SIGNATURE-IMPACT-01 R1: 화면(js/sign_fx.js)이 알리는 순간에 맞춘 펜·도장 소리. 결행 서명은 음악을 깊게 낮춰 펜 소리만 남긴다
    doc.addEventListener('s01:pen', function (e) {
      var d = e.detail || {};
      if (d.climax) audio.duck(d.hold || 3000, -16);
      audio.play(d.mode === 'full' ? 'SIGN_PEN_WRITE' : 'SIGN_PEN_SHORT', { why: 'sign ' + d.mode });
    });
    doc.addEventListener('s01:stamp', function () { audio.play('DOC_STAMP_THUD', { why: 'seal' }); });

    // ⑦ R1 시계 째깍: 시간이 흐르는 동안 BGM 과 따로
    function clockStep() {
      clockTimer = 0;
      var s = C.engine.s, flowing = Date.now() - lastFlow < 700 && s.started && !s.gameOver && !s.current && !s.userPaused && !s.ended && doc.visibilityState !== 'hidden';
      if (flowing && audio.settings.clockEnabled) {
        var w = 0; try { w = C.engine.constructor.timeParts(s.day || 0).week; } catch (x) {}
        var k = Math.max(0, Math.min(1, AU.tension(w)));
        var late = w >= LATE_WEEK || s.executeUnlocked;
        audio.play(clockPhase ? 'CLOCK_TOCK' : 'CLOCK_TICK', { quiet: true, gain: 0.8 + 0.55 * k + (late ? 0.15 : 0), rate: late ? 1.04 : 1, why: 'clock' });
        clockPhase ^= 1;
      }
      clockTimer = setTimeout(clockStep, CLOCK_GAP[C.engine.s.speed] || 1000);
    }
    clockTimer = setTimeout(clockStep, 1000);


    // ② 수첩 열고 닫기 (toggle 은 버블링하지 않으므로 캡처)
    doc.addEventListener('toggle', function (e) {
      var d = e.target;
      if (!d || !d.id || !/^nb-(main|people)-fold$/.test(d.id)) return;
      audio.play(d.open ? 'UI_NOTEBOOK_OPEN' : 'UI_NOTEBOOK_CLOSE', { why: 'toggle ' + d.id });
    }, true);

    // ③-0 R1 삽화 사진 선등장(#ill-intro): 내려놓는 소리 · 눌러서 거둘 때(is-go 날아가 붙기 / is-out 거두기) 분명한 소리
    function watchIntro(el, late) {
      var stowed = false;
      if (!late) setTimeout(function () { if (el.isConnected) audio.play('PHOTO_DEAL', { why: 'photo deal ' + (el.getAttribute('data-ill') || '') }); }, 60);
      new MutationObserver(function () {
        if (stowed || !(el.classList.contains('is-go') || el.classList.contains('is-out'))) return;
        stowed = true; audio.play('PHOTO_STOW', { why: 'photo stow' });
      }).observe(el, { attributes: true, attributeFilter: ['class'] });
    }
    var firstIntro = doc.getElementById('ill-intro'); if (firstIntro) watchIntro(firstIntro, true);      // 부팅 전에 이미 놓인 시작 화면 사진(소리 잠금 전이라 내려놓는 소리는 생략, 거두는 소리만)
    // ③ 오버레이(피드 문서·인물·확인창) 등장/퇴장
    var seenOverlay = new WeakSet();
    var mo = new MutationObserver(function (list) {
      list.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.id === 'ill-intro') { watchIntro(n); return; }
          var ov = n.matches && n.matches(OVERLAYS) ? n : null;
          if (!ov || seenOverlay.has(ov)) return;
          seenOverlay.add(ov);
          if (ov.id === 'feed-news-overlay') {
            var k = ov.getAttribute('data-feed-kind') || (ov.querySelector('.news-sheet') ? '신문' : '');
            audio.play(k === '전보' ? 'DOC_TELEGRAM_IN' : k === '편지' ? 'DOC_LETTER_OPEN' : k === '신문' ? 'DOC_NEWS_OPEN' : 'DOC_PAGE_TURN', { why: 'overlay ' + k });
          } else if (ov.id === 'char-overlay' || ov.classList.contains('prologue-overlay')) {
            audio.play('DOC_PAGE_TURN', { why: 'overlay ' + (ov.id || 'prologue') });
          }
        });
        m.removedNodes.forEach(function (n) {
          if (n.nodeType !== 1 || !(n.matches && n.matches(OVERLAYS))) return;
          if (n.id === 'news-overlay') return;              // 장면 안 신문은 장면 넘김이 처리
          if (Date.now() - lastCancel > 350) audio.play('UI_CANCEL_PAPER', { why: 'overlay-close ' + (n.id || '') });   // Esc·바깥 클릭으로 닫힘
        });
      });
    });
    mo.observe(doc.body, { childList: true });
    var stage = q('#stage');
    if (stage) {
      new MutationObserver(function () { onScene(false); }).observe(stage, { childList: true });
      // 장면 안 신문 덮개(#news-overlay)는 #stage 안에 생긴다
    }

    // ④ 엔진 리스너 감싸기: 주 진행·복원·결행 상태
    var orig = C.engine.listener;
    C.engine.listener = function (why, s) {
      var r = orig.apply(this, arguments);
      try {
        if (why === 'tick') lastFlow = Date.now();
        if (why === 'tick' || why === 'event' || why === 'stop') {
          var w = C.engine.constructor.timeParts(s.day || 0).week;
          if (lastWeek != null && w > lastWeek && !s.current && !s.gameOver) {
            var t = Date.now();
            if (t - lastWeekSfx > (opt.weekSfxMinGapMs || 15000)) { audio.play('EVT_WEEK_ADVANCE', { why: 'week ' + w }); lastWeekSfx = t; }
          }
          lastWeek = w;
          if (why !== 'tick') onScene(false);
          else if (prev) { prev.week = w; updateMusic(readScene(C)); }
        } else if (why === 'restore' || why === 'reset' || why === 'start' || why === 'declare' || why === 'outcome' || why === 'gameover') {
          onScene(why === 'restore' || why === 'reset');
        }
      } catch (e) {}
      return r;
    };
    onScene(true);
    return { readScene: function () { return readScene(C); }, rules: { state: STATE_RULES, sfx: SFX_RULES } };
  }

  /* 본선/미리보기 공용 부팅: COUP 가 생기면 엔진·UI·고리를 붙인다 */
  function boot(opt) {
    opt = opt || {};
    var tries = 0;
    (function wait() {
      var C = global.COUP;
      if (!C || !C.engine || !q('#topbar')) { if (tries++ < 200) return setTimeout(wait, 50); return; }
      if (global.S01_AUDIO) return;
      var audio = new global.S01Audio({ base: opt.base || 'audio/' });
      global.S01_AUDIO = audio;
      var host = q('#topbar .row1-btns') || q('#topbar');
      audio.ui = global.S01AudioUI.mount(audio, { host: host, manifest: audio.manifest });
      audio.hooks = attach(audio, C, opt);
      try { doc.dispatchEvent(new CustomEvent('coup:audio-ready', { detail: audio })); } catch (e) {}
    })();
  }

  global.S01AudioHooks = { attach: attach, boot: boot, readScene: readScene, STATE_RULES: STATE_RULES, SFX_RULES: SFX_RULES };
})(window);
