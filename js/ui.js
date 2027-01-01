/* 쿠를 하자! S01 — Layer 1~2 UI. 엔진 상태를 그리기만 한다. 게임 규칙은 engine.js. */
(function (G) {
  /* 이행 P4: 지금 켜진 시나리오의 묶음만 읽는다. 시나리오를 고르지 않으면 S01 */
  var SC = G.CoupScenarios.active(), CFG = SC.config, E = G.CoupEngine.forScenario(SC), DATA = SC.data, FLOW = SC.flow, PRES = SC.presentation;
  var $ = function (id) { return document.getElementById(id); };
  var DEBUG = /[?&]debug=1/.test(location.search);

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  /* 문단: 문자열 | { strong, text } | { text } (조건 when 은 엔진이 이미 걸러 냄) */
  /* S01-HANDWRITING-01: 펜으로 직접 쓴 글자만 필기체로 표시하기 위한 감싸기. 글자·순서·textContent 불변, 상태를 건드리지 않는다
   * handSign: 「서명: 이름」 줄의 이름 / handQuote: 수첩에 적은 「…」 안쪽 글 */
  function handSign(nodes, blank) {      // blank: 아직 서명하지 않은 명령서 — 서명란만 비워 두고(이름은 가려진 채 자리만 차지) 서명하는 순간 써 넣는다
    nodes.forEach(function (p) {
      var m = /^(서명:\s*)(\S.*)$/.exec(p.textContent); if (!m || p.children.length) return;
      p.textContent = ''; p.appendChild(document.createTextNode(m[1]));
      p.appendChild(h('span', { class: 'hw-sign' + (blank ? ' is-blank' : ''), 'aria-hidden': blank ? 'true' : null }, [h('span', { class: 'hw-ink', text: m[2] })]));
      p.classList.add('hw-sign-line');
    });
    return nodes;
  }
  var signWriting = false;      // 서명을 써 넣는 동안(화면 상태, 저장하지 않음)
  function signPending(p) { return !!(p.choice && p.choice.id === PRES.sign.choice && engine.s.tags[PRES.sign.choice] !== PRES.sign.value && !signWriting); }
  function writeSignThen(done) {      // 서명란에 이름을 써 넣은 뒤 진행. 서명란이 없으면 곧바로 진행
    var sg = document.querySelector('#stage .memo.order .hw-sign.is-blank');
    if (!sg) { done(); return; }
    signWriting = true;
    Array.prototype.forEach.call(document.querySelectorAll('#stage button.choice'), function (b) { b.disabled = true; });
    SIGN.moment(sg, function () { signWriting = false; done(); });      // S01-SIGNATURE-IMPACT-01 R1: 서류 밖을 어둡게 → 획순 필기 → 머묾(js/sign_fx.js)
  }
  /* S01-SIGNATURE-IMPACT-01 R1: 이름이 서류에 남는 선택의 서명란(part.sign)과 조직의 명령에 찍히는 직인(part.seal). 표시 전용 — 쪽이 처음 열릴 때 한 번만 움직이고, 다시 그리기·다시 보기에서는 멈춘 모습 */
  var SIGN = window.CoupSign, inkSeen = {};
  function inkKey(v) { return v.card ? v.card.id + ':' + v.partIndex : ''; }
  function inkFresh(v) { return !v.review && !inkSeen[inkKey(v)]; }
  function signSlip(v) { var sp = v.part.sign; return sp ? SIGN.slip(h, sp, sp.blank ? 'blank' : sp.still || !inkFresh(v) ? 'still' : 'wait') : null; }
  function signCoda(blank) { return SIGN.slip(h, { coda: true }, blank ? 'blank' : 'still'); }      // 결말의 서명: 결행한 판은 그 이름, 결행하지 않은 판은 빈 서명란
  function afterIntro(fn) { if (intro) intro.after.push(fn); else setTimeout(fn, 260); }
  function playInk(v) {      // render() 끝에서 부른다
    var k = v && v.part && (v.part.sign || v.part.seal) ? inkKey(v) : null; if (!k || inkSeen[k]) return;
    var sg = stage.querySelector('.sign-slip:not(.is-empty) .hw-sign.is-blank'), sl = stage.querySelector('.doc-seal:not(.is-set)'); if (!sg && !sl) return;
    inkSeen[k] = true;
    afterIntro(function () {
      if (sg && sg.isConnected) SIGN.whenSeen(sg.closest('.hw-sign-line'), function () { SIGN.write(sg, { mode: 'short' }); });
      if (sl && sl.isConnected) SIGN.whenSeen(sl, function () { SIGN.press(sl); });
    });
  }
  function sealLedger(nodes) {      // 결말 「빈 결재란이 보였다」 뒤: 끝없이 채워 온 결재란과 비어 있는 한 칸(장식 — 읽기 보조에는 숨긴다)
    var out = [];
    nodes.forEach(function (n) {
      out.push(n);
      if (PRES.sign.ledgerAfter && PRES.sign.ledgerAfter.test(n.textContent)) out.push(h('div', { class: 'sign-ledger', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5, 0].map(function (i) { return h('span', { class: 'lg-cell' + (i ? ' lg-' + i : ' lg-blank') }, i ? [h('i', { 'data-ink': PRES.protagonist.name })] : []); })));
    });
    return out;
  }
  var WROTE_AFTER = /^(?:이)?라고\s*(?:적|썼|써)/, WROTE_BEFORE = /(?:적었다|썼다|적은 줄은|적힌 글은)[.:]?\s*$/;
  function handQuote(nodes, writtenOnly) {      // writtenOnly: 서술 안에서는 「…」라고 적었다 / …적었다. 「…」 처럼 '적은 글'로 밝혀진 인용만 (말한 인용은 그대로)
    nodes.forEach(function (p) {
      if (!p || p.children.length) return;
      var t = p.textContent, re = /「([^」]+)」/g, m, pos = 0, frag = document.createDocumentFragment(), hit = false;
      while ((m = re.exec(t))) {
        if (writtenOnly && !WROTE_AFTER.test(t.slice(m.index + m[0].length)) && !WROTE_BEFORE.test(t.slice(0, m.index))) continue;
        hit = true;
        frag.appendChild(document.createTextNode(t.slice(pos, m.index + 1)));
        frag.appendChild(h('span', { class: 'hw-note', text: m[1] }));
        pos = m.index + m[0].length - 1;
      }
      if (!hit) return;
      frag.appendChild(document.createTextNode(t.slice(pos)));
      p.textContent = ''; p.appendChild(frag);
    });
    return nodes;
  }
  function paras(arr, cls) {
    return (arr || []).map(function (p) {
      if (typeof p === 'string') return h('p', { class: cls || '', text: p });
      if (p.strong) return h('p', { class: cls || '' }, [h('strong', { text: p.strong }), p.text]);
      return h('p', { class: cls || '', text: p.text });
    });
  }

  /* MVP-R2: 한 판이 끝났는가 (엔딩·후일담 화면 도달). 비결행 종료 · 결과가 나온 결행 · 종단(Game Over). 표시 전용 판정 — 상태를 바꾸지 않는다 */
  /* MVP-R4 지난 결말 기록: 진행 저장(IndexedDB 체인·탭 잠금)과 분리된 브라우저 기록 1건. 결말(정식 결과·비결행)에 도달하면 표시 내용 그대로 남기고,
   * 타이틀에서 명시적으로 열어 읽기만 한다. 이어하기·새 게임·저장 정책은 바뀌지 않는다. 저장소를 못 쓰면 조용히 생략 */
  var showLastEnding = false, lastEndingSig = '';
  function lastEndingKey() { return PRES.lastEndingKey + (typeof qaNs === 'string' && qaNs ? ':' + qaNs : ''); }
  function recordLastEnding(s) {
    var rec;
    if (s.ending) rec = { kind: 'NOEXEC', chip: '결행하지 않고 종료', title: PRES.noexecTitle, run: null, afterword: s.endAfterword || [] };
    else { var dv = E.resultDisplay(s.executed); if (dv.kind === 'PENDING') return; rec = { kind: 'RESULT', chip: '결과', title: dv.label, run: dv.runResultLabel, afterword: dv.afterword }; }
    rec.when = E.timeLabel(s.day);
    var sig = JSON.stringify(rec); if (sig === lastEndingSig) return; lastEndingSig = sig;
    rec.at = Date.now();
    try { localStorage.setItem(lastEndingKey(), JSON.stringify(rec)); } catch (e) { /* 기록 생략 */ }
  }
  function loadLastEnding() {
    try { var r = JSON.parse(localStorage.getItem(lastEndingKey()) || 'null');
      return r && typeof r.title === 'string' && Array.isArray(r.afterword) && r.afterword.every(function (p) { return typeof p === 'string'; }) ? r : null; } catch (e) { return null; }
  }
  function gameFinished(s) { return !!(s.gameOver || s.ending || (s.executed && (s.executed.result || s.executed.officialResult))); }
  /* LATEGAME L2: 결행 보고 비트(X-01)를 읽는 중인가. 결과는 서명 때 이미 공급되지만(MVP-R4) 화면 문구는 결과 화면 전까지 「끝났다」고 말하지 않는다. 표시 전용 — 조작 잠금·저장 판단·지난 결말 기록 시점(MVP-R4)은 gameFinished 그대로 (L3-R1) */
  function inReport(s) { return !!(s.executed && s.current && s.current.cardId === FLOW.reportCard); }
  /* 개발·시연 단계 문구(CFG.STAGE_LABEL·PROTO_BANNER 등)는 일반 화면에 나오지 않는다. ?debug=1 에서만 보인다 */
  var CC = PRES.characters();
  /* S01-ILL-R5-MAINLINE: R5 승인 삽화(표시 전용). 매핑은 js/illust.js, 크기는 art/illust.css. 삽화 모듈이 없으면 종전 화면 그대로 */
  var ILL = G.CoupIllust || null;
  function illFig(id, slot) { return ILL && id ? ILL.figure(id, { reuse: slot === 'stage' }) : null; }
  var engine = new E(onEngine);
  if (SC.rules.supply()) engine.attachExecution(SC.rules.supply());      // MVP-R4: 게임은 정식 결과 5종을 S01 서사 결과 공급기에서 받는다(시연 결과 미생성)
  var detailOpen = false, lastKey = '';
  var stage = $('stage'), clockEl = $('clock'), weekbar = $('weekbar'), btnPause = $('btn-pause');
  /* H13-NARR-RECONFIRM-01 R2 D-1: 플레이어가 카드 안의 버튼(선택지·다음·그래도 등)을 눌러 쪽이 바뀌었는지만 기록한다(화면 보조 — 엔진·저장 무관).
   * 시간이 흘러 저절로 열린 카드에는 쓰지 않는다: 피드를 읽는 중에 화면을 끌어당기지 않기 위해서다 */
  var stageActAt = 0;
  stage.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button')) stageActAt = Date.now(); }, true);
  var speedBtns = $('speeds');

  function detailToggle(kids, p, cls, openLabel, closeLabel) {
    if (!p.detail || !p.detail.length) return;
    kids.push(h('button', { class: 'link', 'aria-expanded': String(detailOpen), onclick: function () { detailOpen = !detailOpen; render(); } },
      [detailOpen ? (closeLabel || '접기') : (openLabel || '자세히 보기')]));
    if (detailOpen) kids.push(h('div', { class: 'detail ' + (cls || '') }, paras(p.detail)));
  }

  /* ---------- 카드 렌더 ---------- */
  function renderTitleHeading(title) {
    var m = /^쿠오바디스(?:\s*[—–-]\s*(.+))?$/.exec(title || '');
    if (!m) return h('h1', { class: 'title', text: title });
    var kids = [
      h('span', { class: 'title-brand-row' }, [
        h('span', { class: 'title-main' }, [h('span', { class: 'brand-ku', text: '쿠' }), '오바디스']),
        ' ',
        h('span', { class: 'brand-en', text: 'COUP VADIS' })
      ])
    ];
    if (m[1]) kids.push(' ', h('span', { class: 'title-sub', text: m[1] }));
    return h('h1', { class: 'title title-brand', 'data-cap': title }, kids);
  }
  function renderStartScreen() {
    var c = DATA.cards[FLOW.startCard];
    var showPanel = !sv.newGameReady && sv.phase === 'ready' && sv.list && sv.list.ok && (sv.list.recent || sv.list.previous || (sv.list.quarantine || []).length);
    var kids = [
      h('div', { class: 'chip' }, ['새 게임']),
      renderTitleHeading(c.title)
    ];
    if (showPanel) kids.push(savePanel('start'));       // UX-FIX P-6: 저장본이 있으면 기존 「이어하기 · 저장된 기록」 묶음을 제목 바로 아래(첫 화면)로 올린다. 묶음의 내용·동작·저장 키는 그대로
    kids.push(illFig(ILL && ILL.spot('start'), 'stage'));
    kids = kids.concat(paras(c.lead, 'lead'));
    kids.push(h('button', { class: 'link link-boundary', 'aria-expanded': String(detailOpen), onclick: function () { detailOpen = !detailOpen; render(); } },
      [detailOpen ? '역사와 창작의 경계 접기' : '역사와 창작의 경계 보기']));
    if (detailOpen) kids.push(h('div', { class: 'detail' }, paras(c.detail)));
    if (sv.error) kids.push(h('p', { class: 'save-err', role: 'alert', text: sv.error }));
    if (persist && sv.phase === 'checking') {
      kids.push(h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-start', type: 'button', disabled: true }, ['저장 기록 확인 중…'])]));
    } else if (showPanel) {
      /* 재접속: 계속하기 · 이전 저장 · 새 게임을 명시 선택 (자동 진행 없음) — 묶음은 위(제목 아래)에 이미 놓였다 */
    } else {
      var ws0 = wstate();
      if (ws0 !== 'WRITER') kids.push(h('p', { class: 'save-note', id: 'save-reason', text: noSaveReason(ws0) }));
      else if (sv.newGameReady && hasRecords()) kids.push(h('p', { class: 'hint', text: '새 게임을 준비했습니다. 시작해도 첫 저장이 만들어질 때까지 기존 저장은 그대로 유지됩니다.' }));
      if (ws0 === 'PROMOTION_PENDING' || ws0 === 'CONFLICT') kids.push(h('div', { class: 'actions' }, [h('button', { class: 'secondary', id: 'btn-claim', type: 'button', onclick: claimFlow }, ['이 탭에서 저장 재개'])]));
      kids.push(h('div', { class: 'actions' }, [
        h('button', { class: 'primary', id: 'btn-start', type: 'button', onclick: startPlain }, [c.startLabel])
      ]));
    }
    var le = loadLastEnding();      // MVP-R4: 지난 결말 다시 읽기 (진행 저장과 별개 기록, 읽기만 — 게임 상태·저장 불변)
    if (le) {
      kids.push(h('button', { class: 'link', id: 'btn-last-ending', type: 'button', 'aria-expanded': String(showLastEnding), onclick: function () { showLastEnding = !showLastEnding; render(); } },
        [showLastEnding ? '지난 결말 닫기' : '지난 결말 다시 읽기']));
      if (showLastEnding) kids.push(h('div', { class: 'info', id: 'last-ending' }, [h('div', { class: 'chip chip-boundary' }, [le.chip]), h('h3', { text: le.title })]
        .concat(le.run ? [h('p', { class: 'hint', text: '결과: ' + le.run })] : [], paras(le.afterword, 'lead serif'), [signCoda(le.kind === 'NOEXEC'), h('p', { class: 'hint', text: le.when + ' · ' + fmtTime(le.at) + '에 끝난 판' })])));
    }
    kids.push(h('p', { class: 'hint', text: '배속 기본값 1×' }));
    return h('article', { class: 'card start', 'data-bold': PRES.protagonist.name }, kids);
  }

  /* ===== S01-PORTRAIT-DIALOGUE-01 R2: 대화 연출 =====
   * 지금 하는 말 한 줄만 「말하는 자리」(큰 초상 · 이름표 · 글자 찍힘 · ▽)에 올리고, 끝난 말은 위쪽 대화 기록으로 수납한다.
   * 참고(대항해시대 2 실제 대화 화면): 한 말 = 한 창 / 창 안의 큰 흉상 / 말하는 사람 쪽으로 창이 옮겨 감 / 글자가 찍히고 ▽ 로 기다림 /
   *   이름 없는 인물은 초상 없이 글만 / 맞대면(두 초상이 마주 봄). → 이 게임: 상대는 왼쪽, 발렉은 오른쪽에서 번갈아 말하고, 듣는 사람 초상을 맞은편에 흐리게.
   * 기록: 같은 사람이 이어 말하면 초상·이름을 한 번만(증명사진 반복 제거). 다시 보기·말이 없는 장면은 진행 없이 기록 모양 그대로.
   * 표시 전용: 줄 DOM·글자·순서·textContent 불변(앞으로 할 말은 숨겨 둘 뿐). 엔진 상태·시간·저장·선택 동작 불변. 진행 위치는 화면 상태(저장하지 않음) */
  var dlgMem = {}, dlgMemKey = null, DLG_CHAR_MS = 26;
  function dlgSteps(list) {      // 한 걸음 = (앞선 서술 줄 +) 말 한 줄. 마지막 말 뒤 서술은 대화가 끝날 때 함께 보인다
    var steps = [], pend = [];
    list.forEach(function (d, i) { if (d.narr) pend.push(i); else { steps.push(pend.concat([i])); pend = []; } });
    return steps.length ? steps : null;
  }
  function dlgListener(list, i) {      // 듣는 사람: 앞(없으면 뒤)에서 가장 가까운, 초상이 있는 다른 화자
    var who = list[i].who, k, d;
    for (k = i - 1; k >= 0; k--) { d = list[k]; if (!d.narr && d.who !== who && ILL.forSpeaker(d.who)) return ILL.forSpeaker(d.who); }
    for (k = i + 1; k < list.length; k++) { d = list[k]; if (!d.narr && d.who !== who && ILL.forSpeaker(d.who)) return ILL.forSpeaker(d.who); }
    return null;
  }
  function dialogueBlock(list, cls) {      // 장면 대사 묶음 (재확인 장면도 같은 함수를 쓴다)
    var prev = null;      // 바로 앞 줄의 화자(서술이 끼면 끊긴다)
    var rows = list.map(function (d, i) {
      var el;
      if (d.narr) { el = handQuote([h('p', { class: 'line narr', text: d.narr })], true)[0]; prev = null; }      // S01-HANDWRITING-01: 적은 글 인용만 필기체
      else {
        var pt = ILL && ILL.forSpeaker ? ILL.forSpeaker(d.who) : null;      // S01-ART-PRESENTATION-02: 화자 초상(승인 PT00·PT23). 이름 없는 화자는 초상 없이 글만
        var ls = ILL && ILL.forSpeaker ? dlgListener(list, i) : null;      // 맞대면: 듣는 사람(말하는 자리에서만 맞은편에 흐리게)
        var kids = [];
        if (pt) kids.push(h('span', { class: 'dlg-pt', 'aria-hidden': 'true' }, [h('img', { src: pt.src, alt: '', width: '1152', height: '1536', loading: 'lazy', decoding: 'async' })]));
        kids.push(h('span', { class: 'dlg-body' }, [      // 듣는 사람 초상은 글 첫머리 맞은편에 띄워 글이 둘러 흐르게(글 폭을 깎지 않는다)
          ls ? h('span', { class: 'dlg-ls', 'aria-hidden': 'true', 'data-ls': ls.id }, [h('img', { src: ls.src, alt: '', width: '1152', height: '1536', loading: 'lazy', decoding: 'async' })]) : null,
          h('b', { class: 'dlg-name' }, [d.who, h('span', { class: 'dlg-colon', text: ': ' })]), h('span', { class: 'dlg-text' }, [d.text])]));
        el = h('p', { class: 'line who-' + (d.who === PRES.protagonist.speaker ? 'me' : 'other') + (pt ? ' has-pt' : ' no-pt') + (prev === d.who ? ' grp-cont' : ' grp-start') + (ls ? ' has-ls' : ''),
          'data-pt': pt ? pt.id : null }, kids);
        prev = d.who;
      }
      el.setAttribute('data-i', String(i));
      return el;
    });
    var steps = reviewIdx === null ? dlgSteps(list) : null;      // 다시 보기는 언제나 기록 모양
    var box = h('div', { class: cls + (steps ? ' dlg-live' : ' dlg-static') }, rows);
    if (!steps) { rows.forEach(function (r) { r.classList.add('is-past'); }); return box; }
    if (dlgMemKey !== lastKey) { dlgMem = {}; dlgMemKey = lastKey; }      // 쪽·카드가 바뀌면 처음부터
    var sig = cls + '|' + (pendingRc ? pendingRc.value : '') + '|' + list.map(function (d) { return (d.who || '') + ':' + String(d.narr || d.text || '').slice(0, 16); }).join('/');
    var st = dlgMem[sig] || (dlgMem[sig] = { step: 0, typed: -1 });
    box._dlg = { steps: steps, st: st, rows: rows };
    box.appendChild(h('div', { class: 'dlg-ctrl' }, [
      h('button', { type: 'button', class: 'dlg-next', 'aria-label': '계속 (다음 말)', onclick: function () { dlgAdvance(box, false); } }, ['계속']),
      h('button', { type: 'button', class: 'dlg-skip', onclick: function () { dlgAdvance(box, true); } }, ['대화 모두 펼치기'])]));
    box.addEventListener('click', function (ev) {      // 말하는 자리를 누르면 다음 말(이름 링크 등 단추는 제외)
      var t = ev.target; if (!t || !t.closest || t.closest('button, a')) return;
      if (t.closest('.line.is-now')) dlgAdvance(box, false);
    });
    dlgPaint(box);
    return box;
  }
  function dlgPaint(box) {      // 걸음 수에 맞춰 줄마다 지난 말(기록) · 지금 말 · 앞으로 할 말(숨김)을 정한다
    var D = box._dlg, steps = D.steps, s = D.st.step, done = s >= steps.length, stepOf = {};
    steps.forEach(function (ix, k) { ix.forEach(function (i) { stepOf[i] = k; }); });
    var nowI = done ? -1 : steps[s][steps[s].length - 1];
    D.rows.forEach(function (r, i) {
      var k = stepOf[i] === undefined ? steps.length : stepOf[i];      // 마지막 말 뒤 서술은 끝날 때
      var fut = !done && k > s, now = i === nowI;
      r.classList.toggle('is-now', now); r.classList.toggle('is-past', !fut && !now); r.classList.toggle('is-future', fut);
      if (fut) r.setAttribute('hidden', ''); else r.removeAttribute('hidden');
      if (!now) r.classList.remove('is-typing');
      if (!now && !fut) r.classList.add('is-typed');
    });
    box.classList.toggle('is-done', done);
    dlgGate(box, !done);
  }
  function dlgGate(box, on) {      // 대화가 끝나기 전에는 그 뒤의 물음·선택·다음 단추를 접어 둔다(「되돌아가기」는 언제나). 단추 동작은 그대로
    var card = box.closest('.card'), top = box; if (!card) return;      // 카드에 붙기 전(그리는 중)에는 render() 끝의 dlgAfterRender 가 건다
    while (top.parentNode && top.parentNode !== card) top = top.parentNode;
    for (var sib = top.nextElementSibling; sib; sib = sib.nextElementSibling) {
      if (sib.classList.contains('actions')) Array.prototype.forEach.call(sib.children, function (b) { if (!b.classList.contains('rc-back')) b.classList.toggle('dlg-gated', on); });
      else sib.classList.toggle('dlg-gated', on);
    }
  }
  function dlgTypeEnd(line) { if (!line) return; clearTimeout(line._dlgT); line.classList.remove('is-typing'); line.classList.add('is-typed'); }
  function dlgType(line, D) {      // 글자 찍힘: 글자마다 감싸 차례로 드러낸다(글자·textContent 불변). 이미 찍은 줄·움직임 줄이기는 바로 보인다
    var i = +line.getAttribute('data-i');
    if (D.st.typed >= i || reducedMotion()) { D.st.typed = Math.max(D.st.typed, i); dlgTypeEnd(line); return; }
    D.st.typed = i;
    var txt = line.querySelector('.dlg-text'); if (!txt) { dlgTypeEnd(line); return; }
    var w = document.createTreeWalker(txt, NodeFilter.SHOW_TEXT, null), nodes = [], t, n = 0;
    while ((t = w.nextNode())) nodes.push(t);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      Array.from(node.nodeValue).forEach(function (c) { var sp = document.createElement('span'); sp.className = 'dlg-ch'; sp.style.animationDelay = (n++ * DLG_CHAR_MS) + 'ms'; sp.textContent = c; frag.appendChild(sp); });
      node.parentNode.replaceChild(frag, node);
    });
    line.classList.remove('is-typed'); line.classList.add('is-typing');
    line._dlgT = setTimeout(function () { dlgTypeEnd(line); }, n * DLG_CHAR_MS + 150);
  }
  function dlgTypeWhenReady(line, D, tries) {      // 삽화 사진 선등장이 덮고 있으면 걷힌 뒤에 찍기 시작한다
    if (!line.isConnected) return;
    if (intro && (tries || 0) < 120) { setTimeout(function () { dlgTypeWhenReady(line, D, (tries || 0) + 1); }, 150); return; }
    dlgType(line, D);
  }
  function dlgFlash(el, cls, ms) { if (!el || reducedMotion()) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms || 700); }
  function dlgAdvance(box, all) {
    var D = box._dlg; if (!D) return;
    var st = D.st, n = D.steps.length; if (st.step >= n) return;
    var now = box.querySelector('.line.is-now');
    if (!all && now && now.classList.contains('is-typing')) { dlgTypeEnd(now); return; }      // 첫 누름은 글자를 마저 찍는다
    var y0 = (now || box.querySelector('.dlg-ctrl')).getBoundingClientRect().top;
    dlgTypeEnd(now);
    st.step = all ? n : st.step + 1;
    dlgPaint(box);
    var cur = box.querySelector('.line.is-now'), done = st.step >= n;
    if (now) dlgFlash(now, 'just-stowed');      // 끝난 말이 기록으로 내려앉는다
    D.rows.forEach(function (r, i) {      // 새로 보이는 서술 줄
      if (r.classList.contains('narr') && !r.hasAttribute('hidden') && (+r.getAttribute('data-i')) > (now ? +now.getAttribute('data-i') : -1) && (!cur || i < +cur.getAttribute('data-i'))) dlgFlash(r, 'is-fresh');
    });
    if (cur) {
      var same = now && cur.getAttribute('data-pt') === now.getAttribute('data-pt') && (cur.querySelector('.dlg-name') || {}).textContent === (now.querySelector('.dlg-name') || {}).textContent;
      dlgFlash(cur, same ? 'spk-same' : 'spk-enter', 900);
      dlgType(cur, D);
    }
    var tb = $('topbar'), off = tb ? tb.getBoundingClientRect().bottom : 0, target = cur;
    if (!target) {      // 대화가 끝나면 그 자리에 이어지는 서술(새로 보인 줄) · 물음 · 선택이 온다
      for (var x = now ? now.nextElementSibling : null; x && !target; x = x.nextElementSibling) if (x.classList.contains('line') && !x.hasAttribute('hidden')) target = x;
      if (!target) { var host = box, card = box.closest('.card'); while (host.parentNode && host.parentNode !== card) host = host.parentNode;
        for (var y = host.nextElementSibling; y && !target; y = y.nextElementSibling) if (y.offsetParent) target = y; }
      target = target || now || box;
    }
    var tr = target.getBoundingClientRect();      // 말하는 자리를 같은 높이에 두어, 끝난 말이 위 기록으로 밀려 올라가게(화면 아래로 넘치면 보이게까지 올린다)
    var want = Math.max(off + 8, Math.min(y0, window.innerHeight - Math.min(tr.height, window.innerHeight * 0.6) - 16));
    var dy = tr.top - want;
    if (Math.abs(dy) > 2) dlgScrollBy(dy);
    if (done) {      // 키보드 사용자: 이어지는 첫 단추로
      var card2 = box.closest('.card'), b = card2 && Array.prototype.filter.call(card2.querySelectorAll('.actions button:not([disabled]), button.choice:not([disabled])'), function (x) { return x.offsetParent; })[0];
      if (b && document.activeElement && box.contains(document.activeElement)) try { b.focus({ preventScroll: true }); } catch (e) { /* 표시 보조 */ }
    } else {
      var nb = box.querySelector('.dlg-next'); if (nb && document.activeElement && box.contains(document.activeElement)) try { nb.focus({ preventScroll: true }); } catch (e) { /* 표시 보조 */ }
    }
  }
  var dlgScrollRun = 0;
  function dlgScrollBy(dy) {      // 화면 옮김: 짧게 미끄러지듯(브라우저의 smooth 가 꺼져 있어도 같게). 움직임 줄이기는 바로. 끝에는 반드시 목표 위치
    var run = ++dlgScrollRun, y0 = window.scrollY, y1 = Math.max(0, y0 + dy), t0 = null, DUR = 340;
    function fin() { if (run === dlgScrollRun) window.scrollTo(0, y1); }
    if (reducedMotion()) { fin(); return; }
    function step(ts) {
      if (run !== dlgScrollRun) return;
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / DUR), e = 1 - Math.pow(1 - k, 3);
      window.scrollTo(0, y0 + (y1 - y0) * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(fin, DUR + 120);
  }
  function dlgAfterRender() {      // render() 끝: 장식(이름 링크)이 붙은 뒤 지금 말에 글자 찍힘을 건다
    Array.prototype.forEach.call(stage.querySelectorAll('.dialogue.dlg-live'), function (box) {
      var D = box._dlg; if (!D) return;
      dlgGate(box, D.st.step < D.steps.length);
      var cur = box.querySelector('.line.is-now'); if (cur) dlgTypeWhenReady(cur, D);
    });
  }
  function renderPart(v) {
    var p = v.part, kids = [];
    if (!(p.kind === 'report' && p.title && p.title === p.label)) kids.push(h('div', { class: 'chip chip-' + p.kind }, [p.label || '']));      // LATEGAME L2: 보고 비트는 제목과 같은 칩을 되풀이하지 않는다
    if (p.title) kids.push(h('h2', { class: 'title ' + (p.kind === 'news' || p.kind === 'act' ? 'serif' : ''), text: p.title }));
    var pfig = illFig(ILL && v.card ? ILL.forPart(v.card.id, p, v.partIndex) : null, 'stage');      // S01-ILL-R5-MAINLINE: 카드·쪽 머리 삽화(제목 아래)
    if (pfig) kids.push(pfig);
    if (p.kind === 'news') {
      kids = kids.concat(paras(p.lead || [], 'lead serif'));
      detailToggle(kids, p, 'serif');
    } else if (p.kind === 'internal') {
      if (p.intro && p.intro.length) kids = kids.concat(paras(p.intro, 'lead'));      // 보고 앞 소개 문장 (승인 원고)
      kids.push(h('p', { class: 'meta' }, ['발신: ' + p.from + ' / 수신: ' + p.to]));
      kids.push(h('div', { class: 'memo' }, paras(p.items)));
      detailToggle(kids, p);
      if (p.after && p.after.length) kids = kids.concat(paras(p.after, 'lead'));      // 보고 뒤 공통 서술 (승인 원고)
    } else if (p.kind === 'order') {
      var memo = h('div', { class: 'memo order' + (p.seal ? ' has-seal' : '') }, handSign(paras(p.lead), signPending(p)));
      if (p.seal) { var sl = SIGN.seal(h); if (!inkFresh(v)) sl.classList.add('is-set'); memo.appendChild(sl); }
      kids.push(memo);      // S01-HANDWRITING-01: 서명 줄의 이름만 필기체
      detailToggle(kids, p);
      if (p.after && p.after.length) kids = kids.concat(paras(p.after, 'lead'));      // H13-R2 QA10: 명령 뒤 공통 장면(승인 원고)은 접힌 상세 밖 본문에 보인다
    } else if (p.kind === 'scene') {
      if (p.sign) kids.push(signSlip(v));
      if (p.note && p.note.length) kids.push(h('div', { class: 'note' }, handQuote(paras(p.note), true)));      // S01-HANDWRITING-01: 적은 글 인용만
      if (p.dialogue && p.dialogue.length) kids.push(dialogueBlock(p.dialogue, 'dialogue'));
      detailToggle(kids, p);
    } else if (p.kind === 'letter') {
      kids.push(h('div', { class: 'letter' }, paras(p.lines).concat([h('p', { class: 'sign', text: p.sign })])));
    } else if (p.kind === 'feedback') {
      if (p.lines && p.lines.length) kids.push(h('div', { class: 'feedback' }, handQuote(paras(p.lines), true)));      // S01-HANDWRITING-01: 적은 글 인용만      // H4-C: X00-G03-U03 승인 삭제 뒤 조건 문장이 없는 화면에서 빈 상자를 그리지 않는다
      if (p.sign) kids.push(signSlip(v));
      detailToggle(kids, p, '', p.detailLabel || '비용 보기', '접기');
    } else if (p.kind === 'report') {      // LATEGAME L2: X-01 「그날 밤의 보고」 — 시각 칩 · 서술 · 「들어온 말 / 확인된 것 / 아직 모르는 것」 (표시 전용)
      if (p.time && p.time !== p.label) kids.push(h('p', { class: 'beat-time', text: p.time }));      // 칩과 같은 말이면 되풀이하지 않는다
      if (p.lines && p.lines.length) kids.push(h('div', { class: 'report-lines' }, paras(p.lines, 'lead')));
      if (p.rows && p.rows.length) {
        var dl = h('dl', { class: 'report-rows', 'aria-label': (p.title || p.label || '보고') + ' — 보고 내용' });
        p.rows.forEach(function (r) {
          var v = typeof r.v === 'string' ? r.v : (r.v || []).map(function (x) { return typeof x === 'string' ? x : x.text; }).join(' ');
          if (!v) return;
          dl.appendChild(h('div', { class: 'report-row' }, [h('dt', { text: r.k }), h('dd', { text: v })]));
        });
        kids.push(dl);
      }
    } else if (p.kind === 'act') {      // CORE-FUN-01: 막 표제 카드 — 상황 · 이 막의 물음 · 곁에 있는 사람들 (표시 전용)
      if (p.note && p.note.length) kids.push(h('div', { class: 'act-note' }, paras(p.note, 'lead serif')));
      if (p.sign && !p.sign.blank) kids.push(signSlip(v));      // 1막: 출고전표의 서명
      if (p.question) kids.push(h('div', { class: 'act-q' }, [h('span', { class: 'act-q-label', text: '이 막의 물음' }), h('p', { class: 'serif', text: p.question }), p.sign && p.sign.blank ? signSlip(v) : null]));      // 4막: 물음 아래 빈 서명란
      if (p.lines && p.lines.length) kids.push(h('div', { class: 'act-people', role: 'group', 'aria-label': '곁에 있는 사람들' }, [h('h4', { text: '곁에 있는 사람들' }),
        h('ul', null, p.lines.map(function (t) { return h('li', { text: typeof t === 'string' ? t : t.text }); }))]));
    } else if (p.kind === 'tutorial') {
      kids.push(h('div', { class: 'tutorial' }, paras(p.lines)));
    } else if (p.kind === 'notebook') {      // 수첩 쪽: 구획형(당면 위협 / 다가오는 문제 / 기억할 사실). 이 쪽이 공개될 때 수첩 패널에도 올라간다
      kids.push(h('div', { class: 'nb-page', id: 'nb-page' }, (p.sections || []).map(function (sec) {
        return h('div', { class: 'nb-block' }, [h('h4', { text: sec.title }), h('p', { text: sec.text })]);
      })));
    }
    if (p.showOps || p.showNotes) {      // X-00 화면 1: 지금 상태 요약 (진행 중 공작은 결행하면 효과가 없다)
      var xb = h('div', { class: 'info judge', id: 'declare-summary' });
      if (p.showOps) {      // AUDIT-01 후속 R1: 준비 상태를 한눈에 (js/readiness.js, 읽기 전용)
        if (window.CoupReadiness) { xb.appendChild(h('h4', { text: '결행 전 상황' })); xb.appendChild(window.CoupReadiness.view(h, window.CoupReadiness.data(engine), { noRunning: true })); }
        xb.appendChild(h('h4', { text: '진행 중인 공작 (효과 없음)' }));
        xb.appendChild(h('ul', null, v.ongoingOps.length ? v.ongoingOps.map(function (o) { return h('li', { text: o.name }); }) : [h('li', { text: '없음' })]));
      }
      if (p.showNotes) {
        var recent = v.notebookTop.known.concat(v.notebookTop.unknown.filter(function (t) { return v.notebookTop.known.indexOf(t) < 0; }));      // 기존 두 목록 각 최근 5줄을 하나의 읽기 전용 목록으로 (정보 범위·원천 불변)
        xb.appendChild(h('details', { class: 'rd-recent' }, [h('summary', { text: '최근 기록' }), h('ul', { id: 'declare-recent' }, recent.map(function (t) { return h('li', { text: t }); }))]));
      }
      kids.push(xb);
    }
    if (p.unlock) kids.push(h('div', { class: 'info unlock' }, [h('h4', { text: p.unlock.title }), h('ul', null, p.unlock.items.map(function (t) { return h('li', { text: t }); }))]));      // 해금 안내 (승인 원고 B-018·B-023)
    if (p.panel && p.panel.length) {       // 판단 패널 (D-806): 현재 상태에서 자동 구성된 줄만. 진행 중 공작은 엔진 상태에서
      var pb = h('div', { class: 'info judge', id: 'judge-panel' });
      p.panel.forEach(function (g) {
        if (!g.lines.length) return;
        pb.appendChild(h('h4', { text: g.title })); pb.appendChild(h('ul', null, g.lines.map(function (t) { return h('li', { text: typeof t === 'string' ? t : t.text }); })));
      });
      pb.appendChild(h('h4', { text: '진행 중인 공작' }));
      pb.appendChild(h('ul', null, v.ongoingOps.length ? v.ongoingOps.map(function (o) { return h('li', { text: o.name + ' — ' + E.timeLabel(o.endDay) + '에 끝난다. 그 전에 결행하면 효과가 없다.' }); }) : [h('li', { text: '없음' })]));
      kids.push(pb);
    }
    if (p.banner) kids.unshift(h('div', { class: 'banner plan', text: p.banner }));      // X-01: 계획 표시 띠 (각 세력의 실제 행동은 보이지 않는다)
    if (p.footnote) kids.push(h('p', { class: 'hint footnote', text: p.footnote }));
    if (p.devNote && DEBUG) kids.push(h('p', { class: 'devnote', text: p.devNote }));
    return kids;
  }

  function renderChoice(v, kids, actions) {
    var ch = v.part.choice;
    if (ch.info) {
      var box = h('div', { class: 'info' });
      if (ch.info.known.length) { box.appendChild(h('h4', { text: '아는 것' })); box.appendChild(h('ul', null, ch.info.known.map(function (t) { return h('li', { text: typeof t === 'string' ? t : t.text }); }))); }
      if (ch.info.unknown.length) { box.appendChild(h('h4', { text: '모르는 것' })); box.appendChild(h('ul', null, ch.info.unknown.map(function (t) { return h('li', { text: typeof t === 'string' ? t : t.text }); }))); }
      kids.push(box);
    }
    kids.push(h('p', { class: 'prompt', text: ch.prompt }));
    ch.options.forEach(function (o) {
      var inner = [h('span', { class: 'ch-label', text: o.label })];
      if (o.desc) inner.push(h('small', { class: 'ch-desc', text: o.desc }));       // 선택 설명 (승인 원고)
      if (o.record && !o.hideRecord) inner.push(h('small', { class: 'ch-record', text: '남는 기록: ' + o.record }));      // 삭제 승인된 기록은 표시하지 않는다 (내부 기록은 보존)
      if (o.disabled) inner.push(h('small', { class: 'ch-reason', text: '지금은 고를 수 없음 — ' + o.reason }));      // UQA29: 이유 문안은 그대로, 고를 수 없는 상태를 먼저 말한다
      actions.appendChild(h('button', { class: 'choice' + (o.disabled ? ' is-disabled' : ' is-open'), 'data-choice': o.value, disabled: !!o.disabled,
        'aria-disabled': o.disabled ? 'true' : null,
        onclick: function (ev) { if (inputGuarded(ev)) return; pickChoice(v.card.id, o.value); } }, inner));
    });
  }
  /* H13-NARR-RECONFIRM-01: 서사 재확인. 원고(option.reconfirm)가 있는 선택지는 고르면 곧바로 적용하지 않고, 등장인물의 장면을 먼저 보인다.
   * 「그래도 고르기」만 엔진 choose 를 부른다. 「되돌아가기」는 화면 상태만 지운다 — 엔진 상태·기록·시간·저장은 선택 전 그대로다.
   * pendingRc 는 화면 상태일 뿐 저장하지 않는다(새로고침·불러오기·카드 전환 때 사라지고 선택지가 다시 보인다) */
  var pendingRc = null;
  /* UX-FIX P-3: 「다음」을 빠르게 두 번 눌러 새로 뜬 선택지가 보기도 전에 확정되지 않게, 선택지(또는 서사 재확인)가 나타난 직후 0.45초 동안은 사람이 누른 입력만 무시한다.
   * 화면 상태일 뿐 엔진·저장·선택 규칙은 바꾸지 않는다. 프로그램이 보내는 클릭(시험·자동 진행)은 사람의 연타가 아니므로 막지 않는다 */
  var INPUT_GUARD_MS = 450, inputGuardUntil = 0;
  function armInputGuard() { inputGuardUntil = Date.now() + INPUT_GUARD_MS; }
  function inputGuarded(ev) { return !!(ev && ev.isTrusted && Date.now() < inputGuardUntil); }
  function pickChoice(cardId, value) {
    var rc = engine.reconfirmView ? engine.reconfirmView(cardId, value) : null;
    if (signWriting) return;      // S01-HANDWRITING-01: 서명을 써 넣는 중에는 다시 누르지 않는다
    if (!rc && cardId === FLOW.declareCard && value === PRES.sign.value) { pendingRc = null; writeSignThen(function () { engine.choose(cardId, value); }); return; }      // S01-HANDWRITING-01: 서명란에 이름이 써진 뒤 결행 선언(엔진 절차·결과 불변)
    if (!rc) { pendingRc = null; engine.choose(cardId, value); return; }
    pendingRc = { cardId: cardId, value: value }; armInputGuard(); render(); focusReconfirm();
  }
  function rcCurrent() {      // 지금 화면에 이어서 보일 수 있는 재확인인가 (카드·선택 상태가 바뀌었으면 버린다)
    if (!pendingRc) return null;
    var rc = engine.reconfirmView(pendingRc.cardId, pendingRc.value);
    if (!rc) pendingRc = null;
    return rc;
  }
  function focusReconfirm() {      // 장면 첫머리로 초점. 고정 상단 바에 가리거나 화면 아래에 있으면 첫머리가 보이게 옮긴다
    var r = $('reconfirm'); if (!r) return;
    try {
      r.focus({ preventScroll: true });
      var tb = $('topbar'), off = tb ? tb.getBoundingClientRect().height : 0, top = r.getBoundingClientRect().top;
      if (top < off || top > window.innerHeight * 0.6) window.scrollTo(0, Math.max(0, top + window.scrollY - off - 8));
    } catch (e) { /* 표시 보조 — 실패해도 진행에 영향 없음 */ }
  }
  function renderReconfirm(v, rc, kids, actions) {
    var body = [h('p', { class: 'prompt', text: v.part.choice.prompt })];
    if (rc.go !== rc.label) body.push(h('p', { class: 'rc-picked', text: rc.label }));      // 「그래도 고르기」 문구가 고른 말과 같으면 위에 한 번 더 쓰지 않는다(중복 표시 방지)
    if (rc.title) body.push(h('h3', { class: 'rc-title', text: rc.title }));
    body.push(dialogueBlock(rc.lines, 'dialogue rc-dialogue'));
    kids.push(h('div', { class: 'reconfirm', id: 'reconfirm', role: 'group', tabindex: '-1', 'aria-label': v.part.choice.prompt }, body));
    actions.appendChild(h('button', { class: 'choice is-open rc-go', id: 'btn-rc-go', type: 'button', onclick: function (ev) {
      if (inputGuarded(ev)) return;
      var p = pendingRc; pendingRc = null; if (p) engine.choose(p.cardId, p.value); } }, [h('span', { class: 'ch-label', text: rc.go })]));
    actions.appendChild(h('button', { class: 'choice is-open rc-back', id: 'btn-rc-back', type: 'button', onclick: function () {
      var val = pendingRc && pendingRc.value; pendingRc = null; render();
      var b = stage.querySelector('button.choice[data-choice="' + String(val).replace(/"/g, '') + '"]'); if (b) try {
        b.focus({ preventScroll: true });      // H13-NARR-RECONFIRM-01 R2 D-2: 고정 상단 바에 가리지 않게 질문 줄부터 보이도록 옮긴다(focusReconfirm 과 같은 보정)
        var tb = $('topbar'), off = tb ? tb.getBoundingClientRect().height : 0, card = b.closest('.card'),
            head = (card && card.querySelector('.prompt')) || stage.querySelector('button.choice[data-choice]') || b;
        if (head.getBoundingClientRect().top < off || b.getBoundingClientRect().bottom > window.innerHeight) window.scrollTo(0, Math.max(0, head.getBoundingClientRect().top + window.scrollY - off - 8));
      } catch (e) { /* 표시 보조 */ } } }, [h('span', { class: 'ch-label', text: rc.back })]));
  }

  var showRecord = false;
  /* [처음부터] · [선택 기록 보기] — 선택 목록(태그). RC 원장은 개발자 모드(?debug=1)에서만 */
  function endActions(kids, hideRestart) {      // UX-FIX P-8: 3부작 영역(같은 동작의 다시 시작 단추가 이미 있다)이 보일 때는 하단 대형 [처음부터]를 화면에서 숨긴다(요소·동작은 그대로)
    kids.push(h('div', { class: 'actions' }, [
      h('button', { class: 'primary', id: 'btn-restart', hidden: !!hideRestart, onclick: restart }, ['처음부터']),
      h('button', { class: 'secondary', id: 'btn-record', 'aria-expanded': String(showRecord), onclick: function () { showRecord = !showRecord; render(); } }, [showRecord ? '선택 기록 닫기' : '선택 기록 보기'])
    ]));
    if (showRecord) {
      var sum = engine.choiceSummary();
      kids.push(h('div', { class: 'info', id: 'record-view' }, [h('h4', { text: '이 판의 선택 기록' }),
        h('ul', { id: 'choice-summary' }, sum.map(function (c) { return h('li', { text: (PRES.plainRecord ? '' : c.id + ' · ') + c.label }); }))]));
      if (DEBUG) kids.push(h('div', { class: 'info', id: 'rc-view' }, [h('h4', { text: '(개발자) RC 원장' }),
        h('ul', null, engine.s.rc.map(function (r) { return h('li', { text: r.id + ' · 보유 ' + r.holders.join(',') + ' · ' + r.nature }); }))]));
    }
  }
  /* LATEGAME L2: X-01 수첩·집 결심의 기록 문장. 표시 전용 — 상태를 읽기만 한다. 선택이 없으면(이전 저장판 포함) 빈 목록 = 블록을 그리지 않는다 */
  function lastPageLines(s) {
    var sn = s.executed && s.executed.snapshot;
    return PRES.lastPage ? PRES.lastPage(s.tags, sn, sn ? E.timeLabel(sn.createdAt.dayValue) : '') : [];
  }
  function renderResultCard(v) {
    var s = engine.s, ex = s.executed, r = ex && ex.result, kids = [];
    if (DEBUG) kids.push(h('div', { class: 'proto-banner', id: 'result-banner', text: E.PROTO_BANNER }));
    kids.push(h('p', { class: 'cardmeta', text: E.timeLabel(s.day) + ' · 결행 선언 뒤' }));
    var dv = E.resultDisplay(ex);      // 표시 전용: 결과 라벨 + Run Result 병기, 시연/정식 구분 (정식 결과가 공급되지 않으면 정식으로 확정 표시하지 않는다)
    kids.push(h('div', { class: 'chip chip-boundary' }, [dv.kind !== 'PENDING' ? (DEBUG && dv.tag ? '결과 · ' + dv.tag : '결과') : '판정 대기']));      // MVP-R3: 정식 결과만 있어도 '결과'
    kids.push(h('h2', { class: 'title', id: 'result-title', text: dv.label }));
    if (dv.runResultLabel) kids.push(h('p', { class: 'hint', id: 'result-run', text: '결과: ' + dv.runResultLabel }));
    var rfig = illFig(ILL && ILL.forResult(ex), 'stage'); if (rfig) kids.push(rfig);      // S01-ILL-R5-MAINLINE: 결과별 결말 삽화
    if (r && DEBUG) {      // 내부 진단(판정 근거·강제 결과)은 개발 모드에서만 보인다
      var b = r.basis;
      kids.push(h('p', { class: 'hint', id: 'result-basis', text: '판정 근거: 수도 수비전력 준비 ' + (b.capitalGarrisonReady ? '있음' : '없음') + ' · 시청 앞 광장 ' + (b.plazaOccupied ? '사람이 모여 있음' : '비어 있음') + ' · 국영방송·통신망 준비 ' + (b.broadcastReady ? '있음' : '없음') + (r.forced ? ' · (개발자 강제 결과)' : '') }));
    }
    var awNodes = handQuote(paras(dv.afterword, 'lead serif'), true),      /* S01-HANDWRITING-01: 적은 글 인용만 필기체 */ common = DATA.officialAfterword && DATA.officialAfterword.common;      // LATEGAME L2: 공통 맺음 문단만 구분 표시(문장·순서 불변)
    awNodes.forEach(function (n) { if (common && n.textContent === common) n.className += ' closing'; });
    kids.push(h('div', { class: 'afterword', id: 'afterword', role: 'group', 'aria-label': '후일담' }, sealLedger(awNodes).concat(dv.afterword && dv.afterword.length ? [signCoda(false)] : [])));      // S01-SIGNATURE-IMPACT-01 R1
    var nl = lastPageLines(s);      // LATEGAME L2: X-01 결심 2회의 서사 기록 (결과·후일담 본문과 별개, 결과에 쓰이지 않는다)
    if (nl.length) kids.push(h('div', { class: 'lastpage', id: 'last-page', role: 'group', 'aria-label': '수첩의 마지막 장' }, [h('h4', { text: '수첩의 마지막 장' }), illFig(ILL && ILL.spot('lastPage'), 'stage')].concat(handQuote(paras(nl, 'serif')))));      // S01-HANDWRITING-01: 적은 글(「」 안)만 필기체
    endPeople(kids, s);      // CORE-FUN-01: 「수첩의 마지막 장」 아래 별도 블록 (후일담 본문·위치 불변)
    failRecallBlock(kids);   // H4-QA-FOLLOWUP-01 R1 §3: 실패 결말 회고 「되짚어 본 밤」(실패일 때만, 「그날의 갈림길」 위)
    forkLedger(kids);        // BRANCH-01: 「그날의 갈림길」 — 이 판에서 / 실제 역사에서 (퍼센트 없음)
    kids.push(h('h3', { class: 'endline', text: '한 판이 끝났습니다.' }));
    if (DEBUG) {
      kids.push(h('div', { class: 'info', id: 'fx-menu' }, [h('h4', { text: '(개발자) 결과 fixture 강제' })].concat(['', 'FAIL', 'DUAL', 'SEIZE'].map(function (f) {
        return h('button', { class: 'secondary', 'data-fx': f, onclick: function () { engine.devForceFixture(f || null); } }, [f || '규칙대로']);
      }))));
    }
    recordLastEnding(s);
    if (G.COUP_TRILOGY && G.COUP_TRILOGY.renderEndingBridge) {
      var tb = G.COUP_TRILOGY.renderEndingBridge({ scenarioId: SC.id, state: s, onRestart: restart });
      if (tb) kids.push(tb);
    }
    endActions(kids, !!tb);
    return h('article', { class: 'card boundary result' }, kids);
  }
  /* BRANCH-01 (S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §3.5): 결말 뒤 「그날의 갈림길」. 갈림길마다 이 판의 하루와 실제 역사의 하루를 나란히 놓는다.
   * 준비한 갈림길은 「준비했다」, 준비하지 않은 갈림길은 「그날의 운에 맡겼다」로만 쓴다. 실명·정확한 날짜·확률 수치 없음 */
  function forkLedger(kids) {
    var rows = engine.xfReport ? engine.xfReport() : null; if (!rows) return;
    var body = [h('h4', { text: '그날의 갈림길' })];      // HX-FOLLOWUP-LIT-01 F1(§525·§531-B): 실제 역사 해설 줄과 그 안내문은 공개 화면에서 뺀다(자료는 보존, 개발 모드에서만 표시)
    var none = rows.filter(function (r) { return !r.reached; });      // H4-QA-FOLLOWUP-01 R1 §3: 일어나지 않은 갈림길이 둘 이상이면 같은 문장을 되풀이하지 않고 한 줄로 묶는다(제목 순서 그대로)
    rows.forEach(function (r) {
      if (!r.reached && none.length >= 2) {
        if (r !== none[0]) return;
        body.push(h('div', { class: 'fork fork-none', 'data-fork': none.map(function (q) { return q.id; }).join(' ') }, [
          h('p', { class: 'fork-title', text: none.map(function (q) { return q.title; }).join(' · ') }),
          h('p', { class: 'serif', text: '그날, 이 일들은 일어나지 않은 일이 되었다.' })].concat(DEBUG ? none.map(function (q) { return h('p', { class: 'serif fork-history', text: '(개발) 실제 역사에서 — ' + q.title + ': ' + q.history + ' [' + q.grade + ']' }); }) : [])));
        return;
      }
      body.push(h('div', { class: 'fork' + (r.reached ? (r.ok ? ' fork-ok' : ' fork-no') : ' fork-none'), 'data-fork': r.id }, [
        h('p', { class: 'fork-title', text: r.title + (r.reached ? ' · ' + (r.prepLabel || (r.prepared ? '준비했다' : '그날의 운에 맡겼다')) : '') }),
        h('p', { class: 'serif', text: '이 판에서 — ' + r.run })].concat(DEBUG ? [h('p', { class: 'serif fork-history', text: '(개발) 실제 역사에서 — ' + r.history + ' [' + r.grade + ']' })] : [])));
    });
    kids.push(h('div', { class: 'forkledger', id: 'fork-ledger', role: 'group', 'aria-label': '그날의 갈림길' }, body));
  }
  /* H4-QA-FOLLOWUP-01 R1 §3: 실패 결말 회고. 엔진 failRecall 이 고른 문단만 그린다(없으면 그리지 않는다) */
  function failRecallBlock(kids) {
    var fr = engine.failRecall ? engine.failRecall() : null; if (!fr) return;
    kids.push(h('div', { class: 'endpeople failrecall', id: 'fail-recall', role: 'group', 'aria-label': fr.title }, [h('h4', { text: fr.title }), illFig(ILL && ILL.spot('failRecall'), 'stage')].concat(paras(fr.paras, 'serif'))));
  }
  /* CORE-FUN-01: 결말 「사람들」 — 발렉이 수첩에 적은 줄, 리다, 실제로 만난 로흐·브란트·엘스. 결과와 무관한 같은 문장(기억·문서 층). 줄이 없으면 그리지 않는다 */
  function endPeople(kids, s) {
    var cf = DATA.corefun; if (!cf) return;
    var rows = cf.endingPeople(function (w) { return engine.test(w); }, s);
    if (!rows.length) return;
    kids.push(h('div', { class: 'endpeople', id: 'end-people', role: 'group', 'aria-label': '사람들' }, [h('h4', { text: '사람들' })].concat(rows.map(function (r) {
      return handQuote([h('p', { class: 'serif', 'data-person': r.id, text: r.text })], true)[0]; }))));      // S01-HANDWRITING-01
  }
  function renderEndCard(v) {
    var s = engine.s, kids = [];
    if (DEBUG) kids.push(h('div', { class: 'proto-banner', id: 'result-banner', text: '(개발) 결행하지 않은 종료 — PROTOTYPE_ONLY 후일담' }));
    kids.push(h('p', { class: 'cardmeta', text: E.timeLabel(s.day) }));
    kids.push(h('div', { class: 'chip chip-boundary' }, [DEBUG ? v.card.chip : '결행하지 않고 종료']));
    kids.push(h('h2', { class: 'title', text: PRES.noexecTitle }));
    var efig = illFig(ILL && ILL.spot('noexec'), 'stage'); if (efig) kids.push(efig);      // S01-ILL-R5-MAINLINE
    kids.push(h('div', { class: 'afterword', id: 'afterword' }, handQuote(paras(s.endAfterword || [], 'lead serif'), true).concat([signCoda(true)])));      // S01-HANDWRITING-01
    endPeople(kids, s);      // CORE-FUN-01: 후일담 아래 별도 블록 (후일담 본문 불변)
    kids.push(h('h3', { class: 'endline', text: '한 판이 끝났습니다.' }));
    recordLastEnding(s);
    if (G.COUP_TRILOGY && G.COUP_TRILOGY.renderEndingBridge) {
      var tbNoexec = G.COUP_TRILOGY.renderEndingBridge({ scenarioId: SC.id, endingId: 'X-END-NOEXEC', state: s, onRestart: restart });
      if (tbNoexec) kids.push(tbNoexec);
    }
    endActions(kids, !!tbNoexec);
    return h('article', { class: 'card boundary result' }, kids);
  }

  /* ---------- 같은 시간대 정보 재열람 (공통 UX; 엔진 기록 s.pages 를 읽기만 한다 — 시간·선택·자원·사건 불변) ---------- */
  var reviewIdx = null;                    // null = 지금 화면(live). 숫자 = 지난 쪽을 다시 보는 중 (UI 상태일 뿐, 엔진 상태 아님)
  function reviewBar(rv, idx) {
    var live = idx >= rv.live;      // UX-FIX M-1: 지금 읽는 화면에서는 꺼진 [다음 정보 ▶]와 쪽수를 숨기고 [◀ 이전 정보]만 둔다. 지난 정보를 다시 볼 때만 전체 탐색 바를 보인다(요소는 그대로 두고 화면에서만 숨김)
    return h('nav', { class: 'reviewbar' + (live ? ' is-live' : ''), id: 'reviewbar', 'aria-label': '이 시점의 정보 다시 보기' }, [
      h('button', { class: 'rv-btn', id: 'btn-review-prev', type: 'button', disabled: idx <= 0, onclick: function () { reviewGo(-1); } }, ['◀ 이전 정보']),
      h('span', { class: 'rv-pos', id: 'review-pos', hidden: live, text: (idx + 1) + ' / ' + rv.pages.length + ' · ' + rv.pages[idx].label }),
      h('button', { class: 'rv-btn', id: 'btn-review-next', type: 'button', hidden: live, disabled: idx >= rv.pages.length - 1, onclick: function () { reviewGo(1); } }, ['다음 정보 ▶'])
    ]);
  }
  function reviewGo(delta) {
    var rv = engine.reviewPages(); if (rv.live < 0) return;
    var idx = reviewIdx === null ? rv.live : reviewIdx;
    idx = Math.max(0, Math.min(rv.live, idx + delta));
    reviewIdx = idx === rv.live ? null : idx;
    detailOpen = false; render();
    if (stage.getBoundingClientRect().top < 0) window.scrollTo(0, Math.max(0, stage.offsetTop - 70));
  }
  function reviewBack() { reviewIdx = null; detailOpen = false; render(); }
  function reviewChoice(ch) {              // 지난 선택 쪽: 눌러 볼 수 없는 읽기 전용 표시 (선택은 이미 적용되어 있다)
    var chosen = engine.s.tags[ch.id];
    return h('div', { class: 'choice-review' }, [h('p', { class: 'prompt', text: ch.prompt })].concat(ch.options.map(function (o) {
      return h('div', { class: 'choice-row' + (o.value === chosen ? ' is-chosen' : '') }, [
        h('span', { class: 'ch-label', text: (o.value === chosen ? '✔ ' : '') + o.label }),
        o.desc ? h('small', { class: 'ch-desc', text: o.desc }) : null,
        o.record && !o.hideRecord ? h('small', { class: 'ch-record', text: '남는 기록: ' + o.record }) : null]);
    })));
  }
  /* ---------- 신문 전용 팝업 (재사용 UI): kind:'news' 쪽은 어떤 카드에서든 화면 중앙의 큰 신문 지면으로 뜬다.
   * 뒤의 게임 화면은 어둡게 가리고, 시계는 AP 정지 상태 그대로다. 발동 조건·카드 데이터는 건드리지 않는다. ---------- */
  function newsBody(p, fig) {      // fig: S01-ILL-R5-MAINLINE 보도 사진(머리기사 아래). 없으면 종전 지면 그대로
    var kids = [
      h('div', { class: 'news-top' }, [h('span', { class: 'news-tag', text: p.label || '신문' }), h('span', { class: 'news-date', text: E.timeLabel(engine.s.day) })])
    ];
    if (p.title) kids.push(h('h1', { class: 'news-headline', text: p.title }));
    if (fig) kids.push(fig);
    kids.push(h('div', { class: 'news-body' }, paras(p.lead || [])));
    if (p.detail && p.detail.length) {
      kids.push(h('button', { class: 'link news-link', 'aria-expanded': String(detailOpen), onclick: function () { detailOpen = !detailOpen; render(); } }, [detailOpen ? '접기' : '자세히 보기']));
      if (detailOpen) kids.push(h('div', { class: 'news-body news-detail' }, paras(p.detail)));
    }
    return kids;
  }
  function newsOverlay(kids) {
    return h('div', { class: 'news-overlay', id: 'news-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': '신문 기사' }, [h('article', { class: 'news-sheet' }, kids)]);
  }

  function renderReview(rv) {
    var idx = reviewIdx, pg = rv.pages[idx], kids = [reviewBar(rv, idx),
      h('div', { class: 'review-banner', id: 'review-banner', role: 'status', text: '지난 정보를 다시 보는 중입니다. 게임 시간·선택·기록은 바뀌지 않습니다.' })];
    if (pg.kind === 'part' && pg.part.kind === 'news') {      // 재열람에서도 같은 신문 팝업
      return newsOverlay([reviewBar(rv, idx), kids[1]].concat(newsBody(pg.part, illFig(ILL && ILL.forPart(pg.cardId, pg.part, pg.partIndex), 'stage')), [h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-review-back', type: 'button', onclick: reviewBack }, ['현재 화면으로 돌아가기'])])]));
    }
    if (pg.kind === 'prologue') {
      var c = DATA.cards[FLOW.startCard];
      kids.push(h('div', { class: 'chip' }, ['프롤로그']), h('h2', { class: 'title', text: c.title }));
      var gfig = illFig(ILL && ILL.spot('start'), 'stage'); if (gfig) kids.push(gfig);      // S01-ILL-R5-MAINLINE
      kids = kids.concat(paras(c.lead, 'lead'), [h('div', { class: 'detail' }, paras(c.detail))]);
    } else {
      kids.push(h('p', { class: 'cardmeta', text: (DEBUG ? pg.cardId + ' · ' : '') + E.timeLabel(pg.day) + ' · 다시 보기' }));
      kids = kids.concat(renderPart({ part: pg.part, card: { id: pg.cardId }, partIndex: pg.partIndex, review: true }));      // S01-ILL-R5-MAINLINE: 다시 보기에도 같은 쪽 삽화
      if (pg.part.choice) kids.push(reviewChoice(pg.part.choice));
    }
    kids.push(h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-review-back', type: 'button', onclick: reviewBack }, ['현재 화면으로 돌아가기'])]));
    return h('article', { class: 'card review', 'data-bold': pg.kind === 'prologue' ? PRES.protagonist.name : false }, kids);
  }

  function renderCard(v) {
    if (v.card.resultCard) return renderResultCard(v);
    if (v.card.endCard) return renderEndCard(v);
    var rv = engine.reviewPages();
    if (reviewIdx !== null && rv.live > 0 && reviewIdx < rv.live) return renderReview(rv);
    reviewIdx = null;
    var kids = [];
    var s = engine.s;
    kids.push(h('p', { class: 'cardmeta', text: DEBUG ? v.card.id + ' · ' + E.timeLabel(s.day) + ' · 자동정지(AP)' : PRES.clockLabel ? PRES.clockLabel(s, E.timeLabel(s.day), v) : E.timeLabel(s.day) }));
    if (v.card.beats) kids.push(h('h2', { class: 'title beat-title', text: '그날 밤의 보고' }));      // H13 QA18 (HISTORY §625): 정본 제목 화면 표시. 접근성 이름(aria-label)은 기존 그대로
    if (v.card.final) {
      kids.push(h('div', { class: 'chip chip-boundary' }, [DEBUG ? (v.card.chip || '완료 경계') : '']));
      kids.push(h('h2', { class: 'title', text: v.card.title }));
      kids = kids.concat(paras(v.card.lead, 'lead'));
      var sum = engine.choiceSummary();
      if (sum.length) {
        kids.push(h('div', { class: 'info' }, [h('h4', { text: '당신의 선택' }),
          h('ul', { id: 'choice-summary' }, sum.map(function (c) { return h('li', { text: c.id + ' · ' + c.label }); }))]));
      }
      var ex = engine.s.executed;
      if (ex) {       // 선언 요약 (Snapshot 내용 중 플레이어가 아는 범위만)
        var sn = ex.snapshot;
        kids.push(h('div', { class: 'info', id: 'declare-result' }, [h('h4', { text: '선언 기록' }), h('ul', null, [
          h('li', { text: '선언 시각: ' + E.timeLabel(sn.createdAt.dayValue) }),
          h('li', { text: '선언 경로: ' + PRES.declareSource.record[sn.declaration.source] }),
          h('li', { text: '발표 명의: ' + PRES.signName[sn.narrativeTags.nameTag] }),
          h('li', { text: '완료된 준비 ' + sn.completedPreparations.length + '건 (진행 중이던 공작은 넘어가지 않았다)' }),
          h('li', { text: '결과: 판정 대기' })
        ])]));
      }
      kids.push(h('div', { class: 'actions' }, [
        h('button', { class: 'primary', id: 'btn-restart', onclick: restart }, ['처음부터 다시 시작'])
      ]));
      kids.push(h('p', { class: 'hint', text: '아직 이용하지 않은 기회가 있으면 뉴스 피드에서 이용할 수 있습니다.' }));
      return h('article', { class: 'card boundary' }, kids);
    }
    var isNews = !!(v.part && v.part.kind === 'news');
    if (rv.pages.length > 1) kids.push(reviewBar(rv, rv.live));        // 지난 쪽이 있으면 [◀ 이전 정보]. 지금 화면에서는 [다음 정보 ▶] 가 꺼져 있다
    kids = kids.concat(isNews ? newsBody(v.part, illFig(ILL && ILL.forPart(v.card.id, v.part, v.partIndex), 'stage')) : renderPart(v));
    var actions = h('div', { class: 'actions' });
    var ch = v.part && v.part.choice;
    var rcv = ch && !v.choiceDone ? rcCurrent() : null;
    if (rcv) {
      renderReconfirm(v, rcv, kids, actions);      // H13-NARR-RECONFIRM-01: 선택 앞의 서사 재확인 (선택지 목록 대신)
    } else if (ch && !v.choiceDone) {
      renderChoice(v, kids, actions);
    } else if (!v.isLast) {
      actions.appendChild(h('button', { class: 'primary', id: 'btn-next', onclick: function () { engine.nextPart(); } }, ['다음']));
    } else if (v.card.tutorial) {
      actions.appendChild(h('button', { class: 'primary', id: 'btn-close', onclick: function () { engine.closeCard(); } }, [v.card.closeLabel || '확인']));      // H13-QA-UI: 일반 UI 안내 패널(튜토리얼) 닫기 버튼 기본 문구를 「확인」으로 통일 (T-PE·T-OC; T-SB 는 원래 closeLabel '확인')
      actions.appendChild(h('button', { class: 'secondary', id: 'btn-hide', onclick: function () { engine.dismissTutorial(); } }, ['다시 보지 않기']));
    } else {
      actions.appendChild(h('button', { class: 'primary', id: 'btn-close', onclick: function () { engine.closeCard(); } }, [engine.resumeHeld() ? '닫기 (시간 정지 유지)' : (v.card.closeLabel || '닫고 시간 재개')]));
    }
    if (v.card && v.card.id === FLOW.declareCard) {
      kids.push(h('p', { class: 'hint declare-nosave-note', id: 'declare-nosave-note', text: '결행 선언 이후의 진행은 저장되지 않으며, 창을 닫거나 새로고침하면 마지막 저장 시점으로 돌아갑니다.' }));
    }
    kids.push(actions);
    if (v.card.beats) {      // LATEGAME L2: 결행 보고 비트 진행 표시 (점 표시 + 읽기용 문구). 장식 점은 보조기기에 읽히지 않는다
      kids.push(h('div', { class: 'beat-progress', role: 'status', 'aria-label': '그날 밤의 보고 ' + (v.partIndex + 1) + ' / ' + v.partCount },
        Array.apply(null, { length: v.partCount }).map(function (_, i) { return h('span', { class: 'beat-dot' + (i < v.partIndex ? ' past' : i === v.partIndex ? ' now' : ''), 'aria-hidden': 'true' }); })
          .concat([h('span', { class: 'beat-count', 'aria-hidden': 'true', text: (v.partIndex + 1) + ' / ' + v.partCount })])));
    } else if (v.partCount > 1 && !(isNews && rv.pages.length > 1)) kids.push(h('p', { class: 'hint', text: (v.partIndex + 1) + ' / ' + v.partCount }));      // 신문 팝업은 재열람 바의 위치 표시가 있으면 쪽 수 표시를 따로 두지 않는다
    if (isNews) return newsOverlay(kids.slice(1));                    // cardmeta(카드 번호) 줄은 신문 지면에 넣지 않는다
    return h('article', { class: 'card' + (v.card.beats ? ' beat' : ''), tabindex: v.card.beats ? '-1' : null, 'aria-label': v.card.beats ? '그날 밤의 보고' : null }, kids);
  }

  function renderIdle() {
    var s = engine.s;
    return h('article', { class: 'card idle' }, [
      h('p', { class: 'idle-main', text: s.userPaused ? '시간이 정지되어 있습니다.' : '시간이 흐르고 있습니다.' }),
      h('p', { class: 'hint', text: s.userPaused ? '▶ 재개를 누르면 이어집니다.' : '사건이 생기면 자동으로 멈춥니다. 일반 뉴스는 오른쪽(모바일은 아래) 피드에 쌓입니다.' })
    ]);
  }

  /* ---------- 사이드: 뉴스 피드 · 수첩 · 영향력 · 세 패널 · 결행 ---------- */
  function renderFeed() {
    var s = engine.s, box = $('feed');
    box.textContent = '';
    var unread = s.feed.filter(function (f) { return !f.read; }).length;
    $('feed-count').textContent = unread ? unread + ' 새 소식' : '';
    if (!s.feed.length) { box.appendChild(h('p', { class: 'empty', text: '아직 소식이 없습니다.' })); return; }
    var finished = gameFinished(s) || !!s.executed, doneText = s.executed ? '이용하지 않음 · 결행 이후에는 이용할 수 없습니다' : '이용하지 않음 · 한 판이 끝났습니다';
    s.feed.forEach(function (f) {
      var body = [
        h('div', { class: 'feed-top' }, [h('span', { class: 'chip chip-small', text: f.kind }), h('span', { class: 'when', text: E.timeLabel(f.day) })])
      ];
      if (f.title) body.push(h('p', { class: 'feed-title' }, [h('strong', { text: f.title })]));
      if (f.text) {      // D4: 승인 전문의 문단·대사 줄(\n)은 한 줄씩 문단으로 보인다. 줄바꿈이 없는 기존 소식은 종전과 같은 한 문단
        if (f.text.indexOf('\n') < 0) body.push(h('p', { text: f.text }));
        else paras(f.text.split('\n')).forEach(function (p) { body.push(p); });
      }
      if (f.after && f.after.length) paras(f.after, 'feed-after').forEach(function (p) { body.push(p); });      // H13-R2 QA05: 소식 뒤 발렉의 반응 서술(원문과 구분된 지문)
      /* M4-FB-012: 신문 지면에는 「확인되지 않은 것」 줄을 싣지 않는다(수첩 정보). 다른 소식 종류의 기존 표시는 그대로 */
      if (f.unknown && f.kind !== '신문') body.push(h('p', { class: 'feed-unknown' }, [h('em', { text: '확인되지 않은 것: ' + f.unknown })]));
      if (f.opp) {
        if (f.opp.used) body.push(h('p', { class: 'opp-done', text: '이용함 · 영향력 +' + f.opp.amount }));
        else if (finished) body.push(h('p', { class: 'opp-done', text: doneText }));      // MVP-R2: 결행 이후·종료 뒤에는 이용 버튼을 두지 않는다 (엔진도 거부)
        else body.push(h('div', { class: 'opp' }, [
          h('button', { class: 'oppbtn', 'data-opp': f.opp.cardId, onclick: function (ev) { ev.stopPropagation(); engine.useOpportunity(f.opp.cardId); } },
            [f.opp.label + ' (영향력 +' + f.opp.amount + ')']),
          h('small', { text: f.opp.note })
        ]));
      }
      var isNews = f.kind === '신문';
      var openLabel = { '신문': '기사 펼쳐 보기', '전보': '전보 열어 보기', '내부보고': '보고서 열어 보기' }[f.kind] || '자세히 보기';
      body.splice(1, 0, h('button', { class: 'link feed-open', type: 'button', 'data-open-news': f.id, 'aria-haspopup': 'dialog', onclick: function (ev) { ev.stopPropagation(); engine.markFeedRead(f.id); openFeedNews(f.id, null); } }, [openLabel]));
      box.appendChild(h('li', { class: 'feed-item' + (isNews ? ' is-news' : '') + (f.read ? ' read' : ''), 'data-feed': f.id, 'data-feed-kind': f.kind, onclick: function (ev) {
        if (ev.target.closest && ev.target.closest('.char-link, .oppbtn, .feed-open')) return;        // 인명·용어 링크, 기회 이용 버튼은 각자의 동작만 한다 (상세 열람과 분리)
        engine.markFeedRead(f.id);
        openFeedNews(f.id, null);
      } }, body));
    });
  }
  /* 수첩: 당면 위협 / 주요 일정 / 주요 기록 / 지난 기록 (엔진 notebookView — 읽기 전용 표시 계층). 아는 것·모르는 것 제목과 접두표기는 쓰지 않는다 */
  function renderNotebook() {
    var v = engine.notebookView(), box = $('notebook');
    box.textContent = '';
    initLeftFolds();      // UQA10-R3: 좌측 패널 접이식(넓은 화면 펼침 · 좁은 화면 접힘으로 시작). 내용·표시 조건은 그대로
    if (!v.threat.length && !v.schedule.length && !v.records.length && !v.past.length) { box.appendChild(h('p', { class: 'empty', text: '기록이 없습니다.' })); return; }
    if (v.threat.length) { box.appendChild(h('h4', { text: '당면 위협' })); v.threat.forEach(function (t) { box.appendChild(h('p', { class: 'nb-section', text: t })); }); }
    if (v.schedule.length) { box.appendChild(h('h4', { text: '주요 일정' })); box.appendChild(h('ul', { id: 'nb-dates' }, v.schedule.map(function (t) { return h('li', { text: t }); }))); }
    if (v.records.length) { box.appendChild(h('h4', { text: '주요 기록' })); box.appendChild(h('ul', { id: 'nb-records' }, v.records.map(function (t) { return h('li', { text: t }); }))); }
    if (v.past.length) { box.appendChild(h('h4', { class: 'nb-past-h', text: '지난 기록' })); box.appendChild(h('ul', { id: 'nb-past', class: 'nb-past' }, v.past.map(function (t) { return h('li', { text: t }); }))); }
  }
  /* UQA10-LITERARY-PLACEMENT-01: 독립 일반 문학 「사람들」은 수첩 패널이 아니라 화면 읽기 영역 맨 위(#people-slot, <main> 첫 칸)에 그린다. 수첩 상단≠화면 상단이던 차이만 교정.
     표시 조건(수첩에 기록이 하나라도 있고 공개된 인물이 있을 때)·줄 내용·순서·기본 접힘·펼침 유지는 그대로, 다른 구획은 손대지 않는다 */
  function renderPeople() {
    var slot = $('people-slot'); if (!slot) return;
    var v = engine.notebookView(), ppl = (!v.threat.length && !v.schedule.length && !v.records.length && !v.past.length) ? [] : peopleRows();      // CORE-FUN-01: 공개된 인물만, 표시 전용
    slot.textContent = '';
    slot.hidden = !ppl.length;
    if (!ppl.length) return;
    var fold = h('details', { id: 'nb-people-fold', class: 'nb-fold' }, [
      h('summary', { id: 'nb-people-title', text: '사람들' }),
      h('div', { class: 'nb-sheet' }, [
        h('div', { class: 'nb-sheet-bar' }, [h('strong', { text: '사람들' }), h('button', { type: 'button', class: 'nb-sheet-close', 'aria-label': '사람들 닫기', onclick: function () { fold.open = false; var sm = fold.querySelector('summary'); if (sm) sm.focus(); } }, ['닫기'])]),
        h('ul', { id: 'nb-people', class: 'nb-people' }, ppl.map(function (r) { return h('li', null, [h('b', { text: r.name + ' — ' }), r.text]); }))])]);
    if (nbPeopleOpen) fold.setAttribute('open', '');
    fold.addEventListener('toggle', function () {
      nbPeopleOpen = fold.open;
      if (fold.open) { var nbm = $('nb-main-fold'); if (nbm && nbm.open) nbm.open = false; placeSheet(); fold.classList.add('nb-anim'); setTimeout(function () { fold.classList.remove('nb-anim'); }, 400); }      // UQA10-R4: 사용자가 열 때만 가볍게 펼침(다시 그릴 때는 재생하지 않음)
    });
    if (nbPeopleOpen) placeSheet();
    slot.appendChild(fold);
  }
  /* UQA10-R4: 열린 「사람들」은 본문 흐름 밖의 상위 레이어(고정). 상단 바 바로 아래에서 시작하도록 위치만 잰다(내용·상태 불변) */
  function placeSheet() { var tb = $('topbar'); if (tb) document.documentElement.style.setProperty('--tb-h', Math.round(tb.getBoundingClientRect().bottom) + 'px'); }
  window.addEventListener('resize', function () { var f = $('nb-people-fold'), n = $('nb-main-fold'); if ((f && f.open) || (n && n.open)) placeSheet(); });
  document.addEventListener('keydown', function (e) {      // Esc: 위에 다른 창(인물·소식·확인)이 없을 때만 「사람들」을 닫는다
    if (e.key !== 'Escape' || confirmEl || charEl || feedNewsEl || prologueEl) return;
    var f = $('nb-people-fold'); if (f && f.open) { f.open = false; var sm = f.querySelector('summary'); if (sm) sm.focus(); return; }
    var nb = $('nb-main-fold'); if (nb && nb.open) { nb.open = false; var s2 = nb.querySelector('summary'); if (s2) s2.focus(); }
  });
  var leftFoldsInit = false;
  function initLeftFolds() {
    if (leftFoldsInit) return; leftFoldsInit = true;
    var narrow = !!(window.matchMedia && window.matchMedia('(max-width: 699px)').matches);
    var nbf = $('nb-main-fold'), cl = $('nb-main-close');      // UQA10-R5: 수첩은 열 때 넓은 상위 레이어 — 처음에는 접힌 한 줄(열어 둔 채 본문을 가리지 않는다)
    if (nbf) {
      nbf.addEventListener('toggle', function () {
        if (!nbf.open) return;
        placeSheet(); nbf.classList.add('nb-anim'); setTimeout(function () { nbf.classList.remove('nb-anim'); }, 400);
        var pf = $('nb-people-fold'); if (pf && pf.open) pf.open = false;
      });
      if (cl) cl.addEventListener('click', function () { nbf.open = false; var sm = nbf.querySelector('summary'); if (sm) sm.focus(); });
    }      // 이후 사용자가 바꾼 상태는 다시 그려도 DOM 이 그대로 유지한다
  }
  var nbMainInit = false, nbMainOpen = true;      // 수첩 접이식: 넓은 화면은 펼침, 좁은 화면은 접힘으로 시작하고 사용자가 바꾼 상태를 유지. 저장·상태값 아님
  var nbPeopleOpen = false;     // 다시 그려도 사용자가 펼친 상태를 유지(기본 접힘). 저장·상태값 아님
  /* CORE-FUN-01: 수첩 「사람들」 줄. 실제로 읽은 장면에 나온 인물만(발렉 자신은 수첩에 적은 줄이 있을 때만). 상태를 읽기만 한다 */
  function peopleRows() {
    var cf = DATA.corefun; if (!cf || !engine.s.started) return [];
    return cf.peopleNow(function (w) { return engine.test(w); });
  }

  function renderInfluence() {
    var s = engine.s, box = $('influence');
    var tv = $('top-inf-value'); if (tv) tv.textContent = s.started ? String(s.influence) : '—';      // H13-QA-UI: 상단 바 영향력 상시 표시 (읽기 전용, 값 변경 없음)
    box.textContent = '';
    if (!s.panels[PRES.panels[0].id].open) { box.appendChild(h('p', { class: 'empty', text: '아직 열리지 않았습니다.' })); return; }
    box.appendChild(h('p', { class: 'inf-val' }, [h('strong', { id: 'inf-value', text: String(s.influence) }), ' 영향력']));
    box.appendChild(h('p', { class: 'hint', text: PRES.influenceHint || '시작 ' + CFG.INFLUENCE.start + ' · ' + CFG.INFLUENCE.incomeEveryWeeks + '주마다 +' + CFG.INFLUENCE.incomeAmount + ' · 기회 이용 1회당 +2. 공작을 시작할 때 비용만큼 줄어듭니다.' }));
  }
  /* 진행 중 공작의 남은 일수. 시계 tick 마다 글자만 갱신한다 (버튼 DOM 을 다시 만들지 않아 클릭이 끊기지 않는다) */
  function opProgressText(run) {
    var left = Math.max(0, Math.ceil(run.endDay - engine.s.day - 1e-9));
    if (PRES.opProgress) return PRES.opProgress(left);
    return '진행 중 · ' + E.timeLabel(run.endDay) + ' 완료 예정 (' + left + '일 남음)';
  }
  function renderOpProgress() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-op-progress]'), function (el) {
      var run = engine.s.ops.filter(function (o) { return o.opId === el.getAttribute('data-op-progress'); })[0];
      if (run) el.textContent = opProgressText(run);
    });
  }
  function shortName(pid) { var n = DATA.persons[pid].name.split(' '); return n[n.length - 1]; }      // '상륙여단장 브란트' → '브란트'
  function effectText(op) {
    var e = op.effect, d = (e.delta > 0 ? '+' : '') + e.delta, lb = e.label ? ' · ' + e.label : '';
    if (e.type === 'ACTOR_REL') return DATA.actors[e.actor].name + ' 관계 ' + d + lb;
    if (e.type === 'PERSON_REL') return shortName(e.person) + ' 관계 ' + d + lb + ' (세력 관계와 별도로 기록된다.)';
    if (e.type === 'LIAISON') return shortName(e.person) + '와의 연락 → ' + (e.state === 'ACTIVE' ? '유지' : e.state) + ' (이미 맺은 관계는 그대로)';
    if (e.type === 'INTERNAL_REL') return DATA.internalGroups[e.group].name + ' ' + d + ' (세력이 아닌 내부 조직)';
    if (e.type === 'POL_ENV_AXIS') return DATA.polEnvAxes[e.axis] + ' ' + d;
    return DATA.orgCapAxes[e.axis] + ' ' + d;
  }
  function relRows(map, meta, extra) {
    var lab = engine.s.relLabel;
    return Object.keys(map).map(function (k) {
      var m = meta[k], t = (m.name || k) + ' ' + map[k] + (lab[k] ? ' · ' + lab[k] : '') + (extra && extra(m) ? ' · ' + extra(m) : '');
      return h('li', { 'data-rel': k, text: t });
    });
  }
  function renderPanels() {
    var s = engine.s, box = $('panels');
    box.textContent = '';
    PRES.panels.forEach(function (pn) {
      var pid = pn.id, meta = DATA.panels[pid], pv = engine.panelView(pid);
      var sec = h('div', { class: 'pn ' + (pv.open ? 'open' : 'locked'), 'data-panel': pid });
      var isNew = pv.open && !pnSeen[pid];      // UX-FIX P-4: 새로 열린 공작 탭에 뉴스 피드의 「새 소식」과 같은 성격의 배지를 처음 만질 때까지 둔다
      sec.appendChild(h('h4', null, [meta.name, h('span', { class: 'pn-state', text: pv.open ? ' · 열림' : ' · 잠김' })].concat(isNew ? [h('span', { class: 'pn-new', text: '새 공작' })] : [])));
      if (isNew) sec.classList.add('is-new');
      if (!pv.open) { sec.appendChild(h('p', { class: 'empty', text: '아직 열리지 않았습니다.' })); foldSec(sec, pid); box.appendChild(sec); return; }
      sec.appendChild(h('p', { class: 'hint pn-sum', text: meta.summary }));
      pv.ops.forEach(function (r) {
        var op = r.op, nis = !!op.nis;
        var row = h('div', { class: 'op' + (nis ? ' nis' : '') + ' op-' + r.state, 'data-op': op.id, 'data-state': r.state }, [
          h('div', { class: 'op-name', text: op.name }),
          h('div', { class: 'op-meta', text: nis ? r.start.text : '영향력 ' + op.cost + ' 소모 · ' + op.weeks + '주 소요 — ' + op.map })
        ]);
        if (r.state === 'running') {
          row.appendChild(h('div', { class: 'op-prog', 'data-op-progress': op.id, text: opProgressText(r.run) }));
          row.appendChild(h('div', { class: 'op-meta', text: '완료되기 전에는 아무 효과가 없습니다.' }));
        } else if (r.state === 'done') {
          row.appendChild(h('div', { class: 'op-doneinfo', text: '완료 · 효과: ' + effectText(op) }));
          if (DEBUG && op.replyScene && !DATA.cards[op.replyScene]) row.appendChild(h('div', { class: 'op-meta', text: '회신 장면(' + op.replyScene + ')은 다음 Layer 에서 구현됩니다.' }));
        } else {
          if (!nis && !r.start.ok) row.appendChild(h('div', { class: 'op-why', text: r.start.text || '' }));
          row.appendChild(h('button', { class: 'opbtn', 'data-start': op.id, disabled: !r.start.ok, title: r.start.text || '',
            onclick: function () { engine.startOp(op.id); } }, [nis ? '비활성' : '착수 (영향력 ' + op.cost + ')']));
        }
        sec.appendChild(row);
      });
      var rel = h('div', { class: 'rel' });
      if (pn.kind === 'relations') {
        rel.appendChild(h('h5', { text: PRES.relationTitles.actors }));
        rel.appendChild(h('ul', { id: 'rel-actor' }, relRows(s.actorRel, DATA.actors, function (m) { return m.nis ? m.note : (m.note.indexOf('SB_') === 0 ? '' : m.note); })));
        rel.appendChild(h('h5', { text: PRES.relationTitles.persons }));
        rel.appendChild(h('ul', { id: 'rel-person' }, relRows(s.personRel, DATA.persons, function (m) {
          var lq = s.deploy.liaison[m.id]; return lq && lq !== 'NONE' ? '연락 ' + (lq === 'SILENT' ? '끊김' : '유지') : '';
        })));
        rel.appendChild(h('h5', { text: PRES.relationTitles.internal }));
        rel.appendChild(h('ul', { id: 'rel-internal' }, relRows(s.internalRel, DATA.internalGroups)));
        rel.appendChild(h('p', { class: 'hint', text: PRES.relationTitles.foot }));
      } else if (pn.kind === 'environment') {
        rel.appendChild(h('h5', { text: PRES.environmentTitle }));
        rel.appendChild(h('ul', { id: 'rel-polenv' }, Object.keys(DATA.polEnvAxes).map(function (k) { return h('li', { text: DATA.polEnvAxes[k] + ' ' + s.polEnv.axes[k] }); })));
      } else {
        rel.appendChild(h('h5', { text: PRES.organizationTitle }));
        rel.appendChild(h('ul', { id: 'rel-orgcap' }, Object.keys(DATA.orgCapAxes).map(function (k) { return h('li', { text: DATA.orgCapAxes[k] + ' ' + s.orgCap[k] }); })));
      }
      sec.appendChild(rel);
      if (pn.kind === 'relations' && PRES.contactHint && !s.executeUnlocked) sec.appendChild(h('p', { class: 'hint', text: PRES.contactHint.locked }));
      if (pn.kind === 'relations' && PRES.contactHint && s.executeUnlocked) sec.appendChild(h('p', { class: 'hint', text: PRES.contactHint.unlocked }));
      foldSec(sec, pid);
      box.appendChild(sec);
    });
  }
  /* UQA08-R5: 세 패널 각각의 제목줄이 독립 접기/펴기 단추. 보이는 내용·열림 조건·잠금 표시는 그대로이고, 접으면 그 구획 본문만 가린다(잠금 우회·자동 이동·강조 없음). 상태는 화면 메모리뿐 */
  var pnOpen = {}, pnSeen = {};
  function markPanelSeen(sec, pid) {      // 처음 펼쳐 보거나 그 안의 공작 단추를 누르면 「새 공작」 표시를 거둔다(화면 상태일 뿐)
    if (pnSeen[pid]) return;
    pnSeen[pid] = true; sec.classList.remove('is-new');
    var nb = sec.querySelector('.pn-new'); if (nb) nb.remove();
  }
  function markOpenPanelsSeen() { PRES.panels.forEach(function (pn) { if (engine.panelView(pn.id).open) pnSeen[pn.id] = true; }); }
  function foldSec(sec, pid) {
    var open = pnOpen[pid] == null ? !(window.matchMedia && window.matchMedia('(max-width: 699px)').matches) : pnOpen[pid];
    var head = sec.firstChild, body = h('div', { class: 'pn-body', id: 'pn-body-' + pid });
    while (head.nextSibling) body.appendChild(head.nextSibling);
    body.hidden = !open;
    var btn = h('button', { type: 'button', class: 'pn-head', 'aria-expanded': String(open), 'aria-controls': 'pn-body-' + pid, onclick: function () {
      var o = body.hidden; pnOpen[pid] = o; body.hidden = !o; btn.setAttribute('aria-expanded', String(o));
      markPanelSeen(sec, pid);
    } });
    sec.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('button.opbtn')) markPanelSeen(sec, pid); }, true);
    while (head.firstChild) btn.appendChild(head.firstChild);
    head.appendChild(btn); sec.appendChild(body);
  }
  function renderExecute() {
    var s = engine.s, box = $('execute');
    box.textContent = '';
    /* AUDIT-01 후속 R1: 상단 바를 한 줄로 — 결행 가능·선언 뒤의 긴 안내 단락은 화면에서만 숨기고(읽기 보조에는 남긴다), 그 자리에 「형편」 단추를 둔다 */
    var quiet = !gameFinished(s) && (s.executed || s.executeUnlocked);
    box.appendChild(h('p', { class: quiet ? 'hint sr-only' : 'hint', text: gameFinished(s) && !inReport(s) ? (s.executed ? '결행이 선언되었고 한 판이 끝났습니다.' : '한 판이 끝났습니다. 더 이상 결행할 수 없습니다.') : s.executed ? '결행을 선언했다. 이제 돌이킬 수 없다.' : s.executeUnlocked ? '결행은 언제든 선언할 수 있다. 누른 순간의 형편 그대로 그 밤이 된다.' : '아직 열리지 않았습니다. (결의 전)' }));
    var cd = engine.canDeclare();
    box.appendChild(h('button', { class: 'opbtn exec', id: 'btn-execute', disabled: !cd.ok, title: cd.text || (cd.ok ? '되돌릴 수 없다' : ''),
      onclick: function () { engine.openDeclare('FREE'); } }, s.executed ? ['결행 선언됨'] : cd.ok ? ['결행 선언', h('span', { class: 'exec-warn', text: ' (되돌릴 수 없다)' })] : [s.declare ? '결행 선언 진행 중' : '결행 (잠김)']));
    if (window.CoupReadiness && s.executeUnlocked && !s.executed && !s.declare && !gameFinished(s)) box.appendChild(readyButton());   // 옛 index.html 이 캐시에 남아 모듈이 없으면 단추만 생략
    var x = s.execution;
    if (x.originalDate != null || x.rescheduledDate != null || x.reserved != null || x.status === 'WAITING' || x.status === 'DECLARE_REQUESTED' || x.status === 'DECLARED') {
      var rows = [];
      if (x.originalDate != null) rows.push('원래 날짜: ' + E.timeLabel(x.originalDate) + ' 밤');
      if (x.reserved != null) rows.push('결행 선언 예약: ' + E.timeLabel(x.reserved));
      if (x.rescheduledDate != null) rows.push('다시 잡은 날짜: ' + E.timeLabel(x.rescheduledDate) + ' 밤 (18시)');
      if (x.status === 'WAITING') rows.push('날짜 없음 — 준비 태세만 유지');
      if (x.status === 'DECLARE_REQUESTED') rows.push('결행 선언 화면으로 넘어가는 중');
      if (x.status === 'DECLARED') rows.push('결행 선언됨 (' + PRES.declareSource.status[x.declaredSource] + ')');
      box.appendChild(h('ul', { id: 'exec-state', class: s.executed && !gameFinished(s) ? 'rel sr-only' : 'rel' }, rows.map(function (t) { return h('li', { text: t }); })));
      if (DEBUG) box.appendChild(h('p', { class: 'hint', text: '결과 판정·후일담은 Layer 5-B 에서 구현됩니다.' }));
    }
  }

  /* ---------- 「결행 전 형편」 (AUDIT-01 후속 R1) — 상단 결행 줄의 단추와 그 창. 읽기 전용: 열려 있는 동안 시간은 멈추고, 닫으면 그대로다 ---------- */
  function readyButton() {
    var d = window.CoupReadiness.data(engine);
    return h('button', { type: 'button', class: 'ready-btn', id: 'btn-ready', 'aria-haspopup': 'dialog', title: '결행 전 상황 보기', onclick: openReady }, [
      h('span', { class: 'rb-main' }, ['준비 ', h('strong', { id: 'ready-count', text: d.done + '/' + d.total })]),
      h('span', { class: 'rb-meter', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + (d.total ? Math.round(d.done * 100 / d.total) : 0) + '%' })]),
      d.next ? h('span', { class: 'rb-next', id: 'ready-next', text: d.next.short.name + ' ' + d.next.after }) : null
    ]);
  }
  /* FIX-01: 시간만 흐르는 동안에는 전체를 다시 그리지 않으므로, 단추의 「남은 기간」을 여기서 고쳐 쓴다(글자만 — 초점·누르기는 그대로) */
  var readyKey = null;
  function refreshReady() {
    var b = $('btn-ready'); if (!b) return;
    var key = Math.floor(engine.s.day * 24); if (key === readyKey) return;      // 게임 시각 1시간 단위로만 다시 센다
    readyKey = key;
    var d = window.CoupReadiness.data(engine), nx = $('ready-next');
    $('ready-count').textContent = d.done + '/' + d.total;
    if (!d.next) { if (nx) nx.remove(); return; }
    if (!nx) b.appendChild(nx = h('span', { class: 'rb-next', id: 'ready-next' }));
    var text = d.next.short.name + ' ' + d.next.after;
    if (nx.textContent !== text) nx.textContent = text;
  }
  var readyEl = null;
  function closeReady() {
    if (!readyEl) return;
    readyEl.remove(); readyEl = null; syncScrollLock();
    last = performance.now();
    var b = $('btn-ready'); if (b) b.focus({ preventScroll: true });
  }
  function openReady() {
    if (readyEl || feedNewsEl || prologueEl || charEl || confirmEl || !engine.s.executeUnlocked || engine.s.executed) return;
    var R = window.CoupReadiness, close = h('button', { type: 'button', class: 'primary nb-sheet-close', id: 'btn-ready-close', onclick: closeReady }, ['닫기']);
    readyEl = h('div', { class: 'ready-overlay', id: 'ready-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ready-title',
      onclick: function (ev) { if (ev.target === readyEl) closeReady(); } },
      [h('article', { class: 'ready-card' }, [h('h2', { id: 'ready-title', text: '결행 전 상황' }), R.view(h, R.data(engine)), h('div', { class: 'actions' }, [close])])]);
    document.body.appendChild(readyEl);
    syncScrollLock();
    close.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) {      // Esc 닫기 · Tab 은 창 안(닫기 단추)에 둔다
    if (!readyEl) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeReady(); }
    else if (e.key === 'Tab') { e.preventDefault(); var c = $('btn-ready-close'); if (c) c.focus({ preventScroll: true }); }
  }, true);

  /* ---------- 시간바 ---------- */
  function renderClock() {
    var s = engine.s, t = E.timeParts(s.day);
    var baseLabel = s.started ? E.timeLabel(s.day) : '시작 전';
    clockEl.textContent = s.started && PRES.clockLabel ? PRES.clockLabel(s, baseLabel, engine.currentView()) : baseLabel;
    weekbar.style.width = (s.started ? Math.round(t.frac * 100) : 0) + '%';
    var state;
    if (!s.started) state = '시작 전';
    else if (s.gameOver) state = '이번 판은 끝났습니다. 시간이 정지되었습니다.';
    else if (s.ending) state = '한 판이 끝났습니다. (결행하지 않음)';
    else if (s.executed) state = gameFinished(s) && !inReport(s) ? '한 판이 끝났습니다. (결행 선언)' : '결행의 밤';
    else if (s.ended) state = DEBUG ? '경계에서 정지 (' + CFG.STAGE_LABEL.replace('현재 개발 단계: ', '').replace(' / 시연용', '') + ')' : '한 판이 끝났습니다.';
    else if (s.current) state = '사건이 있어 멈췄습니다 — 사건을 처리하세요';
    else if (s.userPaused) state = '정지됨';
    else state = '진행 중 ' + s.speed + '×';
    $('clock-state').textContent = state;
    $('clock-state').className = 'state ' + (s.current || s.ended ? 'st-auto' : s.userPaused ? 'st-user' : 'st-run') + (state === clockEl.textContent ? ' dup' : '');   /* 시계 문구와 같은 상태 문구는 화면에서만 숨기고 읽기 보조에는 남긴다 */
  }
  function renderControls() {
    var s = engine.s;
    btnPause.disabled = !engine.canRun();
    btnPause.textContent = s.userPaused ? '▶ 재개' : '⏸ 정지';
    Array.prototype.forEach.call(speedBtns.children, function (b) {
      var v = +b.getAttribute('data-speed');
      b.setAttribute('aria-pressed', String(v === s.speed));
      b.disabled = !s.started || gameFinished(s);          // MVP-R2: 한 판이 끝나면 배속도 바꿀 것이 없다
    });
  }

  /* S01-ART-PRESENTATION-02 R1: 삽화 사진 선등장 — 카드·결과·종료 화면의 머리 삽화가 새로 나타나면, 본편 대신 그 삽화를
   * 한 장의 인화 사진(흰 테두리·아래 여백의 손글씨 메모)으로 책상 위에 먼저 내려놓아 혼자 보게 한다.
   * 플레이어가 누르면(또는 Enter·Space·Esc·→) 사진이 테두리를 벗으며 본문 속 제자리로 날아가 붙고, 그 아래 글·버튼이 이어서 떠오른다.
   * (R0 의 '암전→페이드'를 대체: 페이드 강조가 아니라 독립된 사진 → 자연스러운 본편 시작이라는 사용자 의도에 맞춤)
   * 표시 전용: 게임 상태·시간·저장·버튼 동작을 바꾸지 않는다(덮개는 body 에 붙는 장식 층, 끝나면 사라진다).
   * 제외: 신문·피드 문서(지면 안 보도 사진 그대로), 다시 보기, 같은 삽화가 잇따르는 쪽(보고 묶음 등), 수첩 마지막 장 등 카드 안쪽 삽화 */
  var intro = null, introLastIll = null;
  var INTRO_FLY = 620, INTRO_OUT = 520;
  function reducedMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function introReveal() {
    var card = stage.firstElementChild;
    if (card) { card.classList.remove('ill-reveal'); void card.offsetWidth; card.classList.add('ill-reveal'); setTimeout(function () { card.classList.remove('ill-reveal'); }, 1500); }
  }
  function introFinish(quick) {
    var it = intro; if (!it || it.done) return;
    it.done = true; intro = null;
    it.timers.forEach(clearTimeout);
    document.removeEventListener('keydown', it.onKey, true);
    if (it.previousFocus && it.previousFocus.isConnected) {
      try { it.previousFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    var el = it.el, fig = it.fig, print = it.print, img = it.img;
    function unhide() { if (fig) fig.classList.remove('ill-awaiting'); }
    function drop() { unhide(); if (el.parentNode) el.parentNode.removeChild(el); it.after.splice(0).forEach(function (fn) { fn(); }); }      // after: 사진이 제자리에 붙은 뒤의 필기·직인
    var target = (!quick && !it.rm && it.shown && fig && fig.isConnected && stage.contains(fig)) ? fig.querySelector('img') : null;
    var tr = target ? target.getBoundingClientRect() : null;
    if (tr && tr.height < window.innerHeight * 0.8 && (tr.top < 0 || tr.bottom > window.innerHeight)) {      // 모바일 등 삽화 자리가 화면 아래면, 덮개 뒤에서 그 자리가 다 보이게만 내려 둔다(사진이 붙을 곳)
      window.scrollTo({ top: Math.max(0, window.scrollY + (tr.top < 0 ? tr.top - 12 : tr.bottom - window.innerHeight + 16)), behavior: 'instant' });
      tr = target.getBoundingClientRect();
    }
    if (!tr || tr.width < 40 || tr.top < 0 || tr.bottom > window.innerHeight) {      // 제자리가 화면 밖·그림 없음·움직임 줄이기: 사진을 거두고 본편을 바로 보인다
      unhide(); el.classList.add('is-out'); if (!quick) introReveal();
      setTimeout(drop, quick ? 0 : INTRO_OUT + 40); return;
    }
    // FLIP: 기울기·이동을 뺀 인화 속 사진 자리를 재고, 그 자리 → 본문 삽화 자리로 옮긴다
    var keep = print.style.transform;
    print.style.transition = 'none'; print.style.transform = 'none';
    var ir = img.getBoundingClientRect(), pr = print.getBoundingClientRect();
    print.style.transform = keep; void print.offsetWidth; print.style.transition = '';
    var s = tr.width / ir.width;
    print.style.transformOrigin = (ir.left - pr.left) + 'px ' + (ir.top - pr.top) + 'px';
    el.classList.add('is-go');
    print.style.transform = 'translate(' + (tr.left - ir.left) + 'px,' + (tr.top - ir.top) + 'px) scale(' + s + ')';
    setTimeout(introReveal, INTRO_FLY - 260);
    setTimeout(function () { unhide(); el.classList.add('is-landed'); }, INTRO_FLY);
    setTimeout(drop, INTRO_FLY + 200);
  }
  function illIntro(node) {
    var fig = null;
    for (var c = node.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === 'FIGURE' && c.classList.contains('ill-wide')) { fig = c; break; }
    var id = fig ? fig.getAttribute('data-ill') : null;
    if (!id || node.classList.contains('review')) { introLastIll = null; if (intro) introFinish(true); return; }      // 그림 없는 화면으로 넘어가면 남은 사진도 바로 거둔다
    if (id === introLastIll) return;      // 같은 그림이 잇따르면(같은 장면의 다음 쪽) 다시 내놓지 않는다
    introLastIll = id;
    if (intro) introFinish(true);
    var rm = reducedMotion();
    var tEl = node.querySelector('.title');
    var cap = tEl ? (tEl.getAttribute('data-cap') || tEl.textContent || '').trim() : '';
    var img = h('img', { src: fig.querySelector('img').getAttribute('src'), alt: '', width: '1536', height: '864', decoding: 'async' });
    var capNode = null;
    if (cap) {
      var cm = /^쿠오바디스(.*)$/.exec(cap);
      capNode = cm
        ? h('span', { class: 'ill-photo-cap' }, [h('span', { class: 'brand-ku', text: '쿠' }), '오바디스' + cm[1]])
        : h('span', { class: 'ill-photo-cap', text: cap });
    }
    var print = h('div', { class: 'ill-photo-print' }, capNode ? [img, capNode] : [img]);
    var guide = h('button', { class: 'ill-intro-skip', type: 'button', text: '화면을 눌러 계속 ▸' });
    var el = h('div', { class: 'ill-intro', id: 'ill-intro', role: 'dialog', 'aria-modal': 'true', 'aria-label': '삽화 먼저 보기', 'data-ill': id, onclick: function () { introFinish(); } },
      [print, guide]);
    el.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    el.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    var it = intro = { el: el, fig: fig, print: print, img: img, rm: rm, shown: false, done: false, previousFocus: document.activeElement, timers: [], after: [], onKey: function (e) {
      if (e.key === 'Tab') { e.preventDefault(); guide.focus({ preventScroll: true }); return; }
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); introFinish(); }
    } };
    fig.classList.add('ill-awaiting');      // 사진이 날아와 붙기 전까지 본문 속 같은 그림은 비워 둔다(두 장이 겹쳐 보이지 않게)
    document.addEventListener('keydown', it.onKey, true);
    document.body.appendChild(el);
    void el.offsetWidth; el.classList.add('is-dark');
    function show() {
      if (it.shown || it.done) return; it.shown = true;
      el.classList.add('is-shown');
      try { guide.focus({ preventScroll: true }); } catch (e) {}
    }
    if (img.complete && img.naturalWidth) it.timers.push(setTimeout(show, rm ? 0 : 120));
    else { img.onload = show; img.onerror = function () { introFinish(true); }; it.timers.push(setTimeout(function () { if (!it.shown) introFinish(true); }, 4000)); }
  }

  /* UX-FIX M-1: 지금 눌러야 할 진행 버튼(「다음」·「시작한다」·선택지 등)이 화면 아래로 벗어나 있으면 하단에 작은 안내를 띄운다.
   * 표시 전용 — 누르면 그 버튼이 보이게 내려 줄 뿐 아무 선택도 하지 않는다. 팝업·삽화 먼저 보기 중에는 띄우지 않는다 */
  var scrollHintEl = null, scrollHintRaf = 0, scrollHintTarget = null;
  function progressTarget() {
    if (!stage || intro || $('news-overlay') || feedNewsEl || readyEl || prologueEl || charEl || confirmEl) return null;
    var sel = '#btn-next, #btn-close, #btn-start, #btn-rc-go, #btn-restore-recent, .actions button.choice.is-open';
    var list = stage.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) if (!list[i].disabled && !list[i].hidden && list[i].getClientRects().length) return list[i];
    return null;
  }
  function updateScrollHint() {
    scrollHintRaf = 0;
    if (!scrollHintEl) return;
    var t = progressTarget(), show = false;
    if (t) { var r = t.getBoundingClientRect(); show = r.top > window.innerHeight - 6; }
    scrollHintTarget = show ? t : null;
    scrollHintEl.hidden = !show;
  }
  function queueScrollHint() { if (!scrollHintRaf) scrollHintRaf = requestAnimationFrame(updateScrollHint); }
  (function initScrollHint() {
    scrollHintEl = h('button', { type: 'button', class: 'scroll-hint', id: 'scroll-hint', hidden: true, tabindex: '-1', 'aria-hidden': 'true', onclick: function () {
      var t = scrollHintTarget; if (!t || !t.isConnected) return;
      var r = t.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.bottom - window.innerHeight + 96), behavior: 'smooth' });
    } }, ['▼ 아래에서 이어서 진행합니다']);
    document.body.appendChild(scrollHintEl);
    window.addEventListener('scroll', queueScrollHint, { passive: true });
    window.addEventListener('resize', queueScrollHint);
  })();
  function syncScrollLock() { document.body.style.overflow = (prologueEl || charEl || feedNewsEl || confirmEl || readyEl || $('news-overlay') || (G.COUP_MENU && G.COUP_MENU.isOpen && G.COUP_MENU.isOpen())) ? 'hidden' : ''; }   // 팝업·프롤로그가 떠 있는 동안 뒤 화면은 스크롤하지 않는다
  function render() {
    var s = engine.s, v = engine.currentView();
    var key = !s.started ? 'start' : s.gameOver ? 'gameover:' + s.gameOver.contentId : v ? v.card.id + ':' + v.partIndex : 'idle:' + s.userPaused;
    var newKey = key !== lastKey, prevKey = lastKey;
    if (newKey) { detailOpen = false; reviewIdx = null; lastKey = key; pendingRc = null; }
    if (newKey && v && v.part && v.part.choice && !v.choiceDone) armInputGuard();      // UX-FIX P-3: 새로 뜬 선택지는 잠깐(0.45초) 사람의 입력을 받지 않는다      // 쪽·카드가 바뀌면 재확인 화면 상태도 버린다
    var keepY = (!newKey && s.gameOver) ? window.scrollY : null;          // Game Over 읽기 위치 유지
    var node = !s.started ? renderStartScreen() : s.gameOver ? renderGameOver() : v ? renderCard(v) : renderIdle();
    stage.textContent = '';
    stage.appendChild(node);
    if (newKey && !$('news-overlay')) illIntro(node);      // S01-ART-PRESENTATION-02 R1: 삽화 사진 선등장
    else if (newKey && intro) introFinish(true);      // 신문이 뜨면 남은 사진을 거둔다(신문은 지면 안 보도 사진 방식 유지)
    if (v && reviewIdx === null) playInk(v);      // S01-SIGNATURE-IMPACT-01 R1
    if (keepY != null) window.scrollTo(0, keepY);
    if (newKey && PRES.cardInView) dlgScrollRun++;      // 앞 카드의 대화 따라가기를 멈춘다(새 카드 첫머리가 밀리지 않게)
    if (s.gameOver) { onGameOverShown(s.gameOver.contentId); paintSeen(); }
    if (gameFinished(s) && !s.gameOver) recordLastEnding(s);
    renderBanner();
    syncScrollLock();
    if (newKey && $('news-overlay')) { var f = $('btn-next') || $('btn-close') || $('btn-review-back'); if (f) f.focus({ preventScroll: true }); }
    else if (newKey && (node.classList.contains('beat') || (v && v.card.resultCard))) {      // LATEGAME L2: 보고 비트·결과 화면이 바뀌면 카드 첫머리로 초점·스크롤 (긴 모바일 화면에서 이전 비트 아래쪽에 머물지 않게)
      try {
        node.setAttribute('tabindex', '-1'); node.focus({ preventScroll: true });
        var tb = $('topbar'), off = tb ? tb.getBoundingClientRect().height : 0, y = node.getBoundingClientRect().top + window.scrollY - off - 8;      // 고정 상단 바에 가리지 않게
        if (node.getBoundingClientRect().top < off) window.scrollTo(0, Math.max(0, y));
      } catch (e) { /* 표시 보조 — 실패해도 진행에 영향 없음 */ }
    }
    else if (newKey && v && (PRES.cardInView || Date.now() - stageActAt < 1500)) {      // D-1: 선택 확정·다음 쪽으로 카드 내용이 바뀌면, 누른 버튼이 사라져 새 쪽이 화면 위로 밀려나 있을 수 있다 → 카드 첫머리로 초점, 가려졌으면 상단 바 아래로 옮긴다
      stageActAt = 0;
      try {
        node.setAttribute('tabindex', '-1'); node.focus({ preventScroll: true });
        var tb2 = $('topbar'), off2 = tb2 ? tb2.getBoundingClientRect().height : 0, top2 = node.getBoundingClientRect().top;
        if (top2 < off2 || top2 > window.innerHeight - 80) window.scrollTo(0, Math.max(0, top2 + window.scrollY - off2 - 8));
      } catch (e) { /* 표시 보조 — 실패해도 진행에 영향 없음 */ }
    }
    else if (newKey && !v && s.started && !s.gameOver && prevKey && prevKey.indexOf('idle:') !== 0) {      // UX-FIX P-1: 카드를 닫아 대기 화면으로 돌아올 때도 상단 바(정지·재개 단추)가 보이는 위치로 되돌린다(고정 상단 바인 화면은 해당 없음)
      var tbi = $('topbar');
      if (tbi && tbi.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
    }
    var pb = $('proto-banner'); if (pb) { var showB = !!(s.executed && s.executed.result); showB = showB && DEBUG; pb.hidden = !showB; pb.textContent = showB ? E.PROTO_BANNER : ''; }     // 결과가 나온 뒤에는 항상 상단에 표시
    $('btn-prologue').hidden = !s.started;
    renderClock(); renderControls(); renderFeed(); renderNotebook(); renderPeople(); renderInfluence(); renderPanels(); renderExecute();
    decorate(stage); dlgAfterRender(); decorate($('feed')); decorate($('notebook')); decorate($('people-slot')); decorate($('influence')); decorate($('panels')); decorate($('execute'));
    queueScrollHint(); setTimeout(queueScrollHint, 900);      // UX-FIX M-1: 삽화 먼저 보기·글 나타남이 끝난 뒤에도 한 번 더 확인
    if (DEBUG) renderDebug();
  }
  function renderDebug() {
    var s = engine.s, d = $('debug');
    d.hidden = false;
    d.textContent = JSON.stringify({ day: +s.day.toFixed(3), speed: s.speed, influence: s.influence, ops: s.ops, opsDone: s.opsDone,
      actorRel: s.actorRel, personRel: s.personRel, polEnvAxes: s.polEnv.axes, orgCap: s.orgCap, tags: s.tags, deploy: s.deploy, executeUnlocked: s.executeUnlocked,
      panels: s.panels, regimeResponses: s.regimeResponses, internalRel: s.internalRel, relLabel: s.relLabel, deployFull: s.deploy, rc: s.rc.map(function (r) { return r.id + ' w' + r.week + ' holders=' + r.holders.join(','); }),
      events: s.events.map(function (e) { return e.id + (e.status !== 'ACTIVE' ? '(' + e.status + ')' : ''); }),
      actualLog: s.actualLog.length, fired: s.fired, current: s.current, log: s.log }, null, 1);
  }

  function onEngine(why) {
    if (why === 'tick') { renderClock(); renderOpProgress(); refreshReady(); if (DEBUG) renderDebug(); }
    else render();
  }


  /* ---------- 뉴스 피드 신문 팝업 (FB-008): 프롤로그·카드의 신문과 같은 대형 신문 지면·펼침 연출. 읽기 전용 —
   * 열려 있는 동안 시간은 멈추고(tick 생략), 닫으면 정지/진행·배속·선택·읽던 위치가 그대로다. 기회 이용 버튼과 별개의 동작이다. ---------- */
  function newsPageFor(f) {
    var hay = (f.title || '') + ' ' + (f.text || ''), list = DATA.newsPages || [];
    return list.filter(function (p) { return p.card === f.card && (!p.match || hay.indexOf(p.match) >= 0); })[0] || null;
  }
  var feedNewsEl = null, feedNewsReturnId = null;
  function closeFeedNews() {
    if (!feedNewsEl) return;
    document.body.removeChild(feedNewsEl); feedNewsEl = null;
    syncScrollLock();
    last = performance.now();                       // 열려 있던 시간만큼 한꺼번에 흘러가지 않게
    var id = feedNewsReturnId; feedNewsReturnId = null;
    var tgt = id != null ? document.querySelector('[data-open-news="' + id + '"]') : null;      // 피드는 다시 그려지므로 같은 기사의 버튼으로 포커스 복귀
    if (tgt) tgt.focus({ preventScroll: true });
  }
  /* 전보·내부보고·동정·소식 상세 (읽기 전용): 피드에 보유한 원문 전체를 종류에 맞는 형식으로 보인다. 추가 원고·사실은 만들지 않는다. */
  function openFeedOther(f, id) {
    var kind = f.kind, cls = kind === '전보' ? 'telegram' : kind === '내부보고' ? 'report' : kind === '동정' ? 'dongjeong' : 'sosik';
    var title = f.title || (kind === '전보' ? '전보' : kind === '내부보고' ? '내부보고' : kind);
    var kids = [], paraList = paras(f.text ? f.text.split('\n') : []);      // D4: 줄바꿈(\n)마다 문단 하나 — 줄바꿈이 없는 기존 소식은 종전과 같은 한 문단
    if (kind === '전보') {
      kids.push(h('div', { class: 'tg-top' }, [h('span', { class: 'tg-tag', text: '전 보' }), h('span', { class: 'tg-date', text: E.timeLabel(f.day) })]));
      kids.push(h('h1', { class: 'tg-title', id: 'feed-news-title', text: title }));
      kids.push(h('div', { class: 'tg-body' }, paraList));
    } else if (kind === '내부보고') {
      kids.push(h('div', { class: 'rp-top' }, [h('span', { class: 'rp-tag', text: '내부보고' }), h('span', { class: 'rp-meta', text: '접수 ' + E.timeLabel(f.day) })]));
      kids.push(h('h1', { class: 'rp-title', id: 'feed-news-title', text: title }));
      kids.push(h('div', { class: 'rp-body' }, paraList));
    } else {
      kids.push(h('div', { class: 'ot-top' }, [h('span', { class: 'ot-tag', text: kind }), h('span', { class: 'ot-date', text: E.timeLabel(f.day) })]));
      kids.push(h('h1', { class: 'ot-title', id: 'feed-news-title', text: title }));
      kids.push(h('div', { class: 'ot-body' }, paraList));
    }
    var ofig = illFig(ILL && ILL.forFeed(f), 'overlay'); if (ofig) kids.splice(2, 0, ofig);      // S01-ILL-R5-MAINLINE: 문서 제목 아래 삽화
    if (f.unknown && f.kind !== '신문') kids.push(h('p', { class: 'feed-unknown-detail' }, [h('em', { text: '확인되지 않은 것: ' + f.unknown })]));
    if (f.after && f.after.length) kids.push(h('div', { class: 'feed-doc-after' }, paras(f.after)));      // H13-R2 QA05: 문서 밖 지문(발렉의 반응)
    kids.push(h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-feed-news-close', type: 'button', onclick: closeFeedNews }, ['닫기'])]));
    feedNewsEl = h('div', { class: 'news-overlay feed-news-overlay feed-doc-overlay', id: 'feed-news-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'feed-news-title', 'data-feed-news': id, 'data-feed-kind': kind,
      onclick: function (ev) { if (ev.target === feedNewsEl) closeFeedNews(); } }, [h('article', { class: 'feed-doc ' + cls }, kids)]);
    document.body.appendChild(feedNewsEl);
    decorate(feedNewsEl);
    syncScrollLock();
    $('btn-feed-news-close').focus({ preventScroll: true });
  }
  function openFeedNews(id) {
    if (feedNewsEl || prologueEl || charEl) return;
    var f = engine.s.feed.filter(function (x) { return x.id === id; })[0]; if (!f) return;
    feedNewsReturnId = id;
    if (f.kind !== '신문') { openFeedOther(f, id); return; }
    var kids = [h('div', { class: 'news-top' }, [h('span', { class: 'news-tag', text: '신문' }), h('span', { class: 'news-date', text: E.timeLabel(f.day) })])];
    var pg = newsPageFor(f);                                   // 지면 데이터(DATA.newsPages): 머리기사 추가 본문 + 하단 관련 기사
    var lead = (f.title && f.text ? [f.text] : []).concat(pg ? pg.lead : []);
    kids.push(h('h1', { class: 'news-headline', id: 'feed-news-title', text: f.title || f.text }));         // 제목 없는 단신은 한 줄이 곧 제목이다
    var nfig = illFig(ILL && ILL.forFeed(f), 'overlay'); if (nfig) kids.push(nfig);      // S01-ILL-R5-MAINLINE: 보도 사진
    if (lead.length) kids.push(h('div', { class: 'news-body news-lead' }, paras(lead)));
    if (pg && pg.sub) kids.push(h('section', { class: 'news-sub', 'aria-label': '관련 기사' }, [h('div', { class: 'news-sub-tag', text: '관련 기사' }), h('h2', { class: 'news-sub-title', text: pg.sub.title }), h('div', { class: 'news-body news-sub-body' }, paras(pg.sub.body))]));
    if (f.unknown && f.kind !== '신문') kids.push(h('div', { class: 'news-body' }, [h('p', null, [h('em', { text: '확인되지 않은 것: ' + f.unknown })])]));
    kids.push(h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-feed-news-close', type: 'button', onclick: closeFeedNews }, ['닫기'])]));
    feedNewsEl = h('div', { class: 'news-overlay feed-news-overlay', id: 'feed-news-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'feed-news-title', 'data-feed-news': id,
      onclick: function (ev) { if (ev.target === feedNewsEl) closeFeedNews(); } }, [h('article', { class: 'news-sheet' }, kids)]);
    document.body.appendChild(feedNewsEl);
    decorate(feedNewsEl);
    syncScrollLock();
    $('btn-feed-news-close').focus({ preventScroll: true });
  }

  /* ---------- 프롤로그 다시 보기 (읽기 전용 오버레이; 엔진 상태 불변, B-001 데이터 재사용) ---------- */
  var prologueEl = null;
  function closePrologue() {
    if (!prologueEl) return;
    document.body.removeChild(prologueEl); prologueEl = null;
    syncScrollLock();
    last = performance.now();                       // 열려 있던 시간만큼 한꺼번에 흘러가지 않게
    $('btn-prologue').focus();
  }
  function openPrologue() {
    if (prologueEl || !engine.s.started) return;
    var c = DATA.cards[FLOW.startCard];
    var closeBtn = h('button', { class: 'primary', id: 'btn-prologue-close', type: 'button', onclick: closePrologue }, ['← 돌아가기']);
    var kids = [h('div', { class: 'chip' }, ['프롤로그 (읽기 전용)']), h('h1', { class: 'title', text: c.title }), illFig(ILL && ILL.spot('start'), 'overlay')]
      .concat(paras(c.lead, 'lead'), [h('div', { class: 'detail' }, paras(c.detail))]);
    prologueEl = h('div', { class: 'prologue-overlay', id: 'prologue-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': '프롤로그' }, [
      h('div', { class: 'prologue-bar' }, [closeBtn, h('span', { class: 'hint', text: '게임 시간은 멈춰 있습니다.' })]),
      h('article', { class: 'card prologue-card', 'data-bold': PRES.protagonist.name }, kids.concat([h('div', { class: 'actions' }, [h('button', { class: 'primary', type: 'button', onclick: closePrologue }, ['돌아가기'])])]))
    ]);
    document.body.appendChild(prologueEl);
    decorate(prologueEl);
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (confirmEl) return;        // 새 게임 등 확인창이 최상위: 닫기는 확인창 리스너(아래)가 단독 처리 — 아래 모달은 유지(F-1)
      if (charEl) closeCharacter(); else if (feedNewsEl) closeFeedNews(); else closePrologue(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !prologueEl && !charEl && !feedNewsEl) {      // 지난 정보 탐색 단축키 (← 이전 / → 다음)
      var b = $(e.key === 'ArrowLeft' ? 'btn-review-prev' : 'btn-review-next');
      if (b && !b.disabled) b.click();
    }
  });

  /* ---------- 인물 링크 (G3): 공개된 텍스트 안의 인명을 내부 링크로. 텍스트 노드만 바꾸며 상태를 건드리지 않는다 ---------- */
  var SKIP = 'button, a, .choice, .chip, .char-link, .no-link, h4, nav, #clock, #clock-state, .badge, .opbtn, .proto-banner, .devnote';      // 공작 행(.op)의 이름·설명은 연결하고, 착수 버튼(.opbtn)만 건너뛴다
  function decorate(root) {
    if (!root || !CC) return;
    var nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeValue.trim() && n.parentElement && !n.parentElement.closest(SKIP)) nodes.push(n); }
    nodes.forEach(function (node) {
      var text = node.nodeValue, ms = CC.findMatches(text, true); if (!ms.length) return;
      var host = node.parentElement && node.parentElement.closest('[data-bold]'), bold = host ? host.getAttribute('data-bold') : '';
      var frag = document.createDocumentFragment(), pos = 0;
      ms.forEach(function (m, mi) {
        var lead = text.slice(pos, m.start), glue = /\S*$/.exec(lead)[0];      // LITERARY-DISPLAY-CHECK-01: 버튼은 줄바꿈 단위라 이름만 줄 끝에 남아 조사(「이」「의」…)나 여는 부호(「)가 줄머리/줄끝에 떨어졌다 — 이름 바로 앞뒤에 붙은 글자는 같은 줄에 묶는다(글자·순서 불변)
        if (lead.length > glue.length) frag.appendChild(document.createTextNode(lead.slice(0, lead.length - glue.length)));
        var label = text.slice(m.start, m.end);
        var kind = CC.kindOf(m.id);       // person | country | place | term — 같은 링크·모달 구조, 유형만 구분
        var btn = h('button', { class: 'char-link' + (kind === 'person' ? '' : ' ref-link ref-' + kind), type: 'button', 'data-char': m.id, 'data-kind': kind, 'aria-haspopup': 'dialog', title: CC.kindLabel(kind) + ' 카드', text: label });
        var unit = bold && label === bold ? h('strong', null, [btn]) : btn;       // B-001 아론 발렉: 최초 화면·재열람 모두 볼드
        var nx = ms[mi + 1], tail = /^\S*/.exec(text.slice(m.end, nx ? nx.start : text.length))[0];
        frag.appendChild(glue || tail ? h('span', { class: 'cl-glue' }, [glue, unit, tail]) : unit);
        pos = m.end + tail.length;
      });
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  /* 인물 카드: 읽기 전용 모달. 열려 있는 동안 시간은 멈추고(tick 생략), 닫으면 정지/진행·배속·선택·읽던 위치가 그대로다 */
  var charEl = null, charReturn = null;
  function closeCharacter() {
    if (!charEl) return;
    document.body.removeChild(charEl); charEl = null;
    syncScrollLock();
    last = performance.now();                       // 열려 있던 시간만큼 한꺼번에 흘러가지 않게
    var r = charReturn; charReturn = null;
    if (r && document.body.contains(r)) r.focus({ preventScroll: true });
  }
  function portraitEl(v) {      // S01-ILL-R5-MAINLINE: 초상 일반 120×160 ↔ 상세 240×320 (원본 1152×1536 그대로, CSS 크기만)
    var btn = h('button', { class: 'char-portrait-btn', type: 'button', 'aria-expanded': 'false', 'aria-label': v.name + ' 초상', onclick: function () {
      var on = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(on));
      var head = btn.closest('.char-head'); if (head) head.classList.toggle('portrait-open', on); } },
      [h('img', { class: 'char-portrait', src: v.portrait, alt: v.name + ' 초상', width: '1152', height: '1536' })]);
    return btn;
  }
  function openCharacter(id, trigger) {
    if (!CC) return;
    var kind = CC.kindOf(id), v = kind === 'person' ? CC.cardView(id, engine.s) : kind ? CC.refView(id, engine.s) : null; if (!v) return;
    if (charEl) { document.body.removeChild(charEl); charEl = null; }
    charReturn = trigger || document.activeElement;
    var kids = kind !== 'person' ? [h('div', { class: 'char-head' }, [h('div', { class: 'char-main' }, [
        h('p', { class: 'char-kind', text: v.kindLabel }),
        h('h2', { class: 'char-name', id: 'char-name', text: v.name })])])] : [h('div', { class: 'char-head' + (v.portrait ? ' has-portrait' : '') }, [
      v.portrait ? portraitEl(v) : null,      // 이미지가 등록된 경우에만 (빈 사진 틀 없음). S01-ILL-R5-MAINLINE: 누르면 상세 크기로 펼친다
      h('div', { class: 'char-main' }, [
        h('h2', { class: 'char-name', id: 'char-name', text: v.name }),
        v.rankPost ? h('p', { class: 'char-post', text: v.rankPost }) : null,
        (v.meta == null || v.meta) ? h('p', { class: 'char-meta', text: v.meta == null ? PRES.ageLine(v) : v.meta }) : null])])];      // M4-FB-002·003: meta 가 있으면 승인된 항목만 한 줄로(가족 인물), 빈 문자열이면 줄을 숨긴다
    if (kind !== 'person') {
      v.summary.forEach(function (t) { kids.push(h('p', { class: 'char-bg ref-summary', text: t })); });
      if (v.records.length) { kids.push(h('h4', { text: '공개된 주요 기록' })); kids.push(h('ul', { class: 'char-list' }, v.records.map(function (t) { return h('li', { text: t }); }))); }
    } else {
    var bgText = v.background;      // H13 QA01 R1: 관계 줄과 같은 문장은 배경 표시에서만 한 번 뺀다 (데이터 문안은 그대로, 승인 관계 문안 우선)
    if (bgText && v.relation.length) {
      var relSent = v.relation.join(' ').split(/(?<=\.)\s+/);
      bgText = bgText.split(/(?<=\.)\s+/).filter(function (t) { return relSent.indexOf(t) < 0; }).join(' ');
    }
    if (bgText) kids.push(h('p', { class: 'char-bg', text: bgText }));
    if (v.intro) kids.push(h('p', { class: 'char-bg char-intro', text: v.intro }));      // H13-R2 QA01: 인물 소개 부록 문단(승인 원고) — 본문 사건 카드에는 싣지 않는다
    var nowRow = peopleRows().filter(function (r) { return r.id === id; })[0];      // CORE-FUN-01: 「지금」 — 수첩 「사람들」과 같은 줄 (발렉의 인식)
    if (v.relation.length || nowRow) { kids.push(h('h4', { text: PRES.protagonist.relationTitle })); kids.push(h('ul', { class: 'char-list' }, v.relation.map(function (t) { return h('li', { text: t }); })
      .concat(nowRow ? [h('li', { class: 'char-now' }, [h('b', { text: '지금 — ' }), nowRow.text])] : []))); }
    if (v.records.length) { kids.push(h('h4', { text: '공개된 주요 기록' })); kids.push(h('ul', { class: 'char-list' }, v.records.map(function (t) { return h('li', { text: t }); }))); }
    }
    kids.push(h('div', { class: 'actions' }, [h('button', { class: 'primary', id: 'btn-char-close', type: 'button', onclick: closeCharacter }, ['닫기'])]));
    charEl = h('div', { class: 'char-overlay', id: 'char-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'char-name',
      onclick: function (ev) { if (ev.target === charEl) closeCharacter(); } }, [h('article', { class: 'char-card', 'data-char-card': id, 'data-card-kind': kind }, kids)]);
    document.body.appendChild(charEl);
    syncScrollLock();
    $('btn-char-close').focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.char-link'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); openCharacter(b.getAttribute('data-char'), b);
  });
  G.COUP_CARD = { open: function (id) { openCharacter(id, null); }, close: closeCharacter };       // 관찰·QA 용


  /* =========================================================
   * G2-B: 일반 저장·복귀 UX · Game Over 공통 표시 (저장·복원 자체는 persist.js, 표시 데이터는 gameover_registry.js)
   * · 재접속은 자동 진행 없음: 계속하기/이전 저장/새 게임을 사용자가 명시 선택한다. 복원 뒤에는 정지 유지, ▶ 재개로만 진행.
   * · 저장 불가·손상·비호환·다중 탭 충돌·저장 실패는 사실대로 알리고, 쓸 수 있는 선택만 보여 준다. 다른 원고로 대체하지 않는다.
   * · 저장 주기·허용 진행 손실 수치는 정하지 않는다(OPEN). QA 전용 ?savens=이름 은 격리 저장소 이름 공간만 바꾼다.
   * ========================================================= */
  var CP = G.CoupPersist, GO = PRES.gameOver();
  /* QA 격리 저장소: 로컬 호스트(localhost/127.0.0.1/[::1])에서 ?savens=이름 을 명시했을 때만. 다른 호스트·file:// 에서는 무시한다.
   * 켜져 있는 동안은 화면 상단에 항상 표시한다(일반 플레이로 오인되지 않도록). 일반 플레이(매개변수 없음)는 항상 실제 저장소 이름을 쓴다. */
  function qaNamespace(search, hostname) {
    if (hostname !== 'localhost' && hostname !== '127.0.0.1' && hostname !== '[::1]' && hostname !== '::1') return null;
    var m = /[?&]savens=([a-z0-9-]{1,24})(&|$)/.exec(search || ''); return m ? m[1] : null;
  }
  var qaNs = qaNamespace(location.search, location.hostname);
  var persist = null;
  try { if (CP) persist = CP.create(qaNs ? { scenario: SC, dbName: SC.save.dbName + '-ns-' + qaNs, lockName: SC.save.lockName + '-ns-' + qaNs } : { scenario: SC }); } catch (e) { persist = null; }
  var sv = { phase: persist ? 'checking' : 'ready', list: null, newGameReady: false, busy: false, error: null, restoredNote: null, seen: null, goKey: '' };
  var confirmEl = null, confirmReturn = null, confirmSpec = null, lastWs = null;

  function wstate() { return persist ? persist.status().writeState : 'UNSUPPORTED'; }
  function fmtTime(ms) { if (ms == null) return '알 수 없음'; try { return new Date(ms).toLocaleString('ko-KR', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return String(ms); } }
  function ptDesc(p) { return '저장 시각 ' + fmtTime(p && p.savedAt) + ' · ' + (p && p.gameDay != null ? E.timeLabel(p.gameDay) : '게임 내 날짜 알 수 없음'); }
  function noSaveReason(ws) {
    switch (ws) {
      case 'UNSUPPORTED': return '이 브라우저에서는 저장 기능을 쓸 수 없어 진행이 저장되지 않습니다.';
      case 'NO_LOCKS': return '이 환경에서는 웹 잠금 기능(한 곳에서만 저장되도록 하는 기능)을 사용할 수 없어 진행이 저장되지 않습니다.';
      case 'READONLY': return '다른 탭(창)에서 이미 게임이 열려 있어 이 탭의 진행은 저장되지 않습니다. 저장하려면 다른 탭을 닫은 뒤 게임을 다시 열어 주세요.';
      case 'STORAGE_ERROR': return '저장 기록을 읽지 못해 진행이 저장되지 않습니다. 기존 저장 자료는 지우지 않고 그대로 둡니다.';
      case 'PROMOTION_PENDING': return '다른 탭이 닫혔습니다. 이 탭에서 저장을 이어가려면 아래 버튼을 눌러 주세요. 누르기 전에는 이 탭의 진행이 저장되지 않습니다.';
      case 'CONFLICT': return '다른 탭의 저장과 충돌해 이 탭의 저장을 멈췄습니다. 기존 저장 기록은 덮어쓰지 않았습니다.';
      case 'UNINIT': return '저장 상태를 확인하는 중입니다.';
      default: return '이 탭의 진행은 저장되지 않습니다.';
    }
  }
  function confirmReason(ws) {                                             // 확인창 안에서는 배경 화면의 버튼을 '아래'로 가리킬 수 없으므로 확인창용 안내만 따로 둔다
    return ws === 'PROMOTION_PENDING' ? '다른 탭이 닫혔습니다. 저장을 이어가려면 이 창을 취소한 뒤 화면의 "이 탭에서 저장 재개" 버튼을 눌러 주세요.' : noSaveReason(ws);
  }
  function errText(r) {
    switch (r && r.reason) {
      case 'CORRUPT': case 'RESTORE_FAILED': return '저장 기록이 손상되었거나 검증에 실패해 복원하지 못했습니다. 기록은 삭제하지 않고 보관하며, 현재 진행에는 아무 변화가 없습니다.';
      case 'INCOMPATIBLE': return '이 버전의 게임과 호환되지 않는 저장이라 복원하지 못했습니다. 기록은 그대로 보관되고 현재 진행은 바뀌지 않았습니다.';
      case 'NOT_WRITER': return '이 탭에서는 이전 저장으로 되돌아갈 수 없습니다(저장 권한이 없는 탭). 저장 기록과 현재 진행은 바뀌지 않았습니다.';
      case 'REVISION_CONFLICT': return '다른 탭의 저장과 충돌해 되돌리지 않았습니다. 저장 기록과 현재 진행은 바뀌지 않았습니다.';
      case 'STALE_POINT': return '선택한 뒤에 저장 기록이 바뀌어(다른 탭의 저장 등) 복원하지 않았습니다. 화면을 최신 기록으로 갱신했으니 다시 선택해 주세요. 저장 기록과 현재 진행은 바뀌지 않았습니다.';
      case 'NO_POINT': case 'MISSING': return '해당 저장 기록이 없습니다.';
      default: return '저장소 오류로 처리하지 못했습니다. 저장 기록과 현재 진행은 바뀌지 않았습니다.';
    }
  }
  function invalidText(p, which) {
    return which + ' 저장을 쓸 수 없습니다: ' + (p.reason === 'INCOMPATIBLE' ? '이 버전의 게임과 호환되지 않습니다.' : p.reason === 'TERMINAL' ? '정상 진행 기록이 아닙니다.' : '손상되었거나 읽을 수 없습니다.') + ' 기록은 삭제하지 않고 보관합니다.';
  }

  /* --- 확인 대화상자: 기본 포커스는 취소 --- */
  function closeConfirm() {
    if (!confirmEl) return;
    confirmEl.remove(); confirmEl = null; confirmSpec = null; syncScrollLock();
    if (confirmReturn && document.contains(confirmReturn)) { try { confirmReturn.focus({ preventScroll: true }); } catch (e) { /* 포커스 불가 */ } }
    confirmReturn = null;
  }
  function confirmBody(o) { return (o.bodyFn ? o.bodyFn() : (o.body || [])).map(function (t) { return h('p', { class: 'cb', text: t }); }); }
  function refreshConfirm() {                                            // 열려 있는 확인창의 본문만 현재 상태로 다시 그린다(제목·버튼·포커스는 그대로)
    if (!confirmEl || !confirmSpec || !confirmSpec.bodyFn) return;
    var card = confirmEl.querySelector('.confirm-card'), acts = card.querySelector('.actions');
    Array.prototype.slice.call(card.querySelectorAll('p.cb')).forEach(function (p) { p.remove(); });
    confirmBody(confirmSpec).forEach(function (p) { card.insertBefore(p, acts); });
  }
  function openConfirm(o) {
    closeConfirm();
    var kids = [h('h3', { id: 'confirm-title', text: o.title })].concat(confirmBody(o));
    kids.push(h('div', { class: 'actions' }, [
      h('button', { class: 'primary', id: 'btn-confirm-ok', type: 'button', onclick: function () { var f = o.onConfirm; closeConfirm(); if (f) f(); } }, [o.confirmLabel || '확인']),
      h('button', { class: 'secondary', id: 'btn-confirm-cancel', type: 'button', onclick: closeConfirm }, [o.cancelLabel || '취소'])]));
    confirmEl = h('div', { class: 'confirm-overlay', id: 'confirm-overlay', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'confirm-title',
      onclick: function (ev) { if (ev.target === confirmEl) closeConfirm(); } }, [h('article', { class: 'confirm-card' }, kids)]);
    confirmReturn = document.activeElement;
    confirmSpec = o; document.body.appendChild(confirmEl); syncScrollLock(); $('btn-confirm-cancel').focus();
  }
  document.addEventListener('keydown', function (e) { if (confirmEl && e.key === 'Escape') { e.preventDefault(); closeConfirm(); } });

  /* --- 저장 목록·상태 --- */
  function refreshList() {
    if (!persist) { sv.phase = 'ready'; return Promise.resolve(); }
    return persist.list().then(function (l) { sv.list = l; sv.phase = 'ready'; updatePanels(); }, function () { sv.list = { ok: false, reason: 'STORAGE_ERROR' }; sv.phase = 'ready'; updatePanels(); });
  }
  function hasRecords() { var l = sv.list; return !!(l && l.ok && (l.recent || l.previous)); }
  function updatePanels() {
    if (!engine.s.started) { render(); return; }                       // 시작 화면은 통째로 다시 그린다(가볍다)
    var p = $('save-panel'); if (p) p.replaceWith(savePanel(p.getAttribute('data-ctx') || 'gameover'));     // 종료 화면은 패널만 갱신 — 읽던 위치 유지
    renderBanner();
  }

  /* --- 흐름 --- */
  function afterLeave() { closePrologue(); lastKey = ''; detailOpen = false; reviewIdx = null; showRecord = false; pendingRc = null; sv.goKey = ''; sv.seen = null; inkSeen = {}; }
  function doRestore(which, expectId) {
    if (sv.busy || !persist) return;
    sv.busy = true; sv.error = null; updatePanels();
    persist.restore(engine, which, { expectId: expectId }).then(function (r) {
      sv.busy = false;
      if (r.ok) { afterLeave(); sv.newGameReady = false; sv.restoredNote = { day: r.gameDay, savedAt: r.savedAt }; markOpenPanelsSeen(); render(); }      // UX-FIX P-4: 이어한 판에서 이미 열려 있던 공작 탭에는 「새 공작」 표시를 붙이지 않는다
      else { sv.error = errText(r); updatePanels(); }
      return refreshList();
    });
  }
  /* 복귀 선택 직전: 저장소의 최신 후보와 쓰기 권한을 다시 확인한다. 화면에 보인 후보와 다르거나(다른 탭의 저장 등)·읽을 수 없거나·권한을 잃었으면 복원하지 않는다.
   * 확인 대화상자를 거쳐도 실행 시점에 persist.restore 가 같은 후보인지(expectId) 한 번 더 확인한다. */
  function recheck(which, shownId) {
    if (!persist) return Promise.resolve({ ok: false, msg: errText({ reason: 'UNSUPPORTED' }) });
    return persist.list().then(function (l) {
      sv.list = l; var info = l && l.ok ? l[which] : null;
      if (!info) return { ok: false, msg: errText({ reason: 'NO_POINT' }) };
      if (!info.valid) return { ok: false, msg: errText({ reason: info.reason }) };
      if (shownId && info.id !== shownId) return { ok: false, msg: errText({ reason: 'STALE_POINT' }) };
      if (which === 'previous' && wstate() !== 'WRITER') return { ok: false, msg: errText({ reason: 'NOT_WRITER' }) };
      return { ok: true, info: info };
    }, function () { return { ok: false, msg: errText({ reason: 'STORAGE_ERROR' }) }; });
  }
  function restoreFlow(which) {
    var shown = sv.list && sv.list[which]; if (!shown || sv.busy) return;
    sv.busy = true; sv.error = null; updatePanels();
    recheck(which, shown.id).then(function (r) {
      sv.busy = false;
      if (!r.ok) { sv.error = r.msg; updatePanels(); return; }
      updatePanels();
      var info = r.info, ws = wstate();
      if (which === 'previous') {
        openConfirm({ title: '이전 저장으로 되돌아갈까요?', body: [ptDesc(info), '되돌아가면 그 이후의 저장 기록(현재의 최근 저장)은 복귀 후보에서 제외됩니다.', '현재 화면의 진행도 그 시점의 상태로 바뀌며, 시간은 정지된 채 시작합니다.'],
          confirmLabel: '이전 저장으로 되돌아가기', onConfirm: function () { doRestore('previous', info.id); } });
      } else if (ws !== 'WRITER') {
        openConfirm({ title: '저장되지 않는 상태로 이어갈까요?', bodyFn: function () { return [ptDesc(info), confirmReason(wstate()), '이어서 진행해도 이 탭의 진행은 저장되지 않습니다.']; },
          confirmLabel: '저장 없이 이어하기', onConfirm: function () { doRestore('recent', info.id); } });
      } else doRestore('recent', info.id);
    });
  }
  /* 나가기: 창을 닫는 대신 타이틀(시작) 화면으로 돌아간다. 저장 자료는 바꾸지 않는다 — 자동 복원·자동 새 게임·자동 저장 없음. */
  function exitToTitle() {
    if (sv.busy) return;
    if (persist) persist.cancelPendingReplace();
    afterLeave(); sv.newGameReady = false; sv.restoredNote = null; sv.error = null;
    engine.reset();                                                      // 저장 경계가 아니므로 저장이 일어나지 않는다. 시작 화면이 저장 목록을 다시 읽어 선택지를 보여 준다
    window.scrollTo(0, 0); render(); refreshList();
  }
  function doNewGame() {
    afterLeave(); sv.restoredNote = null; sv.error = null; sv.newGameReady = true;
    var p = persist ? persist.startNewGame(engine, { confirmed: true, begin: false }) : (engine.reset(), Promise.resolve({ ok: true }));
    p.then(function (r) { if (!r.ok) { sv.newGameReady = false; sv.error = '새 게임을 시작하지 못했습니다. 현재 진행과 저장 기록은 바뀌지 않았습니다.'; } render(); return refreshList(); });
  }
  function restart() {                                                  // 새 게임/처음부터: 항상 확인. 취소하면 아무것도 바뀌지 않는다
    var ws = wstate(), body = [];
    if (!engine.s.started && !hasRecords()) { sv.newGameReady = true; render(); return; }
    if (engine.s.started && !engine.s.gameOver && !engine.s.ending && !engine.s.ended && !engine.s.executed) body.push('현재 진행을 버리고 처음부터 새로 시작합니다.');
    if (hasRecords() && ws === 'WRITER') body.push('기존 저장 기록은 새 판의 첫 저장이 만들어질 때까지 그대로 유지됩니다. 첫 저장이 만들어지면 이 판의 기록으로 대체됩니다. 지금 취소하면 아무것도 바뀌지 않습니다.');
    else if (ws !== 'WRITER') body.push(noSaveReason(ws));      // 사유 문장이 이미 '저장되지 않습니다'를 말하므로 같은 뜻의 줄을 덧붙이지 않는다
    if (!body.length) body.push('처음부터 새로 시작합니다.');
    openConfirm({ title: '새 게임을 시작할까요?', body: body, confirmLabel: '새 게임 시작', onConfirm: doNewGame });
  }
  function beginGame() { sv.newGameReady = false; sv.error = null; engine.start(); }
  function startPlain() {
    var ws = wstate();
    if (ws !== 'WRITER') { openConfirm({ title: '저장 없이 시작할까요?', body: [noSaveReason(ws), '이대로 진행하면 창을 닫거나 새로고침할 때 진행을 잃습니다.'], confirmLabel: '저장 없이 시작', onConfirm: beginGame }); return; }
    if (sv.busy) return;
    if (persist.status().pendingReplace) { beginGame(); return; }          // '새 게임' 확인을 이미 거친 상태(교체 보류) — 기존 명시 승인 유지
    /* 저장을 쓸 수 있는 일반 시작: 화면의 목록(sv.list)이 아니라 지금 저장소의 최신 목록을 확인한 뒤에만 시작한다.
     * 기록이 있으면 기존 이어하기·새 게임 확인(보호) 화면으로 돌아가고, 읽지 못하면 시작하지 않는다. 결과는 이 호출에서만 쓰므로 늦게 도착한 다른 갱신과 무관하다. */
    sv.busy = true; sv.error = null;
    persist.list().then(function (l) { return l; }, function () { return { ok: false, reason: 'STORAGE_ERROR' }; }).then(function (l) {
      sv.busy = false; sv.list = l; sv.phase = 'ready';
      if (wstate() !== 'WRITER') { render(); return; }                   // 확인하는 사이 권한이 바뀌면 시작하지 않고 현재 상태로 다시 그린다
      if (!l.ok) { sv.error = errText(l); render(); return; }
      if (hasRecords()) { sv.newGameReady = false; render(); return; }
      beginGame();
    });
  }
  function claimFlow() {
    if (sv.claiming) return;
    openConfirm({ title: '이 탭에서 저장을 재개할까요?', body: ['저장된 최신 기록을 다시 확인한 뒤 이 탭이 저장을 이어받습니다.', '이 탭의 현재 진행이 저장된 기록과 다르면, 다음 저장 시점부터 이 탭의 진행이 최근 저장이 되고 기존 최근 저장은 이전 저장으로 밀립니다.'],
      confirmLabel: '이 탭에서 저장 재개', onConfirm: function () {
        if (sv.claiming) return;
        sv.claiming = true; sv.claimNote = null; renderBanner();
        persist.claim().then(function (r) {
          sv.claiming = false;
          if (!r.ok) { sv.error = '저장 권한을 얻지 못했습니다.'; sv.claimNote = { cls: 'warn', t: '저장 권한을 얻지 못했습니다. 이 탭의 진행은 계속 저장되지 않으며, 저장 기록은 바뀌지 않았습니다.' }; }
          else sv.claimNote = { cls: 'ok', t: '이 탭에서 저장을 재개했습니다. 다음 저장 시점부터 이 탭의 진행이 저장됩니다.', at: Date.now() };
          renderBanner(); return refreshList();
        });
      } });
  }
  /* 진행 화면 상단 줄의 저장 재개 버튼. 저장 패널(시작·Game Over)이 없는 진행 중에만 쓰며, 같은 노드를 재사용해 배너가 다시 그려져도 확인창 닫힘 후 포커스가 돌아온다. */
  var claimBtn = null;
  function bannerClaimBtn() {
    if (!claimBtn) claimBtn = h('button', { class: 'secondary', id: 'btn-claim', type: 'button', onclick: claimFlow }, ['이 탭에서 저장 재개']);
    claimBtn.disabled = !!sv.claiming;
    return claimBtn;
  }

  /* --- 저장 패널 (시작·재접속 화면과 Game Over 화면 공용) --- */
  function savePanel(ctx) {
    var kids = [], l = sv.list, ws = wstate(), any = false;
    kids.push(h('h3', { text: ctx === 'gameover' ? '복귀 선택' : '이어하기 · 저장된 기록' }));
    if (sv.error) kids.push(h('p', { class: 'save-err', role: 'alert', text: sv.error }));
    if (sv.phase === 'checking') { kids.push(h('p', { class: 'hint', text: '저장된 기록을 확인하는 중입니다…' })); return h('section', { class: 'save-panel', id: 'save-panel', 'data-ctx': ctx }, kids); }
    if (ws !== 'WRITER' && ws !== 'UNINIT') kids.push(h('p', { class: 'save-note', id: 'save-reason', text: noSaveReason(ws) }));
    if (ws === 'PROMOTION_PENDING' || ws === 'CONFLICT') kids.push(h('div', { class: 'actions' }, [h('button', { class: 'secondary', id: 'btn-claim', type: 'button', onclick: claimFlow }, ['이 탭에서 저장 재개'])]));
    if (!l || !l.ok) {
      kids.push(h('p', { class: 'save-note', text: l && l.reason === 'UNSUPPORTED' ? '저장된 기록을 확인할 수 없습니다.' : '저장된 기록을 읽지 못했습니다. 기존 저장 기록은 삭제하지 않습니다. 지금은 새 게임만 시작할 수 있습니다.' }));
    } else {
      var acts = [];
      if (l.recent) {
        if (l.recent.valid) { any = true; acts.push(h('button', { class: 'primary', id: 'btn-restore-recent', type: 'button', disabled: sv.busy, onclick: function () { restoreFlow('recent'); } }, [ctx === 'gameover' ? '최근 저장으로 돌아가기' : '이어하기 — 최근 저장'])); acts.push(h('p', { class: 'save-desc', text: ptDesc(l.recent) })); }
        else kids.push(h('p', { class: 'save-note', text: invalidText(l.recent, '최근') }));
      }
      if (l.previous) {
        if (l.previous.valid) { any = true; acts.push(h('button', { class: 'secondary', id: 'btn-restore-previous', type: 'button', disabled: sv.busy || ws !== 'WRITER', onclick: function () { restoreFlow('previous'); } }, ['이전 저장으로 되돌아가기'])); acts.push(h('p', { class: 'save-desc', text: ptDesc(l.previous) + (ws !== 'WRITER' ? ' · 저장 권한이 있는 탭에서만 가능' : '') })); }
        else kids.push(h('p', { class: 'save-note', text: invalidText(l.previous, '이전') }));
      }
      if (!l.recent && !l.previous) kids.push(h('p', { class: 'save-note', text: '이 브라우저에 저장된 기록이 없습니다.' }));
      if ((l.quarantine || []).length) kids.push(h('p', { class: 'hint', text: '손상되었거나 호환되지 않는 저장 기록 ' + l.quarantine.length + '건은 삭제하지 않고 보관 중입니다.' }));
      if (acts.length) kids.push(h('div', { class: 'actions save-actions' }, acts));
      if (any) kids.push(h('p', { class: 'hint', text: '복원하면 시간은 정지된 상태로 시작합니다. 카드를 닫아도 자동으로 재개되지 않으며 ▶ 재개를 눌러야 진행됩니다.' }));
    }
    var tail = [h('button', { class: 'secondary', id: 'btn-new-game', type: 'button', disabled: sv.busy, onclick: restart }, [ctx === 'gameover' ? '처음부터 다시 시작' : '새 게임'])];
    if (ctx === 'gameover') tail.push(h('button', { class: 'secondary', id: 'btn-exit', type: 'button', disabled: sv.busy, onclick: exitToTitle }, ['나가기 (타이틀 화면으로)']));
    kids.push(h('div', { class: 'actions save-actions' }, tail));
    if (ctx === 'gameover') kids.push(h('p', { class: 'hint', text: '나가기는 저장된 기록을 바꾸지 않고 타이틀 화면으로 돌아갑니다. 자동으로 이어하거나 새로 시작하지 않습니다.' }));
    return h('section', { class: 'save-panel', id: 'save-panel', 'data-ctx': ctx }, kids);
  }

  /* --- 상단 저장 상태 줄: 복원 안내 · 저장 불가 · 저장 실패(지속 상태, 중복 팝업 없음, 성공하면 해제) --- */
  function renderBanner() {
    var el = $('save-banner'); if (!el) return;
    var s = engine.s, msgs = [], st = persist ? persist.status() : null;
    if (qaNs) msgs.push({ cls: 'warn', t: 'QA 격리 저장소 사용 중(이름 공간 ' + qaNs + ') — 실제 게임 저장과 무관한 시험 화면입니다.' });
    if (s.started) {
      if (sv.restoredNote && (gameFinished(s) || s.executed)) sv.restoredNote = null;      // MVP-R2: 복원 뒤 결행·엔딩에 이르면 '▶ 재개' 안내는 더 이상 맞지 않는다 (재개할 시간이 없다)
      if (sv.restoredNote && engine.resumeHeld() && !s.gameOver) msgs.push({ cls: 'ok', t: '저장 시점(' + E.timeLabel(sv.restoredNote.day) + ')으로 복원했습니다. 시간은 정지되어 있고, 카드를 닫아도 자동으로 재개되지 않습니다. ▶ 재개를 눌러 진행하세요.' });
      else if (sv.restoredNote && !engine.resumeHeld()) sv.restoredNote = null;
      if (st && st.writeState !== 'WRITER' && st.writeState !== 'UNINIT') msgs.push({ cls: 'warn', t: noSaveReason(st.writeState) });
      else if (!persist) msgs.push({ cls: 'warn', t: noSaveReason('UNSUPPORTED') });
      else if (st && st.consecutiveFailures > 0) msgs.push({ cls: 'warn', t: st.lastSuccessAt == null ? '저장에 실패했습니다. 아직 저장된 진행이 없어, 이대로 계속하면 창을 닫을 때 진행을 잃습니다. 계속 진행할 수는 있습니다.' : '저장에 실패했습니다. 계속 진행할 수 있지만 마지막 성공 저장(' + fmtTime(st.lastSuccessAt) + ') 이후의 진행은 저장되지 않아 잃을 수 있습니다.' });
    }
    var canClaim = !!(s.started && !s.gameOver && st && (st.writeState === 'PROMOTION_PENDING' || st.writeState === 'CONFLICT'));
    if (s.started && sv.claimNote && !(sv.claimNote.cls === 'warn' && s.gameOver)) {
      if (sv.claimNote.cls === 'ok' && !(st && st.writeState === 'WRITER' && !(st.lastSuccessAt != null && st.lastSuccessAt >= sv.claimNote.at))) sv.claimNote = null;
      else msgs.push(sv.claimNote);
    }
    el.textContent = '';
    msgs.forEach(function (m) { el.appendChild(h('p', { class: 'sb-' + m.cls, text: m.t })); });
    if (canClaim) el.appendChild(h('div', { class: 'sb-actions' }, [bannerClaimBtn()]));
    el.hidden = !msgs.length && !canClaim;
  }
  function onPersistStatus(st) {
    var w = st && st.writeState, moved = w !== lastWs; lastWs = w;
    renderBanner();
    if (!engine.s.started) { render(); if (moved && (w === 'PROMOTION_PENDING' || w === 'CONFLICT')) refreshList(); }    // 승격 시 다른 탭이 만든 저장 목록을 다시 읽어 시작 화면에 반영
    else if (engine.s.gameOver && $('save-panel')) updatePanels();
    refreshConfirm();
  }

  /* --- Game Over 공통 표시: 종료 안내 · 문학 원고 · 복귀 선택을 분리. 시간 정지, 자동 진행·타이머 없음 --- */
  function paintSeen() {
    var el = $('go-seen'), go = engine.s.gameOver; if (!el || !go || !sv.seen || sv.seen.id !== go.contentId) return;
    if (sv.seen.count > 0) { el.textContent = '이 기록은 이전에 읽은 적이 있습니다. (참고용 표시이며 진행과는 무관합니다.)'; el.hidden = false; }
  }
  function onGameOverShown(id) {                                        // 누적 감상 이력: 현재 도달한 콘텐츠에 대해서만, 진행 상태와 별도 레코드. 실패해도 진행과 무관
    if (sv.goKey === id) return;
    sv.goKey = id;
    refreshList();                                                       // 복귀 선택에 최신 저장 목록을 보여 준다
    if (!persist) return;
    persist.getViewed().then(function (r) { var it = r && r.ok && r.items && r.items[id]; sv.seen = { id: id, count: it ? it.count : 0 }; paintSeen(); return persist.recordViewed(id); }).then(function () {}, function () {});
  }
  function renderGameOver() {
    var go = engine.s.gameOver, def = GO ? GO.get(go.contentId) : null, kids = [];
    kids.push(h('p', { class: 'cardmeta', text: E.timeLabel(go.day) + (DEBUG ? ' · ' + go.contentId : '') }));
    kids.push(h('div', { class: 'chip chip-boundary' }, ['Game Over']));
    kids.push(h('h2', { class: 'title', id: 'go-title', text: def ? def.title : '표시할 기록 없음' }));
    var gofig = def ? illFig(ILL && ILL.forGameOver(go.contentId), 'stage') : null; if (gofig) kids.push(gofig);      // S01-ILL-R5-MAINLINE
    kids.push(h('div', { class: 'go-notice', id: 'go-notice', role: 'note' }, [      // H13-R2 QA20: 종료 안내 문구는 기본 접힘(문구·저장·복귀 기능 불변)
      h('details', { class: 'go-notice-fold', id: 'go-notice-fold' }, [
        h('summary', { text: '안내' }),
        h('p', { text: '이번 판은 여기서 끝났습니다.' }),
        h('p', { text: '아래 기록은 읽어도 저장된 진행에 아무 변화가 없습니다. 읽는 시간에 제한은 없으며, 언제든 “복귀 선택”에서 저장된 시점으로 돌아가거나 처음부터 다시 시작할 수 있습니다.' })]),
      h('p', { class: 'hint', id: 'go-seen', hidden: true })]));
    if (def) {
      var body = [];
      def.scenes.forEach(function (sc) { body.push(h('h3', { class: 'go-scene', text: sc.heading })); body = body.concat(paras(sc.paras, 'lead serif')); });
      if (def.closing) { body.push(h('h3', { class: 'go-scene go-closing', text: def.closing.heading })); body = body.concat(paras(def.closing.paras, 'lead serif')); }
      kids.push(h('section', { class: 'go-text', id: 'go-text', 'aria-label': '기록 · ' + def.title }, body));
    } else kids.push(h('p', { class: 'save-note', text: '이 버전에는 해당 종료 기록을 표시할 데이터가 없습니다. 다른 기록으로 대체하지 않습니다. 아래에서 ‘복귀 선택’을 이용할 수 있습니다.' }));
    var cpo = engine.checkpointFor ? engine.checkpointFor(go.contentId) : null;      // BRANCH-01: Dead End 복귀 지점(판 안의 휘발 스냅숏). 없으면(새로고침 등) 아래 복귀 선택만 쓴다
    if (cpo) kids.push(h('section', { class: 'save-panel go-checkpoint', id: 'go-checkpoint' }, [
      h('h3', { text: '그 전으로' }),
      h('p', { class: 'save-desc', text: E.timeLabel(cpo.day) + ', 그 일이 있기 전으로 돌아간다. 저장된 기록은 바뀌지 않는다.' }),
      h('div', { class: 'actions save-actions' }, [h('button', { class: 'primary', id: 'btn-checkpoint', type: 'button', onclick: function () {
        var r = engine.restoreCheckpoint(go.contentId); if (!r || !r.ok) return;
        afterLeave(); sv.newGameReady = false; sv.restoredNote = { day: cpo.day }; window.scrollTo(0, 0); render(); } }, [(def && def.returnLabel) || '그 전으로 돌아간다'])])]));
    kids.push(savePanel('gameover'));
    if (G.COUP_TRILOGY && G.COUP_TRILOGY.renderGameOverBridge) {
      var tbGo = G.COUP_TRILOGY.renderGameOverBridge({ scenarioId: SC.id, contentId: go.contentId, state: engine.s });
      if (tbGo) kids.push(tbGo);
    }
    kids.push(h('div', { class: 'go-sticky' }, [h('button', { class: 'secondary', id: 'btn-go-return', type: 'button', onclick: function () {
      var checkpoint = $('btn-checkpoint');
      var el = checkpoint || $('save-panel'); if (!el) return; el.scrollIntoView({ block: 'start' }); var b = checkpoint || el.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); } }, ['복귀 선택으로 이동'])]));
    return h('article', { class: 'card gameover' }, kids);
  }

  /* ---------- 입력 · 구동 ---------- */
  btnPause.addEventListener('click', function () { engine.togglePause(); });
  Array.prototype.forEach.call(speedBtns.children, function (b) {
    b.addEventListener('click', function () { engine.setSpeed(+b.getAttribute('data-speed')); });
  });
  $('btn-newgame').addEventListener('click', restart);
  $('btn-prologue').addEventListener('click', openPrologue);

  var last = performance.now();
  setInterval(function () {
    var now = performance.now(), dt = Math.min(now - last, CFG.MAX_FRAME_MS);
    last = now;
    if (prologueEl || charEl || feedNewsEl || confirmEl || readyEl || (G.COUP_MENU && G.COUP_MENU.isOpen && G.COUP_MENU.isOpen())) return;     // 프롤로그·카드·신문 팝업·형편 창·메뉴 열람 중에는 시간 미진행
    engine.tick(dt);
  }, 50);

  if (DEBUG) { $('stage-footer').hidden = false; $('stage-label').textContent = CFG.STAGE_LABEL; $('stage-note').textContent = ' · 모든 수치·기간·시간 배율은 PROTOTYPE_ONLY'; }
  if (persist) { persist.subscribe(onPersistStatus); persist.attach(engine); persist.init().then(refreshList, refreshList); }       // 저장 체계 시작: 자동 복원·자동 진행 없음
  G.COUP = {
    engine: engine, config: CFG, persist: persist, qaNamespace: qaNamespace, qa: qaNs, scenario: SC,
    ui: {
      fmtTime: fmtTime,
      timeLabel: function (d) { return E.timeLabel(d); },
      noSaveReason: noSaveReason,
      errText: errText,
      invalidText: invalidText,
      syncScrollLock: syncScrollLock,
      resetFrameClock: function () { last = performance.now(); },
      hasOtherModal: function () { return !!(prologueEl || charEl || feedNewsEl || confirmEl || readyEl || $('news-overlay')); },
      restoreSlot: function (which, expectId) {
        if (sv.busy || !persist) return Promise.resolve({ ok: false, reason: 'BUSY' });
        sv.busy = true; sv.error = null; updatePanels();
        return persist.restore(engine, which, { expectId: expectId }).then(function (r) {
          sv.busy = false;
          if (r.ok) { afterLeave(); sv.newGameReady = false; sv.restoredNote = { day: r.gameDay, savedAt: r.savedAt }; markOpenPanelsSeen(); render(); }      // UX-FIX P-4: 이어한 판에서 이미 열려 있던 공작 탭에는 「새 공작」 표시를 붙이지 않는다
          else { sv.error = errText(r); updatePanels(); }
          return refreshList().then(function () { return r; });
        });
      },
      refreshSaveList: refreshList
    }
  };   // 관찰·QA·공통 메뉴 접근점
  render();
})(window);
