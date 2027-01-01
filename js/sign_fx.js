/* S01-SIGNATURE-IMPACT-01 R1 — 서명·직인 연출 (표시 전용: 엔진 상태·판정·저장을 읽거나 바꾸지 않는다)
 * 서명 = 발렉이 스스로 자기 이름을 거는 일(붓펜 필기 + 펜 소리) / 직인 = 조직이 발렉을 움직이는 일(붉은 도장 + 도장 소리). 둘을 섞지 않는다.
 *  write(el, opt)  빈 서명란(.hw-sign.is-blank)에 획순대로 이름을 쓴다. 획·소리는 js/sign_data.js 의 같은 시간표
 *  moment(el, done) 결행 명령서 전용: 서류 밖을 어둡게 → 필기 1.9초 → 1.2초 머묾(이때 누르면 바로 넘어감) → done
 *  slip(h, sp)     「서명:」 한 줄(문서 이름·차례는 원고 sign 필드)
 *  seal(h)         글자 없는 붉은 직인
 *  소리는 document 사건 's01:pen' {mode, hold} · 's01:stamp' 로만 알린다(audio/s01_audio_hooks.js 가 받는다). 음향 모듈이 없어도 화면은 그대로 돈다 */
(function (G) {
  var D = G.CoupSignData, NS = 'http://www.w3.org/2000/svg', uid = 0, HOLD = 1200, SETTLE = 120;
  function calm() { try { return G.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function s(tag, at, kids) { var e = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { e.setAttribute(k, at[k]); }); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  function tell(name, detail) { try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) { /* 소리 알림 실패는 화면에 영향 없음 */ } }
  function span(mode) { var L = D ? D[mode] : null, z = L && L[L.length - 1]; return z ? z[2] + z[3] : 0; }

  function inkSvg(list) {      // 글자 윤곽 위에 획 모양 구멍(mask)을 시간표대로 연다
    var id = 'sign-mask-' + (++uid);
    var mask = s('mask', { id: id, maskUnits: 'userSpaceOnUse', x: -80, y: -D.ascent - 60, width: D.w + 160, height: 1120 }, list.map(function (q) {
      return s('path', { d: q[1], 'stroke-width': q[0], pathLength: 1, 'class': 'sign-stroke', style: 'animation-delay:' + q[2] + 'ms;animation-duration:' + q[3] + 'ms' });
    }));
    return s('svg', { 'class': 'sign-ink-svg', viewBox: '0 ' + (-D.ascent) + ' ' + D.w + ' 1000', 'aria-hidden': 'true', focusable: 'false' }, [mask, s('path', { d: D.ink, mask: 'url(#' + id + ')' })]);
  }
  function write(el, opt) {      // 돌려주는 값: 다 쓰는 데 걸리는 ms
    opt = opt || {};
    var mode = opt.mode || 'short', ink = el.querySelector('.hw-ink'), rm = calm(), ms = rm ? 0 : span(mode);
    el.classList.remove('is-blank'); el.removeAttribute('aria-hidden');
    tell('s01:pen', { mode: rm ? 'short' : mode, hold: ms + (opt.hold || 0), climax: mode === 'full' });
    if (rm || !D || !ink || ink.textContent !== D.name) { el.classList.add('is-signed'); return ms; }
    var svg = inkSvg(D[mode]);
    el.classList.add('is-writing'); el.appendChild(svg);
    setTimeout(function () { el.classList.remove('is-writing'); el.classList.add('is-signed'); if (svg.parentNode) svg.parentNode.removeChild(svg); }, ms + SETTLE);
    return ms;
  }

  function moment(el, done) {
    var paper = el.closest('.memo') || el, veil = document.createElement('div'), over = false, ready = false, timer = 0;
    veil.className = 'sign-veil'; veil.setAttribute('aria-hidden', 'true');
    var hole = document.createElement('i'); veil.appendChild(hole);
    function place() { var r = paper.getBoundingClientRect(); hole.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px'; }
    var r0 = el.getBoundingClientRect(), tb = document.getElementById('topbar'), off = tb ? tb.getBoundingClientRect().bottom : 0;
    if (r0.top < off + 12 || r0.bottom > G.innerHeight - 24) G.scrollBy(0, r0.top - (off + (G.innerHeight - off) * .45));      // 서명란이 가려져 있으면 보이는 자리로
    place(); document.body.appendChild(veil); void veil.offsetWidth; veil.classList.add('is-on');
    G.addEventListener('scroll', place, true); G.addEventListener('resize', place);
    function finish() {
      if (over) return; over = true; clearTimeout(timer);
      G.removeEventListener('scroll', place, true); G.removeEventListener('resize', place); document.removeEventListener('keydown', key, true);
      veil.classList.add('is-off'); setTimeout(function () { if (veil.parentNode) veil.parentNode.removeChild(veil); }, 420);
      done();
    }
    function key(e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); if (ready) finish(); } }
    veil.addEventListener('click', function () { if (ready) finish(); }); document.addEventListener('keydown', key, true);
    var ms = write(el, { mode: 'full', hold: HOLD });
    setTimeout(function () { ready = true; }, ms + SETTLE);
    timer = setTimeout(finish, ms + SETTLE + HOLD);
  }

  function whenSeen(el, fn) {      // 화면에 들어왔을 때 한 번
    if (!('IntersectionObserver' in G)) { fn(); return; }
    var io = new G.IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); if (el.isConnected) fn(); } }, { threshold: .6 });
    io.observe(el);
  }

  function slip(h, sp, state) {      // state: 'blank' 비어 있음 · 'wait' 곧 써 넣음 · 'still' 이미 적힌 이름
    var blank = state !== 'still';
    var head = [sp.ord ? h('span', { class: 'slip-ord', text: sp.ord }) : null, sp.doc ? h('span', { class: 'slip-doc', text: sp.doc }) : null].filter(Boolean);
    return h('div', { class: 'sign-slip' + (state === 'blank' ? ' is-empty' : '') + (sp.coda ? ' sign-coda' : ''), role: 'group', 'aria-label': state === 'blank' ? '빈 서명란' : '서명란' }, [
      head.length ? h('p', { class: 'slip-head' }, head) : null,
      h('p', { class: 'hw-sign-line' }, ['서명: ', h('span', { class: 'hw-sign' + (blank ? ' is-blank' : ''), 'aria-hidden': blank ? 'true' : null }, [h('span', { class: 'hw-ink', text: state === 'blank' ? '' : G.CoupScenarios.active().presentation.protagonist.name })])])
    ]);
  }

  function seal(h) {
    var ticks = [], i;
    for (i = 0; i < 24; i++) ticks.push(s('path', { d: 'M0 -40.5V' + (i % 3 ? -36.5 : -33.5), transform: 'rotate(' + i * 15 + ')', 'stroke-width': i % 3 ? 2.2 : 3.4 }));
    var star = 'M' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { var r = k % 2 ? 7.6 : 18, a = Math.PI / 5 * k; return (r * Math.sin(a)).toFixed(2) + ' ' + (-r * Math.cos(a)).toFixed(2); }).join('L') + 'Z';
    var id = 'seal-rough-' + (++uid);
    var svg = s('svg', { viewBox: '-52 -52 104 104', 'aria-hidden': 'true', focusable: 'false' }, [
      s('filter', { id: id, x: '-10%', y: '-10%', width: '120%', height: '120%' }, [
        s('feTurbulence', { type: 'fractalNoise', baseFrequency: '.055', numOctaves: 3, seed: 7, result: 'n' }),
        s('feDisplacementMap', { 'in': 'SourceGraphic', in2: 'n', scale: 2.6, result: 'd' }),
        s('feTurbulence', { type: 'fractalNoise', baseFrequency: '.42', numOctaves: 2, seed: 3, result: 'g' }),
        s('feColorMatrix', { 'in': 'g', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.9', result: 'h' }),      // 인주가 덜 묻은 자리
        s('feComposite', { 'in': 'd', in2: 'h', operator: 'in' })]),
      s('g', { filter: 'url(#' + id + ')', fill: 'none', stroke: 'currentColor' }, [
        s('circle', { r: 47, 'stroke-width': 4.6 }), s('circle', { r: 28, 'stroke-width': 2 }), s('g', {}, ticks), s('path', { d: star, fill: 'currentColor', stroke: 'none' })])]);
    var el = h('span', { class: 'doc-seal', 'aria-hidden': 'true' }); el.appendChild(svg); return el;
  }
  function press(el) {
    if (calm()) { el.classList.add('is-set'); tell('s01:stamp'); return; }
    el.classList.add('is-press'); setTimeout(function () { tell('s01:stamp'); var m = el.closest('.memo'); if (m) m.classList.add('is-hit'); }, 150);
    setTimeout(function () { el.classList.remove('is-press'); el.classList.add('is-set'); }, 520);
  }
  G.CoupSign = { write: write, moment: moment, whenSeen: whenSeen, slip: slip, seal: seal, press: press, span: span, HOLD: HOLD };
})(window);
