/* 쿠를 하자! S02 — 새벽의 서명. 설정·공작·갈림길·결말 규칙·화면 이름표. DOM·난수·시계 없음.
 * 글은 js/s02/cards.js(원고에서 뽑은 자료)에 있고, 여기에는 규칙과 연결만 둔다.
 * 규칙의 기준: References/COUP_S02_Branch_R0.md 2~5절. 확률·판정이라는 말은 화면에 쓰지 않는다. */
(function (G) {
  var T = G.COUP_S02_TEXT, cards = T.cards, XFU = G.CoupXF.unit;

  /* ===== 설정 ===== */
  var config = {
    STATUS: 'DEVELOPMENT', STAGE_LABEL: '새벽의 서명', WEEK_MS: 40000, DAYS_PER_WEEK: 7, SPEEDS: [1, 2, 4], DEFAULT_SPEED: 1, MAX_FRAME_MS: 1000,
    HALT_WEEK: 18,
    INFLUENCE: { start: 3, incomeEveryWeeks: 1, incomeAmount: 1, incomeUntilWeek: 17, opportunityUse: {} }
  };
  var SHOT = 11 * 7, RESHUFFLE = 18 * 7;      // 총성이 난 날 · 개각하는 날

  /* ===== 공작 ===== */
  function op(id, panel, name, cost, weeks, map, effect, obs) {
    return { id: id, panel: panel, name: name, cost: cost, weeks: weeks, map: map, effect: effect, onDone: { card: 'O-' + id }, observe: obs ? { always: 'REC-' + id } : null, lock: null };
  }
  var ops = {
    EXCHANGE: op('EXCHANGE', 'sec', '전화 교환실', 3, 2, '본부 뒤편 교환실에 자리를 하나 둔다.', { type: 'ORG_CAP', axis: 'EAR', delta: 1 }),
    SECURITY: op('SECURITY', 'sec', '보안 단속', 3, 1, '총장실 쪽으로 새는 말을 막는다.', { type: 'ORG_CAP', axis: 'LOCK', delta: 1 }),
    BRIEF: op('BRIEF', 'sec', '수사 발표문', 2, 1, '수사 결과를 어떤 말로 알릴지 먼저 써 둔다.', { type: 'ORG_CAP', axis: 'WORD', delta: 1 }),
    CHANCERY: op('CHANCERY', 'gov', '총리실', 4, 2, '펠너의 비서관과 자주 차를 마신다.', { type: 'POL_ENV_AXIS', axis: 'CHANCERY', delta: 1 }),
    EMBASSY: op('EMBASSY', 'gov', '연방 대사관', 3, 2, '음악회와 만찬에 얼굴을 비춘다.', { type: 'POL_ENV_AXIS', axis: 'EMBASSY', delta: 1 }),
    SECRETARY: op('SECRETARY', 'gov', '국방장관 비서', 3, 1, '만츠가 어디에 있는지 아는 사람을 만난다.', { type: 'POL_ENV_AXIS', axis: 'MINISTRY', delta: 1 }),
    GARRISON: op('GARRISON', 'peers', '수도경비 장교들', 4, 2, '코발 밑의 부대장들과 저녁을 먹는다.', { type: 'ACTOR_REL', actor: 'GARRISON', delta: 1 }, true),
    BINDT: op('BINDT', 'peers', '빈트와의 옛 인연', 3, 2, '전쟁 때 이야기를 들으러 간다.', { type: 'PERSON_REL', person: 'BINDT', delta: 1 }, true),
    ELDERS: op('ELDERS', 'peers', '선배 장성들', 3, 1, '물러난 장군들에게 인사를 다닌다.', { type: 'ACTOR_REL', actor: 'ELDERS', delta: 1 }, true),
    ROSTER: op('ROSTER', 'peers', '명부를 펼친다', 5, 1, '맹세한 사람들의 이름을 차례로 부른다.', { type: 'INTERNAL_REL', group: 'CLASS', delta: 1 }, true)
  };
  var rc = {};
  Object.keys(ops).forEach(function (id) { if (ops[id].observe) rc['REC-' + id] = { id: 'REC-' + id, eventId: id, primarySource: 'STAFF', holders: ['STAFF'], nature: '정황', observed: ops[id].name, notObserved: '' }; });

  /* ===== 카드에 붙는 규칙 ===== */
  function tag(k, v) { return { type: 'TAG', key: k, value: v }; }
  function open(panel, list) { return { type: 'SYS_PANEL', panel: panel, ops: list }; }
  Object.keys(cards).forEach(function (id) {
    cards[id].parts.forEach(function (p) {
      if (!p.choice) return;
      p.choice.options.forEach(function (o) {
        o.effects = [tag(p.choice.id, o.value)];
        if (/^D[1-5]$/.test(p.choice.id) && o.value === 'KEEP') o.effects.push({ type: 'INFLUENCE', amount: 1 });      // 서랍에 넣은 말은 힘이 된다
      });
    });
  });
  var EFFECTS = {
    'C-111': [open('sec', ['EXCHANGE'])], 'C-122': [open('gov', ['CHANCERY'])], 'C-123': [open('gov', ['EMBASSY'])],
    'C-205': [open('sec', ['SECURITY', 'BRIEF']), open('gov', ['SECRETARY'])],
    'C-211': [open('peers', ['GARRISON'])], 'C-217': [open('peers', ['BINDT', 'ELDERS'])], 'C-301': [open('peers', ['ROSTER'])],
    'C-304': [{ type: 'PLAYER_INFO', dates: [{ text: '개각', day: RESHUFFLE }], sections: [{ title: '당면 위협', text: '개각에 맞추어 동쪽 바다의 사령부로 보낸다는 말이 돈다.' }] }],
    'C-310': [{ type: 'SYS_EXECUTE_UNLOCK' }], 'C-327': [{ type: 'SYS_EXEC', declare: 'FORCED' }]
  };
  Object.keys(EFFECTS).forEach(function (id) { cards[id].effects = EFFECTS[id]; });
  function add(c) { c.pause = c.pause || 'AP'; c.status = 'SCENARIO_CONTENT'; cards[c.id] = c; }
  /* 기다리기로 한 판 · 18주까지 결행하지 않은 판은 같은 곳에서 끝난다. 명부를 펼친 판은 마지막 밤에 서명한다 */
  cards['C-315'].then = 'G-WAIT';
  add({ id: 'G-WAIT', requires: { T_WAIT2: 'YES' }, gameOver: 'G-1', parts: [] });
  add({ id: 'G-END', requires: { not: { began: 'ROSTER' } }, gameOver: 'G-1', fallback: 'C-327L', parts: [] });
  var late = JSON.parse(JSON.stringify(cards['C-327'])); late.id = late.scene = 'C-327L'; add(late);      // 마지막 날에 명부를 펼친 판
  add({ id: 'X-FORCED', declareTrigger: 'FORCED', parts: [] });
  add({
    id: 'S-START', scene: 'OPENING', isStart: true, title: '쿠오바디스 — 새벽의 서명', parts: [], startLabel: '시작한다', effects: [],
    lead: [
      '벨마르 공화국. 원수는 열여덟 해째 같은 책상에 앉아 있다. 신문은 날마다 아무 일도 없었다고 쓴다.',
      '당신은 보안사령관 루카스 하르트 소장이다. 도시의 전화와 편지와 소문이 밤마다 타자로 옮겨져 당신의 책상에 놓인다. 무엇을 원수에게 올리고 무엇을 서랍에 넣어 둘지는 당신이 정한다.',
      '머지않아 누군가의 서명이 필요해질 것이다. 서명 옆에는 날짜와 시각을 적게 되어 있다.'
    ],
    detail: ['본 작품은 실제 역사적 사실과 직접적인 관계가 없는 창작물로, 등장인물과 사건 및 배경은 허구로 구성하고 각색하였습니다.']
  });
  /* 결행: 상황을 보고 정한 뒤, 누구의 권한으로 하는지 적고, 서명한다 */
  var intro = T.declare.intro, name = T.declare.name;
  intro.title = '서명'; intro.label = '결행'; intro.showOps = true;
  intro.choice = { id: 'X_CONFIRM', prompt: '오늘 밤으로 정하겠습니까? 정하고 나면 돌이킬 수 없습니다.', options: [
    { value: 'DECLARE', label: '오늘 밤으로 정한다', effects: [tag('X_CONFIRM', 'DECLARE')] },
    { value: 'CANCEL', label: '아직 아니다', enableWhen: { declSource: 'FREE' }, reason: '모두 와 있다. 오늘 밤을 넘길 수 없다.', effects: [tag('X_CONFIRM', 'CANCEL'), { type: 'SYS_DECLARE', cancel: true }] }] };
  name.label = '결행'; name.choice.options.forEach(function (o) { o.effects = [tag('NAME', o.value)]; });
  add({ id: 'X-SIGN', scene: 'X-SIGN', declareCard: true, title: '서명', parts: [intro, name, {
    kind: 'order', label: '연행 명령서', title: '',
    lead: ['육군참모총장 요제프 린덴을 원수 서거 사건의 참고인으로 연행하여 조사한다.',
      { when: { NAME: 'HART' }, text: '보안사령관 루카스 하르트의 권한으로 한다.' }, { when: { NAME: 'HQ' }, text: '합동수사본부의 권한으로 한다.' }, { when: { NAME: 'PRES' }, text: '대통령의 재가를 받아 한다.' },
      '서명: 루카스 하르트'],
    choice: { id: 'X_SIGN', prompt: '펜을 든다.', options: [{ value: 'SIGN', label: '서명한다', effects: [tag('X_SIGN', 'SIGN'), { type: 'SYS_DECLARE', sign: true }] }] }
  }] });
  add({ id: 'X-RESULT', scene: 'RESULT', resultCard: true, parts: [] });

  var AFTER = {
    SEIZURE: '대통령은 서명했다. 이름 옆에 적힌 시각은 총장이 끌려가고 하룻밤이 지난 뒤였다.',
    SEIZURE_COUNTERSTRIKE_REMAINS: '서명은 해가 뜬 뒤에 받았다. 도시는 하르트의 손에 들어왔지만, 병영에서는 이름을 적은 쪽지가 계속 나왔다.',
    DUAL_POWER: '그 겨울 도시에는 사령부가 둘 있었다. 어느 쪽 문서에도 대통령의 이름은 없었다.',
    POWER_VACUUM: '아무도 서명하지 않았다. 서명란은 며칠 동안 비어 있었고, 누구의 명령이냐고 묻는 전화만 쉬지 않고 울렸다.',
    SEIZURE_FAILED: '종이에 있는 서명은 하르트의 것 하나뿐이었다. 그 종이에는 증거물 번호가 매겨졌다.'
  };
  var data = {
    cards: cards, timeline: T.timeline.concat([{ card: 'G-END', at: RESHUFFLE, rank: 9 }]), ops: ops, rc: rc, notebookHidden: [], newsPages: [],
    panels: {
      sec: { id: 'sec', name: '보안사', summary: '듣는 곳을 넓히고, 이쪽 말은 새지 않게 한다.' },
      gov: { id: 'gov', name: '정부와 여론', summary: '서명할 사람과 주변인들을 알아 둔다.' },
      peers: { id: 'peers', name: '동기들', summary: '함께할 사람이 누구인지 알아 둔다.' }
    },
    panelAuth: { sec: ['ORG_CAP'], gov: ['POL_ENV_AXIS'], peers: ['ACTOR_REL', 'PERSON_REL', 'INTERNAL_REL'] },
    actors: { GARRISON: { id: 'GARRISON', name: '수도경비 장교들', note: '' }, ELDERS: { id: 'ELDERS', name: '선배 장성들', note: '' } },
    persons: { BINDT: { id: 'BINDT', name: '오스카 빈트' } }, internalGroups: { CLASS: { id: 'CLASS', name: '명부의 사람들' } },
    polEnvAxes: { CHANCERY: '총리실', MINISTRY: '국방장관실', EMBASSY: '연방 대사관' }, orgCapAxes: { EAR: '듣는 자리', LOCK: '입단속', WORD: '발표문' },
    officialAfterword: { texts: AFTER, common: '하르트는 종이를 두 번 접는 버릇을 끝내 고치지 못했다.' }
  };

  /* ===== 갈림길 여덟과 결말 ===== */
  var STEP = 15, BASE = 50, MIN = 5, MAX = 95, RECORDS_HIGH = 4;
  var CONTACTS = ['GARRISON', 'BINDT', 'CHANCERY', 'SECRETARY', 'EMBASSY'], ORDER = ['Y1', 'Y2', 'Y4', 'Y3', 'Y6', 'Y5', 'Y7', 'Y8'];
  var PREP = { Y1: 'SECURITY', Y2: 'CHANCERY', Y3: 'EXCHANGE', Y4: 'SECRETARY', Y5: 'BINDT', Y6: 'GARRISON', Y7: 'EMBASSY', Y8: null };
  var BY_STAGE = { '1': 'SEIZURE', '2': 'SEIZURE_COUNTERSTRIKE_REMAINS', '3': 'DUAL_POWER', '4': 'POWER_VACUUM', '5': 'SEIZURE_FAILED' };
  function clamp(p) { return Math.max(MIN, Math.min(MAX, p)); }
  function n(x) { return x ? 1 : 0; }
  var MOD = {      // 확보하지 못한 갈림길에 더하고 빼는 것(15씩). f 는 앞서 계산한 갈림길
    Y1: function (c) { return n(c.has('BRIEF')) - n(c.has('ELDERS')) - n(c.high); },
    Y2: function (c, f) { return n(c.has('BRIEF')) - n(!f.Y1); },
    Y4: function (c, f) { return n(c.has('CHANCERY')) - n(!f.Y2); },
    Y3: function (c, f) { return n(c.drawer >= 3) - n(!f.Y1); },
    Y6: function (c, f) { return n(f.Y3) - n(!f.Y1); },
    Y5: function (c, f) { return n(c.has('ELDERS')) + n(c.t.PROMISE === 'YES') - n(c.t.PROMISE === 'NO') - n(!f.Y3); },
    Y7: function (c, f) { return n(c.has('BRIEF')) - n(!f.Y6); },
    Y8: function (c, f) { return n(c.has('ELDERS')) + n(f.Y4) - n(!f.Y2) + n(c.t.SPEECH === 'FIND') - n(c.t.SPEECH === 'NOW'); }
  };
  function ctx(inp) {
    var prep = {}, t = inp.tags || {}; (inp.prep || []).forEach(function (id) { prep[id] = true; });
    var drawer = drawerOf(t);
    return { has: function (id) { return !!prep[id]; }, t: t, sure: (inp.started || []).indexOf('ROSTER') >= 0, drawer: drawer, high: (inp.records != null ? inp.records : (inp.cic || 0) + drawer) >= RECORDS_HIGH, seed: String(inp.seed || 'S0') };
  }
  function drawerOf(t) { return ['D1', 'D2', 'D3', 'D4', 'D5'].filter(function (k) { return t[k] === 'KEEP'; }).length; }
  function stageOf(r, p) { return r < p - 2 * STEP ? '1' : r < p ? '2' : r - p < STEP ? '3' : r - p < 35 ? '4' : '5'; }
  function resolve(inp) {
    var c = ctx(inp), f = {}, forks = {};
    ORDER.forEach(function (id) {
      var prepared = !!PREP[id] && c.has(PREP[id]), sure = prepared || (id === 'Y1' && c.sure), p = sure ? 100 : clamp(BASE + STEP * MOD[id](c, f));
      f[id] = sure || XFU(c.seed + '|' + id) * 100 < p; forks[id] = { id: id, prepared: prepared, p: p, ok: f[id] };
    });
    var bad = ORDER.filter(function (id) { return !f[id]; }).length, contacts = CONTACTS.filter(c.has).length;
    var p = c.sure ? 100 : clamp(BASE + STEP * contacts - STEP * bad - STEP * n(c.high)), stage = c.sure ? '1' : stageOf(XFU(c.seed + '|END') * 100, p);
    return { stage: stage, resultId: BY_STAGE[stage], stop: null, marks: [], fails: bad, contacts: contacts, p: p, sure: c.sure, forks: forks };
  }
  var branch = { leak: function () { return { ok: true }; }, resolve: resolve, LEDGER: T.ledger, ORDER: ORDER, PREP: PREP, CONTACTS: CONTACTS, stageOf: stageOf };

  function within(v, w) { return (w.min == null || v >= w.min) && (w.max == null || v <= w.max); }
  var rules = {
    branch: function () { return branch; },
    contract: function () { return G.CoupResult; },
    supply: function () { return supply; },
    conditions: {
      began: function (self, w) { return self.s.opLog.some(function (l) { return l.type === 'start' && l.opId === w.began; }); },
      drawer: function (self, w) { return within(drawerOf(self.s.tags), w.drawer); },
      records: function (self, w) { return within(self._cicCount() + drawerOf(self.s.tags), w.records); },
      badForks: function (self, w) { var r = self.xfResolve(); return !!r && ORDER.slice(0, 6).filter(function (id) { return !r.forks[id].ok; }).length >= w.badForks; }
    },
    snapshotEvents: function () { return []; },
    snapshotTags: function (self, nameTag) { return { nameTag: nameTag, drawer: drawerOf(self.s.tags), judgementUse: false }; },
    input: function (self, o) { o.records = o.cic + drawerOf(self.s.tags); },
    report: function (XF, x, r) {
      return XF.LEDGER.map(function (L) { var f = r.forks[L.id]; return { id: L.id, title: L.title, reached: true, ok: f.ok, prepared: f.prepared, run: f.ok ? L.ok : L.no, history: L.history, grade: '' }; });
    },
    resultLabels: {
      SEIZURE: ['권력장악', 'SUCCESS'], SEIZURE_COUNTERSTRIKE_REMAINS: ['권력장악 — 즉각반격 잔존', 'PARTIAL'], DUAL_POWER: ['이중권력', 'PARTIAL'],
      POWER_VACUUM: ['권력공백', 'FAILURE'], SEIZURE_FAILED: ['권력장악 실패', 'FAILURE'] },
    install: function (Engine) {
      Engine.fixtureOutcome = function () { return null; };      // 시연 결과를 두지 않는다. 결과는 갈림길에서만 나온다
      Engine.prototype._buildAfterword = Engine.prototype._buildNoExecAfterword = function () { return []; };
      Engine.prototype._buildOfficialAfterword = function (id) { return AFTER[id] ? [AFTER[id], data.officialAfterword.common] : null; };
    }
  };
  function supply(snap, xf) {
    var C = G.CoupResult; if (!C || !xf || !C.RESULTS[xf.resultId]) return null;
    var r = C.create().confirm({ schemaVersion: C.SCHEMA_VERSION, contractVersion: C.CONTRACT_VERSION, resultId: xf.resultId, runResult: C.RESULTS[xf.resultId].runResult, origin: 'UPSTREAM_EXECUTION',
      source: { system: 'S02-NARRATIVE-RESULT-1', executionId: 'S02-' + C.digest(snap), originalClassification: 'STAGE-' + xf.stage }, snapshot: snap });
    return r.ok ? r.resolution : null;
  }
  supply.deferToX02 = true;

  /* ===== 엔진이 읽는 흐름 ===== */
  var flow = {
    leakGameOver: null, startCard: 'S-START', declareCard: 'X-SIGN', reportCard: 'X-NIGHT', resultCard: 'X-RESULT', handoff: { forced: 'X-FORCED' }, noReviewPrefix: 'X-',
    declareTags: ['X_CONFIRM', 'NAME', 'X_SIGN'], nameTag: 'NAME', defaultName: 'HART',
    checkpoints: { 'C-314': 1 }, deadEndReturn: { 'G-1': ['C-314'] },
    deploy: { location: 'KARSTEN', commandForm: 'NONE', travelRestriction: 'NONE', contactsInCapital: 0, liaison: {} },
    panels: ['sec', 'gov', 'peers'],
    timeLabel: function (t) {
      var d = t.week * 7 + t.day - SHOT;
      if (d === 0) return '총성이 난 날';
      if (d > 0) return '총성 후 ' + Math.floor(d / 7) + '주 ' + d % 7 + '일';
      return '가을까지 ' + Math.floor(-d / 7) + '주 ' + -d % 7 + '일';
    },
    sectionCategory: { '당면 위협': 'threat', '적어 둔 것': 'record' },
    cloakedBy: 'SECURITY', observeField: {}, watcher: 'STAFF'
  };

  /* ===== 화면이 읽는 이름표 ===== */
  var go = T.gameover;
  var presentation = {
    protagonist: { name: '루카스 하르트', speaker: '하르트', relationTitle: '하르트와의 관계' },
    sign: { choice: 'X_SIGN', value: 'SIGN', ledgerAfter: null },
    characters: function () { return G.CoupS02Characters; },
    gameOver: function () { return { get: function (id) { return id === go.id ? go : null; }, has: function (id) { return id === go.id; }, ids: function () { return [go.id]; } }; },
    lastEndingKey: 'coup-s02-last-ending-v1', noexecTitle: go.title, ageLine: function () { return ''; },
    declareSource: { record: { FREE: '스스로 정한 날', FORCED: '개각 전날 밤' }, status: { FREE: '스스로 정한 날', FORCED: '개각 전날 밤' } },
    signName: { HART: '보안사령관 루카스 하르트', HQ: '합동수사본부', PRES: '대통령의 재가' },
    panels: [{ id: 'sec', kind: 'organization' }, { id: 'gov', kind: 'environment' }, { id: 'peers', kind: 'relations' }],
    relationTitles: { actors: '군에 있는 사람들', persons: '따로 만나는 사람', internal: '맹세한 사람들', foot: '저녁을 함께 먹었다고 해서 밤에도 같은 편이라는 뜻은 아니다.' },
    environmentTitle: '정부에 둔 자리', organizationTitle: '보안사의 채비',
    influenceHint: '일주일에 하나씩 는다. 보고를 서랍에 넣어 두면 하나 더 는다. 일을 시작하면 드는 만큼 줄어든다.',
    opProgress: function (left) { return '진행 중 · ' + left + '일 남음'; },      // 끝나는 날을 날짜로 적으면 아직 오지 않은 일이 드러난다
    plainRecord: true,      // 선택 기록에 내부 이름을 싣지 않는다
    beatTitle: '그날 밤',
    clockLabel: function (s, base, v) {
      if (!v || !v.card) return base;
      if (v.card.id === 'X-END') {
        var lbl = v.part && v.part.label;
        return lbl && /^(아침|이듬해 봄|그 겨울|봄의 끝|여러 해 뒤|다시 여러 해 뒤)$/.test(lbl) ? '그 뒤 · ' + lbl : '그 뒤';
      }
      if (v.card.id === 'X-RESULT') return '그 뒤';
      return base;
    },
    cardInView: true,      // 시간이 흘러 새 사건이 뜰 때도 카드 첫머리부터 보이게 한다
    readiness: {
      skip: {}, liaisonOf: {}, fixedDates: [], dates: [{ match: /개각/, name: '개각' }],
      lines: ['아직 손을 써 둔 일이 없다.', '손을 써 둔 일이 많지 않다.', '손을 써 둔 일도 있고, 아직 손대지 못한 일도 있다.', '할 수 있는 일에는 거의 다 손을 써 두었다.', '할 수 있는 모든 일에 손을 써 두었다.']
    },
    lastPage: null
  };

  G.COUP_S02 = {
    id: 's02', contentVersion: '0.1.0', engineApi: 1, title: '쿠오바디스 — 새벽의 서명', save: { dbName: 'coup-s02-save-v1', lockName: 'coup-s02-writer-v1' },
    config: config, data: data, flow: flow, rules: rules, presentation: presentation
  };
  G.CoupScenarios.register(G.COUP_S02);
})(typeof window !== 'undefined' ? window : globalThis);
