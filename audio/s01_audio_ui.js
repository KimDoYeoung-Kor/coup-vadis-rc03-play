/* S01-SOUND-01 · 「음향 설정」 팝오버 + 「음향 크레딧」 화면 (R0 독립 시안)
 * 사용: S01AudioUI.mount(engine, { host: 버튼을 붙일 요소, manifest })
 * - 네이티브 <dialog>.showModal(): 포커스 가두기·Esc·배경 비활성, 닫을 때 「음향」 버튼으로 포커스 복귀
 * - 슬라이더: <input type=range> + <label> + 수치 <output>, aria-valuetext, ←→ 1% / Shift+←→ 5%
 * - aria-live="polite" 상태 안내
 */
(function (global) {
  'use strict';
  var doc = global.document;
  var uid = 0;

  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return el;
  }

  var ICON_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.6 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function pct(v) { return Math.round(v * 100); }

  function mount(engine, opt) {
    opt = opt || {};
    var manifest = opt.manifest || engine.manifest;
    var host = opt.host;
    var id = 's01snd-' + (++uid);
    var live = h('div', { class: 's01snd-live', 'aria-live': 'polite', role: 'status' });

    /* ── 상단 「음향」 버튼 ── */
    var btn = h('button', { type: 'button', class: 's01snd-btn' + (opt.buttonClass ? ' ' + opt.buttonClass : ''),
      'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': id + '-dlg', title: '음향 설정' });
    var btnIcon = h('span', { class: 's01snd-btn-ico', html: ICON_ON });
    var btnLabel = h('span', { class: 's01snd-btn-txt', text: '음향' });
    btn.appendChild(btnIcon); btn.appendChild(btnLabel);
    if (host) host.appendChild(btn);

    /* ── 설정 다이얼로그 ── */
    var dlg = h('dialog', { id: id + '-dlg', class: 's01snd-dlg', 'aria-labelledby': id + '-title', 'aria-describedby': id + '-desc' });
    var head = h('div', { class: 's01snd-head' }, [
      h('h2', { id: id + '-title', class: 's01snd-title', text: '음향 설정' }),
      h('button', { type: 'button', class: 's01snd-x', 'aria-label': '음향 설정 닫기', text: '✕', onclick: function () { close(true); } })
    ]);
    var desc = h('p', { id: id + '-desc', class: 's01snd-desc', text: '바뀐 값은 이 기기에 바로 저장됩니다.' });

    var muteBtn = h('button', { type: 'button', class: 's01snd-mute', 'aria-pressed': 'false' });
    muteBtn.addEventListener('click', function () {
      var m = !engine.settings.muted;
      engine.set({ muted: m });
      engine.play('UI_TOGGLE_TICK', { why: 'ui-mute' });
      say(m ? '전체 음소거' : '전체 소리 켜짐');
      sync();
    });

    var rows = {};
    function row(key, label, withToggle) {
      var rid = id + '-' + key;
      var range = h('input', { type: 'range', id: rid, min: '0', max: '100', step: '1', class: 's01snd-range' });
      var out = h('output', { for: rid, class: 's01snd-val', 'aria-hidden': 'true' });
      range.addEventListener('input', function () {
        var v = range.value / 100; var p = {}; p[key] = v; engine.set(p); paint(key);
      });
      range.addEventListener('change', function () {
        if (key === 'sfx' || key === 'master') engine.play('UI_CLICK_PAPER', { why: 'ui-slider-release' });
      });
      range.addEventListener('keydown', function (e) {
        if (!e.shiftKey) return;
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? 5 : (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? -5 : 0;
        if (!d) return;
        e.preventDefault();
        range.value = Math.max(0, Math.min(100, +range.value + d));
        range.dispatchEvent(new Event('input')); range.dispatchEvent(new Event('change'));
      });
      var tog = null;
      if (withToggle) {
        tog = h('input', { type: 'checkbox', id: rid + '-on', class: 's01snd-chk' });
        tog.addEventListener('change', function () {
          var p = {}; p[key + 'Enabled'] = tog.checked; engine.set(p);
          engine.play('UI_TOGGLE_TICK', { why: 'ui-toggle' });
          say(label + (tog.checked ? ' 켜짐' : ' 꺼짐'));
          paint(key);
        });
      }
      var r = h('div', { class: 's01snd-row', 'data-key': key }, [
        h('label', { for: rid, class: 's01snd-lab', text: label }),
        tog ? h('label', { class: 's01snd-onoff', for: rid + '-on' }, [tog, h('span', { text: '켜기' })]) : h('span', { class: 's01snd-onoff-sp', 'aria-hidden': 'true' }),
        h('div', { class: 's01snd-slider' }, [range, out])
      ]);
      rows[key] = { range: range, out: out, tog: tog, el: r, label: label };
      return r;
    }

    function flag(key, label, note) {      // R1: 슬라이더 없는 켜기/끄기 한 줄
      var rid = id + '-' + key;
      var chk = h('input', { type: 'checkbox', id: rid, class: 's01snd-chk' });
      chk.addEventListener('change', function () {
        var p = {}; p[key] = chk.checked; engine.set(p);
        engine.play('UI_TOGGLE_TICK', { why: 'ui-flag' });
        say(label + (chk.checked ? ' 켜짐' : ' 꺼짐'));
      });
      var r = h('div', { class: 's01snd-row s01snd-flag', 'data-key': key }, [
        h('label', { for: rid, class: 's01snd-lab', text: label }),
        h('label', { class: 's01snd-onoff', for: rid }, [chk, h('span', { text: '켜기' })]),
        h('small', { class: 's01snd-note', text: note })
      ]);
      flags[key] = { chk: chk, el: r };
      return r;
    }
    var flags = {};
    var resetBtn = h('button', { type: 'button', class: 's01snd-reset', text: '기본값으로 복원' });
    resetBtn.addEventListener('click', function () {
      engine.reset(); engine.play('UI_TAB_SWITCH', { why: 'ui-reset' }); say('기본값으로 복원했습니다'); sync();
    });
    var creditsBtn = h('button', { type: 'button', class: 's01snd-link', text: '음원 출처·권리' });
    creditsBtn.addEventListener('click', function () { engine.play('UI_CLICK_PAPER', { why: 'ui-credits' }); openCredits(creditsBtn); });

    var body = h('div', { class: 's01snd-body' }, [
      desc,
      h('div', { class: 's01snd-master' }, [muteBtn]),
      row('master', '전체 음량', false),
      row('bgm', '배경음악', true),
      row('sfx', '효과음', true),
      row('amb', '환경음', true),
      flag('clockEnabled', '시계 소리', '시간이 흐르는 동안 들리는 째깍 소리(효과음 음량을 따릅니다)'),
      flag('hintEnabled', '선택 암시음', '선택지를 누를 때 밝은 쪽·어두운 쪽을 가볍게 알려 주는 소리'),
      h('div', { class: 's01snd-foot' }, [resetBtn, creditsBtn]),
      live
    ]);
    dlg.appendChild(head); dlg.appendChild(body);
    doc.body.appendChild(dlg);

    function paint(key) {
      var r = rows[key], s = engine.settings;
      var v = pct(s[key]);
      r.range.value = v;
      r.out.textContent = v + '%';
      r.range.setAttribute('aria-valuetext', v + '%');
      var off = s.muted || (r.tog && !s[key + 'Enabled']);
      r.el.classList.toggle('is-off', !!off);
      if (r.tog) r.tog.checked = !!s[key + 'Enabled'];
    }
    function sync() {
      var s = engine.settings;
      muteBtn.setAttribute('aria-pressed', s.muted ? 'true' : 'false');
      muteBtn.textContent = s.muted ? '전체 음소거' : '전체 소리 켜짐';
      ['master', 'bgm', 'sfx', 'amb'].forEach(paint);
      Object.keys(flags).forEach(function (k) { flags[k].chk.checked = !!s[k]; flags[k].el.classList.toggle('is-off', !!s.muted || !s.sfxEnabled || !s[k]); });
      btnIcon.innerHTML = s.muted ? ICON_OFF : ICON_ON;
      btn.setAttribute('aria-label', s.muted ? '음향 설정 (음소거 중)' : '음향 설정');
      btn.classList.toggle('is-muted', !!s.muted);
    }
    var liveTimer = 0;
    function say(t) { live.textContent = ''; clearTimeout(liveTimer); liveTimer = setTimeout(function () { live.textContent = t; }, 30); }

    function place() {
      var r = btn.getBoundingClientRect();
      var narrow = global.innerWidth < 600;
      dlg.classList.toggle('is-sheet', narrow);
      if (narrow || !r.width) { dlg.style.top = ''; dlg.style.right = ''; return; }
      dlg.style.top = Math.round(Math.min(r.bottom + 8, global.innerHeight - 40)) + 'px';
      dlg.style.right = Math.round(Math.max(8, global.innerWidth - r.right)) + 'px';
    }
    function open() {
      if (dlg.open) return;
      sync(); place();
      dlg.showModal();
      btn.setAttribute('aria-expanded', 'true');
      muteBtn.focus();
    }
    function close(withSound) {
      if (!dlg.open) return;
      dlg.close();
    }
    dlg.addEventListener('close', function () {
      btn.setAttribute('aria-expanded', 'false');
      engine.play('UI_CANCEL_PAPER', { why: 'ui-close' });
      try { btn.focus(); } catch (e) {}
    });
    // 배경(다이얼로그 바깥) 클릭으로 닫기
    dlg.addEventListener('click', function (e) {
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(true);
    });
    btn.addEventListener('click', function () { engine.play('UI_CLICK_PAPER', { why: 'ui-open' }); open(); });
    global.addEventListener('resize', function () { if (dlg.open) place(); });
    engine.on(function (type) { if (type === 'settings' && !dlg.open) sync(); });
    sync();

    /* ── 음향 크레딧 화면 ── */
    var cdlg = null, creditsOpener = null;
    function buildCredits() {
      var c = manifest.credits || {};
      var d = h('dialog', { class: 's01snd-dlg s01snd-credits', 'aria-labelledby': id + '-ctitle' });
      var list = h('div', { class: 's01snd-cbody' });
      (c.sections || []).forEach(function (sec) {
        list.appendChild(h('h3', { class: 's01snd-ch', text: sec.title }));
        (sec.lines || []).forEach(function (ln) { list.appendChild(h('p', { class: 's01snd-cl', text: ln })); });
        if (sec.link) list.appendChild(h('p', { class: 's01snd-cl s01snd-curl', text: sec.link }));
      });
      // 음원별 표
      var tb = h('table', { class: 's01snd-ctab' });
      tb.appendChild(h('caption', { text: '음원별 출처·권리 (' + Object.keys(manifest.assets).length + '종)' }));
      var thead = h('thead', {}, [h('tr', {}, [h('th', { scope: 'col', text: '음원' }), h('th', { scope: 'col', text: '출처' }), h('th', { scope: 'col', text: '권리 근거' }), h('th', { scope: 'col', text: '표기 의무' })])]);
      tb.appendChild(thead);
      var tbody = h('tbody');
      Object.keys(manifest.assets).forEach(function (k) {
        var a = manifest.assets[k], r = a.rights || {};
        tbody.appendChild(h('tr', {}, [
          h('th', { scope: 'row' }, [h('span', { class: 's01snd-cname', text: a.name || k })]),
          h('td', { text: r.source || '' }),
          h('td', { text: r.basisShort || '' }),
          h('td', { text: r.attributionRequired ? ('필요 — ' + (r.attributionText || '')) : '없음' })
        ]));
      });
      tb.appendChild(tbody);
      list.appendChild(tb);
      d.appendChild(h('div', { class: 's01snd-head' }, [
        h('h2', { id: id + '-ctitle', class: 's01snd-title', text: '음원 출처·권리' }),
        h('button', { type: 'button', class: 's01snd-x', 'aria-label': '음원 출처·권리 닫기', text: '✕', onclick: function () { d.close(); } })
      ]));
      d.appendChild(list);
      d.addEventListener('close', function () {
        engine.play('UI_CANCEL_PAPER', { why: 'credits-close' });
        if (creditsOpener) try { creditsOpener.focus(); } catch (e) {}
      });
      d.addEventListener('click', function (e) {
        if (e.target !== d) return;
        var r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      });
      doc.body.appendChild(d);
      return d;
    }
    function openCredits(opener) {
      if (!cdlg) cdlg = buildCredits();
      creditsOpener = opener || doc.activeElement;
      if (dlg.open) { dlg.addEventListener('close', function once() { dlg.removeEventListener('close', once); creditsOpener = btn; cdlg.showModal(); cdlg.querySelector('.s01snd-x').focus(); }); dlg.close(); return; }
      cdlg.showModal(); cdlg.querySelector('.s01snd-x').focus();
    }

    return { button: btn, dialog: dlg, body: body, open: open, close: close, openCredits: openCredits, sync: sync };
  }

  global.S01AudioUI = { mount: mount };
})(window);
