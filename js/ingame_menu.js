/* 쿠오바디스(COUP VADIS) S01~S03 공통 인게임 메뉴 컨트롤러 (RC-03 R0)
 * - 확정 7종 기능: ① 게임 계속하기 ② 게임 저장 ③ 게임 불러오기 ④ 기존 음량 조절(무수정 호스팅)
 *   ⑤ 글자 크기 조절(90/100/112/125%) ⑥ 언어 변경(확장 훅) ⑦ 메인 메뉴 복귀(2단계 확인 + 결행 이후 미저장 안내)
 * - 보호선: IndexedDB 스키마·키·잠금·결행 후 미저장 규칙 및 기존 음량 제어·저장 키 무수정.
 */
(function (G) {
  'use strict';
  var doc = G.document;
  var FONT_KEY = 'coup-pref-font-scale-v1';
  var LANG_KEY = 'coup-pref-lang-v1';
  var FONT_STEPS = [
    { key: '90', scale: 0.9, label: '작게', pct: '90%' },
    { key: '100', scale: 1, label: '보통', pct: '100%' },
    { key: '112', scale: 1.12, label: '크게', pct: '112%' },
    { key: '125', scale: 1.25, label: '아주 크게', pct: '125%' }
  ];

  /* ── 다국어 확장 훅 (window.COUP_I18N) ── */
  var packs = { ko: { label: '한국어 (기본)', ready: true, strings: {} } };
  var currentLang = 'ko';
  function loadLang() {
    try {
      var saved = G.localStorage.getItem(LANG_KEY);
      if (saved && packs[saved] && packs[saved].ready) currentLang = saved;
    } catch (e) {}
    return currentLang;
  }
  function setLang(code) {
    if (!packs[code] || !packs[code].ready) return false;
    currentLang = code;
    try { G.localStorage.setItem(LANG_KEY, code); } catch (e) {}
    if (doc && doc.documentElement) doc.documentElement.lang = code;
    return true;
  }
  function registerPack(code, def) {
    if (!code || !def) return;
    packs[code] = { label: def.label || code, ready: def.ready !== false, strings: def.strings || {} };
  }
  function t(key, fallback) {
    var p = packs[currentLang];
    return (p && p.strings && p.strings[key] != null) ? p.strings[key] : fallback;
  }
  G.COUP_I18N = {
    KEY: LANG_KEY,
    getLang: function () { return currentLang; },
    setLang: setLang,
    registerPack: registerPack,
    listPacks: function () { return Object.keys(packs); },
    t: t
  };
  loadLang();

  /* ── 글자 크기 배율 (coup-pref-font-scale-v1) ── */
  var currentFontKey = '100';
  function stepByKey(k) {
    for (var i = 0; i < FONT_STEPS.length; i++) if (FONT_STEPS[i].key === String(k)) return FONT_STEPS[i];
    return FONT_STEPS[1];
  }
  function applyFontScale(k, persistPref) {
    var st = stepByKey(k);
    currentFontKey = st.key;
    if (doc && doc.documentElement) {
      doc.documentElement.style.setProperty('--coup-font-scale', String(st.scale));
      doc.documentElement.setAttribute('data-font-scale', st.key);
    }
    if (persistPref) {
      try { G.localStorage.setItem(FONT_KEY, st.key); } catch (e) {}
    }
    return st;
  }
  (function initFontPref() {
    var saved = '100';
    try { saved = G.localStorage.getItem(FONT_KEY) || '100'; } catch (e) {}
    applyFontScale(saved, false);
  })();

  /* ── DOM 헬퍼 ── */
  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    (kids || []).forEach(function (c) {
      if (c != null) el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return el;
  }
  function fmtClockNow(ms) {
    try { return new Date(ms || Date.now()).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    catch (e) { return ''; }
  }

  var MENU_ICON = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3 5h14M3 10h14M3 15h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  var openState = false;
  var wasRunning = false;
  var triggerBtn = null;
  var overlayEl = null;
  var refs = {};
  var audioHosted = false;
  var pendingLoadSlot = null;

  function coup() { return G.COUP || null; }

  function inNoSaveZone() {
    var C = coup();
    if (!C || !C.engine) return false;
    var s = C.engine.s;
    return !!(s.declare || s.executed || (s.execution && s.execution.status === 'DECLARED'));
  }

  function hostAudioBody() {
    if (!refs.audioHost) return;
    var A = G.S01_AUDIO;
    if (!A || !A.ui || !A.ui.body) {
      if (!audioHosted && refs.audioEmpty) refs.audioEmpty.hidden = false;
      return;
    }
    if (refs.audioEmpty) refs.audioEmpty.hidden = true;
    if (A.ui.body.parentNode !== refs.audioHost) {
      refs.audioHost.appendChild(A.ui.body);
    }
    audioHosted = true;
    if (typeof A.ui.sync === 'function') A.ui.sync();
  }

  function refreshSaveButton() {
    var C = coup();
    if (!C || !C.engine || !refs.saveBtn || !refs.saveMsg) return;
    var e = C.engine, p = C.persist, block = e.saveBlockReason ? e.saveBlockReason() : null;
    var ws = p ? p.status().writeState : 'UNSUPPORTED';
    refs.saveMsg.className = 'igm-status';
    if (block) {
      refs.saveBtn.disabled = true;
      if (block === 'NOT_STARTED') {
        refs.saveMsg.textContent = '게임을 시작한 뒤 저장할 수 있습니다.';
      } else {
        refs.saveMsg.textContent = '결행 선언 이후·결말 구간에서는 저장할 수 없습니다.';
        refs.saveMsg.classList.add('is-warn');
      }
      return;
    }
    if (!p || ws !== 'WRITER') {
      refs.saveBtn.disabled = true;
      refs.saveMsg.textContent = (C.ui && C.ui.noSaveReason) ? C.ui.noSaveReason(ws) : '이 환경에서는 저장할 수 없습니다.';
      refs.saveMsg.classList.add('is-warn');
      return;
    }
    refs.saveBtn.disabled = false;
    if (!refs.saveMsg.getAttribute('data-sticky')) {
      refs.saveMsg.textContent = '현재 진행 시점을 이 기기에 즉시 저장합니다.';
    }
  }

  function onSaveClick() {
    var C = coup();
    if (!C || !C.engine || !C.persist || refs.saveBtn.disabled) return;
    refs.saveBtn.disabled = true;
    refs.saveMsg.className = 'igm-status';
    refs.saveMsg.textContent = '저장하는 중…';
    C.persist.save(C.engine).then(function (r) {
      if (r && r.ok) {
        refs.saveMsg.className = 'igm-status is-ok';
        refs.saveMsg.setAttribute('data-sticky', '1');
        if (r.skipped === 'DUPLICATE') {
          refs.saveMsg.textContent = '저장되었습니다 (' + fmtClockNow(Date.now()) + ' · 최근 저장과 동일)';
        } else {
          refs.saveMsg.textContent = '저장되었습니다 (' + fmtClockNow(r.savedAt) + ')';
        }
        if (C.ui && C.ui.refreshSaveList) C.ui.refreshSaveList();
        if (refs.loadPanel && !refs.loadPanel.hidden) refreshLoadList();
      } else {
        refs.saveMsg.className = 'igm-status is-warn';
        refs.saveMsg.setAttribute('data-sticky', '1');
        var reason = (r && r.reason === 'BLOCKED')
          ? '결행 선언 이후·결말 구간에서는 저장할 수 없습니다.'
          : (C.ui && C.ui.errText) ? C.ui.errText(r) : '저장에 실패했습니다.';
        refs.saveMsg.textContent = reason;
      }
      refreshSaveButton();
    }, function () {
      refs.saveMsg.className = 'igm-status is-warn';
      refs.saveMsg.textContent = '저장소 오류로 저장하지 못했습니다.';
      refreshSaveButton();
    });
  }

  function hideLoadConfirm() {
    pendingLoadSlot = null;
    if (refs.loadConfirm) refs.loadConfirm.hidden = true;
  }

  function showLoadConfirm(which, slot) {
    pendingLoadSlot = { which: which, id: slot.id };
    var label = which === 'recent' ? '최근 저장' : '이전 저장';
    var C = coup();
    var desc = (C && C.ui) ? (C.ui.fmtTime(slot.savedAt) + ' · ' + (slot.gameDay != null ? C.ui.timeLabel(slot.gameDay) : '')) : '';
    refs.loadConfirmText.textContent = '[' + label + (desc ? ' · ' + desc : '') + '] 현재 진행 중인 내용은 저장되지 않은 경우 사라집니다. 이 기록을 불러오시겠습니까?';
    refs.loadConfirm.hidden = false;
    refs.loadConfirmOk.focus();
  }

  function executeLoad() {
    var C = coup();
    if (!pendingLoadSlot || !C || !C.ui || !C.ui.restoreSlot) return;
    var req = pendingLoadSlot;
    hideLoadConfirm();
    refs.loadStatus.className = 'igm-status';
    refs.loadStatus.textContent = '기록을 불러오는 중…';
    C.ui.restoreSlot(req.which, req.id).then(function (r) {
      if (r && r.ok) {
        wasRunning = false;   // 기존 규격: 복원 직후 시계는 항상 일시정지 상태로 시작
        closeMenu({ skipResume: true });
      } else {
        refs.loadStatus.className = 'igm-status is-warn';
        refs.loadStatus.textContent = (C.ui && C.ui.errText) ? C.ui.errText(r) : '불러오기에 실패했습니다.';
        refreshLoadList();
      }
    }, function () {
      refs.loadStatus.className = 'igm-status is-warn';
      refs.loadStatus.textContent = '저장소 오류로 불러오지 못했습니다.';
    });
  }

  function refreshLoadList() {
    var C = coup();
    if (!refs.loadSlots) return;
    refs.loadSlots.textContent = '';
    hideLoadConfirm();
    if (!C || !C.persist) {
      refs.loadStatus.className = 'igm-status is-warn';
      refs.loadStatus.textContent = '이 환경에서는 저장된 기록을 확인할 수 없습니다.';
      return;
    }
    refs.loadStatus.className = 'igm-status';
    refs.loadStatus.textContent = '저장된 기록을 확인하는 중…';
    C.persist.list().then(function (l) {
      refs.loadSlots.textContent = '';
      if (!l || !l.ok) {
        refs.loadStatus.className = 'igm-status is-warn';
        refs.loadStatus.textContent = '저장된 기록을 읽지 못했습니다.';
        return;
      }
      var ws = C.persist.status().writeState;
      var entries = [
        { which: 'recent', label: '최근 저장', info: l.recent },
        { which: 'previous', label: '이전 저장', info: l.previous }
      ].filter(function (x) { return !!x.info; });
      if (!entries.length) {
        refs.loadStatus.className = 'igm-status';
        refs.loadStatus.textContent = '저장된 기록이 없습니다.';
        return;
      }
      refs.loadStatus.textContent = '불러오면 시간은 일시정지 상태로 시작합니다.';
      entries.forEach(function (item) {
        var inf = item.info;
        var card = h('div', { class: 'igm-slot', 'data-slot': item.which });
        var head = h('div', { class: 'igm-slot-head' }, [
          h('span', { class: 'igm-slot-name', text: item.label })
        ]);
        card.appendChild(head);
        if (inf.valid) {
          var whenStr = C.ui ? C.ui.fmtTime(inf.savedAt) : String(inf.savedAt || '');
          var dayStr = (C.ui && inf.gameDay != null) ? C.ui.timeLabel(inf.gameDay) : '시점 알 수 없음';
          card.appendChild(h('p', { class: 'igm-slot-meta', text: '저장 시각: ' + whenStr }));
          card.appendChild(h('p', { class: 'igm-slot-meta', text: '진행 시점: ' + dayStr }));
          var needWriter = item.which === 'previous' && ws !== 'WRITER';
          if (needWriter) {
            card.appendChild(h('p', { class: 'igm-status is-warn', text: '이전 저장 복원은 저장 권한이 있는 탭에서만 가능합니다.' }));
          }
          card.appendChild(h('button', {
            type: 'button',
            class: 'igm-btn',
            id: 'igm-load-' + item.which,
            disabled: needWriter,
            onclick: function () { showLoadConfirm(item.which, inf); }
          }, [item.label + ' 불러오기']));
        } else {
          var badMsg = (C.ui && C.ui.invalidText) ? C.ui.invalidText(inf, item.label) : '이 저장은 사용할 수 없습니다.';
          card.appendChild(h('p', { class: 'igm-status is-warn', text: badMsg }));
        }
        refs.loadSlots.appendChild(card);
      });
    }, function () {
      refs.loadStatus.className = 'igm-status is-warn';
      refs.loadStatus.textContent = '저장소 오류로 목록을 읽지 못했습니다.';
    });
  }

  function syncFontButtons() {
    if (!refs.fontBtns) return;
    refs.fontBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-scale-key') === currentFontKey));
    });
  }

  function syncLangUI(noteText) {
    if (refs.langKo) refs.langKo.setAttribute('aria-pressed', String(currentLang === 'ko'));
    if (refs.langEn) {
      var enReady = !!(packs.en && packs.en.ready);
      refs.langEn.setAttribute('aria-pressed', String(currentLang === 'en'));
      refs.langEn.textContent = enReady ? 'English' : 'English (준비 중)';
    }
    if (refs.langNote) {
      refs.langNote.textContent = noteText || '현재 한국어만 지원되며, 번역 추가 시 이곳에서 전환할 수 있습니다.';
    }
  }

  function openMainMenuConfirm() {
    if (!refs.mainConfirm) return;
    if (inNoSaveZone()) {
      refs.mainConfirmText.textContent = '현재 결행 선언 이후 구간은 자동·수동 저장이 되지 않습니다. 지금 메인 메뉴로 돌아가면 다음 실행 시 마지막 저장 시점으로 되돌아갑니다. 이동하시겠습니까?';
    } else {
      refs.mainConfirmText.textContent = '메인 메뉴로 돌아가시겠습니까? 마지막 저장 이후의 진행 내용은 사라질 수 있습니다.';
    }
    refs.mainConfirm.hidden = false;
    refs.mainConfirmOk.focus();
  }

  function buildModal() {
    if (overlayEl) return overlayEl;

    var closeBtn = h('button', {
      type: 'button', class: 'igm-close', id: 'igm-close', 'aria-label': '메뉴 닫기', text: '✕',
      onclick: function () { closeMenu(); }
    });
    var head = h('div', { class: 'igm-head' }, [
      h('h2', { class: 'igm-title', id: 'igm-title', text: '게임 메뉴' }),
      closeBtn
    ]);

    /* ① 게임 계속하기 */
    var continueBtn = h('button', {
      type: 'button', class: 'igm-btn igm-btn-primary', id: 'igm-continue',
      onclick: function () { closeMenu(); }
    }, ['게임 계속하기']);

    /* ② 게임 저장 · ③ 게임 불러오기 (독립 버튼) */
    var saveBtn = h('button', {
      type: 'button', class: 'igm-btn', id: 'igm-save',
      onclick: onSaveClick
    }, ['게임 저장']);
    var saveMsg = h('p', { class: 'igm-status', id: 'igm-save-msg', role: 'status', 'aria-live': 'polite' });

    var loadToggle = h('button', {
      type: 'button', class: 'igm-btn igm-btn-toggle', id: 'igm-load-toggle', 'aria-expanded': 'false', 'aria-controls': 'igm-load-panel',
      onclick: function () {
        var nextOpen = refs.loadPanel.hidden;
        refs.loadPanel.hidden = !nextOpen;
        loadToggle.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) refreshLoadList();
      }
    }, [h('span', { text: '게임 불러오기' }), h('span', { class: 'igm-chev', 'aria-hidden': 'true', text: '▾' })]);

    var loadStatus = h('p', { class: 'igm-status', id: 'igm-load-status', role: 'status', 'aria-live': 'polite' });
    var loadSlots = h('div', { id: 'igm-load-slots' });
    var loadConfirmText = h('p', { class: 'igm-confirm-text', id: 'igm-load-confirm-text' });
    var loadConfirmOk = h('button', { type: 'button', class: 'igm-btn igm-btn-primary', id: 'igm-load-confirm-ok', onclick: executeLoad }, ['불러오기']);
    var loadConfirmCancel = h('button', { type: 'button', class: 'igm-btn', id: 'igm-load-confirm-cancel', onclick: hideLoadConfirm }, ['취소']);
    var loadConfirm = h('div', { class: 'igm-confirm-box', id: 'igm-load-confirm', hidden: true }, [
      loadConfirmText,
      h('div', { class: 'igm-row-2' }, [loadConfirmOk, loadConfirmCancel])
    ]);
    var loadPanel = h('div', { class: 'igm-subpanel', id: 'igm-load-panel', hidden: true }, [loadStatus, loadSlots, loadConfirm]);

    /* ④ 기존 음량 조절 (무수정 재사용 호스팅) */
    var audioToggle = h('button', {
      type: 'button', class: 'igm-btn igm-btn-toggle', id: 'igm-audio-toggle', 'aria-expanded': 'false', 'aria-controls': 'igm-audio-panel',
      onclick: function () {
        var nextOpen = refs.audioPanel.hidden;
        refs.audioPanel.hidden = !nextOpen;
        audioToggle.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) hostAudioBody();
      }
    }, [h('span', { text: '음량 조절' }), h('span', { class: 'igm-chev', 'aria-hidden': 'true', text: '▾' })]);
    var audioEmpty = h('p', { class: 'igm-status', text: '음향 모듈을 불러오는 중입니다.' });
    var audioHost = h('div', { class: 'igm-audio-host s01snd-dlg-vars', id: 'igm-audio-host' }, [audioEmpty]);
    var audioPanel = h('div', { class: 'igm-subpanel', id: 'igm-audio-panel', hidden: true }, [audioHost]);

    /* ⑤ 글자 크기 조절 */
    var fontBtns = FONT_STEPS.map(function (st) {
      return h('button', {
        type: 'button', class: 'igm-seg-btn', id: 'igm-font-' + st.key,
        'data-scale-key': st.key, 'aria-pressed': String(st.key === currentFontKey),
        onclick: function () { applyFontScale(st.key, true); syncFontButtons(); }
      }, [st.label, h('small', { text: st.pct })]);
    });

    /* ⑥ 언어 변경 */
    var langNote = h('p', { class: 'igm-status', id: 'igm-lang-note' });
    var langKo = h('button', {
      type: 'button', class: 'igm-seg-btn', id: 'igm-lang-ko', 'aria-pressed': 'true',
      onclick: function () { setLang('ko'); syncLangUI('한국어가 선택되어 있습니다.'); }
    }, ['한국어 (기본)']);
    var langEn = h('button', {
      type: 'button', class: 'igm-seg-btn', id: 'igm-lang-en', 'aria-pressed': 'false',
      onclick: function () {
        if (packs.en && packs.en.ready) { setLang('en'); syncLangUI('English selected.'); }
        else syncLangUI('현재 한국어만 지원되며, 번역 추가 시 이곳에서 전환할 수 있습니다.');
      }
    }, ['English (준비 중)']);

    /* ⑦ 메인 메뉴 복귀 */
    var mainBtn = h('button', {
      type: 'button', class: 'igm-btn igm-btn-danger', id: 'igm-mainmenu',
      onclick: openMainMenuConfirm
    }, ['메인 메뉴로 돌아가기']);
    var mainConfirmText = h('p', { class: 'igm-confirm-text', id: 'igm-mainmenu-confirm-text' });
    var mainConfirmOk = h('button', {
      type: 'button', class: 'igm-btn igm-btn-danger', id: 'igm-mainmenu-ok',
      onclick: function () { G.location.href = 'menu.html'; }
    }, ['메인 메뉴로 이동']);
    var mainConfirmCancel = h('button', {
      type: 'button', class: 'igm-btn', id: 'igm-mainmenu-cancel',
      onclick: function () { refs.mainConfirm.hidden = true; mainBtn.focus(); }
    }, ['취소']);
    var mainConfirm = h('div', { class: 'igm-confirm-box', id: 'igm-mainmenu-confirm', hidden: true }, [
      mainConfirmText,
      h('div', { class: 'igm-row-2' }, [mainConfirmOk, mainConfirmCancel])
    ]);

    var body = h('div', { class: 'igm-body' }, [
      h('div', { class: 'igm-section' }, [continueBtn]),
      h('div', { class: 'igm-section' }, [
        h('p', { class: 'igm-sec-label', text: '저장 및 불러오기' }),
        saveBtn,
        saveMsg,
        loadToggle,
        loadPanel
      ]),
      h('div', { class: 'igm-section' }, [
        h('p', { class: 'igm-sec-label', text: '음향' }),
        audioToggle,
        audioPanel
      ]),
      h('div', { class: 'igm-section' }, [
        h('p', { class: 'igm-sec-label', text: '글자 크기' }),
        h('div', { class: 'igm-seg-4', id: 'igm-font-group', role: 'group', 'aria-label': '글자 크기' }, fontBtns)
      ]),
      h('div', { class: 'igm-section' }, [
        h('p', { class: 'igm-sec-label', text: '언어' }),
        h('div', { class: 'igm-row-2', id: 'igm-lang-group', role: 'group', 'aria-label': '언어 선택' }, [langKo, langEn]),
        langNote
      ]),
      h('div', { class: 'igm-section' }, [
        mainBtn,
        mainConfirm
      ])
    ]);

    var card = h('article', { class: 'igm-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'igm-title' }, [head, body]);
    overlayEl = h('div', {
      class: 'igm-overlay', id: 'igm-overlay', hidden: true,
      onclick: function (ev) { if (ev.target === overlayEl) closeMenu(); }
    }, [card]);

    doc.body.appendChild(overlayEl);
    refs = {
      closeBtn: closeBtn, continueBtn: continueBtn,
      saveBtn: saveBtn, saveMsg: saveMsg,
      loadToggle: loadToggle, loadPanel: loadPanel, loadStatus: loadStatus, loadSlots: loadSlots,
      loadConfirm: loadConfirm, loadConfirmText: loadConfirmText, loadConfirmOk: loadConfirmOk,
      audioToggle: audioToggle, audioPanel: audioPanel, audioHost: audioHost, audioEmpty: audioEmpty,
      fontBtns: fontBtns, langKo: langKo, langEn: langEn, langNote: langNote,
      mainBtn: mainBtn, mainConfirm: mainConfirm, mainConfirmText: mainConfirmText, mainConfirmOk: mainConfirmOk
    };
    syncFontButtons();
    syncLangUI();
    return overlayEl;
  }

  function openMenu() {
    if (openState) return;
    buildModal();
    var C = coup();
    wasRunning = !!(C && C.engine && C.engine.canRun() && !C.engine.s.userPaused);
    if (wasRunning && C && C.engine) {
      C.engine.togglePause();
    }
    openState = true;
    refs.saveMsg.removeAttribute('data-sticky');
    refs.mainConfirm.hidden = true;
    hideLoadConfirm();
    refreshSaveButton();
    if (!refs.loadPanel.hidden) refreshLoadList();
    hostAudioBody();
    overlayEl.hidden = false;
    if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'true');
    if (C && C.ui && C.ui.syncScrollLock) C.ui.syncScrollLock();
    refs.continueBtn.focus({ preventScroll: true });
  }

  function closeMenu(opt) {
    opt = opt || {};
    if (!openState) return;
    openState = false;
    if (overlayEl) overlayEl.hidden = true;
    if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'false');
    var C = coup();
    if (!opt.skipResume && wasRunning && C && C.engine && C.engine.canRun() && C.engine.s.userPaused) {
      C.engine.togglePause();
    }
    wasRunning = false;
    if (C && C.ui && C.ui.resetFrameClock) C.ui.resetFrameClock();
    if (C && C.ui && C.ui.syncScrollLock) C.ui.syncScrollLock();
    if (triggerBtn && doc.contains(triggerBtn)) {
      try { triggerBtn.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function toggleMenu() {
    if (openState) closeMenu();
    else openMenu();
  }

  function mountTrigger() {
    if (doc.getElementById('btn-ingame-menu')) return;
    var host = doc.querySelector('#topbar .row1-btns') || doc.querySelector('#topbar .row1') || doc.getElementById('topbar');
    if (!host) return;
    triggerBtn = h('button', {
      type: 'button',
      id: 'btn-ingame-menu',
      class: 'mini igm-trigger',
      'aria-haspopup': 'dialog',
      'aria-expanded': 'false',
      'aria-controls': 'igm-overlay',
      title: '게임 메뉴',
      onclick: toggleMenu
    }, [
      h('span', { class: 'igm-trigger-ico', html: MENU_ICON }),
      h('span', { class: 'igm-trigger-txt', text: '메뉴' })
    ]);
    host.appendChild(triggerBtn);
  }

  /* Esc 토글 (다른 모달·크레딧 다이얼로그가 열려 있지 않을 때만) */
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (doc.querySelector('dialog[open]')) return; // 음원 출처·권리 등 네이티브 dialog 우선
    if (openState) {
      e.preventDefault();
      e.stopPropagation();
      closeMenu();
      return;
    }
    var C = coup();
    if (C && C.ui && C.ui.hasOtherModal && C.ui.hasOtherModal()) return;
    var nb = doc.getElementById('nb-main-fold'), pf = doc.getElementById('nb-people-fold');
    if ((nb && nb.open) || (pf && pf.open)) return;
    if (doc.getElementById('ill-intro')) return;
    if (doc.getElementById('trilogy-overlay')) return;
    e.preventDefault();
    openMenu();
  }, true);

  doc.addEventListener('coup:audio-ready', function () {
    hostAudioBody();
  });

  function boot() {
    mountTrigger();
    buildModal();
    hostAudioBody();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  G.COUP_MENU = {
    open: openMenu,
    close: closeMenu,
    toggle: toggleMenu,
    isOpen: function () { return openState; },
    setFontScale: function (k) { var s = applyFontScale(k, true); syncFontButtons(); return s; },
    getFontScale: function () { return currentFontKey; },
    FONT_KEY: FONT_KEY,
    LANG_KEY: LANG_KEY
  };
})(window);
