/* 쿠를 하자! S03 — 여섯 시간의 서명. 설정·공작·6-Lock·8갈림길·결말 규칙·화면 이름표. DOM·난수·시계 없음.
 * 글은 js/s03/cards.js(원고에서 뽑은 자료)에 있고, 여기에는 규칙과 연결만 둔다.
 * 규칙 기준: COUP_S03_Branch_R0.md & COUP_S03_Design_R0.md. 확률·판정이라는 말은 화면에 쓰지 않는다. */
(function (G) {
  var T = G.COUP_S03_TEXT, cards = T.cards, XFU = G.CoupXF.unit;

  /* ===== 설정 ===== */
  var config = {
    STATUS: 'DEVELOPMENT', STAGE_LABEL: '여섯 시간의 서명',
    WEEK_MS: 40000, DAYS_PER_WEEK: 7, SPEEDS: [1, 2, 4], DEFAULT_SPEED: 1, MAX_FRAME_MS: 1000,
    HALT_WEEK: 18,
    INFLUENCE: { start: 6, incomeEveryWeeks: 1, incomeAmount: 1, incomeUntilWeek: 15, opportunityUse: {} }
  };
  var LEAK_DAY = 10 * 7 + 2, IMPEACH_DAY = 18 * 7;

  /* ===== 공작 10종 (3패널: office / military / politics) ===== */
  function op(id, panel, name, cost, weeks, map, effect, obs) {
    return {
      id: id, panel: panel, name: name, cost: cost, weeks: weeks, map: map,
      effect: effect, onDone: { card: 'O-' + id },
      observe: obs ? { always: 'REC-' + id } : null, lock: null
    };
  }
  var ops = {
    CABINET:   op('CABINET',   'office',   '국무위원 개별 면담', 4, 2, '선포 직전에 함께 서명할 각료를 추린다.', { type: 'ORG_CAP', axis: 'CAB', delta: 1 }, true),
    DRAFT:     op('DRAFT',     'office',   '비상조항 법리 검토', 3, 1, '포고문 문구와 헌법 절차에 빈틈이 없는지 검토한다.', { type: 'ORG_CAP', axis: 'LAW', delta: 1 }),
    MEDIA:     op('MEDIA',     'office',   '방송·통신 통제망',   4, 2, '국영 방송과 주요 중계 회선의 송출을 잠시 늦출 방법을 찾는다.', { type: 'ORG_CAP', axis: 'NET', delta: 1 }, true),
    COMMAND:   op('COMMAND',   'military', '지휘부 만찬',        4, 2, '특전사와 수도경비대 지휘관들의 의중을 살핀다.', { type: 'ACTOR_REL', actor: 'COMMANDERS', delta: 1 }, true),
    PARATROOP: op('PARATROOP', 'military', '헬기·특수부대 대기', 3, 2, '수도권 야간 공수 허가를 확인하고 진입로를 조율한다.', { type: 'PERSON_REL', person: 'JANSEN', delta: 1 }, true),
    GARRISON:  op('GARRISON',  'military', '의사당 외곽 봉쇄선', 4, 2, '경찰과 수도경비대의 출입 통제 지침을 통일한다.', { type: 'ACTOR_REL', actor: 'GARRISON', delta: 1 }, true),
    DETAIN:    op('DETAIN',    'military', '주요 인사 동선 파악', 3, 1, '의장과 여야 지도부가 밤에 어디로 움직이는지 확인한다.', { type: 'PERSON_REL', person: 'BROZ', delta: 1 }, true),
    NEC:       op('NEC',       'politics', '선거관리 전산 확보', 3, 1, '전산실에 들어가 서버를 봉인할 조를 미리 꾸린다.', { type: 'POL_ENV_AXIS', axis: 'ELECTION', delta: 1 }),
    RULING:    op('RULING',    'politics', '여당 원내 결속',     3, 2, '여당 중진들과 함께 이탈표를 막을 방안을 찾는다.', { type: 'INTERNAL_REL', group: 'RULING_BLOC', delta: 1 }),
    ALLY:      op('ALLY',      'politics', '대외·금융 완충선',   2, 1, '연방 대사관과 중앙은행에 미리 상황을 설명할 창구를 마련한다.', { type: 'POL_ENV_AXIS', axis: 'FOREIGN', delta: 1 })
  };

  var rc = {};
  Object.keys(ops).forEach(function (id) {
    if (ops[id].observe) {
      rc['REC-' + id] = { id: 'REC-' + id, eventId: id, primarySource: 'PRESS', holders: ['PRESS'], nature: '정황', observed: ops[id].name, notObserved: '' };
    }
  });

  /* ===== 카드에 붙는 규칙 ===== */
  function tag(k, v) { return { type: 'TAG', key: k, value: v }; }
  function open(panel, list) { return { type: 'SYS_PANEL', panel: panel, ops: list }; }
  Object.keys(cards).forEach(function (id) {
    (cards[id].parts || []).forEach(function (p) {
      if (!p.choice) return;
      p.choice.options.forEach(function (o) {
        o.effects = [tag(p.choice.id, o.value)];
        if (/^D[1-5]$/.test(p.choice.id) && o.value === 'KEEP') {
          o.effects.push({ type: 'INFLUENCE', amount: 1 });
        }
      });
    });
  });

  var EFFECTS = {
    'C-111': [open('office', ['CABINET', 'DRAFT'])],
    'C-122': [open('military', ['COMMAND', 'GARRISON'])],
    'C-123': [open('politics', ['RULING', 'ALLY'])],
    'C-205': [open('office', ['MEDIA']), open('military', ['PARATROOP', 'DETAIN']), open('politics', ['NEC'])],
    'C-304': [{ type: 'PLAYER_INFO', dates: [{ text: '탄핵 본회의', day: IMPEACH_DAY }], sections: [{ title: '당면 위협', text: '폭로 후 7주 5일 본회의에서 탄핵 소추안을 표결한다.' }] }],
    'C-310': [{ type: 'SYS_EXECUTE_UNLOCK' }],
    'C-327': [{ type: 'SYS_EXEC', declare: 'FORCED' }]
  };
  Object.keys(EFFECTS).forEach(function (id) { if (cards[id]) cards[id].effects = EFFECTS[id]; });

  function add(c) { c.pause = c.pause || 'AP'; c.status = 'SCENARIO_CONTENT'; cards[c.id] = c; }
  cards['C-315'].then = 'G-WAIT';
  add({ id: 'G-WAIT', requires: { T_WAIT2: 'YES' }, gameOver: 'G-1', parts: [] });
  add({ id: 'G-END', gameOver: 'G-2', parts: [] });
  add({ id: 'X-FORCED', declareTrigger: 'FORCED', parts: [] });
  add({
    id: 'S-START', scene: 'OPENING', isStart: true, title: '쿠오바디스 — 여섯 시간의 서명', parts: [], startLabel: '시작한다', effects: [],
    lead: [
      '벨마르 공화국. 군사정권이 물러난 지 사십 년, 이제 도시는 선거와 의회와 수백만 대의 스마트폰으로 숨 쉰다.',
      '당신은 검사 출신 대통령 빅토르 노박이다. 야당이 장악한 의회가 특검으로 압박해 오자, 당신은 헌법의 비상조항을 꺼내 든다.',
      '선포 여섯 시간 뒤, 새벽 네 시 반. 당신의 서명은 어떤 기록으로 남을 것인가?'
    ],
    detail: ['본 작품은 실제 역사적 사실과 직접적인 관계가 없는 창작물로, 등장인물과 사건 및 배경은 허구로 구성하고 각색하였습니다.']
  });

  // 승인 문안은 선택과 결과에 따라 표시한다.
  function copyPart(p) { return JSON.parse(JSON.stringify(p)); }
  function applyVariant(p, id) {
    var v = T.conditionTexts[id];
    if (!v || v.key !== p.key || v.label !== p.label) throw new Error('조건 문안 불일치: ' + id);
    p.title = v.title;
    p.note = copyPart(v.note);
    if (v.dialogue) p.dialogue = copyPart(v.dialogue);
    else delete p.dialogue;
  }
  var nightParts = cards['X-NIGHT'].parts, endParts = cards['X-END'].parts;
  var beforeLift = {"X-13.a":"외교와 금융의 충격이 겹치고 광장의 압박도 거세졌지만, 두 시 반까지 관저는 아직 버티고 있었다.","X-13.b":"환율이 치솟았다. 연방 대사관이 우려를 표하는 동안 광장의 함성은 더 커졌다. 관저는 고립됐다.","X-14.c":null,"X-14.e":"새벽 네 시 반. 각료들이 하나둘 자리를 비우고 지휘선도 침묵하면서 관저의 명령이 스스로 멈췄다."};
  nightParts.forEach(function (p) {
    if (p.key === 'X-02.a' || p.key === 'X-02.b') {
      var five = copyPart(p), formal = copyPart(p), oldWhen = p.when;
      formal.when = { all: [oldWhen, { not: { T_MEET: 'FIVE' } }] };
      five.when = { all: [oldWhen, { T_MEET: 'FIVE' }] };
      five.title = '국무회의실의 5분';
      if (p.key === 'X-02.b') applyVariant(five, 'X-02.b~2');
      else five.note = ['노박은 조금 전 선포를 앞두고 열린 국무회의를 떠올렸다. 회의에 주어진 시간은 오 분이었다. 통보가 끝나기도 전에 서명지가 한 바퀴 돌았다. 각료 대부분이 말없이 이름을 적었다.'];
      Object.assign(p, formal);
      p._alternate = five;
    }
    if (Object.prototype.hasOwnProperty.call(beforeLift, p.key)) {
      var baseline = copyPart(p), condition = p.when;
      if (p.key === 'X-14.c') applyVariant(baseline, 'X-14.c~2');
      else baseline.note = [beforeLift[p.key]];
      baseline.when = { all: [condition, { not: { X_AFTER: 'LIFT' } }] };
      p.when = { all: [condition, { X_AFTER: 'LIFT' }] };
      p._alternate = baseline;
    }
  });
  function expandAlternates(parts) {
    for (var i = parts.length - 1; i >= 0; i--) if (parts[i]._alternate) {
      var alt = parts[i]._alternate; delete parts[i]._alternate; parts.splice(i + 1, 0, alt);
    }
  }
  expandAlternates(nightParts);
  var votePart = nightParts.find(function (p) { return p.key === 'X-11.b'; });
  if (votePart) {
    var onTime = copyPart(votePart), voteWhen = votePart.when;
    onTime.note = ['새벽 한 시 십오 분. 의장이 두 번째로 이름을 부른 끝에 비상계엄 해제 요구 결의안이 가결되었다.'];
    onTime.when = { all: [voteWhen, { not: { xf: 'Y6' } }] };
    votePart.when = { all: [voteWhen, { xf: 'Y6' }] };
    nightParts.splice(nightParts.indexOf(votePart) + 1, 0, onTime);
  }
  var personnelScene = cards['C-117'].parts.find(function (p) { return p.key === 'C-117.b'; });
  if (personnelScene) {
    var careerScene = copyPart(personnelScene);
    applyVariant(careerScene, 'C-117.b~2');
    careerScene.when = { K_PERSONNEL: 'CAREER' };
    personnelScene.when = { not: { K_PERSONNEL: 'CAREER' } };
    cards['C-117'].parts.push(careerScene);
  }
  T.ledger.forEach(function (l) {
    if (l.id === 'Y2') l.ok = '의회 지도부의 초기 대응이 늦어졌다.';
    if (l.id === 'Y3') l.ok = '광장의 모습만으로는 정문 앞 상황을 파악하기 어려웠다.';
    if (l.id === 'Y5') l.ok = '병력이 지정 구역을 점거했다.';
  });
  endParts.forEach(function (p) {
    if (p.key === 'E-2.b') p.title = '보내지 못한 문자 (루카시)';
  });
  var lastNight = cards['C-326'].parts.find(function (p) { return p.key === 'C-326.b'; });
  if (lastNight && lastNight.note) {
    var segments = lastNight.note[0].split(' 오늘이 마지막 밤이다.');
    if (segments.length === 2) {
      lastNight.note = [segments[0]];
      var warning = copyPart(lastNight);
      warning.key = 'C-326.warning'; warning.note = ['오늘이 마지막 밤이다.' + segments[1]];
      warning.when = { not: { all: [{"op":"CABINET"},{"op":"GARRISON"},{"op":"PARATROOP"},{"op":"MEDIA"},{"op":"COMMAND"},{"op":"DETAIN"}] } };
      cards['C-326'].parts.push(warning);
    }
  }
  var intro = T.declare.intro, name = T.declare.name;
  intro.title = '비상계엄 선포'; intro.label = '결행'; intro.showOps = true;
  intro.note = (intro.note || []).concat([{ when: { K_TIMING: 'EVENING' }, text: '저녁 여덟 시부터 대기하던 촬영 기사가 노박에게 손을 들어 보였다.' }]);
  intro.choice = {
    id: 'X_CONFIRM', prompt: '오늘 밤 22시 30분에 선포하시겠습니까? 선포하면 돌이킬 수 없습니다.',
    options: [
      { value: 'DECLARE', label: '오늘 밤 선포한다', effects: [tag('X_CONFIRM', 'DECLARE')] },
      { value: 'CANCEL', label: '아직 아니다', enableWhen: { declSource: 'FREE' }, reason: '탄핵 본회의 전날 밤이다. 더 미룰 수 없다.', effects: [tag('X_CONFIRM', 'CANCEL'), { type: 'SYS_DECLARE', cancel: true }] }
    ]
  };
  name.label = '결행';
  name.choice.options.forEach(function (o) { o.effects = [tag('NAME', o.value)]; });

  add({
    id: 'X-SIGN', scene: 'X-SIGN', declareCard: true, title: '포고문 서명',
    parts: [intro, name, {
      kind: 'order', label: '비상계엄 포고문 1호', title: '',
      lead: [
        '벨마르 공화국 전역에 비상계엄을 선포한다.',
        { when: { NAME: 'PRES' }, text: '대통령의 헌법상 비상권한으로 발령한다.' },
        { when: { NAME: 'CABINET' }, text: '국무회의 심의를 거친 정부 비상조치로 발령한다.' },
        { when: { NAME: 'SECURITY' }, text: '국가 안보 위기 대응 명령으로 발령한다.' },
        '서명: 대통령 빅토르 노박'
      ],
      choice: { id: 'X_SIGN', prompt: '생방송 카메라의 붉은 등이 켜진다.', options: [{ value: 'SIGN', label: '서명하고 선포한다', effects: [tag('X_SIGN', 'SIGN'), { type: 'SYS_DECLARE', sign: true }] }] }
    }]
  });
  add({ id: 'X-RESULT', scene: 'RESULT', resultCard: true, parts: [] });

  var AFTER = {
    SEIZURE: '의사당은 침묵했지만, 도시는 얼어붙었다.',
    SEIZURE_COUNTERSTRIKE_REMAINS: '표결은 일시 저지되었으나 새벽부터 전국의 도시가 일제히 멈춰 섰다.',
    DUAL_POWER: '그날 새벽, 카스텐에는 서로 다른 두 명령이 동시에 울려 퍼졌다.',
    POWER_VACUUM: '각료들의 사퇴와 지휘관들의 침묵 속에 관저의 명령이 어디에도 닿지 않았다.',
    SEIZURE_FAILED: '여섯 시간 만에 비상계엄은 공식 해제되었다. 광장을 지킨 사람들이 그제야 집으로 향했다.'
  };

  var data = {
    cards: cards,
    timeline: T.timeline.concat([{ card: 'G-END', at: IMPEACH_DAY, rank: 9 }]),
    ops: ops, rc: rc, notebookHidden: [], newsPages: [],
    panels: {
      office:   { id: 'office',   name: '관저·내각', summary: '각료의 서명과 포고문 검토, 방송·통신 준비를 맡는다.' },
      military: { id: 'military', name: '군부·치안', summary: '지휘부를 모으고 의사당 진입과 외곽 봉쇄를 준비한다.' },
      politics: { id: 'politics', name: '정치·여론', summary: '여당의 표를 모으고 전산실과 대외 연락망을 챙긴다.' }
    },
    panelAuth: {
      office:   ['ORG_CAP'],
      military: ['ACTOR_REL', 'PERSON_REL'],
      politics: ['POL_ENV_AXIS', 'INTERNAL_REL']
    },
    actors: {
      COMMANDERS: { id: 'COMMANDERS', name: '특전·수도경비 지휘부', note: '' },
      GARRISON:   { id: 'GARRISON',   name: '의사당 외곽 봉쇄선', note: '' }
    },
    persons: {
      JANSEN: { id: 'JANSEN', name: '토마시 얀센' },
      BROZ:   { id: 'BROZ',   name: '다비드 브로즈' }
    },
    internalGroups: { RULING_BLOC: { id: 'RULING_BLOC', name: '여당 원내 중진' } },
    polEnvAxes: { ELECTION: '선거관리 전산', FOREIGN: '대외·금융 완충' },
    orgCapAxes: { CAB: '국무회의 부서(공동 서명)', LAW: '비상조항 법리', NET: '방송·통신 통제' },
    officialAfterword: { texts: AFTER, common: '여섯 시간의 서명은 공화국 헌정사에 지워지지 않는 기록으로 남았다.' }
  };

  /* ===== 6-Lock 단일 극악 성공 + 8갈림길(Y1~Y8) ===== */
  var LOCK_OPS = ['CABINET', 'GARRISON', 'PARATROOP', 'MEDIA', 'COMMAND', 'DETAIN'];
  var ORDER = ['Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'Y8'];
  var PREP = { Y1: 'CABINET', Y2: null, Y3: 'MEDIA', Y4: 'GARRISON', Y5: 'COMMAND', Y6: 'DETAIN', Y7: 'RULING', Y8: 'ALLY' };
  var BY_STAGE = { '1': 'SEIZURE', '2': 'SEIZURE_COUNTERSTRIKE_REMAINS', '3': 'DUAL_POWER', '4': 'POWER_VACUUM', '5': 'SEIZURE_FAILED' };

  function directivesOf(t) {
    return ['D1', 'D2', 'D3', 'D4', 'D5'].filter(function (k) { return t[k] === 'KEEP'; }).length;
  }
  function alertOf(t, extra) {
    var a = directivesOf(t) + (extra || 0);
    if (t.K_PERSONNEL === 'LOYAL') a += 1;
    if (t.K_QUIET === 'ATTACK') a += 1;
    if (t.T_DENY === 'SUE') a += 1;
    if (t.T_PRESS === 'PRESSURE') a += 1;
    if (t.T_PARTY === 'HINT') a += 1;
    return a;
  }
  function keyChoicesOk(t) {
    return t.K_QUIET === 'SILENT' && t.K_ORDER === 'DIRECT' && t.K_TIMING === 'MIDNIGHT';
  }

  function resolve(inp) {
    var prep = {}, t = inp.tags || {};
    (inp.prep || []).forEach(function (id) { prep[id] = true; });
    var has = function (id) { return !!prep[id]; };
    var seed = String(inp.seed || 'S0');
    var alert = inp.alert != null ? inp.alert : alertOf(t, 0);
    var allSixLocks = LOCK_OPS.every(has) && alert <= 2 && keyChoicesOk(t);

    var f = {}, forks = {};
    if (allSixLocks) {
      ORDER.forEach(function (id) {
        f[id] = true;
        var isPrep = id === 'Y2' ? alert <= 2 : (id === 'Y4' ? (has('GARRISON') && has('PARATROOP')) : (!!PREP[id] && has(PREP[id])));
        forks[id] = { id: id, prepared: isPrep, p: 100, ok: true };
      });
      return { stage: '1', resultId: BY_STAGE['1'], stop: null, marks: [], fails: 0, contacts: 6, p: 100, sure: true, alert: alert, forks: forks };
    }

    var p1 = (has('CABINET') && alert <= 3) ? 80 : (has('CABINET') ? 35 : 10);
    f.Y1 = XFU(seed + '|Y1') * 100 < p1;
    forks.Y1 = { id: 'Y1', prepared: has('CABINET'), p: p1, ok: f.Y1 };

    var p2 = alert <= 2 ? 85 : (alert === 3 ? 30 : 5);
    f.Y2 = XFU(seed + '|Y2') * 100 < p2;
    forks.Y2 = { id: 'Y2', prepared: alert <= 2, p: p2, ok: f.Y2 };

    var p3 = (has('MEDIA') && f.Y2) ? 75 : (has('MEDIA') ? 30 : 5);
    f.Y3 = XFU(seed + '|Y3') * 100 < p3;
    forks.Y3 = { id: 'Y3', prepared: has('MEDIA'), p: p3, ok: f.Y3 };

    var p4 = (has('GARRISON') && has('PARATROOP')) ? 80 : ((has('GARRISON') || has('PARATROOP')) ? 35 : 5);
    if (!f.Y3) p4 = Math.max(5, p4 - 30);
    f.Y4 = XFU(seed + '|Y4') * 100 < p4;
    forks.Y4 = { id: 'Y4', prepared: has('GARRISON') && has('PARATROOP'), p: p4, ok: f.Y4 };

    var p5 = (has('COMMAND') && f.Y1) ? 80 : (has('COMMAND') ? 30 : 10);
    if (!f.Y3) p5 = Math.max(5, p5 - 25);
    f.Y5 = XFU(seed + '|Y5') * 100 < p5;
    forks.Y5 = { id: 'Y5', prepared: has('COMMAND'), p: p5, ok: f.Y5 };

    var p6 = (has('DETAIN') && f.Y2 && f.Y5) ? 80 : (has('DETAIN') ? 25 : 5);
    f.Y6 = XFU(seed + '|Y6') * 100 < p6;
    forks.Y6 = { id: 'Y6', prepared: has('DETAIN'), p: p6, ok: f.Y6 };

    var p7 = (f.Y4 && f.Y5 && f.Y6) ? 85 : ((f.Y4 && (f.Y5 || f.Y6)) ? 20 : 5);
    if (has('RULING')) p7 = Math.min(95, p7 + 15);
    f.Y7 = XFU(seed + '|Y7') * 100 < p7;
    forks.Y7 = { id: 'Y7', prepared: has('RULING'), p: p7, ok: f.Y7 };

    var p8 = (f.Y7 && f.Y3 && f.Y1) ? 75 : 10;
    if (has('ALLY')) p8 = Math.min(95, p8 + 15);
    f.Y8 = XFU(seed + '|Y8') * 100 < p8;
    forks.Y8 = { id: 'Y8', prepared: has('ALLY'), p: p8, ok: f.Y8 };

    var okCount = ORDER.filter(function (id) { return f[id]; }).length;
    var bad = 8 - okCount;
    var stage;
    if (f.Y7 && okCount >= 7) stage = '2';
    else if (!f.Y7 && t.X_AFTER !== 'LIFT' && f.Y1 && f.Y8 && okCount >= 5) stage = '3';
    else if (f.Y7 || okCount >= 4) stage = '4';
    else stage = '5';

    return {
      stage: stage, resultId: BY_STAGE[stage], stop: null, marks: [],
      fails: bad, contacts: LOCK_OPS.filter(has).length,
      p: Math.round(okCount * 100 / 8), sure: false, alert: alert, forks: forks,
      // 결과 회고용. 판정이 끝난 시점의 지시만 보존한다.
      review: { directives: directivesOf(t), timing: t.K_TIMING, order: t.K_ORDER,
                crowd: t.X_CROWD, hall: t.X_HALL }
    };
  }

  // 선행 갈림길과 그날의 지시를 구분한다. 지시 자체가 개별 판정을 바꾸지는 않는다.
  function failureText(id, r, fallback) {
    var f = r.forks, t = r.review || {};
    if (id === 'Y5') {
      var line = t.crowd === 'HOLD' ? '정문에서 병사들은 지시대로 한 걸음 물러나 외곽을 지켰다.' :
        t.crowd === 'PUSH' ? '정문을 밀고 들어가라는 지시에도 병사들은 인파 앞에서 물러섰다.' : fallback;
      if (t.hall === 'STAND') line += ' 얀센은 질서만 유지하라는 지시를 받고 문 앞에 병력을 세웠다.';
      if (t.hall === 'BREAK') line += ' 의원들을 끌어내라는 지시를 받고도 얀센은 문 앞에서 병력을 멈췄다.';
      if (!f.Y5.prepared) return line;
      var reason = !f.Y1.ok ? '각료들조차 서명을 거부한 밤이었다.' :
        !f.Y3.ok ? '시민들의 카메라가 병사들을 비추고 있었다.' :
        t.order === 'VAGUE' ? '만찬에서 지휘관들을 만났지만 명령은 말로만 전했다.' :
        t.order === 'DIRECT' ? '직인을 찍은 명령서도 시민들 사이로 길을 내 주지는 못했다.' :
        '지휘관들을 미리 만났어도 현장에서는 서로의 말조차 잘 들리지 않았다.';
      return reason + ' ' + line;
    }
    if (id === 'Y2') {
      if (r.alert >= 3) return (t.directives ? '비선에 맡긴 일이 ' + t.directives + '건이었다. ' : '') +
        '관저를 경계하던 의원들은 선포 직후 의사당으로 향했다.';
      return '관저가 별다른 의심을 사지 않았는데도 몇몇 의원은 미리 귀띔을 받았다. 전화가 왔을 때 벌써 코트를 입고 있었다.';
    }
    if (!f[id].prepared) return fallback;
    switch (id) {
      case 'Y1': return (r.alert > 3 ? '관저에 대한 경계가 높아진 뒤였다. ' : '') +
        '미리 각료들을 따로 만났지만 서명지가 돌자 절반이 이름을 적지 않았다.';
      case 'Y3': return (f.Y2.ok ? '' : '의원들이 이미 의사당으로 향하고 있었다. ') +
        '방송 회선에 미리 손을 써 뒀지만 시민들의 휴대전화로 생중계가 이어졌다.';
      case 'Y4': return (f.Y3.ok ? '대기하던 헬기가 제때 오지 못했다.' : '헬기가 늦는 동안 생중계를 본 시민들이 의사당 앞으로 몰려들었다.') +
        ' 외곽 병력의 발이 정문 앞에 묶인 사이 의원들이 담을 넘었다.';
      case 'Y6': return (!f.Y2.ok ? '미리 귀띔을 받은 의원들이 예정보다 일찍 움직였다.' :
        !f.Y5.ok ? '병사들이 인파 앞에서 물러섰다.' : '지도부의 동선을 알아 두는 것만으로는 부족했다.') +
        ' 의장과 여야 의원들은 본회의장에 자리를 잡았다.';
      case 'Y7': return (!f.Y4.ok ? '의원들이 담을 넘어 들어왔다.' :
        !f.Y5.ok ? '병력이 본회의장 앞에서 멈췄다.' :
        !f.Y6.ok ? '지도부가 일찍 도착했다.' : '의장의 발을 묶어 둔 시간은 길지 않았다.') +
        ' 여당을 단속해도 개회까지 막을 수는 없었다. ' + fallback;
      case 'Y8': return (!f.Y7.ok ? '해제안 가결 소식이 퍼졌다.' :
        !f.Y3.ok ? '의사당 앞 상황이 생중계됐다.' :
        !f.Y1.ok ? '각료 절반이 서명을 거부했다.' : '관저는 새벽까지 외부의 신뢰를 얻지 못했다.') +
        ' 미리 연락할 곳을 정해 뒀어도 연방 대사관의 우려와 환율 급등을 막지 못했다.';
    }
    return fallback;
  }

  var branch = {
    leak: function () { return { ok: true }; },
    resolve: resolve, LEDGER: T.ledger, ORDER: ORDER, PREP: PREP, LOCK_OPS: LOCK_OPS,
    alertOf: alertOf, directivesOf: directivesOf, keyChoicesOk: keyChoicesOk
  };

  function within(v, w) { return (w.min == null || v >= w.min) && (w.max == null || v <= w.max); }
  var rules = {
    branch: function () { return branch; },
    contract: function () { return G.CoupResult; },
    supply: function () { return supply; },
    conditions: {
      began: function (self, w) { return self.s.opLog.some(function (l) { return l.type === 'start' && l.opId === w.began; }); },
      alert: function (self, w) { return within(alertOf(self.s.tags, 0), w.alert); },
      directives: function (self, w) { return within(directivesOf(self.s.tags), w.directives); }
    },
    snapshotEvents: function () { return []; },
    snapshotTags: function (self, nameTag) { return { nameTag: nameTag, directives: directivesOf(self.s.tags), alert: alertOf(self.s.tags, 0), judgementUse: false }; },
    input: function (self, o) { o.alert = alertOf(self.s.tags, 0); },
    report: function (XF, x, r) {
      return XF.LEDGER.map(function (L) {
        var f = r.forks[L.id];
        var run = L.id === 'Y7' && !f.ok && r.forks.Y6.ok ? '뒤늦게 도착한 의장이 두 번째로 이름을 부른 끝에 해제 요구안이 가결되었다.' : f.ok ? L.ok : L.no;
        if (!f.ok) {
          run = failureText(L.id, r, run);
          if (L.id === 'Y2' && r.review && r.review.timing === 'EVENING')
            run = '저녁 여덟 시부터 방송을 준비했다. ' + run;
        }
        return { id: L.id, title: L.title, reached: true, ok: f.ok, prepared: f.prepared, prepLabel: r.stage === '1' ? '핵심 공작의 효과를 보았다' : null, run: run, history: L.history, grade: '' };
      });
    },
    resultLabels: {
      SEIZURE: ['권력장악', 'SUCCESS'],
      SEIZURE_COUNTERSTRIKE_REMAINS: ['권력장악 — 즉각반격 잔존', 'PARTIAL'],
      DUAL_POWER: ['이중권력', 'PARTIAL'],
      POWER_VACUUM: ['권력공백', 'FAILURE'],
      SEIZURE_FAILED: ['권력장악 실패', 'FAILURE']
    },
    install: function (Engine) {
      Engine.fixtureOutcome = function () { return null; };
      Engine.prototype._buildAfterword = Engine.prototype._buildNoExecAfterword = function () { return []; };
      Engine.prototype._buildOfficialAfterword = function (id) { return AFTER[id] ? [AFTER[id], data.officialAfterword.common] : null; };
    }
  };

  function supply(snap, xf) {
    var C = G.CoupResult;
    if (!C || !xf || !C.RESULTS[xf.resultId]) return null;
    var r = C.create().confirm({
      schemaVersion: C.SCHEMA_VERSION, contractVersion: C.CONTRACT_VERSION,
      resultId: xf.resultId, runResult: C.RESULTS[xf.resultId].runResult,
      origin: 'UPSTREAM_EXECUTION',
      source: { system: 'S03-NARRATIVE-RESULT-1', executionId: 'S03-' + C.digest(snap), originalClassification: 'STAGE-' + xf.stage },
      snapshot: snap
    });
    return r.ok ? r.resolution : null;
  }
  supply.deferToX02 = true;

  var flow = {
    leakGameOver: null, startCard: 'S-START', declareCard: 'X-SIGN', reportCard: 'X-NIGHT', resultCard: 'X-RESULT',
    handoff: { forced: 'X-FORCED' }, noReviewPrefix: 'X-',
    declareTags: ['X_CONFIRM', 'NAME', 'X_SIGN'], nameTag: 'NAME', defaultName: 'PRES',
    checkpoints: { 'C-312': 1 }, deadEndReturn: { 'G-1': ['C-312'], 'G-2': ['C-312'] },
    deploy: { location: 'KARSTEN', commandForm: 'NONE', travelRestriction: 'NONE', contactsInCapital: 0, liaison: {} },
    panels: ['office', 'military', 'politics'],
    timeLabel: function (t) {
      var d = t.week * 7 + t.day - LEAK_DAY;
      if (d === 0) return '폭로가 터진 날';
      if (d > 0) return '폭로 후 ' + Math.floor(d / 7) + '주 ' + (d % 7) + '일';
      return '가을까지 ' + Math.floor(-d / 7) + '주 ' + (-d % 7) + '일';
    },
    sectionCategory: { '당면 위협': 'threat', '메모': 'record' },
    cloakedBy: 'DRAFT', observeField: {}, watcher: 'PRESS'
  };

  var gos = T.gameovers || { 'G-1': T.gameover };
  var presentation = {
    protagonist: { name: '빅토르 노박', speaker: '노박', relationTitle: '관저와의 거리' },
    sign: { choice: 'X_SIGN', value: 'SIGN', ledgerAfter: null },
    characters: function () { return G.CoupS03Characters; },
    gameOver: function () { return { get: function (id) { return gos[id] || null; }, has: function (id) { return !!gos[id]; }, ids: function () { return Object.keys(gos); } }; },
    lastEndingKey: 'coup-s03-last-ending-v1', noexecTitle: gos['G-1'].title, ageLine: function () { return ''; },
    declareSource: { record: { FREE: '스스로 정한 밤', FORCED: '탄핵 본회의 전날 밤' }, status: { FREE: '스스로 정한 밤', FORCED: '탄핵 본회의 전날 밤' } },
    signName: { PRES: '대통령 비상권한', CABINET: '국무회의 비상조치', SECURITY: '국가 안보 위기 대응' },
    panels: [{ id: 'office', kind: 'organization' }, { id: 'military', kind: 'relations' }, { id: 'politics', kind: 'environment' }],
    relationTitles: { actors: '지휘부와 봉쇄선', persons: '핵심 지휘관', internal: '원내 결속', foot: '만찬 자리의 침묵이 밤의 복종을 뜻하지는 않는다.' },
    environmentTitle: '정치·대외 환경', organizationTitle: '관저·내각 준비',
    influenceHint: '폭로 후 4주 5일까지 매주 영향력이 1 늘어난다. 비선 지시를 택하면 1 더 얻지만, 바깥의 경계도 높아진다.',
    opProgress: function (left) { return '진행 중 · ' + left + '일 남음'; },
    plainRecord: true,
    beatTitle: '여섯 시간의 밤',
    clockLabel: function (s, base, v) {
      if (!v || !v.card) return base;
      if (v.card.id === 'X-END') {
        var lbl = v.part && v.part.label;
        return lbl ? '그 뒤 · ' + lbl : '그 뒤';
      }
      if (v.card.id === 'X-RESULT') return '그 뒤';
      return base;
    },
    cardInView: true,
    readiness: {
      skip: {}, liaisonOf: {}, fixedDates: [], dates: [{ match: /탄핵/, name: '탄핵 본회의' }],
      lines: ['아직 마친 핵심 공작이 없다.', '핵심 공작을 하나 마쳤다.', '핵심 공작 여섯 가지 중 두세 가지를 마쳤다.', '핵심 공작이 한두 가지 남았다.', '핵심 공작 여섯 가지를 모두 마쳤다.'],
      lineFor: function (s) {
        var count = LOCK_OPS.filter(function (id) { return s.opsDone.indexOf(id) >= 0; }).length;
        return presentation.readiness.lines[count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count < 6 ? 3 : 4];
      },
    },
    lastPage: null
  };

  G.COUP_S03 = {
    id: 's03', contentVersion: '0.1.0', engineApi: 1, title: '쿠오바디스 — 여섯 시간의 서명',
    save: { dbName: 'coup-s03-save-v1', lockName: 'coup-s03-writer-v1' },
    config: config, data: data, flow: flow, rules: rules, presentation: presentation
  };
  G.CoupScenarios.register(G.COUP_S03);
})(typeof window !== 'undefined' ? window : globalThis);
