/* 쿠오바디스(COUP VADIS) 3부작 연대기 넘김 컨트롤러 (R1 · TR-01~TR-19)
 * - 사용자 최종 채택 JSON(19/19 · SHA-256 13bf10315d55ac19773748e767bf812399b5aa7ba4ceb27bf3873966c02a8da7) 문구를 단 한 글자도 수정 없이 그대로 반영한다.
 * - 기존 IndexedDB 저장소·잠금·스키마·키 및 lastEndingKey 쓰기 시점은 일체 무수정(읽기 전용 조회).
 * - 신규 음원 0건: 기존 오디오 모듈이 음소거가 아닐 때만 400ms 페이드아웃 후 무음 정적 전환.
 */
(function (G) {
  'use strict';
  var doc = G.document;
  var HANDOFF_KEY = 'coup-trilogy-handoff-v1';
  var HANDOFF_TTL_MS = 10000;

  /* ── 최종 채택 문구 정본 (TR-01 ~ TR-19, 19/19 무수정) ── */
  var COPY = {
    'TR-01': {
      kicker: '열여덟 해 뒤',
      lines: [
        '그 밤의 서명은 오래 남았다.',
        '인장을 쥔 손은 늙어 갔지만, 그 책상 옆을 지키는 군복은 해마다 새로 갈아입었다. 더 화려한 훈장들과 함께.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-02': {
      kicker: '열여덟 해 뒤',
      lines: [
        '포고문은 붙었지만, 그 밤 총을 내려놓지 않은 부대의 명단은 서랍에 그대로 남았다.',
        '하지만 열여덟 해가 지나도록 그 서랍을 열어 보는 사람만은 바뀌지 않았다.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-03': {
      kicker: '열여덟 해 뒤',
      lines: [
        '같은 날 두 곳에서 다른 명령이 내려온 뒤로, 벨마르의 관청은 늘 전화선을 두 번 확인했다.',
        '그 습관은 다음 세대의 사령부까지 그대로 내려갔다.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-04': {
      kicker: '열여덟 해 뒤',
      lines: [
        '주인을 잃은 책상은 오래 비어 있지 않는다.',
        '열여덟 해 뒤, 그 자리를 정리하는 일은 군복 안쪽에 수첩을 품은 다른 사람의 몫이 되었다.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-05': {
      kicker: '열여덟 해 뒤',
      lines: [
        '그 밤은 실패로 기록되었지만, 실패한 계획서까지 불태워지지는 않았다.',
        '열여덟 해 뒤 새벽, 누군가 그 여백에 다시 시각을 적기 시작한다.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-06': {
      kicker: '열여덟 해 뒤',
      lines: [
        '한 사람이 펜을 내려놓았다고 해서 그 자리의 유혹까지 사라지지는 않았다.',
        '열여덟 해 뒤, 또 다른 사령관의 책상 위에 같은 무게의 서류가 올라온다.'
      ],
      primaryBtn: '다음 시나리오 — 새벽의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-07': {
      kicker: '다른 시대로 건너뛰기',
      lines: [
        '이 밤은 여기서 멈췄지만, 벨마르의 시간은 계속 흘렀다.',
        '원한다면 열여덟 해 뒤의 다음 기록으로 바로 넘어갈 수 있다.'
      ],
      skipBtn: '다음 시나리오로 건너뛰기 — 새벽의 서명',
      menuBtn: '시나리오 선택으로'
    },
    'TR-08': {
      kicker: '다른 시대로 건너뛰기',
      lines: [
        '다른 이름이 그 밤을 먼저 가져갔다.',
        '이 시점을 다시 밟거나, 열여덟 해 뒤의 새벽으로 바로 건너뛸 수 있다.'
      ],
      skipBtn: '다음 시나리오로 건너뛰기 — 새벽의 서명',
      menuBtn: '시나리오 선택으로'
    },
    'TR-09': {
      kicker: '마흔 해 뒤',
      lines: [
        '서명 옆에 적힌 시각은 오래도록 지워지지 않았다.',
        '마흔 해가 지나 도시의 불빛이 유리창 너머로 달라졌을 때, 또 한 사람이 자정의 관저에서 펜을 든다.'
      ],
      primaryBtn: '다음 시나리오 — 여섯 시간의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-10': {
      kicker: '마흔 해 뒤',
      lines: [
        '병영 바닥에 흩어졌던 쪽지의 이름들은 세월이 지나도 사라지지 않았다.',
        '마흔 해 뒤, 이번에는 종이 대신 켜진 화면마다 이름이 실시간으로 떠오른다.'
      ],
      primaryBtn: '다음 시나리오 — 여섯 시간의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-11': {
      kicker: '마흔 해 뒤',
      lines: [
        '라디오 주파수가 둘로 갈렸던 겨울을 사람들은 오래 기억했다.',
        '그래서 마흔 해 뒤 겨울밤, 방송국의 붉은 등이 켜지기 전에는 이미 수만 개의 화면이 열려 있었다.'
      ],
      primaryBtn: '다음 시나리오 — 여섯 시간의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-12': {
      kicker: '마흔 해 뒤',
      lines: [
        '서명란이 비어 있던 아침 뒤로 새 헌법이 마련되고 새 의사당이 세워졌다.',
        '마흔 해 뒤의 한밤중, 그 의사당 앞에서 다시 여섯 시간의 시계가 돌아간다.'
      ],
      primaryBtn: '다음 시나리오 — 여섯 시간의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-13': {
      kicker: '마흔 해 뒤',
      lines: [
        '조사실 책상 위에 남은 진술서는 먼지 쌓인 서고로 들어갔다.',
        '마흔 해 뒤, 군복 대신 정장을 입은 이가 헌법 조문에서 같은 문장을 다시 꺼내 든다.'
      ],
      primaryBtn: '다음 시나리오 — 여섯 시간의 서명',
      restartBtn: '다시 시작',
      menuBtn: '시나리오 선택으로'
    },
    'TR-14': {
      kicker: '다른 시대로 건너뛰기',
      lines: [
        '바다 건너 사령부로 밀려난 뒤에도 수도의 밤은 흘렀다.',
        '개각 전날로 되돌아가거나, 마흔 해 뒤의 마지막 기록으로 바로 넘어갈 수 있다.'
      ],
      skipBtn: '다음 시나리오로 건너뛰기 — 여섯 시간의 서명',
      menuBtn: '시나리오 선택으로'
    },
    'TR-15': {
      from: 's01',
      to: 's02',
      href: 's02.html',
      cls: 'is-s01-s02',
      timeHeading: '열여덟 해 뒤.',
      subtitle: '제2편 · 새벽의 서명',
      person: '보안사령관 루카스 하르트',
      skipHint: '화면을 누르거나 아무 키나 눌러 건너뛰기',
      arrivalBadge: '서명한 사람에서 이어짐'
    },
    'TR-16': {
      from: 's02',
      to: 's03',
      href: 's03.html',
      cls: 'is-s02-s03',
      timeHeading: '마흔 해 뒤.',
      subtitle: '제3편 · 여섯 시간의 서명',
      person: '대통령 빅토르 노박',
      skipHint: '화면을 누르거나 아무 키나 눌러 건너뛰기',
      arrivalBadge: '새벽의 서명에서 이어짐'
    },
    'TR-17': {
      kicker: '벨마르 3부작 완결',
      byStage: {
        '1': '불 꺼진 의사당 앞에 펠트펜 서명만 남았다. 세 시대에 걸친 밤이 그렇게 닫혔다.',
        '2': '문은 닫혔지만, 유리창 너머로 켜진 화면들은 새벽까지 꺼지지 않았다.',
        '3': '관저와 의사당에서 같은 밤 다른 문장이 읽혔다. 끝은 아직 정해지지 않았다.',
        '4': '여섯 시간 뒤 회의실에는 의자만 남았다. 서명은 남아 있으나 부를 사람이 없었다.',
        '5': '여섯 시간 만에 포고문은 접혔다. 세 번째 서명도 결국 새벽을 넘기지 못했다.'
      },
      recordTitle: '이 기기에 남은 3부작 기록',
      recordRows: [
        { sid: 's01', label: '제1편 · 서명한 사람' },
        { sid: 's02', label: '제2편 · 새벽의 서명' },
        { sid: 's03', label: '제3편 · 여섯 시간의 서명' }
      ],
      emptyLabel: '기록 없음',
      primaryBtn: '다른 선택으로 다시 — 여섯 시간의 서명',
      returnS01Btn: '처음부터 다시 — 서명한 사람',
      returnBadge: '여섯 시간의 서명에서 돌아옴',
      menuBtn: '시나리오 선택으로'
    },
    'TR-18': {
      kicker: '다른 선택으로 돌아가기',
      byId: {
        'G-1': '포고문은 끝내 서명되지 않았다. 이전 시점으로 돌아가거나 다른 시대의 기록을 다시 열 수 있다.',
        'G-2': '의사봉이 떨어지고 나자 남은 선택지는 없었다. 표결 전으로 되돌아가거나 3부작의 첫 기록으로 돌아갈 수 있다.'
      },
      menuBtn: '시나리오 선택으로',
      returnS01Btn: '처음부터 다시 — 서명한 사람'
    },
    'TR-19': {
      badgePrefix: '최근 기록 · ',
      completeLine: '세 시대의 기록이 모두 남았다. 각 편에서 다른 선택을 다시 해 볼 수 있다.'
    }
  };

  /* ── 전 24종 결말·게임오버 매핑 ── */
  var RESULT_TO_STAGE = {
    'SEIZURE': '1',
    'SEIZURE_COUNTERSTRIKE_REMAINS': '2',
    'DUAL_POWER': '3',
    'POWER_VACUUM': '4',
    'SEIZURE_FAILED': '5'
  };
  var S01_ENDING_MAP = {
    'SEIZURE': 'TR-01',
    'SEIZURE_COUNTERSTRIKE_REMAINS': 'TR-02',
    'DUAL_POWER': 'TR-03',
    'POWER_VACUUM': 'TR-04',
    'SEIZURE_FAILED': 'TR-05',
    'X-END-NOEXEC': 'TR-06'
  };
  var S01_GO_MAP = {
    'DE-1': 'TR-07',
    'DE-2': 'TR-07',
    'GO-B': 'TR-07',
    'DE-4': 'TR-08',
    'DE-5': 'TR-08'
  };
  var S02_ENDING_MAP = {
    'SEIZURE': 'TR-09',
    'SEIZURE_COUNTERSTRIKE_REMAINS': 'TR-10',
    'DUAL_POWER': 'TR-11',
    'POWER_VACUUM': 'TR-12',
    'SEIZURE_FAILED': 'TR-13'
  };
  var S02_GO_MAP = {
    'G-1': 'TR-14'
  };
  var S03_GO_ALIAS = {
    'G-1': 'G-1',
    'G-WAIT': 'G-1',
    'G-2': 'G-2',
    'G-END': 'G-2'
  };

  var LAST_ENDING_KEYS = {
    s01: 'coup-s01-last-ending-v1',
    s02: 'coup-s02-last-ending-v1',
    s03: 'coup-s03-last-ending-v1'
  };

  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    (kids || []).forEach(function (c) {
      if (c != null) el.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return el;
  }

  function reducedMotion() {
    try { return !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  function getQaNs() {
    try {
      var host = G.location ? G.location.hostname : '';
      if (host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]' && host !== '::1') return null;
      var s = G.location ? G.location.search : '';
      var m = /[?&](?:savens|ns)=([a-z0-9-]{1,24})(&|$)/.exec(s || '');
      return m ? m[1] : null;
    } catch (e) { return null; }
  }

  /* ── 읽기 전용 lastEndingKey 조회 ── */
  function readOneRecord(sid, ns) {
    var base = LAST_ENDING_KEYS[sid];
    if (!base) return null;
    var key = base + (ns ? ':' + ns : '');
    try {
      var raw = G.localStorage.getItem(key);
      if (!raw) return null;
      var r = JSON.parse(raw);
      return (r && typeof r.title === 'string' && r.title.trim()) ? r : null;
    } catch (e) { return null; }
  }

  function readTrilogyRecords(nsOverride) {
    var ns = nsOverride !== undefined ? nsOverride : getQaNs();
    return {
      s01: readOneRecord('s01', ns),
      s02: readOneRecord('s02', ns),
      s03: readOneRecord('s03', ns)
    };
  }

  /* ── 음향 400ms 선형 페이드아웃 + 무음 정적 전환 (신규 음원 0건) ── */
  function fadeOutAudio400() {
    try {
      var A = G.S01_AUDIO;
      if (!A || !A.settings || A.settings.muted) return;
      if (A.bgm && typeof A.bgm.stop === 'function') A.bgm.stop(0.4);
      if (A.amb && typeof A.amb.stop === 'function') A.amb.stop(0.4);
    } catch (e) {}
  }

  function writeHandoff(from, to, endingId) {
    try {
      G.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
        from: from,
        to: to,
        endingId: endingId || '',
        ts: Date.now()
      }));
    } catch (e) {}
  }

  var transitioning = false;

  /* ── 4단계 풀스크린 전환 오버레이 (TR-15 · TR-16) ── */
  function startTransition(overlayId, endingId, opt) {
    opt = opt || {};
    var spec = COPY[overlayId];
    if (!spec || transitioning) return;
    transitioning = true;
    doc.documentElement.setAttribute('data-transitioning', '1');
    fadeOutAudio400();

    var rm = opt.reducedMotion != null ? !!opt.reducedMotion : reducedMotion();
    var ov = h('div', {
      id: 'trilogy-overlay',
      class: 'trilogy-overlay ' + spec.cls + (rm ? ' is-reduced' : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-live': 'polite',
      'aria-label': '다음 시나리오로 이동 중',
      tabindex: '-1',
      'data-overlay-id': overlayId
    }, [
      h('div', { class: 'trilogy-ov-center' }, [
        h('p', { class: 'trilogy-ov-time', text: spec.timeHeading }),
        h('div', { class: 'trilogy-ov-next' }, [
          h('p', { class: 'trilogy-ov-sub', text: spec.subtitle }),
          h('p', { class: 'trilogy-ov-person', text: spec.person })
        ])
      ]),
      h('p', { class: 'trilogy-ov-skip', text: spec.skipHint })
    ]);

    var finished = false;
    var timers = [];
    var skipActive = false;

    function finish() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      doc.removeEventListener('keydown', onSkipKey, true);
      ov.removeEventListener('click', onSkipPtr);
      ov.removeEventListener('touchstart', onSkipPtr);
      writeHandoff(spec.from, spec.to, endingId);
      if (typeof opt.onNavigate === 'function') {
        opt.onNavigate(spec.href, ov);
      } else {
        G.location.href = spec.href;
      }
    }

    function onSkipPtr(e) {
      if (!skipActive) return;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      finish();
    }
    function onSkipKey(e) {
      if (!skipActive) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key.length === 1) {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
    }

    ov.addEventListener('click', onSkipPtr);
    ov.addEventListener('touchstart', onSkipPtr, { passive: false });
    doc.addEventListener('keydown', onSkipKey, true);
    doc.body.appendChild(ov);
    try { ov.focus({ preventScroll: true }); } catch (e) {}

    if (rm) {
      skipActive = true;
      ov.classList.add('is-visible', 'is-phase2', 'is-phase3', 'is-skippable', 'is-shift');
      timers.push(setTimeout(finish, 300));
      return;
    }

    // Phase 1 (0 ~ 400ms): 암전 진입, 스킵 비활성
    void ov.offsetWidth;
    ov.classList.add('is-visible');

    // Phase 2 (400 ~ 1,100ms): 중앙 시간 경과 표제 등장
    timers.push(setTimeout(function () {
      ov.classList.add('is-phase2');
    }, 400));

    // 500ms 정각: 하단 스킵 안내 페이드인 + 입력 스킵 활성
    timers.push(setTimeout(function () {
      skipActive = true;
      ov.classList.add('is-skippable');
    }, 500));

    // Phase 3 (1,100 ~ 1,900ms): 다음 시나리오 제목·부제 등장 + 배경 톤 시프트
    timers.push(setTimeout(function () {
      ov.classList.add('is-phase3', 'is-shift');
    }, 1100));

    // Phase 4 (1,900 ~ 2,400ms): 텍스트 페이드아웃 후 2,400ms 이동
    timers.push(setTimeout(function () {
      ov.classList.add('is-fadeout');
    }, 1900));

    timers.push(setTimeout(finish, 2400));
  }

  /* ── S03 → S01 역방향 복귀 (400ms 암전 + BGM 400ms 페이드아웃) ── */
  function startReturnToS01(endingId, opt) {
    opt = opt || {};
    if (transitioning) return;
    transitioning = true;
    doc.documentElement.setAttribute('data-transitioning', '1');
    fadeOutAudio400();

    var rm = opt.reducedMotion != null ? !!opt.reducedMotion : reducedMotion();
    var ov = h('div', {
      id: 'trilogy-overlay',
      class: 'trilogy-overlay is-return-s01' + (rm ? ' is-reduced' : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-live': 'polite',
      'aria-label': '서명한 사람으로 이동 중',
      tabindex: '-1',
      'data-overlay-id': 'RETURN-S01'
    });
    doc.body.appendChild(ov);
    void ov.offsetWidth;
    ov.classList.add('is-visible');

    setTimeout(function () {
      writeHandoff('s03', 's01', endingId || '');
      if (typeof opt.onNavigate === 'function') opt.onNavigate('index.html', ov);
      else G.location.href = 'index.html';
    }, rm ? 0 : 400);
  }

  /* ── 현재 결말 식별자 추출 ── */
  function resolveEndingId(scenarioId, state) {
    if (!state) return null;
    if (state.ending === 'NOEXEC') return 'X-END-NOEXEC';
    var ex = state.executed;
    if (!ex) return null;
    var rid = (ex.officialResult && ex.officialResult.resultId) || (ex.result && ex.result.resultId) || null;
    if (rid && RESULT_TO_STAGE[rid]) return rid;
    var st = ex.xf && ex.xf.stage ? String(ex.xf.stage) : null;
    if (st) {
      var keys = Object.keys(RESULT_TO_STAGE);
      for (var i = 0; i < keys.length; i++) if (RESULT_TO_STAGE[keys[i]] === st) return keys[i];
    }
    return null;
  }

  /* ── 결말 하단 연대기 브리지 블록 렌더링 (TR-01~TR-06, TR-09~TR-13, TR-17) ── */
  function renderEndingBridge(ctx) {
    var sid = ctx.scenarioId || 's01';
    var endingId = ctx.endingId || resolveEndingId(sid, ctx.state);
    var onRestart = ctx.onRestart || function () {};

    if (sid === 's01') {
      var trId = S01_ENDING_MAP[endingId] || 'TR-05';
      var cp = COPY[trId];
      return h('section', { class: 'trilogy-bridge is-s01', id: 'trilogy-bridge', 'data-tr-id': trId, 'data-ending-id': endingId || '' }, [
        h('p', { class: 'trilogy-kicker', text: cp.kicker }),
        h('div', { class: 'trilogy-lines' }, cp.lines.map(function (ln) { return h('p', { text: ln }); })),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-primary', id: 'btn-trilogy-next', onclick: function () { startTransition('TR-15', endingId); } }, [cp.primaryBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-restart', onclick: onRestart }, [cp.restartBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp.menuBtn])
        ])
      ]);
    }

    if (sid === 's02') {
      var trId2 = S02_ENDING_MAP[endingId] || 'TR-13';
      var cp2 = COPY[trId2];
      return h('section', { class: 'trilogy-bridge is-s02', id: 'trilogy-bridge', 'data-tr-id': trId2, 'data-ending-id': endingId || '' }, [
        h('p', { class: 'trilogy-kicker', text: cp2.kicker }),
        h('div', { class: 'trilogy-lines' }, cp2.lines.map(function (ln) { return h('p', { text: ln }); })),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-primary', id: 'btn-trilogy-next', onclick: function () { startTransition('TR-16', endingId); } }, [cp2.primaryBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-restart', onclick: onRestart }, [cp2.restartBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp2.menuBtn])
        ])
      ]);
    }

    if (sid === 's03') {
      var cp3 = COPY['TR-17'];
      var stage = RESULT_TO_STAGE[endingId] || (ctx.state && ctx.state.executed && ctx.state.executed.xf && String(ctx.state.executed.xf.stage)) || '5';
      var closingLine = cp3.byStage[stage] || cp3.byStage['5'];
      var recs = readTrilogyRecords();
      var listItems = cp3.recordRows.map(function (row) {
        var r = recs[row.sid];
        var val = (r && r.title) ? r.title : cp3.emptyLabel;
        return h('li', { class: 'trilogy-record-item', 'data-rec-sid': row.sid }, [
          h('span', { class: 'trilogy-record-ep', text: row.label }),
          h('span', { class: 'trilogy-record-val' + (r ? '' : ' is-empty'), text: val })
        ]);
      });
      return h('section', { class: 'trilogy-bridge is-s03', id: 'trilogy-bridge', 'data-tr-id': 'TR-17', 'data-stage': stage, 'data-ending-id': endingId || '' }, [
        h('p', { class: 'trilogy-kicker', text: cp3.kicker }),
        h('div', { class: 'trilogy-lines' }, [h('p', { text: closingLine })]),
        h('div', { class: 'trilogy-record', id: 'trilogy-record' }, [
          h('p', { class: 'trilogy-record-title', text: cp3.recordTitle }),
          h('ul', { class: 'trilogy-record-list' }, listItems)
        ]),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-primary', id: 'btn-trilogy-restart', onclick: onRestart }, [cp3.primaryBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-return-s01', onclick: function () { startReturnToS01(endingId || ('STAGE-' + stage)); } }, [cp3.returnS01Btn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp3.menuBtn])
        ])
      ]);
    }

    return null;
  }

  /* ── 게임오버 하단 보조 전환 블록 렌더링 (TR-07, TR-08, TR-14, TR-18) ── */
  function renderGameOverBridge(ctx) {
    var sid = ctx.scenarioId || 's01';
    var goId = ctx.contentId || '';

    if (sid === 's01') {
      var trId = S01_GO_MAP[goId];
      if (!trId) return null;
      var cp = COPY[trId];
      return h('section', { class: 'trilogy-bridge is-s01 is-gameover', id: 'trilogy-bridge', 'data-tr-id': trId, 'data-go-id': goId }, [
        h('p', { class: 'trilogy-kicker', text: cp.kicker }),
        h('div', { class: 'trilogy-lines' }, cp.lines.map(function (ln) { return h('p', { text: ln }); })),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-next', onclick: function () { startTransition('TR-15', goId); } }, [cp.skipBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp.menuBtn])
        ])
      ]);
    }

    if (sid === 's02') {
      var trId2 = S02_GO_MAP[goId];
      if (!trId2) return null;
      var cp2 = COPY[trId2];
      return h('section', { class: 'trilogy-bridge is-s02 is-gameover', id: 'trilogy-bridge', 'data-tr-id': trId2, 'data-go-id': goId }, [
        h('p', { class: 'trilogy-kicker', text: cp2.kicker }),
        h('div', { class: 'trilogy-lines' }, cp2.lines.map(function (ln) { return h('p', { text: ln }); })),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-next', onclick: function () { startTransition('TR-16', goId); } }, [cp2.skipBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp2.menuBtn])
        ])
      ]);
    }

    if (sid === 's03') {
      var norm = S03_GO_ALIAS[goId];
      if (!norm) return null;
      var cp3 = COPY['TR-18'];
      var line = cp3.byId[norm];
      return h('section', { class: 'trilogy-bridge is-s03 is-gameover', id: 'trilogy-bridge', 'data-tr-id': 'TR-18', 'data-go-id': norm }, [
        h('p', { class: 'trilogy-kicker', text: cp3.kicker }),
        h('div', { class: 'trilogy-lines' }, [h('p', { text: line })]),
        h('div', { class: 'trilogy-actions' }, [
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-menu', onclick: function () { G.location.href = 'menu.html'; } }, [cp3.menuBtn]),
          h('button', { type: 'button', class: 'trilogy-btn trilogy-btn-secondary', id: 'btn-trilogy-return-s01', onclick: function () { startReturnToS01(norm); } }, [cp3.returnS01Btn])
        ])
      ]);
    }

    return null;
  }

  /* ── 도착 페이지 1회용 진입 페이드 + 연결 배지 (sessionStorage 소비) ── */
  function badgeForHandoff(from, to) {
    if (from === 's01' && to === 's02') return COPY['TR-15'].arrivalBadge;
    if (from === 's02' && to === 's03') return COPY['TR-16'].arrivalBadge;
    if (from === 's03' && to === 's01') return COPY['TR-17'].returnBadge;
    return null;
  }

  function consumeEntryHandoff(currentScenarioId) {
    var parsed = null;
    try {
      var raw = G.sessionStorage.getItem(HANDOFF_KEY);
      if (!raw) return false;
      G.sessionStorage.removeItem(HANDOFF_KEY);
      parsed = JSON.parse(raw);
    } catch (e) { return false; }

    if (!parsed || parsed.to !== currentScenarioId) return false;
    if (typeof parsed.ts !== 'number' || (Date.now() - parsed.ts) > HANDOFF_TTL_MS) return false;

    var rm = reducedMotion();
    if (!rm && doc.body) {
      var veil = h('div', { class: 'trilogy-entry-veil', id: 'trilogy-entry-veil', 'aria-hidden': 'true' });
      doc.body.appendChild(veil);
      void veil.offsetWidth;
      veil.classList.add('is-gone');
      setTimeout(function () { if (veil.parentNode) veil.parentNode.removeChild(veil); }, 450);
    }

    var badgeText = badgeForHandoff(parsed.from, parsed.to);
    if (badgeText && doc.body) {
      var badge = h('div', { class: 'trilogy-entry-badge', id: 'trilogy-entry-badge', role: 'status', 'aria-live': 'polite', text: badgeText });
      doc.body.appendChild(badge);
      setTimeout(function () {
        badge.classList.add('is-out');
        setTimeout(function () { if (badge.parentNode) badge.parentNode.removeChild(badge); }, 450);
      }, 2500);
    }
    return true;
  }

  /* ── menu.html 최근 도달 결말 배지 및 3부작 완주 안내 (TR-19) ── */
  function mountMenu() {
    var cards = [
      { sid: 's01', id: 'go-s01' },
      { sid: 's02', id: 'go-s02' },
      { sid: 's03', id: 'go-s03' }
    ];
    var nav = doc.querySelector('main nav');
    if (!nav || !doc.getElementById('go-s01')) return;
    var recs = readTrilogyRecords();
    var count = 0;
    cards.forEach(function (c) {
      var a = doc.getElementById(c.id);
      if (!a) return;
      var old = a.querySelector('.trilogy-menu-badge');
      if (old) old.remove();
      var r = recs[c.sid];
      if (r && r.title) {
        count++;
        a.appendChild(h('span', { class: 'trilogy-menu-badge', 'data-menu-rec': c.sid, text: COPY['TR-19'].badgePrefix + r.title }));
      }
    });
    var oldDone = doc.getElementById('trilogy-menu-complete');
    if (oldDone) oldDone.remove();
    if (count === 3) {
      nav.insertAdjacentElement('afterend', h('p', {
        class: 'trilogy-menu-complete',
        id: 'trilogy-menu-complete',
        text: COPY['TR-19'].completeLine
      }));
    }
  }

  function autoBoot() {
    if (doc.getElementById('go-s01') && !doc.getElementById('stage')) {
      mountMenu();
      return;
    }
    if (doc.getElementById('stage')) {
      var sid = G.COUP_SCENARIO_ID || 's01';
      consumeEntryHandoff(sid);
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', autoBoot);
  else autoBoot();

  G.COUP_TRILOGY = {
    HANDOFF_KEY: HANDOFF_KEY,
    COPY: COPY,
    readTrilogyRecords: readTrilogyRecords,
    resolveEndingId: resolveEndingId,
    renderEndingBridge: renderEndingBridge,
    renderGameOverBridge: renderGameOverBridge,
    startTransition: startTransition,
    startReturnToS01: startReturnToS01,
    consumeEntryHandoff: consumeEntryHandoff,
    mountMenu: mountMenu
  };
})(window);
