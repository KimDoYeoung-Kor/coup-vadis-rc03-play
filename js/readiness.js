/* 쿠를 하자! S01 — 「결행 전 형편」 (S01-DEVELOPMENT-GOAL-AUDIT-01 후속 R1, 2026-12-22 사용자 승인)
 * 결행 시점을 스스로 가늠할 수 있게, 이미 화면에서 알 수 있는 것만 한 장에 모은다:
 *   손써 둔 일(끝냄·진행 중·손대지 않음) · 지금 결행하면 빠지는 일 · 알고 있는 날까지 남은 기간 · 당면 위협.
 * 읽기 전용: 엔진 상태·판정·저장을 바꾸지 않는다. 확률·추천·「지금이 때」 같은 판단은 넣지 않는다(지원 범위: 일반 UI 가독성).
 * 공작마다 무게를 달리 매기지 않고 개수만 센다 — 어느 공작이 결과에 크게 닿는지(브란트 접촉 등)를 드러내지 않는다. */
(function (G) {
  /* S01 의 값은 js/config.js 의 COUP_PRESENTATION.readiness 에 있다(이행 P4) */
  function scenario() { return G.CoupScenarios ? G.CoupScenarios.active() : G.CoupEngine.scenario; }

  function span(days) {                            // 남은 기간: 「3일」「2주」「2주 3일」
    var d = Math.max(0, Math.ceil(days - 1e-9)), w = Math.floor(d / 7), r = d % 7;
    if (!w) return r + '일';
    return r ? w + '주 ' + r + '일' : w + '주';
  }
  function after(days) { return Math.ceil(days - 1e-9) <= 0 ? '오늘' : span(days) + ' 뒤'; }
  function shortDate(text, rules) {
    for (var i = 0; i < rules.length; i++) if (rules[i].match.test(text)) return { name: rules[i].name, pri: i };
    return null;
  }

  function data(engine) {
    var s = engine.s, SC = scenario(), DATA = SC.data, E = G.CoupEngine.forScenario(SC), T = SC.presentation.readiness;
    var groups = [], done = 0, total = 0, running = [];
    SC.presentation.panels.forEach(function (pn) {
      var pid = pn.id;
      var p = s.panels[pid]; if (!p || !p.open) return;
      var items = [];
      p.ops.forEach(function (id) {
        var op = DATA.ops[id]; if (!op || op.nis || T.skip[id]) return;
        var run = s.ops.filter(function (o) { return o.opId === id || T.skip[o.opId] === id; })[0];
        var it = { id: id, name: op.name, state: 'none', note: '손대지 않음' };
        if (s.opsDone.indexOf(id) >= 0) {
          it.state = 'done'; it.note = '완료';
          if (T.liaisonOf[id] && s.deploy.liaison[T.liaisonOf[id]] === 'SILENT') { it.state = 'broken'; it.note = '연락이 끊긴 상태다.'; }
        } else if (run) {
          it.state = 'running'; it.note = after(run.endDay - s.day) + ' 끝남'; running.push({ name: op.name, endDay: run.endDay, left: span(run.endDay - s.day) });
        } else {
          var can = engine.canStartOp(id);
          if (can.ok) { it.state = 'open'; it.note = '지금 착수 가능 · ' + op.weeks + '주'; }
        }
        total++; if (it.state === 'done') done++;
        items.push(it);
      });
      if (items.length) groups.push({ id: pid, name: DATA.panels[pid].name, items: items, done: items.filter(function (i) { return i.state === 'done'; }).length });
    });

    var ratio = total ? done / total : 0;
    var level = !done ? 0 : ratio < 1 / 3 ? 1 : ratio < 2 / 3 ? 2 : done < total ? 3 : 4;

    var dates = [], seen = {};
    function addDate(text, day) { if (day == null || s.day >= day + 1 - 1e-9 || seen[text]) return; seen[text] = true; dates.push({ text: text, day: day, after: after(day - s.day), short: shortDate(text, T.dates) }); }
    s.notebook.log.forEach(function (e) { if (e.cat === 'schedule' && (DATA.notebookHidden || []).indexOf(e.text) < 0) addDate(e.text, e.day); });
    T.fixedDates.forEach(function (d) { addDate(d.text, d.day); });
    dates.sort(function (a, b) { return a.day - b.day || ((a.short ? a.short.pri : 9) - (b.short ? b.short.pri : 9)); });
    var next = dates.filter(function (d) { return d.short; }).sort(function (a, b) { return a.day - b.day || a.short.pri - b.short.pri; })[0] || null;

    var threats = engine.notebookView().threat.slice(-2);
    var unlock = s.log.filter(function (x) { return x.type === 'execute-unlock'; })[0];
    return {
      now: E.timeLabel(s.day),
      sinceUnlock: unlock ? Math.floor((s.day - unlock.day) / 7 + 1e-9) : null,
      groups: groups, done: done, total: total, level: level, line: T.lineFor ? T.lineFor(s, level) : T.lines[level],
      running: running, dates: dates, next: next, threats: threats
    };
  }

  /* 화면 조립. h 는 ui.js 의 요소 생성기 */
  var MARK = { done: '●', running: '◐', open: '○', none: '○', broken: '✕' };
  function pips(h, items) {
    return h('span', { class: 'rd-pips', 'aria-hidden': 'true' }, items.map(function (i) { return h('i', { class: 'rd-pip is-' + i.state }); }));
  }
  function view(h, d, opts) {
    var all = []; d.groups.forEach(function (g) { all = all.concat(g.items); });
    var box = h('div', { class: 'rd', 'data-level': d.level });
    box.appendChild(h('p', { class: 'rd-when' }, [h('strong', { text: d.now }), d.sinceUnlock != null ? ' · 결의한 지 ' + (d.sinceUnlock ? d.sinceUnlock + '주' : '한 주가 안 됨') : '']));
    box.appendChild(h('div', { class: 'rd-sum' }, [
      h('p', { class: 'rd-count' }, ['손써 둔 일 ', h('strong', { text: d.done + ' / ' + d.total })]),
      pips(h, all.slice().sort(function (a, b) { var o = { done: 0, running: 1, broken: 2, open: 3, none: 3 }; return o[a.state] - o[b.state]; })),
      h('p', { class: 'rd-line', text: d.line })
    ]));
    d.groups.forEach(function (g) {
      box.appendChild(h('section', { class: 'rd-group', 'data-group': g.id }, [
        h('h5', null, [g.name, h('span', { class: 'rd-gcount', text: ' ' + g.done + '/' + g.items.length })]),
        h('ul', null, g.items.map(function (i) {
          return h('li', { class: 'rd-item is-' + i.state, 'data-rd': i.id, 'data-state': i.state }, [
            h('span', { class: 'rd-mark', 'aria-hidden': 'true', text: MARK[i.state] }),
            h('span', { class: 'rd-name', text: i.name }),
            h('span', { class: 'rd-note', text: i.note })]);
        }))
      ]));
    });
    if (!opts || !opts.noRunning) {
      if (d.running.length) box.appendChild(h('section', { class: 'rd-group rd-lost' }, [h('h5', { text: '지금 결행하면 놓치는 일' }),
        h('ul', null, d.running.map(function (r) { return h('li', { text: r.name + ' — 끝나려면 ' + r.left + (/주$/.test(r.left) ? '가' : '이') + ' 더 있어야 한다' }); }))]));
    }
    box.appendChild(h('section', { class: 'rd-group rd-dates' }, [h('h5', { text: '알고 있는 일들' }),
      h('ul', null, d.dates.length ? d.dates.map(function (x) { return h('li', null, [x.text, ' ', h('b', { text: '(' + x.after + ')' })]); }) : [h('li', { text: '정해진 날이 아직 없다.' })])]));
    if (d.threats.length) box.appendChild(h('section', { class: 'rd-group rd-threat' }, [h('h5', { text: '당면 위협' }), h('ul', null, d.threats.map(function (t) { return h('li', { text: t }); }))]));
    box.appendChild(h('p', { class: 'rd-foot', text: '적어 둘 수 있는 것은 해 둔 일까지다. 그 밤에 누가 어떻게 움직일지는 알 수 없다.' }));
    return box;
  }

  G.CoupReadiness = { data: data, view: view, span: span };
})(typeof window !== 'undefined' ? window : globalThis);
