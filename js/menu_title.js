(function () {
  'use strict';
  var title = document.getElementById('title-screen');
  var scenarios = document.getElementById('scenario-screen');
  var start = document.getElementById('start-game');
  var back = document.getElementById('back-to-title');
  var audioEl = document.getElementById('menu-bgm');
  var audioBtn = document.getElementById('menu-audio-toggle');
  var audioLabel = audioBtn ? audioBtn.querySelector('.audio-label') : null;

  var AUDIO_KEY = 'coup_s01_audio_settings_v1';
  var AUDIO_DEFAULTS = {
    muted: false,
    master: 0.8,
    bgm: 0.65,
    bgmEnabled: true,
    sfx: 0.85,
    sfxEnabled: true,
    amb: 0.55,
    ambEnabled: true,
    clockEnabled: true,
    hintEnabled: true
  };
  var BGM_BASE_GAIN = 0.55; // audio/manifest.json BGM_01_TITLE.gain
  var FADE_IN_MS = 900;
  var FADE_OUT_MS = 260;

  var bgmState = {
    trackId: 'BGM_01_TITLE',
    src: 'audio/bgm/bgm_01_title.mp3',
    blocked: false,
    unlocked: false,
    navigating: false,
    fadeTimer: 0,
    settings: loadAudioSettings()
  };

  function clamp01(v) {
    v = +v;
    return isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }

  function curve(v) {
    return v * v;
  }

  function readRawAudioSettings() {
    try {
      var parsed = JSON.parse(localStorage.getItem(AUDIO_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function loadAudioSettings() {
    var raw = readRawAudioSettings();
    var out = {};
    Object.keys(AUDIO_DEFAULTS).forEach(function (k) {
      var v = raw[k];
      if (typeof AUDIO_DEFAULTS[k] === 'boolean') {
        out[k] = typeof v === 'boolean' ? v : AUDIO_DEFAULTS[k];
      } else {
        out[k] = typeof v === 'number' && isFinite(v) ? clamp01(v) : AUDIO_DEFAULTS[k];
      }
    });
    return out;
  }

  function saveAudioPatch(patch) {
    var raw = readRawAudioSettings();
    var next = {};
    Object.keys(raw).forEach(function (k) { next[k] = raw[k]; });
    Object.keys(AUDIO_DEFAULTS).forEach(function (k) {
      if (!(k in next)) next[k] = bgmState.settings[k];
    });
    Object.keys(patch).forEach(function (k) {
      next[k] = typeof AUDIO_DEFAULTS[k] === 'boolean' ? !!patch[k] : clamp01(patch[k]);
    });
    bgmState.settings = loadAudioSettingsFromObject(next);
    try {
      localStorage.setItem(AUDIO_KEY, JSON.stringify(next));
    } catch (e) {}
  }

  function loadAudioSettingsFromObject(obj) {
    var out = {};
    Object.keys(AUDIO_DEFAULTS).forEach(function (k) {
      var v = obj[k];
      if (typeof AUDIO_DEFAULTS[k] === 'boolean') {
        out[k] = typeof v === 'boolean' ? v : AUDIO_DEFAULTS[k];
      } else {
        out[k] = typeof v === 'number' && isFinite(v) ? clamp01(v) : AUDIO_DEFAULTS[k];
      }
    });
    return out;
  }

  function targetBgmVolume() {
    var s = bgmState.settings;
    if (s.muted || !s.bgmEnabled) return 0;
    return Math.min(1, Math.max(0, curve(s.master) * curve(s.bgm) * BGM_BASE_GAIN));
  }

  function isAudioMuted() {
    var s = bgmState.settings;
    return s.muted || !s.bgmEnabled || s.master === 0 || s.bgm === 0;
  }

  function stopFade() {
    if (bgmState.fadeTimer) {
      clearInterval(bgmState.fadeTimer);
      bgmState.fadeTimer = 0;
    }
  }

  function setElementVolume(v) {
    if (!audioEl) return;
    try {
      audioEl.volume = Math.min(1, Math.max(0, v));
    } catch (e) {}
  }

  function fadeVolumeTo(target, durationMs, done) {
    stopFade();
    if (!audioEl || durationMs <= 0) {
      setElementVolume(target);
      if (done) done();
      return;
    }
    var from = typeof audioEl.volume === 'number' && isFinite(audioEl.volume) ? audioEl.volume : 0;
    if (Math.abs(target - from) < 0.002) {
      setElementVolume(target);
      if (done) done();
      return;
    }
    var startedAt = Date.now();
    bgmState.fadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - startedAt) / durationMs);
      setElementVolume(from + (target - from) * k);
      if (k >= 1) {
        stopFade();
        if (done) done();
      }
    }, 20);
  }

  function syncAudioUi() {
    if (!audioBtn) return;
    var muted = isAudioMuted();
    audioBtn.classList.toggle('is-muted', muted);
    audioBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    audioBtn.setAttribute('aria-label', muted ? '배경음악 켜기' : '배경음악 끄기');
    if (audioLabel) audioLabel.textContent = muted ? '소리 끔' : '소리 켬';
  }

  function tryPlayBgm(fadeMs) {
    if (!audioEl || bgmState.navigating || document.visibilityState === 'hidden') return;
    var target = targetBgmVolume();
    if (target <= 0) {
      stopFade();
      try { audioEl.pause(); } catch (e) {}
      setElementVolume(0);
      syncAudioUi();
      return;
    }
    var shouldFade = fadeMs > 0 && audioEl.paused;
    if (shouldFade) setElementVolume(0);
    else setElementVolume(target);
    audioEl.loop = true;
    var p;
    try {
      p = audioEl.play();
    } catch (e) {
      bgmState.blocked = true;
      syncAudioUi();
      return;
    }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        bgmState.blocked = false;
        bgmState.unlocked = true;
        if (shouldFade) fadeVolumeTo(targetBgmVolume(), fadeMs);
        else setElementVolume(targetBgmVolume());
        syncAudioUi();
      }).catch(function () {
        bgmState.blocked = true;
        syncAudioUi();
      });
    } else {
      bgmState.blocked = false;
      bgmState.unlocked = true;
      if (shouldFade) fadeVolumeTo(targetBgmVolume(), fadeMs);
      syncAudioUi();
    }
  }

  function onFirstGesture(event) {
    if (bgmState.navigating) return;
    if (audioBtn && event && event.target && audioBtn.contains(event.target)) return;
    if (bgmState.unlocked && !bgmState.blocked && audioEl && !audioEl.paused) return;
    bgmState.settings = loadAudioSettings();
    if (targetBgmVolume() > 0) {
      tryPlayBgm(FADE_IN_MS);
    } else {
      syncAudioUi();
    }
  }

  function toggleMenuAudio() {
    bgmState.settings = loadAudioSettings();
    if (isAudioMuted()) {
      var patch = { muted: false };
      if (!bgmState.settings.bgmEnabled) patch.bgmEnabled = true;
      saveAudioPatch(patch);
      if (targetBgmVolume() > 0) {
        tryPlayBgm(260);
      } else {
        syncAudioUi();
      }
    } else {
      saveAudioPatch({ muted: true });
      stopFade();
      if (audioEl) {
        try { audioEl.pause(); } catch (e) {}
        setElementVolume(0);
      }
      syncAudioUi();
    }
  }

  function stopForNavigation(href) {
    if (bgmState.navigating) return;
    bgmState.navigating = true;
    var navigate = function () {
      if (audioEl) {
        try { audioEl.pause(); } catch (e) {}
        setElementVolume(0);
      }
      if (href) location.href = href;
    };
    if (!audioEl || audioEl.paused || targetBgmVolume() <= 0) {
      stopFade();
      navigate();
      return;
    }
    var navigated = false;
    var safeNavigate = function () {
      if (navigated) return;
      navigated = true;
      navigate();
    };
    setTimeout(safeNavigate, FADE_OUT_MS + 60);
    fadeVolumeTo(0, FADE_OUT_MS, safeNavigate);
  }

  function render(moveFocus) {
    var selecting = location.hash === '#scenarios';
    title.hidden = selecting;
    scenarios.hidden = !selecting;
    if (selecting && window.COUP_TRILOGY) window.COUP_TRILOGY.mountMenu();
    if (selecting) markSavedScenarios();
    if (moveFocus) {
      var heading = document.getElementById(selecting ? 'scenario-title' : 'game-title');
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  /* UX-FIX P-6: 기존 저장본(coup-s01/02/03-save-v1)을 읽기 전용으로만 확인해 메뉴 카드에 진행 중 표시를 붙인다(저장·잠금·스키마 생성/변경 없음) */
  var SAVE_DBS = [
    { id: 'go-s01', db: 'coup-s01-save-v1' },
    { id: 'go-s02', db: 'coup-s02-save-v1' },
    { id: 'go-s03', db: 'coup-s03-save-v1' }
  ];
  var savedCheckDone = false;
  function hasSavedMeta(dbName) {
    return new Promise(function (resolve) {
      var req;
      try { req = indexedDB.open(dbName); } catch (e) { resolve(false); return; }
      req.onupgradeneeded = function () {
        try { if (req.transaction) req.transaction.abort(); } catch (e) {}
        resolve(false);
      };
      req.onerror = function () { resolve(false); };
      req.onsuccess = function () {
        var db = req.result;
        try {
          if (!db.objectStoreNames.contains('records')) { db.close(); resolve(false); return; }
          var tx = db.transaction('records', 'readonly');
          var get = tx.objectStore('records').get('meta');
          get.onsuccess = function () {
            var m = get.result;
            resolve(!!(m && (m.recent || m.previous)));
          };
          get.onerror = function () { resolve(false); };
          tx.oncomplete = function () { try { db.close(); } catch (e) {} };
          tx.onerror = function () { try { db.close(); } catch (e) {} resolve(false); };
          tx.onabort = function () { try { db.close(); } catch (e) {} resolve(false); };
        } catch (e) {
          try { db.close(); } catch (e2) {}
          resolve(false);
        }
      };
    });
  }
  function markSavedScenarios() {
    if (savedCheckDone) return;
    if (!window.indexedDB || typeof indexedDB.databases !== 'function') return;
    savedCheckDone = true;
    indexedDB.databases().then(function (list) {
      var existing = {};
      (list || []).forEach(function (info) { if (info && info.name) existing[info.name] = true; });
      SAVE_DBS.forEach(function (item) {
        if (!existing[item.db]) return;
        hasSavedMeta(item.db).then(function (hasSave) {
          if (!hasSave) return;
          var card = document.getElementById(item.id);
          if (!card || card.querySelector('.card-save-badge')) return;
          var badge = document.createElement('span');
          badge.className = 'card-save-badge';
          badge.textContent = '진행 중';
          card.appendChild(badge);
        });
      });
    }).catch(function () {});
  }

  start.addEventListener('click', function () {
    history.pushState({ coupMenu: 'scenarios' }, '', '#scenarios');
    render(true);
    if (!isAudioMuted() && (!audioEl || audioEl.paused)) {
      tryPlayBgm(FADE_IN_MS);
    }
  });
  back.addEventListener('click', function () {
    if (history.state && history.state.coupMenu === 'scenarios') {
      history.back();
    } else {
      history.replaceState(null, '', location.href.split('#')[0]);
      render(true);
    }
  });
  if (audioBtn) {
    audioBtn.addEventListener('click', toggleMenuAudio);
  }
  ['go-s01', 'go-s02', 'go-s03'].forEach(function (id) {
    var link = document.getElementById(id);
    if (!link) return;
    link.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        stopFade();
        if (audioEl) { try { audioEl.pause(); } catch (e) {} }
        return;
      }
      var href = link.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      stopForNavigation(href);
    });
  });

  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (type) {
    document.addEventListener(type, onFirstGesture, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!audioEl || bgmState.navigating) return;
    if (document.visibilityState === 'hidden') {
      stopFade();
      try { audioEl.pause(); } catch (e) {}
    } else if (!isAudioMuted() && (bgmState.unlocked || !bgmState.blocked)) {
      tryPlayBgm(300);
    }
  });
  window.addEventListener('pagehide', function () {
    stopFade();
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
  });
  window.addEventListener('storage', function (event) {
    if (event.key !== AUDIO_KEY) return;
    bgmState.settings = loadAudioSettings();
    if (isAudioMuted()) {
      stopFade();
      if (audioEl) { try { audioEl.pause(); } catch (e) {} setElementVolume(0); }
    } else if (bgmState.unlocked && !bgmState.navigating) {
      tryPlayBgm(200);
    } else if (audioEl) {
      setElementVolume(targetBgmVolume());
    }
    syncAudioUi();
  });
  window.addEventListener('popstate', function () { render(true); });
  window.addEventListener('hashchange', function () { render(true); });
  window.addEventListener('pageshow', function () {
    bgmState.navigating = false;
    bgmState.settings = loadAudioSettings();
    syncAudioUi();
    render(false);
    if (!isAudioMuted()) tryPlayBgm(FADE_IN_MS);
    else if (audioEl) { stopFade(); try { audioEl.pause(); } catch (e) {} setElementVolume(0); }
  });

  window.COUP_MENU_BGM = {
    trackId: bgmState.trackId,
    src: bgmState.src,
    state: function () {
      return {
        trackId: bgmState.trackId,
        src: audioEl ? audioEl.getAttribute('src') : bgmState.src,
        paused: audioEl ? audioEl.paused : true,
        loop: audioEl ? audioEl.loop : false,
        readyState: audioEl ? audioEl.readyState : 0,
        volume: audioEl ? audioEl.volume : 0,
        targetVolume: targetBgmVolume(),
        muted: isAudioMuted(),
        blocked: bgmState.blocked,
        unlocked: bgmState.unlocked,
        navigating: bgmState.navigating,
        settings: loadAudioSettings()
      };
    }
  };

  syncAudioUi();
  render(false);
  tryPlayBgm(FADE_IN_MS);
})();
