/* S01-SOUND-01 · 쿠를 하자! 사운드 엔진 R0 (독립 모듈 — 본선 코드 수정 없음)
 * 채널: master / bgm / sfx / amb.  설정 키: localStorage 'coup_s01_audio_settings_v1' (게임 저장 키와 분리)
 * - 자동재생 금지: 첫 pointerdown/keydown/touchstart 때 AudioContext 생성·resume, 현재 BGM/AMB 1.5s 페이드인
 * - SFX: 비연속 라운드로빈 + 피치(0.98~1.02)·게인(±0.8dB) 지터 + 같은 ID 40ms 쿨다운
 * - BGM/AMB: HTMLAudioElement 2덱 교대 재생. 파일 = 루프 본체 L초 + 꼬리 X초(머리 X초 페이드인·꼬리 X초 페이드아웃이 파일에 구워져 있음)
 *   → L초마다 다음 덱을 0초부터 시작하면 등전력 크로스페이드 루프. 테마 전환은 2.5s 등전력 크로스페이드.
 * - file:// 실행: SFX는 base64 팩(sfx_pack.js)을 decodeAudioData, 스트림은 element.volume 제어
 *   http(s) 실행: 스트림을 MediaElementSource→GainNode로 연결(iOS volume 읽기전용 대응)
 * - 권장 R2(덕킹) 포함: 전화벨·전보·도장 재생 시 BGM -6dB (attack 150ms / release 1200ms)
 */
(function (global) {
  'use strict';
  var KEY = 'coup_s01_audio_settings_v1';
  var DEFAULTS = { muted: false, master: 0.8, bgm: 0.65, bgmEnabled: true, sfx: 0.85, sfxEnabled: true, amb: 0.55, ambEnabled: true,
    clockEnabled: true, hintEnabled: true };      // R1: 시계 소리 · 선택지 암시음 켜기/끄기(효과음 버스 안에서 따로 끈다)
  var COOLDOWN_MS = 40, FADE_IN_S = 1.5, THEME_XFADE_S = 2.5, LOOP_PRELOAD_S = 4;

  function clamp01(v) { v = +v; return isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; }
  function now() { return (global.performance && performance.now) ? performance.now() : Date.now(); }
  function dbToGain(db) { return Math.pow(10, db / 20); }
  // 슬라이더 0~1 → 체감 선형 게인(제곱 곡선). 0은 완전 무음.
  function curve(v) { return v * v; }

  function loadSettings() {
    var s = {};
    try { s = JSON.parse(global.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    var o = {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = s[k];
      if (typeof DEFAULTS[k] === 'boolean') o[k] = (typeof v === 'boolean') ? v : DEFAULTS[k];
      else o[k] = (typeof v === 'number' && isFinite(v)) ? clamp01(v) : DEFAULTS[k];
    });
    return o;
  }

  function b64ToArrayBuffer(b64) {
    var bin = global.atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  }

  /* ───────── 스트림 덱(BGM/AMB) ───────── */
  function Deck(engine, bus) {
    this.e = engine; this.bus = bus; this.el = null; this.node = null; this.gain = null;
    this.level = 0;       // 테마 페이드 레벨(0~1, JS 램프)
    this.target = 0; this.rampFrom = 0; this.rampT0 = 0; this.rampDur = 0; this.stopAfter = false;
  }
  Deck.prototype.load = function (src) {
    this.release();
    var el = new Audio();
    el.preload = 'auto';
    el.src = src;
    try { el.preservesPitch = true; } catch (e) {}
    this.el = el;
    var ctx = this.e.ctx;
    if (ctx && this.e.routeMedia) {
      try {
        this.node = ctx.createMediaElementSource(el);
        this.gain = ctx.createGain();
        this.gain.gain.value = 0;
        this.node.connect(this.gain); this.gain.connect(this.e.bus[this.bus]);
      } catch (e) { this.node = null; this.gain = null; }
    }
    return el;
  };
  Deck.prototype.play = function () {
    var self = this;
    if (!this.el) return;
    var p = this.el.play();
    if (p && p.catch) p.catch(function () { self.e._blocked = true; });
  };
  Deck.prototype.ramp = function (to, dur, stopAfter) {
    this.rampFrom = this.level; this.target = to; this.rampT0 = now(); this.rampDur = Math.max(1, dur * 1000); this.stopAfter = !!stopAfter;
  };
  Deck.prototype.step = function (t) {
    if (this.rampDur) {
      var k = Math.min(1, (t - this.rampT0) / this.rampDur);
      // 등전력 곡선: 올라갈 때 sin, 내려갈 때 cos
      var up = this.target > this.rampFrom;
      var f = up ? Math.sin(k * Math.PI / 2) : Math.cos((1 - k) * Math.PI / 2);
      this.level = this.rampFrom + (this.target - this.rampFrom) * f;
      if (k >= 1) { this.level = this.target; this.rampDur = 0; if (this.stopAfter && this.target === 0) this.release(); }
    }
    this.apply();
  };
  Deck.prototype.apply = function () {
    if (!this.el) return;
    var v = this.level * (this.bus === 'bgm' ? this.e._duck : 1) * (this.baseGain || 1);
    // Web Audio 경로: 버스·마스터는 GainNode가 곱한다. 요소 경로: 여기서 모두 곱한다.
    if (this.gain) { this.gain.gain.value = v; if (this.el.volume !== 1) this.el.volume = 1; }
    else { try { this.el.volume = Math.min(1, Math.max(0, v * this.e._busLevel(this.bus))); } catch (e) {} }
  };
  Deck.prototype.release = function () {
    if (this.el) { try { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); } catch (e) {} }
    if (this.node) { try { this.node.disconnect(); } catch (e) {} }
    if (this.gain) { try { this.gain.disconnect(); } catch (e) {} }
    this.el = this.node = this.gain = null; this.level = 0; this.rampDur = 0;
  };

  /* 한 채널(bgm 또는 amb): 현재 트랙 + 루프 덱 교대 + 이전 트랙 페이드아웃 */
  function Channel(engine, bus) {
    this.e = engine; this.bus = bus; this.trackId = null; this.track = null;
    this.decks = []; this.cur = null; this.nextAt = 0;
  }
  Channel.prototype._newDeck = function () { var d = new Deck(this.e, this.bus); this.decks.push(d); return d; };
  Channel.prototype.set = function (id, opt) {
    opt = opt || {};
    if (id === this.trackId) return;
    var xf = opt.fade != null ? opt.fade : THEME_XFADE_S;
    // 이전 트랙: 등전력 페이드아웃 후 해제
    this.decks.forEach(function (d) { if (d.el) d.ramp(0, xf, true); });
    this.trackId = id; this.track = id ? this.e.track(id) : null; this.cur = null;
    if (!this.track) return;
    if (!this.e.unlocked) return;           // 잠금 해제 전: 해제 시 시작
    this._start(opt.fadeIn != null ? opt.fadeIn : xf);
  };
  Channel.prototype._start = function (fadeIn, offset) {
    var t = this.track; if (!t) return;
    var d = this._newDeck();
    d.load(this.e.base + t.file);
    d.baseGain = t.gain || 1;
    d.level = 0; d.ramp(1, fadeIn || 0.01);
    if (offset) { try { d.el.currentTime = offset; } catch (e) {} }
    d.apply(); d.play();
    this.cur = d;
  };
  Channel.prototype.resumeAfterUnlock = function () {
    if (this.track && !this.cur) this._start(FADE_IN_S);
  };
  Channel.prototype.step = function (t) {
    var self = this;
    this.decks.forEach(function (d) { d.step(t); });
    this.decks = this.decks.filter(function (d) { return d.el; });
    var c = this.cur, tr = this.track;
    if (!c || !c.el || !tr || !tr.loop) return;
    // 루프 덱 교대: 본체 끝(L)에 다음 덱 시작. 파일에 구워진 페이드로 등전력 교차.
    // 지연 없는 교대를 위해 끝 4초 전에 다음 덱을 미리 불러 두고, 끝 0.25초 전부터는 남은 시간만큼 타이머로 정확히 맞춘다.
    if (c.el.paused) return;
    var ct = c.el.currentTime;
    if (ct >= tr.loopEnd - LOOP_PRELOAD_S && !c._next) {
      var n = this._newDeck(); n._pending = true;
      n.load(this.e.base + tr.file); n.baseGain = tr.gain || 1; n.level = 0; n.apply();
      c._next = n;
    }
    if (ct >= tr.loopEnd - 0.25 && !c._handed && c._next) {
      c._handed = true;
      var wait = Math.max(0, (tr.loopEnd - ct) / (c.el.playbackRate || 1) * 1000);
      setTimeout(function () {
        var d = c._next;
        if (self.cur !== c || !d || !d.el) return;          // 그 사이 테마가 바뀌었으면 교대하지 않는다
        d._pending = false;
        d.level = c.level; d.target = c.target; d.rampDur = c.rampDur; d.rampFrom = c.rampFrom; d.rampT0 = c.rampT0; d.stopAfter = c.stopAfter;
        d.apply(); d.play();
        self.cur = d;
        // 이전 덱은 꼬리까지 재생 후 ended에서 해제
        if (c.el) c.el.addEventListener('ended', function () { c.release(); });
        setTimeout(function () { if (c.el && c !== self.cur) c.release(); }, (tr.xfade + 2) * 1000);
      }, wait);
    }
  };
  Channel.prototype.pauseAll = function (p) {
    this.decks.forEach(function (d) { if (!d.el || d._pending) return; if (p) d.el.pause(); else d.play(); });
  };
  Channel.prototype.stop = function (fade) { this.set(null, { fade: fade == null ? 1.2 : fade }); };

  /* ───────── 엔진 ───────── */
  function S01Audio(opts) {
    opts = opts || {};
    this.manifest = opts.manifest || global.S01_AUDIO_MANIFEST || { assets: {} };
    this.pack = opts.pack || global.S01_AUDIO_SFX_PACK || null;
    this.base = opts.base != null ? opts.base : (this.manifest.base || 'audio/');
    this.settings = loadSettings();
    this.unlocked = false; this.ctx = null; this.bus = {};
    this.routeMedia = /^https?:$/.test(global.location ? location.protocol : '');
    this.buffers = {}; this.lastTake = {}; this.lastAt = {}; this._duck = 1; this._duckUntil = 0;
    this.listeners = [];
    this.bgm = new Channel(this, 'bgm'); this.amb = new Channel(this, 'amb');
    this._hidden = false; this.log = [];
    var self = this;
    this._unlockHandler = function () { self.unlock(); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { global.addEventListener(ev, self._unlockHandler, { capture: true, passive: true }); });
    if (global.document) document.addEventListener('visibilitychange', function () { self._onVis(); });
    this._tick = setInterval(function () { self._step(); }, 50);
  }
  S01Audio.KEY = KEY; S01Audio.DEFAULTS = DEFAULTS;
  var P = S01Audio.prototype;

  P.track = function (id) { var a = this.manifest.assets[id]; return a && a.stream ? a : null; };

  P.unlock = function () {
    if (this.unlocked) { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return; }
    this.unlocked = true;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (AC) {
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
        var self = this;
        ['bgm', 'sfx', 'amb'].forEach(function (b) { var g = self.ctx.createGain(); g.connect(self.master); self.bus[b] = g; });
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { this.ctx = null; this.routeMedia = false; }
    } else this.routeMedia = false;
    this._applyBus();
    this._decodePack();
    this.bgm.resumeAfterUnlock(); this.amb.resumeAfterUnlock();
    this._emit('unlock');
  };

  P._decodePack = function () {
    var self = this, pack = this.pack;
    if (!pack || !this.ctx) return;
    Object.keys(pack).forEach(function (id) {
      self.buffers[id] = pack[id].map(function () { return null; });
      pack[id].forEach(function (b64, i) {
        try {
          var p = self.ctx.decodeAudioData(b64ToArrayBuffer(b64), function (buf) { self.buffers[id][i] = buf; }, function () {});
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
      });
    });
  };

  P._busLevel = function (b) {
    var s = this.settings;
    if (s.muted || !s[b + 'Enabled']) return 0;
    return curve(s.master) * curve(s[b]);
  };
  P._applyBus = function () {
    if (!this.ctx) return;
    var s = this.settings, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : curve(s.master), t, 0.03);
    var self = this;
    ['bgm', 'sfx', 'amb'].forEach(function (b) {
      self.bus[b].gain.setTargetAtTime(s[b + 'Enabled'] ? curve(s[b]) : 0, t, 0.03);
    });
  };

  P._step = function () {
    var t = now();
    // 덕킹 릴리즈
    if (this._duckUntil && t > this._duckUntil) {
      var k = Math.min(1, (t - this._duckUntil) / 1200);
      this._duck = this._duckLow + (1 - this._duckLow) * k;
      if (k >= 1) { this._duck = 1; this._duckUntil = 0; }
    } else if (this._duckAttackT0) {
      var a = Math.min(1, (t - this._duckAttackT0) / 150);
      this._duck = 1 + (this._duckLow - 1) * a;
      if (a >= 1) this._duckAttackT0 = 0;
    }
    this.bgm.step(t); this.amb.step(t);
  };

  P.duck = function (holdMs, db) {      // db: 기본 -6. 결행 서명은 더 깊게 낮춘다(S01-SIGNATURE-IMPACT-01 R1)
    this._duckLow = dbToGain(db || -6);
    this._duckAttackT0 = now();
    this._duckUntil = now() + 150 + (holdMs || 600);
  };

  P._onVis = function () {
    var h = document.visibilityState === 'hidden';
    if (h === this._hidden) return;
    this._hidden = h;
    this.bgm.pauseAll(h); this.amb.pauseAll(h);
    if (this.ctx) { if (h) this.ctx.suspend && this.ctx.suspend(); else this.ctx.resume && this.ctx.resume(); }
  };

  /* 효과음 재생: 비연속 라운드로빈 + 지터 + 쿨다운 */
  P.play = function (id, opt) {
    opt = opt || {};
    var a = this.manifest.assets[id];
    if (!a || a.stream) return false;
    var t = now();
    if (this.lastAt[id] && t - this.lastAt[id] < (a.cooldownMs != null ? a.cooldownMs : COOLDOWN_MS)) return false;
    this.lastAt[id] = t;
    if (a.duck) this.duck(a.duckHold || 600);
    if (!opt.quiet) { this.log.push({ id: id, t: Math.round(t), why: opt.why || '' }); if (this.log.length > 200) this.log.shift(); this._emit('play', id); }      // R1 quiet: 시계 같은 잦은 소리는 기록·알림에서 뺀다
    if (!this.unlocked || this.settings.muted || !this.settings.sfxEnabled) return false;
    var n = a.takes.length, k = 0;
    if (n > 1) {
      var last = this.lastTake[id];
      k = Math.floor(Math.random() * (n - 1));
      if (last != null && k >= last) k += 1;   // 직전 take 제외
      if (last == null) k = Math.floor(Math.random() * n);
    }
    this.lastTake[id] = k;
    var rate = (1 + (Math.random() * 2 - 1) * (a.pitchJitter != null ? a.pitchJitter : 0.02)) * (opt.rate || 1);
    var gdb = (Math.random() * 2 - 1) * (a.gainJitterDb != null ? a.gainJitterDb : 0.8);
    var g = (a.gain || 1) * dbToGain(gdb) * (opt.gain || 1);
    var buf = this.buffers[id] && this.buffers[id][k];
    if (this.ctx && buf) {
      var src = this.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
      var gn = this.ctx.createGain(); gn.gain.value = g;
      src.connect(gn); gn.connect(this.bus.sfx); src.start();
      return true;
    }
    // 폴백: HTMLAudio (file:// 이고 팩이 없거나 디코딩 전)
    try {
      var el = new Audio(this.base + a.takes[k]);
      el.playbackRate = rate; try { el.preservesPitch = false; } catch (e) {}
      el.volume = Math.min(1, g * curve(this.settings.master) * curve(this.settings.sfx));
      var p = el.play(); if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  };

  P.setMusic = function (id, opt) { this.bgm.set(id, opt); this._emit('bgm', id); };
  P.setAmbience = function (id, opt) { this.amb.set(id, opt); this._emit('amb', id); };

  P.set = function (patch) {
    var s = this.settings;
    Object.keys(patch || {}).forEach(function (k) {
      if (!(k in DEFAULTS)) return;
      s[k] = typeof DEFAULTS[k] === 'boolean' ? !!patch[k] : clamp01(patch[k]);
    });
    this._applyBus();
    this.bgm.decks.forEach(function (d) { d.apply(); }); this.amb.decks.forEach(function (d) { d.apply(); });
    try { global.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    this._emit('settings', s);
  };
  P.reset = function () { this.set(DEFAULTS); };
  P.get = function () { return JSON.parse(JSON.stringify(this.settings)); };

  P.on = function (fn) { this.listeners.push(fn); };
  P._emit = function (type, data) { this.listeners.forEach(function (f) { try { f(type, data); } catch (e) {} }); };

  P.state = function () {
    return { unlocked: this.unlocked, ctx: this.ctx ? this.ctx.state : 'none', routeMedia: this.routeMedia,
      bgm: this.bgm.trackId, amb: this.amb.trackId, settings: this.get(),
      decoded: Object.keys(this.buffers).reduce(function (n, k) { return n + this.buffers[k].filter(Boolean).length; }.bind(this), 0),
      decks: { bgm: this.bgm.decks.length, amb: this.amb.decks.length } };
  };

  global.S01Audio = S01Audio;
})(window);
