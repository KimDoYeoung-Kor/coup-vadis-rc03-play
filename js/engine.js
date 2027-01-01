/* 쿠를 하자! S01 — Layer 1~2 엔진. DOM 접근 없음, 난수 없음.
 * Layer 1: 시계(배속/정지/자동정지) · 시간표 이벤트(정확히 1회, 시간순) · 카드 진행 · 선택 TAG 기록.
 * Layer 2 추가: 조건부 문안(when) · 선택 효과(TAG/EVENT/RC/DEPLOY/ACTUAL/PLAYER_INFO/POL_ENV) · 지연 카드 예약 ·
 *               패널 개방 · 최소 Influence(income + 기회 이용 1회) · 튜토리얼 연쇄 · RC 원장(기록만, 정권 AI 없음).
 * Layer 3-A 추가: 공작 착수(Influence 소비)·시간 경과·완료 시점 효과 · 같은 Actor 동시 1개 · 패널 권한 경계 · Actor 관계와 귀속 미정 인물 관계 분리.
 * 구현하지 않음(Layer 3-B 이후): 정권 대응 AI, 8 Actor 판세, 노출압력, B-023 이후 콘텐츠, 결행. */
(function (G) {
/* 이행 P1: 엔진은 시나리오마다 하나씩 찍어 낸다. SC = { id, config, data }. 상태 틀·검증·시간표가 모두 그 시나리오의 값만 본다.
 * 줄 이력을 지키려고 안쪽 들여쓰기는 그대로 둔다 */
function build(SC) {
  var CFG = SC.config, DATA = SC.data, FLOW = SC.flow, RULES = SC.rules, XF = RULES.branch;
  if (RULES.install) RULES.install(Engine, { data: DATA });      // 시나리오만의 엔진 메서드
  var DAY_MS = CFG.WEEK_MS / CFG.DAYS_PER_WEEK;
  var DPW = CFG.DAYS_PER_WEEK;

  /* R1 4.1 효과 타입 + 엔진 내부 SYS_*. 여기 없는 타입은 데이터 오류로 즉시 예외 (테스트가 잡는다) */
  var EFFECT_TYPES = ['TAG', 'EVENT', 'RC', 'DEPLOY', 'ACTUAL', 'PLAYER_INFO', 'POL_ENV', 'REGIME_RESP', 'SYS_EXEC', 'SYS_DECLARE', 'SYS_PANEL', 'SYS_EXECUTE_UNLOCK', 'SYS_SCHEDULE', 'OP_GRANT', 'INFLUENCE'];   // OP_GRANT: S01-HX-INTEGRATED-01 — 이야기 안에서 성사된 만남을 공작 완료로 잇는다(영향력 소비 없음)
  /* Layer 3-A: 공작 완료 효과 타입 (카드 효과가 아니라 DATA.ops[].effect 로만 들어온다). 패널별 허용 범위는 DATA.panelAuth */
  var OP_EFFECT_TYPES = ['ACTOR_REL', 'PERSON_REL', 'INTERNAL_REL', 'LIAISON', 'POL_ENV_AXIS', 'ORG_CAP'];
  /* 문안 조건을 걸 수 있는 리스트 필드 */
  /* BRANCH-01: Dead End 복귀 지점 카드(그 카드가 열리기 직전 상태) · Dead End 별 복귀 순서 */
  var CHECKPOINTS = FLOW.checkpoints, DEAD_END_RETURN = FLOW.deadEndReturn;
  var LIST_FIELDS = ['parts', 'lead', 'detail', 'note', 'dialogue', 'items', 'lines', 'known', 'unknown', 'panel'];

  function Engine(listener, scenario) {
    if (scenario && scenario !== SC) return new (forScenario(scenario))(listener);      // 다른 시나리오를 주면 그 시나리오의 엔진을 돌려준다
    this.listener = listener || function () {};
    this.reset();
  }

  Engine.prototype.reset = function () {
    var had = !!this.s;
    this._seq = 0;
    this._feedId = 0;
    // 시간표를 (at, rank, 선언순) 으로 고정 정렬한 큐. 새 게임마다 다시 만든다. 예약 카드는 schedule() 이 끼워 넣는다.
    this.queue = [];
    this.halt = CFG.HALT_WEEK;
    this._holdResume = false;                     // 복원 직후 정지 유지 표지(휘발, 저장하지 않음)
    this._checkpoints = {};                       // BRANCH-01: Dead End 복귀 지점(휘발, 저장하지 않음)
    this.forceFixture = null;                     // 개발자 메뉴: 'FAIL' | 'DUAL' | 'SEIZE' | null (결과 fixture 강제, 개발 전용)
    this._timelineEntries(this.halt).forEach(function (e) { this._enqueue(e); }, this);
    this.queue.sort(cmp);
    this.qi = 0;
    this.s = {
      started: false,
      day: 0,                       // 항쟁 후 경과 일수(실수)
      speed: CFG.DEFAULT_SPEED,
      userPaused: false,            // 자유정지
      current: null,                // { cardId, part } — 처리 대기 중인 AP 카드
      ended: false,                 // 마지막 경계 도달
      tags: {},                     // TAG 결과 (C1 ... C5, 보조 태그)
      fired: [],                    // 이미 발생한 카드/시스템 이벤트 ID (중복 방지)
      read: {},                     // 읽음 상태 { cardId: true }
      feed: [],                     // 뉴스 피드 { id, day, kind, title, text, unknown, read, opp }
      pages: [],                                   // 같은 시간대 재열람용 공개 쪽 복제본 (읽기 전용, 위 _recordPage)
      notebook: { known: [], unknown: [], dates: [], sections: [], log: [] },   // dates: 날짜 칸 (두 일정이 나란히 보인다, 자동 경고 없음) / sections: 구획형 수첩 (FB-005, B-002 한정 — 다른 사건은 known/unknown 그대로)
      execution: { status: 'NONE', originalDate: null, rescheduledDate: null, reserved: null },
      // ---- Layer 5-A: 결행 선언 ----
      ending: null,                 // 결행 없이 끝난 판이면 'NOEXEC' (Layer 5-B)
      declare: null,                // X-00 진행 중이면 { source: 'FREE'|'RESERVED'|'RESCHEDULED' }
      stashed: null,                // X-00 가 열릴 때 밀어 둔 AP 카드 (취소하면 그대로 돌아간다)
      executed: null,               // 선언 뒤: { snapshot(불변), source, name, result: null } — 정확히 1회   // 결행 예약·대기·날짜 변경 상태 (Layer 5 가 이어받는다). 결행 자체는 없다
      gameOver: null,               // G2-A 일반 종단 플래그: { contentId, day } — 콘텐츠 ID 만 담는다(원고·발생 조건과 무관). 켜지면 시계 정지·저장 차단. 게임 진행에는 아직 연결하지 않는다(OPEN)
      log: [],                      // 관찰용 기록 { day, type, id }
      // ---- Layer 2 ----
      influence: 0,                 // 유일한 직접 소비 자원. 증가 경로는 income / useOpportunity 둘뿐 (F6)
      influenceLog: [],             // { day, source: 'start'|'income'|'opportunity', cardId?, amount }
      oppUsed: {},                  // { cardId: true } 기회 이용 1회 제한
      panels: FLOW.panels.reduce(function (o, p) { o[p] = { open: false, ops: [] }; return o; }, {}),
      executeUnlocked: false,       // 결행 조건 성립 (화면은 Layer 5)
      deploy: JSON.parse(JSON.stringify(FLOW.deploy)),   // R1 4.2 Deploy (접점·출장 제한은 Layer 3-B)
      events: [],                   // EVENT { id, label, day, status }
      rc: [],                       // RC 원장 (정권 측 관측 기록). 플레이어 UI 비노출
      actualLog: [],                // ACTUAL (노출압력 Owner 입력 로그, 정권 인지로 해석하지 않음)
      polEnv: { notes: [], axes: zeros(DATA.polEnvAxes) },   // notes: POL_ENV 표시 전용 / axes: 정치환경 공작 결과 (PROTOTYPE_ONLY)
      // ---- Layer 3-A ----
      ops: [],                      // 진행 중 공작 { opId, lock, cost, startDay, endDay } (완료 전에는 효과 없음)
      opsDone: [],                  // 완료 공작 ID (when:{op} 조건이 읽는다)
      opLog: [],                    // { day, type: 'start'|'done', opId, cost?, effect? }
      actorRel: zeros(DATA.actors), // 정본 8 Actor 의 관계값. 귀속 미정 인물·내부 조직 관계와 섞지 않는다
      personRel: zeros(DATA.persons), // 귀속 미정 인물(브란트·엘스, OWNER_OPEN-R24)의 관계값 — Actor 판세·적극지원에 합산하지 않는다
      internalRel: zeros(DATA.internalGroups), // 내부 젊은 장교 관계 (조직 내부, Actor 아님)
      relLabel: {},                 // 관계 단계 라벨 (PROTOTYPE_ONLY): 완료한 공작이 붙인다 { 대상 id: '묵인 의사' }
      opDoneDay: {},                // 공작 완료일 { opId: day } — 'S1 이 활동 시작 전에 실효' 같은 시점 조건용
      regimeResponses: [],          // 실제 발생한 정권 대응 { id, label, day } (대역 G1, PROTOTYPE_ONLY)
      orgCap: zeros(DATA.orgCapAxes), // 조직역량 (정보판단·보안은폐·조직내구)
      tutorialHidden: {}            // "다시 보지 않기" 기록
    };
    if (had) this._emit('reset');
  };

  /* 경계 H(주)까지의 큐 항목. 경계: CFG.HALT_WEEK 주에서 멈춘다 (게임 기본 56, Layer 1~3-A 회귀는 24 …). 경계 카드(haltWeek)는 그 주 것만, 그보다 늦은 카드는 넣지 않는다.
   * fromHalt: 이후 Layer 카드는 그 Layer 경계 이상에서만. Influence 수입은 min(incomeUntilWeek, H) 까지 */
  Engine.prototype._timelineEntries = function (H) {
    var out = [];
    DATA.timeline.forEach(function (e) {
      if (e.haltWeek ? e.haltWeek !== H : e.at > H * DPW) return;
      if (e.fromHalt && H < e.fromHalt) return;
      out.push({ card: e.card, at: e.at, rank: e.rank });
    });
    var I = CFG.INFLUENCE;
    for (var w = I.incomeEveryWeeks; w <= Math.min(I.incomeUntilWeek, H); w += I.incomeEveryWeeks) out.push({ sys: 'INCOME', id: 'INCOME@' + w, at: w * DPW, rank: 0 });
    return out;
  };
  /* 경계 해제(다음 Layer 가 하는 일): 새 경계 newH 까지의 아직 큐에도 발생 기록에도 없는 항목을 끼워 넣고, 경계 정지를 푼다.
   * 이미 큐에 있는 공작 완료 예약(OPDONE)은 그대로 — 원래 완료일에 한 번 처리된다. 이미 발생한 카드는 다시 넣지 않는다 */
  Engine.prototype.extendHalt = function (newH) {
    var s = this.s, have = {}, self = this;
    if (!(newH > this.halt) || s.executed) return false;          // 결행이 선언된 판은 경계를 풀어도 이어지지 않는다
    this.queue.slice(this.qi).forEach(function (q) { have[q.sys ? q.id : q.card] = 1; });
    s.fired.forEach(function (f) { have[f] = 1; });
    this._timelineEntries(newH).forEach(function (e) { var k = e.sys ? e.id : e.card; if (!have[k]) { self._insert(e); have[k] = 1; } });
    var cur = s.current && DATA.cards[s.current.cardId];
    if (s.ended && cur && cur.final) { s.current = null; s.ended = false; }
    this.halt = newH; this._emit('extend'); return true;
  };
  function cmp(a, b) { return a.at - b.at || a.rank - b.rank || a.seq - b.seq; }
  function zeros(map) { var o = {}; Object.keys(map).forEach(function (k) { o[k] = 0; }); return o; }

  Engine.prototype._enqueue = function (e) { e.seq = this._seq++; this.queue.push(e); };
  Engine.prototype._emit = function (why) {
    this._recordPage(); this.listener(why, this.s);
    if (this._bfns && this._bfns.length && BOUNDARY_WHY[why] && !this.saveBlockReason()) this._notifyBoundary(why);      // G2-A: 안정 경계(start/stop/close)만 저장 구독자에게 알린다
  };

  /* ----- 같은 시간대 정보 재열람 (FB-005 후속, 공통) -----
   * 게임 시계가 같은 시점에 공개된 쪽(프롤로그 · 카드의 각 부분)을 공개된 순서대로 s.pages 에 한 번씩만 복제해 둔다.
   * 재열람은 이 복제본을 읽기만 한다(UI 상태). 시계·Influence·선택·사건·수첩은 건드리지 않는다.
   * 시계가 한 틱이라도 흐르면(새 시점) 이전 시점의 쪽은 버린다. 아직 공개되지 않은 쪽은 기록되지 않으므로 미래 정보는 나오지 않는다. */
  function pageSnapshot(part) {
    return JSON.parse(JSON.stringify(part, function (k, v) { return (k === 'effects' || k === 'feed' || k === 'parts' || k === 'notebook') ? undefined : v; }));
  }
  Engine.prototype._recordPage = function () {
    var s = this.s, cur = s.current;
    if (!cur) return;
    var c = DATA.cards[cur.cardId];
    if (!c || c.final || c.resultCard || c.endCard || cur.cardId.indexOf(FLOW.noReviewPrefix) === 0) return;     // 결행·결과·경계 화면은 재열람 대상이 아니다
    var parts = this._seqParts(c), part = parts[cur.part];
    if (!part) return;
    if (s.pages.length && Math.abs(s.pages[0].day - s.day) > 1e-9) s.pages = [];                  // 시간이 흘렀다 → 지난 시점의 쪽은 재열람 대상이 아니다
    var key = cur.cardId + '#' + cur.part;
    if (s.pages.some(function (p) { return p.key === key; })) return;
    s.pages.push({ key: key, day: s.day, kind: 'part', cardId: cur.cardId, partIndex: cur.part, partCount: parts.length, label: part.label || '', part: pageSnapshot(part) });
    if (part.kind === 'notebook') this._addNotes(part);      // 수첩 쪽: 그 쪽이 처음 공개되는 순간에만 수첩에 올라간다
  };
  /* 재열람 목록: 현재 시점의 쪽(공개된 순서)과 지금 화면(live)의 위치. 현재 화면이 기록에 없으면 빈 목록 */
  Engine.prototype.reviewPages = function () {
    var s = this.s, cur = s.current;
    if (!cur || !s.pages.length || Math.abs(s.pages[0].day - s.day) > 1e-9) return { pages: [], live: -1 };
    var key = cur.cardId + '#' + cur.part, live = -1;
    s.pages.forEach(function (p, i) { if (p.key === key) live = i; });
    return live < 0 ? { pages: [], live: -1 } : { pages: s.pages.slice(0, live + 1), live: live };      // 지금 화면 뒤의 쪽은 (있어도) 내주지 않는다
  };
  Engine.prototype._log = function (type, id) { this.s.log.push({ day: +this.s.day.toFixed(3), type: type, id: id }); };

  /* ----- 지연 카드 예약 (조건부 시점). 같은 카드는 한 번만 들어가고, 현재 시각보다 과거로는 들어가지 않는다 ----- */
  Engine.prototype.schedule = function (cardId, atDay, rank) {
    var s = this.s;
    if (!DATA.cards[cardId]) throw new Error('unknown card ' + cardId);
    if (s.fired.indexOf(cardId) >= 0) return false;
    for (var i = this.qi; i < this.queue.length; i++) if (this.queue[i].card === cardId) return false;
    var e = { card: cardId, at: Math.max(atDay, Math.floor(s.day + 1e-9)), rank: rank == null ? 0 : rank };
    this._insert(e);
    this._log('schedule', cardId + '@' + e.at);
    return true;
  };
  /* 아직 처리하지 않은 큐 구간에 (at, rank, seq) 순서로 끼워 넣는다 */
  Engine.prototype._insert = function (e) {
    e.seq = this._seq++;
    var pos = this.queue.length;
    for (var j = this.qi; j < this.queue.length; j++) if (cmp(e, this.queue[j]) < 0) { pos = j; break; }
    this.queue.splice(pos, 0, e);
  };

  /* ----- 새 게임 시작: B-001 확정 후 시계 0주 0일에서 첫 정지 사건을 낸다 ----- */
  Engine.prototype.start = function () {
    if (this.s.started) return;
    var s = this.s;
    s.started = true;
    s.fired.push(FLOW.startCard); s.read[FLOW.startCard] = true;
    s.pages.push({ key: FLOW.startCard, day: s.day, kind: 'prologue', cardId: FLOW.startCard, partIndex: 0, partCount: 1, label: '프롤로그', part: null });   // 첫 쪽: 프롤로그
    this._log('start', FLOW.startCard);
    this._addInfluence('start', null, CFG.INFLUENCE.start);      // 시작값 4 (PROTOTYPE_ONLY)
    this._apply(DATA.cards[FLOW.startCard].effects, FLOW.startCard);
    this._pump();
    this._emit('start');
  };

  /* ----- 시계 ----- */
  Engine.prototype.setSpeed = function (v) {
    if (CFG.SPEEDS.indexOf(v) < 0) return false;
    this.s.speed = v; this._emit('speed'); return true;
  };
  Engine.prototype.canRun = function () {
    return this.s.started && !this.s.current && !this.s.ended && !this.s.executed && !this.s.gameOver;
  };
  Engine.prototype.togglePause = function () {
    if (!this.canRun()) return false;       // 자동정지 중에는 재개 불가
    this.s.userPaused = !this.s.userPaused;
    if (!this.s.userPaused) this._holdResume = false;            // 사용자가 명시적으로 재개 — 복원 직후 정지 유지 해제
    this._emit('pause'); return true;
  };

  /* dtMs 만큼 실시간이 흘렀다. 배속 반영, 이벤트는 시간순으로 1회씩. 큰 dt 도 누락 없음 */
  Engine.prototype.tick = function (dtMs) {
    var s = this.s;
    if (!this.canRun() || s.userPaused || dtMs <= 0) return;
    var target = s.day + (dtMs * s.speed) / DAY_MS;
    for (;;) {
      var next = this.queue[this.qi];
      if (next && next.at <= target) {
        if (next.at > s.day) s.day = next.at;
        this._pump();                       // 해당 시점의 사건 발생 (AP 면 current 가 채워짐)
        if (s.current || s.gameOver) { this._dirty = false; this._emit('stop'); return; }   // 남은 시간은 버린다 (정지 중 시간 불변). MVP-R4: Game Over 진입도 같은 틱에서 즉시 멈춘다
        continue;
      }
      s.day = target; break;
    }
    this._emit(this._dirty ? 'event' : 'tick');
    this._dirty = false;
  };

  /* 현재 시계 시점까지 도래한 사건을 순서대로 발생. AP 가 나오면 즉시 멈춘다 */
  Engine.prototype._pump = function () {
    var s = this.s;
    while (!s.current && !s.gameOver && this.qi < this.queue.length && this.queue[this.qi].at <= s.day + 1e-9) {
      var nx0 = this.queue[this.qi];
      if (nx0.card && CHECKPOINTS[nx0.card] && s.fired.indexOf(nx0.card) < 0 && !Engine._blockReasonOf(s)) this._captureCheckpoint(nx0.card);   // BRANCH-01: Dead End 복귀 지점(판 안의 휘발 스냅숏, 저장 계약 불변)
      var ev = this.queue[this.qi++];
      var key = ev.sys ? ev.id : ev.card;
      if (s.fired.indexOf(key) >= 0) continue;             // 중복 발생 방지
      if (ev.sys) this._fireSys(ev); else this._fire(ev.card);
    }
  };

  Engine.prototype._fireSys = function (ev) {
    this.s.fired.push(ev.id);
    this._dirty = true;
    if (ev.sys === 'INCOME') this._addInfluence('income', null, CFG.INFLUENCE.incomeAmount);
    else if (ev.sys === 'OPDONE') this._completeOp(ev.opId);
  };

  Engine.prototype._fire = function (cardId) {
    var s = this.s, c = DATA.cards[cardId];
    this._dirty = true;
    s.fired.push(cardId);
    if (c.requires && !this.test(c.requires)) { this._log('skip', cardId); if (c.fallback && s.fired.indexOf(c.fallback) < 0) this._fire(c.fallback); return; }   // FB-021: 대체 기록(IF-N02)은 본 장면이 생략될 때만
    if (c.gameOver) { this._log('gameover-card', cardId); this.enterGameOver(c.gameOver); return; }      // MVP-R3: Game Over 공통 진입(카드 데이터의 콘텐츠 ID 만). 어떤 카드를 언제 둘지는 OPEN — 현재 이 표지를 쓰는 카드는 없다
    if (c.endsGame) { s.ending = c.endsGame; s.endAfterword = this._buildNoExecAfterword(); }   // 결행 없이 끝난 판
    if (c.resultCard) this._ensureOutcome();                                                    // X-02: 결과(fixture)와 후일담을 한 번 만든다
    if (c.declareTrigger) { this._log('declare-trigger:' + c.declareTrigger, cardId); if (!s.executed) this.openDeclare(c.declareTrigger); return; }   // 예약일·재지정 선언은 실제 X-00 진입   // 정권 대응 조건(방첩대 보유분)이 없으면 사건이 일어나지 않는다
    this._log('fire:' + c.pause, cardId);
    (c.feed || []).forEach(function (f) { if (this.test(f.when)) this._addFeed(f, c); }, this);
    if (c.notebook) this._addNotes(c.notebook);
    this._apply(c.effects, cardId);
    if (c.pause === 'FD') {
      var f = c.byTag ? c.byTag[s.tags[c.byTag.key]] : null;   // 선택 TAG 에 따른 본문
      if (f) this._addFeed(f, c);
      s.read[cardId] = false;               // FD 는 피드에 쌓이고 사용자가 열어 본 뒤 읽음
      return;
    }
    s.current = { cardId: cardId, part: 0 };
    if (c.final) s.ended = true;
  };

  Engine.prototype._addFeed = function (f, card) {
    var s = this.s, text = f.text || '';
    if (f.extra && this.test(f.extra.when)) text += ' ' + f.extra.text;
    var item = { id: ++this._feedId, day: +s.day.toFixed(3), kind: f.kind, title: f.title || '', text: text, unknown: f.unknown || '', read: false, card: card ? card.id : null, opp: null };
    if (f.after && f.after.length) item.after = f.after.slice();      // H13-R2 QA05: 소식 뒤 지문(표시 전용)
    if (card && card.opportunity && !f.noOpp) {
      var amt = CFG.INFLUENCE.opportunityUse[card.id];
      if (amt) item.opp = { cardId: card.id, label: card.opportunity.label, note: card.opportunity.note, amount: amt, used: !!s.oppUsed[card.id] };
    }
    s.feed.unshift(item);
    this._log('news', card ? card.id : '?');
  };
  Engine.prototype._addNotes = function (n) {
    var nb = this.s.notebook, day = +this.s.day.toFixed(3);
    function logIt(cat, txt, extra) { if (!nb.log.some(function (x) { return x.cat === cat && x.text === txt; })) nb.log.push(Object.assign({ cat: cat, text: txt, at: day }, extra || {})); }
    (n.dates || []).forEach(function (d) { if (!nb.dates.some(function (x) { return x.text === d.text; })) nb.dates.push({ text: d.text, day: d.day }); logIt('schedule', d.text, { day: d.day }); });
    (n.sections || []).forEach(function (sec) {
      if (!nb.sections.some(function (x) { return x.title === sec.title && x.text === sec.text; })) nb.sections.push({ title: sec.title, text: sec.text, day: sec.day });
      logIt(NB_SECTION_CAT[sec.title] || 'record', sec.text, sec.day != null ? { day: sec.day } : {});
    });
    (n.known || []).forEach(function (t) { t = text(t); if (t && nb.known.indexOf(t) < 0) nb.known.push(t); if (t) logIt('record', t); });
    (n.unknown || []).forEach(function (t) { t = text(t); if (t && nb.unknown.indexOf(t) < 0) nb.unknown.push(t); if (t) logIt('record', t, { open: true }); });
  };
  /* ----- 수첩 표시 계층 (읽기 전용): 내부 기록(known/unknown/dates/sections)은 그대로 두고, 화면용으로 4구획으로 나눈다.
   *  당면 위협 = 위협 구획 · 주요 일정 = 아직 지나지 않은 일정 · 주요 기록 = 확보한 기록 · 지난 기록 = 이미 지난 일정(날짜 경과 — 문제 해소와 무관).
   *  문제의 해소는 공개된 명시적 근거가 있는 경우에만 옮기며(현재 그런 근거를 가진 기록은 없다) 불명확하면 현재 항목으로 둔다.
   *  승인 원고에 없는 문구(DATA.notebookHidden)는 표시하지 않는다. 같은 문구는 한 번만 보인다. 상태를 바꾸지 않는다. */
  var NB_SECTION_CAT = FLOW.sectionCategory;
  Engine.prototype.notebookView = function () {
    var s = this.s, hidden = DATA.notebookHidden || [], seen = {}, v = { threat: [], schedule: [], records: [], past: [] };
    s.notebook.log.forEach(function (e) {
      if (hidden.indexOf(e.text) >= 0 || seen[e.text]) return;
      seen[e.text] = true;
      var elapsed = e.cat === 'schedule' && e.day != null && s.day >= e.day + 1 - 1e-9;      // 그날이 지나야 지난 일정
      if (e.cat === 'threat') v.threat.push(e.text);
      else if (e.cat === 'schedule') (elapsed ? v.past : v.schedule).push(e);
      else v.records.push(e.text);
    });
    v.schedule.sort(function (a, b) { return (a.day == null ? 1e9 : a.day) - (b.day == null ? 1e9 : b.day); });
    v.past.sort(function (a, b) { return a.day - b.day; });
    v.schedule = v.schedule.map(function (e) { return e.text; }); v.past = v.past.map(function (e) { return e.text; });
    return v;
  };
  function text(t) { return typeof t === 'string' ? t : t.text; }

  /* ----- Influence: 증가 경로는 income(시간) 과 useOpportunity(플레이어 클릭) 둘뿐 (F6). 감소 경로는 공작 착수(spend) 하나뿐 (Layer 3-A) ----- */
  Engine.prototype._spendInfluence = function (amount, opId) {
    var s = this.s;
    if (amount > s.influence) throw new Error('influence 부족');
    s.influence -= amount;
    s.influenceLog.push({ day: +s.day.toFixed(3), source: 'spend', cardId: opId, amount: -amount });
    this._dirty = true;
  };
  Engine.prototype._addInfluence = function (source, cardId, amount) {
    var s = this.s;
    s.influence += amount;
    s.influenceLog.push({ day: +s.day.toFixed(3), source: source, cardId: cardId, amount: amount });
    this._dirty = true;
  };
  /* 기회 이용: 카드당 1회. 뉴스를 다시 열거나 재호출해도 중복 지급 없음 */
  Engine.prototype.useOpportunity = function (cardId) {
    var s = this.s, amt = CFG.INFLUENCE.opportunityUse[cardId];
    if (s.executed) return false;                                  // 결행 이후 Influence 변화 없음
    if (s.ending || s.gameOver) return false;                      // MVP-R2: 한 판이 끝난 뒤(비결행 종료·종단)에도 Influence 변화 없음. Layer 경계 정지(ended)는 종료가 아니므로 기존대로 허용
    var c = DATA.cards[cardId];
    if (!c || !c.opportunity || !amt) return false;
    if (s.fired.indexOf(cardId) < 0) return false;           // 아직 일어나지 않은 사건은 이용할 수 없다
    if (s.oppUsed[cardId]) return false;
    s.oppUsed[cardId] = true;
    s.feed.forEach(function (f) { if (f.opp && f.opp.cardId === cardId) f.opp.used = true; });
    this._addInfluence('opportunity', cardId, amt);
    this._log('opportunity', cardId);
    this._emit('influence'); return true;
  };

  /* ----- 조건 평가 (when). 문안 분기와 효과 조건 모두 여기서 해석 ----- */
  Engine.prototype.test = function (w) {
    if (!w) return true;
    var s = this.s, self = this;
    if (w.any) return w.any.some(function (x) { return self.test(x); });
    if (w.all) return w.all.every(function (x) { return self.test(x); });
    if (w.not) return !this.test(w.not);
    return Object.keys(w).every(function (k) {
      if (k === 'holder') return true;
      if (k === 'rc') {
        return [].concat(w.rc).some(function (id) {
          var r = self._rc(id); return !!r && (!w.holder || r.holders.indexOf(w.holder) >= 0);
        });
      }
      if (k === 'op') return [].concat(w.op).every(function (id) { return s.opsDone.indexOf(id) >= 0; });
      if (k === 'flag') return !!s.tags[w.flag];
      if (k === 'resp') return [].concat(w.resp).every(function (id) { return s.regimeResponses.some(function (r) { return r.id === id; }); });   // 실제 발생한 정권 대응
      if (k === 'liaison') return Object.keys(w.liaison).every(function (p) { return s.deploy.liaison[p] === w.liaison[p]; });                       // 연락 상태
      if (k === 'contacts') return (s.deploy.contactsInCapital >= 1) === !!w.contacts;                                                           // 수도 인근 접점 ≥ 1
      if (k === 'execDate') return s.execution[w.execDate + 'Date'] != null;                                                                      // 'rescheduled' | 'original'
      if (k === 'declSource') return !!s.declare && s.declare.source === w.declSource;                                                           // X-00 진입 경로 (FREE 만 취소 가능)
      if (k === 'read') return [].concat(w.read).every(function (id) { return s.read[id] === true; });                  // 실제로 읽고 닫은(또는 피드에서 열어 본) 카드 — skip 된 카드는 해당 없음
      if (k === 'fired') return [].concat(w.fired).every(function (id) { return s.fired.indexOf(id) >= 0; });         // 이미 발생한 카드
      if (k === 'cmd') return [].concat(w.cmd).indexOf(s.deploy.commandForm) >= 0;                                      // 지휘 형태 (Layer 5 에서 정해진다)
      if (k === 'exec') return !!s.executeUnlocked === !!w.exec;                                                       // 결행 조건(지도자 성립)
      if (k === 'loc') return [].concat(w.loc).indexOf(s.deploy.location) >= 0;          // 현재 위치 (DEPLOY)
      if (k === 'xf') return [].concat(w.xf).every(function (id) { return self.xfFork(id); });                          // BRANCH-01: 결행 갈림길 결과 'XF03'(유리) · '!XF03'(불리). 도달하지 않은 갈림길은 어느 쪽도 아니다
      if (k === 'xfStage') { var xr0 = self.xfResolve(); return !!xr0 && [].concat(w.xfStage).indexOf(xr0.stage) >= 0; }   // BRANCH-01: 결과 단계 '1'~'5'
      if (k === 'xfStop') { var xr1 = self.xfResolve(); return !!xr1 && [].concat(w.xfStop).some(function (m) { return m === xr1.stop || (xr1.marks || []).indexOf(m) >= 0; }); }   // BRANCH-01: 멈춘 곳 · H13-FU: 상황 표지(NIGHT·REVERSAL·DAWN)
      if (k === 'xfOn') return (!!XF() && !self.xfLegacy) === !!w.xfOn;                                          // BRANCH-01: 갈림길 판정이 켜져 있는가(호환 모드 아님)
      if (k === 'opBefore') { var d = s.opDoneDay[w.opBefore[0]]; return d != null && d <= w.opBefore[1] * DPW + 1e-9; }   // 공작이 N주 0일 이전에 완료
      if (Object.prototype.hasOwnProperty.call(RULES.conditions, k)) return RULES.conditions[k](self, w);          // 시나리오만의 조건
      return [].concat(w[k]).indexOf(s.tags[k]) >= 0;
    });
  };
  Engine.prototype._rc = function (id) {
    for (var i = 0; i < this.s.rc.length; i++) if (this.s.rc[i].id === id) return this.s.rc[i];
    return null;
  };

  /* ----- 효과 적용 (R1 4.1 Owner 구분). 알 수 없는 타입은 예외 ----- */
  Engine.prototype._apply = function (effs, srcId) {
    var s = this.s;
    (effs || []).forEach(function (e) {
      if (EFFECT_TYPES.indexOf(e.type) < 0) throw new Error('unknown effect type ' + e.type + ' @' + srcId);
      if (!this.test(e.when)) return;
      var wk = Math.floor(s.day / DPW + 1e-9);
      switch (e.type) {
        case 'TAG':
          s.tags[e.key] = e.copy ? s.tags[e.copy] : e.value;
          this._log('tag:' + e.key + '=' + s.tags[e.key], srcId); break;
        case 'EVENT':
          var ex = s.events.filter(function (x) { return x.id === e.id; })[0];
          if (!ex) s.events.push({ id: e.id, label: e.label, day: +s.day.toFixed(3), status: e.status || 'ACTIVE', week: e.week, window: e.window ? e.window.slice() : undefined, snapshot: !!e.snapshot });
          else if (e.status && ex.status !== e.status) { ex.status = e.status; ex.label = e.label || ex.label; ex.day = +s.day.toFixed(3); if (e.snapshot) ex.snapshot = true; }   // 예약(RESERVED)된 사건의 발효
          break;
        case 'REGIME_RESP':
          s.regimeResponses.push({ id: e.id, label: e.label, day: +s.day.toFixed(3), src: srcId, hidden: !!e.hidden });   // hidden = 플레이어에게 표시하지 않는 대응
          this._log('regime:' + e.id, srcId); break;
        case 'RC': this._applyRC(e, srcId, wk); break;
        case 'DEPLOY': Object.keys(e.set).forEach(function (k) { var v = e.set[k]; s.deploy[k] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v; }); break;   // 객체 값(liaison)은 복사한다 — 시나리오 데이터를 상태가 직접 쥐고 바꾸면 다음 판이 오염된다
        case 'ACTUAL': s.actualLog.push({ day: +s.day.toFixed(3), action: e.action, note: e.note || '', src: srcId }); break;
        case 'PLAYER_INFO': this._addNotes(e); break;
        case 'SYS_EXEC': this._applyExec(e); break;
        case 'SYS_DECLARE': if (e.cancel) this._cancelDeclare(); if (e.sign) this._executeDeclaration(); break;
        case 'POL_ENV': s.polEnv.notes.push({ day: +s.day.toFixed(3), note: e.note, src: srcId }); break;
        case 'SYS_PANEL':
          var p = s.panels[e.panel]; p.open = true;
          e.ops.forEach(function (id) { if (p.ops.indexOf(id) < 0) p.ops.push(id); });
          this._log('panel:' + e.panel, srcId); break;
        case 'SYS_EXECUTE_UNLOCK': s.executeUnlocked = true; this._log('execute-unlock', srcId); break;
        case 'OP_GRANT':                                                                                      // 서사 합류: 공작 패널을 거치지 않고 만남이 성사된다. 관측(RC)·완료 장면은 착수한 공작과 같다. 완료는 사흘 뒤
          var gop = DATA.ops[e.op];
          if (!gop) throw new Error('OP_GRANT 알 수 없는 공작 ' + e.op + ' @' + srcId);
          if (s.opsDone.indexOf(e.op) >= 0 || s.ops.some(function (o) { return o.opId === e.op; })) break;
          var gd = Math.floor(s.day + 1e-9), gg4 = s.opsDone.indexOf(FLOW.cloakedBy) >= 0;
          s.ops.push({ opId: e.op, lock: null, cost: 0, startDay: gd, endDay: gd + 3, g4: gg4, granted: true });
          s.opLog.push({ day: +s.day.toFixed(3), type: 'grant', opId: e.op, cost: 0, src: srcId });
          this._observeOp(gop, gg4);
          this._insert({ sys: 'OPDONE', id: 'OPDONE@' + e.op, opId: e.op, at: gd + 3, rank: 2 });
          this._log('op-grant', e.op + '@' + srcId); break;
        case 'SYS_SCHEDULE': this._applySchedule(e); break;
        case 'INFLUENCE':                                                                                     // 선택에 딸린 영향력. S01 은 쓰지 않는다
          if (!(e.amount > 0)) throw new Error('INFLUENCE amount 는 양수 @' + srcId);
          this._addInfluence('choice', srcId, e.amount); break;
      }
    }, this);
  };
  Engine.prototype._applyRC = function (e, srcId, wk) {
    var s = this.s;
    if (e.op === 'create') {
      if (this._rc(e.id)) return;                           // 완료된 기록은 지워지지도, 중복 생성되지도 않는다
      var d = DATA.rc[e.id]; if (!d) throw new Error('unknown RC ' + e.id);
      s.rc.push({ id: d.id, eventId: d.eventId, primarySource: d.primarySource, holders: d.holders.slice(), nature: d.nature,
                  observed: d.observed, notObserved: d.notObserved, week: wk, src: srcId });
    } else if (e.op === 'share') {
      /* from: 그 기관이 실제로 보유한 기록만 넘긴다 (연방 보유분→총리, 방첩대 보유분→하겔 개인). 다른 경로는 만들지 않는다 */
      e.ids.forEach(function (id) { var r = this._rc(id); if (r && r.holders.indexOf(e.to) < 0 && (!e.from || r.holders.indexOf(e.from) >= 0)) r.holders.push(e.to); }, this);
    }
    this._log('rc:' + e.op + ':' + (e.id || e.ids.join('|')), srcId);
  };
  Engine.prototype._applySchedule = function (e) {
    var at = e.at;
    if (!Array.isArray(at)) at = at[this.s.tags[at.byTag]];
    if (!at) return;
    this.schedule(e.card, at[0] * DPW + at[1] + (e.hour || 0) / 24, e.rank);      // hour: 그날 몇 시 (예: 55주 3일 18시)
  };
  /* 결행 예약·날짜 상태 (결행 선언 자체는 Layer 5). 예약일/선언 요청에 닿으면 인계 정지 카드가 열린다 */
  Engine.prototype._applyExec = function (e) {
    var x = this.s.execution;
    if (e.original != null) { x.originalDate = e.original; if (x.status === 'NONE') x.status = 'DATE_SET'; }
    if (e.rescheduled != null) { x.rescheduledDate = e.rescheduled; x.status = 'RESCHEDULED'; }
    if (e.release === 'rescheduled') { x.rescheduledDate = null; x.status = 'WAITING'; }
    if (e.reserve != null) { x.reserved = e.reserve; x.status = 'RESERVED'; this.schedule(FLOW.handoff.reserved, e.reserve, 3); }
    if (e.declare) { x.status = 'DECLARE_REQUESTED'; this.schedule(e.declare === 'CAP' ? FLOW.handoff.cap : e.declare === 'FORCED' ? FLOW.handoff.forced : FLOW.handoff.declare, Math.floor(this.s.day + 1e-9), 3); }
    this._log('exec:' + x.status, 'SYS_EXEC');
  };
  /* ===== Layer 5-A: 결행 선언 (X-00) · ExecutionStartSnapshot · 준비 단계 차단 =====
   * 결과 판정은 하지 않는다 — 기존 Execution 이 없다(R2 §0.4). attachExecution(fn) 으로 정식 Execution 이 붙으면 Snapshot 만 넘긴다. */
  Engine.prototype.canDeclare = function () {
    var s = this.s;
    if (!s.started) return { ok: false, reason: 'NOT_STARTED' };
    if (s.ending) return { ok: false, reason: 'FINISHED', text: '한 판이 끝났습니다.' };
    if (s.gameOver) return { ok: false, reason: 'GAME_OVER', text: '이번 판은 끝났습니다.' };     // BRANCH-01: DE-1 처럼 결행이 열린 뒤의 Game Over 에서도 다시 선언할 수 없다
    if (s.executed) return { ok: false, reason: 'ALREADY_DECLARED', text: '이미 결행을 선언했다.' };
    if (!s.executeUnlocked) return { ok: false, reason: 'LOCKED', text: '아직 열리지 않았다. (결의 전)' };
    if (s.declare) return { ok: false, reason: 'IN_PROGRESS', text: '결행 선언 화면이 열려 있다.' };
    return { ok: true, reason: 'OK' };
  };
  /* 결행 버튼 · 예약일 · 재지정 선언이 공통으로 X-00 을 연다. 열려 있던 AP 카드는 밀어 두었다가 취소하면 되돌린다 */
  Engine.prototype.openDeclare = function (source) {
    var s = this.s, c = this.canDeclare();
    if (!c.ok) return false;
    if (!Engine._blockReasonOf(s)) this._captureCheckpoint(FLOW.declareCard);                        // BRANCH-01: 선언 직전 복귀 지점(DE-1 「새벽의 연행」 대체 복귀)
    FLOW.declareTags.forEach(function (k) { delete s.tags[k]; });    // 취소 뒤 다시 열 수 있다
    s.stashed = s.current && s.current.cardId !== FLOW.declareCard ? s.current : null;
    s.declare = { source: source || 'FREE' };
    s.current = { cardId: FLOW.declareCard, part: 0 };
    this._log('declare-open:' + s.declare.source, FLOW.declareCard); this._emit('declare');
    return true;
  };
  Engine.prototype._cancelDeclare = function () {
    var s = this.s;
    s.current = s.stashed; s.stashed = null; s.declare = null;
    FLOW.declareTags.forEach(function (k) { delete s.tags[k]; });
    this._log('declare-cancel', FLOW.declareCard);
  };
  /* 서명 → 선언. 정확히 1회: 이미 선언했으면 아무것도 하지 않는다 (중복 클릭·재호출 방지) */
  Engine.prototype._executeDeclaration = function () {
    var s = this.s;
    if (s.executed) return false;
    var source = s.declare ? s.declare.source : 'FREE';
    var xin = this._xfInput({ cap: source === 'CAP' });
    if (XF() && !this.xfLegacy) {                                // BRANCH-01 PX-02: 결행 전 누설 갈림길(XF-02). 막지 못하면 Dead End DE-1 「새벽의 연행」 — 공식 결과가 아니다
      var lk = XF().leak(xin);
      if (!lk.ok && FLOW.leakGameOver) {                              // leakGameOver 가 없는 시나리오는 새어 나간 채로 계속한다(결과 판정이 이어받는다)
        s.declare = null; s.current = null; s.stashed = null;
        FLOW.declareTags.forEach(function (k) { delete s.tags[k]; });
        this._log('xf-leak-fail', FLOW.declareCard); this.enterGameOver(FLOW.leakGameOver); return true;
      }
    }
    var snap = this._buildSnapshot(source);
    s.executed = { snapshot: snap, source: source, name: s.tags[FLOW.nameTag] || FLOW.defaultName, result: null, xfSeed: xin.seed, xfCic: xin.cic };
    s.execution.status = 'DECLARED'; s.execution.declaredSource = source;
    if (source === 'FREE') {                                         // 예약 뒤 결행 버튼: 예약을 취소하고 즉시 선언
      s.execution.reserved = null;
      this.queue = this.queue.filter(function (q, i) { return i < this.qi || q.card !== FLOW.handoff.reserved; }, this);
    }
    s.declare = null; s.stashed = null;
    s.fired.push(FLOW.reportCard); s.current = { cardId: FLOW.reportCard, part: 0 };          // 결행 화면 → 결과·후일담(X-02)
    s.ended = true; s.userPaused = false;
    this._log('declared:' + source, FLOW.declareCard);
    if (typeof this._adapter === 'function' && !(this._adapter.deferToX02 && !this.xfLegacy)) {      // 정식 Execution 이 붙어 있으면 Snapshot 만 넘긴다 (불변 객체). BRANCH-01: 갈림길 판정 공급기는 X-01 보고가 끝난 뒤(X-02)에 부른다
      var out = this._adapter(snap);
      if (out && typeof out === 'object') { if (typeof out.resolutionDigest === 'string') this.acceptOfficialResolution(out); else this.setOutcome(out); }      // MVP-R3: 상류가 확정한 정식 결과 Resolution 이면 정식 진입점(acceptOfficialResolution)으로
    }
    return true;
  };
  /* ExecutionStartSnapshot (R1 4.7). 불변 복사본. 넣지 않는 것(F10): Influence 잔액, 노출압력 원값(actualLog), 노드 구매 수, 정권 대응력 Summary,
   * 플레이어 예상·신뢰도, RC 원장 자체. 진행 중 공작은 포함하지 않는다. 브란트·엘스는 귀속 미정 인물(unassignedPersons)이며 Actor 가 아니다.
   * narrativeTags 는 후일담 문구용이며 결과 판정에 쓰지 않는다 (judgementUse:false). */
  Engine.prototype._buildSnapshot = function (source) {
    var s = this.s, t = Engine.timeParts(s.day), actors = {}, persons = {}, evs = [], resp = [];
    Object.keys(DATA.actors).forEach(function (id) { actors[id] = { value: s.actorRel[id], label: s.relLabel[id] || null }; });
    Object.keys(DATA.persons).forEach(function (id) { persons[id] = { value: s.personRel[id], label: s.relLabel[id] || null }; });
    s.events.forEach(function (e) { if (e.snapshot) evs.push(e.id); });
    RULES.snapshotEvents(this).forEach(function (id) { evs.push(id); });
    s.regimeResponses.forEach(function (r) { if (resp.indexOf(r.id) < 0) resp.push(r.id); });
    var snap = {
      createdAt: { week: t.week, day: t.day, dayValue: s.day },
      declaration: { source: source },
      actorRelations: actors,
      completedPreparations: s.opsDone.slice(),                      // 진행 중 공작(s.ops)은 넣지 않는다
      politicalEnvironment: JSON.parse(JSON.stringify(s.polEnv.axes)),
      activeEvents: evs,
      occurredRegimeResponses: resp,
      deployment: {
        location: s.deploy.location, travelRestriction: s.deploy.travelRestriction, commandForm: s.deploy.commandForm,
        contactsInCapital: s.deploy.contactsInCapital, liaison: JSON.parse(JSON.stringify(s.deploy.liaison)), unassignedPersons: persons
      },
      narrativeTags: RULES.snapshotTags(this, s.tags[FLOW.nameTag] || FLOW.defaultName)
    };
    return deepFreeze(JSON.parse(JSON.stringify(snap)));
  };
  function deepFreeze(o) {
    Object.freeze(o);
    Object.keys(o).forEach(function (k) { var v = o[k]; if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v); });
    return o;
  }
  /* ===== Layer 5-B: 결과 fixture(R1 4.8, PROTOTYPE_ONLY) · 후일담 조립 (R1 3.10) · 비결행 종료 =====
   * 정식 Execution 이 없다(5-A 조사) → 개발용 결정적 규칙. 입력은 Snapshot 만, 적극지원 자격은 수도 수비전력·국영방송·통신망뿐.
   * 브란트·엘스·하겔·접점 수·Influence·노출·발생 대응 수는 규칙에 들어가지 않는다. 후일담은 결과를 바꾸지 않는다. */
  Engine.PROTO_BANNER = '개발 시연용 결과 — 정식 결행 판정이 아닙니다';
  /* G2 결과 표시 모델 (표시 전용 — 결과를 만들거나 고르지 않는다). 이미 공급된 결과값을 화면 표현으로 바꾼다.
   * · 결과 라벨과 Run Result(성공/부분성공/실패)를 병기한다 (§15.5 U-2, §15.7). 별도 엔딩명은 두지 않는다.
   * · kind: 'OFFICIAL'(정식 결과 확정 기록이 공급된 경우만) · 'DEMO'(시연 결과) · 'PENDING'. 정식 결과가 공급되지 않으면 정식 확정으로 표시하지 않는다(U-1 OPEN).
   * · 정식 후일담은 해당 결과 식별자의 승인 원고만 쓴다. 없으면 null — 다른 결과 원고·시연 원고로 폴백하지 않는다. */
  var RUN_RESULT_LABEL = { SUCCESS: '성공', PARTIAL: '부분성공', FAILURE: '실패' };
  var OFFICIAL_LABELS = RULES.resultLabels;
  var DEMO_RUN = { 'FX-SEIZE': 'SUCCESS', 'FX-DUAL': 'PARTIAL', 'FX-FAIL': 'FAILURE' };
  Engine.officialAfterword = function (resultId) {
    var A = DATA.officialAfterword;
    if (!A || !Object.prototype.hasOwnProperty.call(OFFICIAL_LABELS, resultId) || typeof A.texts[resultId] !== 'string') return null;
    return [A.texts[resultId], A.common];
  };
  Engine.resultDisplay = function (ex) {
    var o = ex && ex.officialResult, def = o && OFFICIAL_LABELS[o.resultId];      // MVP-R3: 정식 결과가 확정되어 있으면 시연 결과 유무와 무관하게 정식 표시가 우선
    if (def && o.label === def[0] && o.runResult === def[1] && Engine.officialAfterword(o.resultId))
      return { kind: 'OFFICIAL', label: def[0], runResult: def[1], runResultLabel: RUN_RESULT_LABEL[def[1]], tag: null,
               afterword: (Array.isArray(ex.afterword) && ex.afterword.length && ex.afterword[0].indexOf(Engine.officialAfterword(o.resultId)[0]) === 0) ? ex.afterword : Engine.officialAfterword(o.resultId) };      // MVP-R4: 층 결합본(첫 문단이 해당 정식 원고로 시작할 때만), 없으면 승인 원고 그대로
    if (!ex || !ex.result) return { kind: 'PENDING', label: '결과 판정 대기', runResult: null, runResultLabel: null, tag: null, afterword: [] };
    var rr = DEMO_RUN[ex.result.classification] || null;
    return { kind: 'DEMO', label: ex.result.label, runResult: rr, runResultLabel: rr ? RUN_RESULT_LABEL[rr] : null, tag: '시연 결과', afterword: ex.afterword || [] };
  };
  Engine.prototype._ensureOutcome = function () {
    var x = this.s.executed; if (!x) return;
    if (!x.officialResult && typeof this._adapter === 'function' && this._adapter.deferToX02 && !this.xfLegacy) {      // BRANCH-01: X-01 의 실시간 선택(XC-1~3)까지 반영한 갈림길 판정으로 정식 결과를 받는다
      x.xf = JSON.parse(JSON.stringify(this.xfResolve()));
      var out = this._adapter(x.snapshot, x.xf);
      if (out && typeof out === 'object' && typeof out.resolutionDigest === 'string') this.acceptOfficialResolution(out);
    }
    if (!x.result && !x.officialResult && !this._adapter) this.setOutcome(Engine.fixtureOutcome(x.snapshot, this.forceFixture));      // 정식 결과가 이미 있으면 시연 결과를 만들지 않는다
    if (x.officialResult && !x.afterword) x.afterword = this._buildOfficialAfterword(x.officialResult.resultId);      // MVP-R4: 정식 결과 → 층 결합 후일담 (X-02 진입 시 1회)
    else if (x.result && !x.afterword) x.afterword = this._buildAfterword();
  };
  Engine.prototype.devForceFixture = function (fx) {          // 개발자 메뉴 — 결과를 다시 계산한다(정식 경로 아님, forced:true 로 표시)
    this.forceFixture = fx || null; var x = this.s.executed;
    if (x) { x.result = null; x.afterword = null; this._ensureOutcome(); this._emit('outcome'); }
  };
  /* 후일담(_buildAfterword·_buildOfficialAfterword·_buildNoExecAfterword)은 시나리오 규칙이 붙인다(RULES.install) */
  Engine.prototype.getSnapshot = function () { return this.s.executed ? this.s.executed.snapshot : null; };
  /* 결과 화면용 인터페이스: 판정 규칙은 없다. 정식 Execution 이 Outcome 을 주면 한 번만 기록된다 */
  Engine.prototype.attachExecution = function (fn) { this._adapter = typeof fn === 'function' ? fn : null; };
  /* MVP-R3 정식 결과 진입점 (결과를 판정하지 않는다). 상류가 CoupResult 확정기로 이미 확정한 Resolution 만 받아 검증 → 이 판의 선언에 한 번만 붙인다.
   * 검증: 계약·라벨·Run Result 대응·무결성(CoupResult restore), 이 판 Snapshot 과의 digest 일치, TEST_INPUT 은 opts.allowTestInput 일 때만(시험 전용). 실패하면 상태 불변 */
  Engine.prototype.acceptOfficialResolution = function (resolution, opts) {
    var x = this.s.executed, CR = RULES.contract();
    if (!x) return { ok: false, reason: 'NOT_EXECUTED' };
    if (x.officialResult) return { ok: false, reason: 'ALREADY_CONFIRMED' };
    if (!CR) return { ok: false, reason: 'CONTRACT_UNAVAILABLE' };
    var text; try { text = JSON.stringify(resolution); } catch (e) { return { ok: false, reason: 'RESTORE_PARSE_ERROR' }; }
    var r = CR.create({ allowTestInput: !!(opts && opts.allowTestInput) }).restore(text || '');
    if (!r.ok) return { ok: false, reason: r.reason };
    if (r.resolution.snapshotRef.digest !== CR.digest(x.snapshot)) return { ok: false, reason: 'SNAPSHOT_MISMATCH' };
    x.officialResult = deepFreeze(JSON.parse(text));
    this._log('official-result:' + x.officialResult.resultId, FLOW.resultCard); this._emit('outcome');
    return { ok: true, reason: 'ACCEPTED' };
  };
  Engine.prototype.setOutcome = function (outcome) {
    var x = this.s.executed;
    if (!x || x.result || !outcome || typeof outcome.classification !== 'string') return false;
    x.result = deepFreeze(JSON.parse(JSON.stringify(outcome))); this._emit('outcome'); return true;
  };
  /* ----- 카드 진행 ----- */
  /* 문안 조건(when)을 풀어 낸 부분 목록. 선택 결과 부분은 선택한 뒤에 그 선택 부분 바로 뒤에 붙는다 */
  Engine.prototype._resolve = function (node) {
    var self = this, s0 = this.s.executed && this.s.executed.snapshot;
    if (Array.isArray(node)) return node.filter(function (x) { return self.test(x && x.when); }).map(function (x) { return self._resolve(x); });
    if (typeof node === 'string') return node.replace(/\{\{(\w+)\}\}/g, function (m, key) { return key === 'contacts' ? String((s0 && s0.deployment ? s0.deployment : this.s.deploy).contactsInCapital) : m; }.bind(this));
    if (node && typeof node === 'object') {
      var o = {};
      Object.keys(node).forEach(function (k) {
        o[k] = LIST_FIELDS.indexOf(k) >= 0 && Array.isArray(node[k]) ? self._resolve(node[k]) : node[k];
      });
      if (node.choice) o.choice = { id: node.choice.id, prompt: node.choice.prompt,
        options: node.choice.options.map(function (op) { return op.enableWhen ? Object.assign({}, op, { disabled: !self.test(op.enableWhen) }) : op; }),
        info: node.choice.info ? { known: self._resolve(node.choice.info.known || []), unknown: self._resolve(node.choice.info.unknown || []) } : null };
      return o;
    }
    return node;
  };
  Engine.prototype._seqParts = function (card) {
    var out = [], s = this.s, self = this;
    (card.parts || []).forEach(function (p) {
      if (!self.test(p.when)) return;
      var rp = self._resolve(p);
      out.push(rp);
      if (p.choice && s.tags[p.choice.id] !== undefined) {
        var opt = p.choice.options.filter(function (o) { return o.value === s.tags[p.choice.id]; })[0];
        if (opt) (opt.parts || []).forEach(function (op) { if (self.test(op.when)) out.push(self._resolve(op)); });
      }
    });
    return out;
  };

  Engine.prototype.currentView = function () {
    var cur = this.s.current; if (!cur) return null;
    var c = DATA.cards[cur.cardId];
    var parts = this._seqParts(c);
    var part = parts[cur.part] || null;
    var self = this;
    var nb = this.s.notebook;
    return { card: c, part: part, partIndex: cur.part, partCount: parts.length, isLast: cur.part >= parts.length - 1,
             notebookTop: { known: nb.known.slice(-5), unknown: nb.unknown.slice(-5) },
             ongoingOps: this.s.ops.map(function (o) { return { opId: o.opId, name: DATA.ops[o.opId].name, endDay: o.endDay }; }),
             choiceDone: !!(part && part.choice && this.s.tags[part.choice.id] !== undefined) };
  };

  Engine.prototype.nextPart = function () {
    var v = this.currentView(); if (!v) return false;
    if (v.part && v.part.choice && !v.choiceDone) return false;   // 선택 전에는 넘길 수 없음
    if (v.isLast) return false;
    this.s.current.part++; this._emit('part'); return true;
  };

  /* 선택. 한 번만 적용된다 (중복 클릭/반복 호출 무시). 비활성 선택지는 거부 */
  Engine.prototype.choose = function (cardId, value) {
    var s = this.s, cur = s.current;
    if (!cur || cur.cardId !== cardId) return false;
    var v = this.currentView(), ch = v && v.part && v.part.choice;
    if (!ch || s.tags[ch.id] !== undefined) return false;
    var opt = ch.options.filter(function (o) { return o.value === value; })[0];
    if (!opt || opt.disabled) return false;
    this._log('choice:' + ch.id + '=' + value, cardId);
    this._apply(opt.effects, cardId);                            // TAG C* = 값, RC, 예약 등. tags[ch.id] 는 효과의 TAG 로 기록
    if (s.current === cur && s.tags[ch.id] === undefined) s.tags[ch.id] = value;      // 안전장치: 효과에 TAG 가 빠져도 선택은 기록
    (opt.feed || []).forEach(function (f) { this._addFeed(f, DATA.cards[cardId]); }, this);
    if (opt.notebook) this._addNotes(opt.notebook);
    var after = this.currentView();
    if (after && !after.isLast && s.current === cur) cur.part++;                               // 선택 결과 부분이 있으면 바로 보여 준다
    this._emit('choice'); return true;
  };
  /* H13-NARR-RECONFIRM-01: 선택지의 서사 재확인 장면(option.reconfirm)을 읽는다. 읽기 전용 — 상태·기록·시간을 바꾸지 않는다.
   * 지금 열린 카드의 아직 고르지 않은 선택지 가운데 고를 수 있는 것에만 돌려준다. 없으면 null(재확인 없이 바로 choose).
   * 재확인 장면에서 「되돌아가기」는 엔진을 부르지 않는다(선택 전 상태 그대로). 「그래도 고르기」만 choose 를 부른다 */
  Engine.prototype.reconfirmView = function (cardId, value) {
    var cur = this.s.current;
    if (!cur || cur.cardId !== cardId) return null;
    var v = this.currentView(), ch = v && v.part && v.part.choice;
    if (!ch || this.s.tags[ch.id] !== undefined) return null;
    var opt = ch.options.filter(function (o) { return o.value === value; })[0];
    var rc = opt && !opt.disabled && opt.reconfirm;
    if (!rc || !Array.isArray(rc.lines)) return null;
    var lines = this._resolve(rc.lines);
    if (!lines.length || typeof rc.go !== 'string' || !rc.go || typeof rc.back !== 'string' || !rc.back) return null;      // 원고가 갖춰지지 않으면 재확인 없이 기존 선택으로
    return { cardId: cardId, choiceId: ch.id, value: value, label: opt.label, title: typeof rc.title === 'string' ? rc.title : '', lines: lines, go: rc.go, back: rc.back };
  };

  /* 카드 닫기: 선택이 필요한 카드는 선택 전에는 닫을 수 없다. 닫으면 정지 전 배속으로 재개.
   * then 이 있으면(튜토리얼) 시간이 흐르기 전에 이어서 보여 준다 */
  Engine.prototype.closeCard = function () {
    var s = this.s, v = this.currentView();
    if (!v || v.card.final) return false;
    if (!v.isLast) return false;
    if (v.part && v.part.choice && !v.choiceDone) return false;
    s.read[v.card.id] = true;
    this._log('close', v.card.id);
    s.current = null;
    s.userPaused = this._holdResume ? true : false;      // 속도(s.speed)는 건드리지 않음 → 이전 배속 유지. 복원 직후에는 카드 닫기만으로 재개하지 않는다(G2-B): 사용자가 ▶ 재개를 눌러야 한다
    var nx = v.card.then;
    if (nx && s.fired.indexOf(nx) < 0 && !s.tutorialHidden[nx]) this._fire(nx);
    if (!s.current) this._pump();            // 같은 시점의 후속 사건 (없으면 아무 일 없음)
    this._emit('close'); return true;
  };
  /* 튜토리얼 [다시 보지 않기]: 닫고, 같은 튜토리얼 재표시를 막는다 */
  Engine.prototype.dismissTutorial = function () {
    var v = this.currentView();
    if (!v || !v.card.tutorial) return false;
    this.s.tutorialHidden[v.card.id] = true;
    return this.closeCard();
  };

  Engine.prototype.markFeedRead = function (id) {
    this.s.feed.forEach(function (f) { if (f.id === id) f.read = true; });
    this._emit('feedread');
  };

  /* ----- Layer 3-A: 공작 (Influence 소비 · 착수 · 시간 경과 · 완료 시점에만 효과) -----
   * 규칙: ① 영향력을 내고 시작 ② 같은 Actor(또는 같은 귀속 미정 인물)에는 동시에 1개 ③ 완료 전 효과 없음
   *       ④ 완료는 시간표 큐의 OPDONE(rank 2) — 같은 시점의 세계 사건(0)·인물 반응(1) 뒤, 플레이어 입력(3)·경계(9) 앞 */
  function lockOf(op) { return op.lock ? op.lock : op.actor ? 'actor:' + op.actor : op.person ? 'person:' + op.person : null; }

  /* 패널 권한 경계: 효과 타입이 그 패널의 허용 목록 안에 있는지 (데이터 오류는 착수 전에 예외) */
  Engine.checkOpData = function (op) {
    var e = op.effect;
    if (!e) throw new Error('op ' + op.id + ' 효과 없음');
    if (OP_EFFECT_TYPES.indexOf(e.type) < 0) throw new Error('op ' + op.id + ' 알 수 없는 효과 ' + e.type);
    if ((DATA.panelAuth[op.panel] || []).indexOf(e.type) < 0) throw new Error('op ' + op.id + ': ' + op.panel + ' 패널은 ' + e.type + ' 를 바꿀 수 없다');
    if (e.type === 'ACTOR_REL' && !DATA.actors[e.actor]) throw new Error('op ' + op.id + ' 알 수 없는 Actor ' + e.actor);
    if (e.type === 'PERSON_REL' && !DATA.persons[e.person]) throw new Error('op ' + op.id + ' 알 수 없는 인물 ' + e.person);
    if (e.type === 'LIAISON' && !DATA.persons[e.person]) throw new Error('op ' + op.id + ' 알 수 없는 인물 ' + e.person);
    if (e.type === 'INTERNAL_REL' && !DATA.internalGroups[e.group]) throw new Error('op ' + op.id + ' 알 수 없는 내부 조직 ' + e.group);
    if (e.type === 'POL_ENV_AXIS' && !DATA.polEnvAxes[e.axis]) throw new Error('op ' + op.id + ' 알 수 없는 축 ' + e.axis);
    if (e.type === 'ORG_CAP' && !DATA.orgCapAxes[e.axis]) throw new Error('op ' + op.id + ' 알 수 없는 축 ' + e.axis);
    return true;
  };

  Engine.prototype.canStartOp = function (opId) {
    var s = this.s, op = DATA.ops[opId];
    if (!op) return { ok: false, reason: 'UNKNOWN_OP' };
    if (op.nis) return { ok: false, reason: 'NOT_IN_THIS_SLICE', text: op.reason };
    if (s.panels[op.panel].ops.indexOf(opId) < 0) return { ok: false, reason: 'NOT_OPEN', text: '아직 열리지 않은 공작입니다.' };
    if (s.executed) return { ok: false, reason: 'EXECUTED', text: '결행 이후에는 새 공작을 시작할 수 없습니다.' };
    if (s.ended) return { ok: false, reason: 'ENDED', text: '더 이상 새 공작을 시작할 수 없습니다.' };
    if (s.opsDone.indexOf(opId) >= 0) return { ok: false, reason: 'ALREADY_DONE', text: '이미 완료한 공작입니다.' };
    if (s.ops.some(function (o) { return o.opId === opId; })) return { ok: false, reason: 'IN_PROGRESS', text: '진행 중입니다.' };
    var lock = lockOf(op), busy = lock && s.ops.filter(function (o) { return o.lock === lock; })[0];
    if (busy) return { ok: false, reason: 'ACTOR_BUSY', text: '같은 대상에 진행 중인 공작이 있습니다: ' + DATA.ops[busy.opId].name, busyOp: busy.opId };
    if (s.influence < op.cost) return { ok: false, reason: 'INSUFFICIENT_INFLUENCE', text: '영향력이 부족합니다 (필요 ' + op.cost + ', 보유 ' + s.influence + ')' };
    return { ok: true, reason: 'OK' };
  };

  /* 착수: 영향력을 즉시 소비하고 완료 시점을 시간표에 예약한다. 효과는 아직 없다. 거부되면 상태 불변 */
  Engine.prototype.startOp = function (opId) {
    var r = this.canStartOp(opId);
    if (!r.ok) return r;
    var s = this.s, op = DATA.ops[opId];
    Engine.checkOpData(op);                                       // 데이터 오류면 영향력을 쓰기 전에 예외
    var startDay = Math.floor(s.day + 1e-9);                      // 일 단위 (지연 카드와 같은 규칙)
    var endDay = startDay + op.weeks * DPW;
    this._spendInfluence(op.cost, opId);
    var afterS1 = s.opsDone.indexOf(FLOW.cloakedBy) >= 0;                    // G4: S1 완료 뒤에 착수한 활동은 관측되지 않는다 (PROTOTYPE_ONLY)
    s.ops.push({ opId: opId, lock: lockOf(op), cost: op.cost, startDay: startDay, endDay: endDay, g4: afterS1 });
    s.opLog.push({ day: +s.day.toFixed(3), type: 'start', opId: opId, cost: op.cost });
    s.actualLog.push({ day: +s.day.toFixed(3), action: 'OP_START:' + opId, note: op.name, src: opId });   // 노출압력 입력 로그 (정권 인지로 해석하지 않음)
    this._observeOp(op, afterS1);
    this._insert({ sys: 'OPDONE', id: 'OPDONE@' + opId, opId: opId, at: endDay, rank: 2 });
    this._log('op-start', opId);
    this._emit('op');
    return { ok: true, reason: 'OK', endDay: endDay };
  };

  Engine.prototype._completeOp = function (opId) {
    var s = this.s, op = DATA.ops[opId];
    s.ops = s.ops.filter(function (o) { return o.opId !== opId; });
    if (s.opsDone.indexOf(opId) < 0) s.opsDone.push(opId);
    s.opDoneDay[opId] = Math.floor(s.day + 1e-9);
    this._applyOpEffect(op);
    var wk = Math.floor(s.day / DPW + 1e-9);
    if (op.onDone && op.onDone.rc) this._applyRC({ op: 'create', id: op.onDone.rc }, opId, wk);   // 완료 시 공개 기록 (PE1→RC10, PE3→RC11)
    s.opLog.push({ day: +s.day.toFixed(3), type: 'done', opId: opId, effect: op.effect });
    this._addNotes({ known: ['공작 완료: ' + op.name + ' (' + E_timeLabel(s.day) + ')'], unknown: [] });
    this._log('op-done', opId);
    if (op.onDone && op.onDone.card && s.fired.indexOf(op.onDone.card) < 0) this._fire(op.onDone.card);   // 완료 장면(OP, 자동정지)
  };
  /* 진행 중 정권 측 관측(RC): 착수 시점의 위치로 정한다. hq=작전참모부장 재직 중, south=부사령관 시기. g4 면 관측 없음 */
  Engine.prototype._observeOp = function (op, g4) {
    var o = op.observe, s = this.s;
    if (!o || g4) return;
    var id = o.always || o[FLOW.observeField[s.deploy.location]] || null;
    if (id) this._applyRC({ op: 'create', id: id }, op.id, Math.floor(s.day / DPW + 1e-9));
  };
  function E_timeLabel(day) { return Engine.timeLabel(day); }

  Engine.prototype._applyOpEffect = function (op) {
    Engine.checkOpData(op);
    var e = op.effect, s = this.s;
    if (e.type === 'ACTOR_REL') s.actorRel[e.actor] += e.delta;
    else if (e.type === 'PERSON_REL') s.personRel[e.person] += e.delta;
    else if (e.type === 'INTERNAL_REL') s.internalRel[e.group] += e.delta;
    else if (e.type === 'LIAISON') s.deploy.liaison[e.person] = e.state;          // 연락 상태만 바꾼다 — personRel(완료한 관계)은 건드리지 않는다
    else if (e.type === 'POL_ENV_AXIS') s.polEnv.axes[e.axis] += e.delta;
    else if (e.type === 'ORG_CAP') s.orgCap[e.axis] += e.delta;
    if (e.label) s.relLabel[e.actor || e.person || e.group] = e.label;
  };

  /* 개방된 공작 목록과 상태 (UI 용). state: idle | running | done */
  Engine.prototype.panelView = function (panelId) {
    var s = this.s, p = s.panels[panelId], self = this;
    return { open: p.open, ops: p.ops.map(function (id) {
      var run = s.ops.filter(function (o) { return o.opId === id; })[0];
      return { op: DATA.ops[id], start: self.canStartOp(id), run: run || null,
               state: s.opsDone.indexOf(id) >= 0 ? 'done' : run ? 'running' : 'idle' };
    }) };
  };

  /* 지금까지의 선택 요약 (C1~C5) — 경계 카드·QA 용. 정권 측 코드는 이것을 읽지 않는다 */
  /* H4-QA-FOLLOWUP-01: 선택 기록은 실제로 고른 순서(관찰 기록 choice:ID=값)로, 같은 선택 ID는 한 번만 싣는다.
   * 이전에는 카드 정의 순서로 돌면서 같은 선택 ID를 쓰는 카드(예: R2_HAGEL 3곳, CF_WHY3 2곳)마다 같은 태그 값을 되풀이해 실었다(표시 결함 — 엔진은 한 ID를 한 판에 한 번만 받는다).
   * 문구는 그 선택을 고른 카드의 선택지에서 읽는다. 관찰 기록에 없는 선택(이전 저장판 등)은 기존 방식으로 뒤에 붙인다. 표시 전용 — 상태를 바꾸지 않는다 */
  Engine.prototype.choiceSummary = function () {
    var s = this.s, self = this, out = [], seen = {};
    function skip(id) { return id !== FLOW.nameTag && FLOW.declareTags.indexOf(id) >= 0; }   // 선언 절차의 확인·서명 단계는 선택 요약에서 뺀다 (발표 명의 NAME_TAG 는 남긴다)
    function pick(card, id, value) {
      var hit = null;
      ((card && card.parts) || []).forEach(function (p) {
        if (!p.choice || p.choice.id !== id) return;
        var o = p.choice.options.filter(function (x) { return String(x.value) === value; })[0];
        if (o && (!hit || (!hit.live && self.test(p.when)))) hit = { o: o, live: self.test(p.when) };
      });
      return hit && hit.o;
    }
    var logs = (s.log || []).filter(function (l) { return l && typeof l.type === 'string' && l.type.indexOf('choice:') === 0 && l.type.indexOf('=') > 7; }).map(function (l) {
      var m = l.type.slice(7), k = m.indexOf('='); return { id: m.slice(0, k), value: m.slice(k + 1), card: l.id };
    });
    var lastAt = {}; logs.forEach(function (l, i) { lastAt[l.id] = i; });
    logs.forEach(function (l, i) {
      if (skip(l.id) || lastAt[l.id] !== i || s.tags[l.id] === undefined || String(s.tags[l.id]) !== l.value) return;      // 선언 취소 뒤 다시 고른 것은 마지막 것만
      var o = pick(DATA.cards[l.card], l.id, l.value);
      if (o) { out.push({ id: l.id, value: o.value, label: o.label }); seen[l.id] = true; }
    });
    Object.keys(DATA.cards).forEach(function (cid) {
      (DATA.cards[cid].parts || []).forEach(function (p) {
        if (!p.choice || seen[p.choice.id] || s.tags[p.choice.id] === undefined || skip(p.choice.id)) return;
        var o = p.choice.options.filter(function (x) { return x.value === s.tags[p.choice.id]; })[0];
        if (o) { out.push({ id: p.choice.id, value: o.value, label: o.label }); seen[p.choice.id] = true; }
      });
    });
    return out;
  };

  /* ----- 표시용 ----- */
  Engine.timeParts = function (day) {
    var d = Math.floor(day + 1e-9);
    return { week: Math.floor(d / DPW), day: d % DPW,
             frac: (day - Math.floor(day / DPW) * DPW) / DPW };
  };
  Engine.timeLabel = function (day) {
    return FLOW.timeLabel(Engine.timeParts(day));
  };
  Engine.DAY_MS = DAY_MS;
  Engine.EFFECT_TYPES = EFFECT_TYPES;

  /* =========================================================
   * G2-A 일반 저장·복원 인터페이스 (저장 매체와 무관 — js/persist.js 가 소유). 게임 규칙·결과 판정과 무관한 일반 기능이다.
   * · exportState(): 시계·진행·표시·열람 이력을 포함한 상태 전체의 불변 복사본(순수 JSON 데이터). 읽기 전용.
   * · Engine.validateState(obj): 상태를 바꾸지 않고 완전 검증 → { ok, reason, detail }.
   * · importState(obj): 완전 검증 통과 뒤에만 일괄 대입(부분 반영 없음). 대입 중 _emit/_recordPage 를 부르지 않아 수첩·열람 기록이 중복되지 않는다.
   *   복원 뒤에는 항상 일시정지(userPaused). 결과 객체 동결 계약 유지(재동결).
   * · saveBlockReason(): 저장 가능한 안정 상태인가(null = 가능). 종단(Game Over·정식 종료·결행 이후)·진행 중 선언은 차단.
   * · onBoundary(fn): 안정 경계(start/stop/close)에서만 fn(why) 호출. tick·종단은 알리지 않는다.
   * ========================================================= */
  var STATE_VERSION = 'state-1';
  var BOUNDARY_WHY = { start: 1, stop: 1, close: 1 };
  function clonePlain(o) { return JSON.parse(JSON.stringify(o)); }
  function classOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
  function plainProblem(v, path) {            // JSON 으로 손실 없이 왕복되지 않는 값(함수·비유한 수·특수 객체)의 경로를 찾는다
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return null;
    if (typeof v === 'number') return isFinite(v) ? null : path;
    if (typeof v === 'undefined') return null;                      // 객체 속성의 undefined 는 JSON 에서 사라질 뿐 의미 동일
    if (typeof v !== 'object') return path;
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) { if (typeof v[i] === 'undefined') return path + '[' + i + ']'; var r = plainProblem(v[i], path + '[' + i + ']'); if (r) return r; } return null; }
    var proto = Object.getPrototypeOf(v); if (proto !== Object.prototype && proto !== null) return path;
    for (var k in v) { var q = plainProblem(v[k], path + '.' + k); if (q) return q; }
    return null;
  }
  var _tpl = null;
  function stateTemplate() { return _tpl || (_tpl = new Engine().s); }
  function bad(reason, detail) { return { ok: false, reason: reason, detail: detail }; }
  function isInt(n, min) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= min; }

  Engine.STATE_VERSION = STATE_VERSION;
  Engine.validateState = function (obj, opts) {
    var allowTerminal = !!(opts && opts.allowTerminal), cfgSpeeds = CFG.SPEEDS;
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return bad('STATE_NOT_OBJECT');
    if (obj.version !== STATE_VERSION) return bad('STATE_VERSION', String(obj.version));
    var s = obj.s, en = obj.engine;
    if (!s || typeof s !== 'object' || Array.isArray(s) || !en || typeof en !== 'object' || Array.isArray(en)) return bad('STATE_SHAPE', 'root');
    var pp = plainProblem(obj, 'state'); if (pp) return bad('STATE_SHAPE', 'not-plain ' + pp);
    var tpl = stateTemplate(), k;
    for (k in tpl) {
      if (!Object.prototype.hasOwnProperty.call(s, k)) return bad('STATE_SHAPE', 'missing ' + k);
      var tc = classOf(tpl[k]), vc = classOf(s[k]);
      if (tc === 'null') { if (vc === 'undefined' || vc === 'function') return bad('STATE_SHAPE', 'type ' + k); }       // 비어 있을 수 있는 칸: null 또는 채워진 값
      else if (tc !== vc) return bad('STATE_SHAPE', 'type ' + k);
    }
    for (k in s) if (!Object.prototype.hasOwnProperty.call(tpl, k)) return bad('STATE_SHAPE', 'unknown ' + k);
    if (typeof s.day !== 'number' || !isFinite(s.day) || s.day < 0) return bad('STATE_CONTENT', 'day');
    if (cfgSpeeds.indexOf(s.speed) < 0) return bad('STATE_CONTENT', 'speed');
    if (s.current !== null && !(s.current && typeof s.current === 'object' && typeof s.current.cardId === 'string' && DATA.cards[s.current.cardId] && isInt(s.current.part, 0))) return bad('STATE_CONTENT', 'current');
    for (var i = 0; i < s.fired.length; i++) if (typeof s.fired[i] !== 'string') return bad('STATE_CONTENT', 'fired');
    if (!isInt(en.seq, 0) || !isInt(en.feedId, 0) || !isInt(en.qi, 0) || typeof en.halt !== 'number' || !isFinite(en.halt) || en.halt < 1) return bad('STATE_SHAPE', 'engine-counters');
    if (!Array.isArray(en.queue) || en.qi > en.queue.length) return bad('STATE_SHAPE', 'queue');
    for (i = 0; i < en.queue.length; i++) {
      var q = en.queue[i];
      if (!q || typeof q !== 'object' || typeof q.at !== 'number' || typeof q.rank !== 'number' || !isInt(q.seq, 0) || q.seq >= en.seq) return bad('STATE_CONTENT', 'queue[' + i + ']');
      if (q.sys) { if (typeof q.sys !== 'string' || typeof q.id !== 'string') return bad('STATE_CONTENT', 'queue[' + i + ']'); }
      else if (typeof q.card !== 'string' || !DATA.cards[q.card]) return bad('STATE_CONTENT', 'queue[' + i + '] card');       // 현재 판에 없는 카드 → 비호환
      if (i && cmp(en.queue[i - 1], q) > 0) return bad('STATE_CONTENT', 'queue-order');
    }
    if (!allowTerminal) {
      var why = Engine._blockReasonOf(s); if (why) return bad('STATE_TERMINAL', why);
    }
    return { ok: true, reason: 'OK' };
  };
  /* 저장 차단 사유(상태만 보고 판단). null = 저장 가능한 안정 상태 */
  Engine._blockReasonOf = function (s) {
    if (!s.started) return 'NOT_STARTED';
    if (s.gameOver) return 'GAME_OVER';
    if (s.ending) return 'ENDING';
    if (s.executed) return 'EXECUTED';
    if (s.ended) return 'ENDED';
    var c = s.current && DATA.cards[s.current.cardId];
    if (c && (c.final || c.resultCard || c.endCard)) return 'TERMINAL_CARD';
    if (s.declare) return 'DECLARE';
    if (s.stashed) return 'STASHED';
    return null;
  };
  Engine.prototype.resumeHeld = function () { return !!this._holdResume && this.s.userPaused; };      // 복원 뒤 아직 사용자가 재개하지 않았는가 (UI 문구용)
  Engine.prototype.saveBlockReason = function () { return Engine._blockReasonOf(this.s); };

  Engine.prototype.exportState = function () {
    var pp = plainProblem(this.s, 's') || plainProblem(this.queue, 'queue');
    if (pp) throw new Error('STATE_NOT_PLAIN ' + pp);
    return { version: STATE_VERSION, s: clonePlain(this.s), engine: { seq: this._seq, feedId: this._feedId, qi: this.qi, halt: this.halt, queue: clonePlain(this.queue) } };
  };
  Engine.prototype.importState = function (obj, opts) {
    var v = Engine.validateState(obj, opts); if (!v.ok) return v;       // 먼저 완전 검증 — 실패하면 현재 상태는 그대로
    var c = clonePlain(obj);                                            // 호출자 객체와 분리
    if (c.s.executed && typeof c.s.executed === 'object') {              // 동결 계약: 결과 데이터는 읽기 전용
      if (c.s.executed.snapshot) deepFreeze(c.s.executed.snapshot);
      if (c.s.executed.result) deepFreeze(c.s.executed.result);
      if (c.s.executed.officialResult) deepFreeze(c.s.executed.officialResult);
    }
    this.queue = c.engine.queue; this.qi = c.engine.qi; this._seq = c.engine.seq; this._feedId = c.engine.feedId; this.halt = c.engine.halt;
    this._holdResume = true;                                            // 복원 직후: 카드를 닫아도 시계는 정지 유지, togglePause 로만 재개
    this.s = c.s; this.s.userPaused = true;                             // 복원 뒤에는 항상 일시정지 — 사용자가 명시적으로 진행
    this._dirty = false; this.forceFixture = null; this._checkpoints = {};
    this.listener('restore', this.s);                                   // 화면 갱신만. _recordPage·저장 경계 알림 없음
    return { ok: true, reason: 'OK' };
  };
  Engine.prototype.onBoundary = function (fn) {
    if (typeof fn !== 'function') return function () {};
    (this._bfns = this._bfns || []).push(fn);
    var self = this; return function () { self._bfns = (self._bfns || []).filter(function (f) { return f !== fn; }); };
  };
  Engine.prototype._notifyBoundary = function (why) {
    (this._bfns || []).slice().forEach(function (f) { try { f(why); } catch (x) { /* 저장 구독자 오류는 게임 진행을 막지 않는다 */ } });
  };
  /* 일반 종단: 콘텐츠 ID 만 받는다. 실제 호출 지점(발생 조건·위치)은 OPEN — 이 단계에서는 어디에서도 호출하지 않는다 */
  /* ===== BRANCH-01: 결행 갈림길(XF)·Dead End 복귀 지점 (S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §3.4·§8) =====
   * 상태 모양(s)은 바꾸지 않는다: 난수 씨앗은 공작 착수 시점 기록과 선언 시점에서 만들고(같은 판이면 같은 값), 복귀 지점은 엔진의 휘발 메모리에만 둔다. */
  Engine.DEAD_END_RETURN = DEAD_END_RETURN;
  Engine.prototype._xfSeed = function (withDay) {
    if (this.xfSeed) return String(this.xfSeed);                                   // 시험용 고정 씨앗(휘발)
    var base = this.s.opLog.filter(function (o) { return o.type === 'start'; }).map(function (o) { return o.opId + '@' + (+o.day).toFixed(4); }).join(',');
    return 'R|' + base + (withDay ? '|D' + (+this.s.day).toFixed(4) : '');
  };
  Engine.prototype._cicCount = function () { return this.s.rc.filter(function (r) { return r.holders.indexOf(FLOW.watcher) >= 0; }).length; };
  Engine.prototype._xfInput = function (extra) {
    var s = this.s, x = s.executed, sn = x && x.snapshot;
    var o = { prep: sn ? sn.completedPreparations.slice() : s.opsDone.slice(), tags: s.tags, cic: x && x.xfCic != null ? x.xfCic : this._cicCount(),
              cap: sn ? sn.declaration.source === 'CAP' : false,
              seed: x && x.xfSeed ? x.xfSeed : this._xfSeed(!(extra && extra.seedNoDay)),
              started: s.opLog.filter(function (l) { return l.type === 'start' || l.type === 'grant'; }).map(function (l) { return l.opId; }) };      // H13-FU: 시작한 공작(브란트 접촉을 누른 판) · H4-QA-FOLLOWUP-01: 이야기로 성사된 접촉(OP_GRANT, 완료 사흘 전)도 시작으로 센다
    RULES.input(this, o, sn);
    if (extra) Object.keys(extra).forEach(function (k) { if (k !== 'seedNoDay') o[k] = extra[k]; });
    return o;
  };
  Engine.prototype.xfResolve = function () { return this.s.executed && XF() && !this.xfLegacy ? XF().resolve(this._xfInput()) : null; };
  Engine.prototype.xfLegacy = false;      // 시험 하네스 전용 호환 모드(true): 갈림길 판정·누설·Dead End 를 끄고 기존 승인 시연 규칙으로 결과를 공급한다. 게임은 항상 false
  Engine.prototype.xfFork = function (id) {
    var neg = id.charAt(0) === '!', key = neg ? id.slice(1) : id;
    if (key === 'XF02') return !neg && !!this.s.executed;                          // 누설 갈림길은 선언 전에 이미 통과했다
    var r = this.xfResolve(), f = r && r.forks[key];
    return !!f && (neg ? !f.ok : f.ok);
  };
  /* 「그날의 갈림길」 표시 자료: 이 판에서 / 실제 역사에서. 퍼센트 없음 */
  Engine.prototype.xfReport = function () {
    var x = this.s.executed, r = x && (x.xf || this.xfResolve()); if (!r || !XF()) return null;
    return RULES.report(XF(), x, r);
  };
  /* H4-QA-FOLLOWUP-01 R1 §3: 실패 결말(Run Result 실패) 결과 화면의 회고 「되짚어 본 밤」(DATA.failRecall). 표시 전용 — 결과·판정·Snapshot·후일담 본문 불변.
   * 정식 결과가 실패일 때만. 줄은 이 판의 조건(갈림길 결과·X-01 선택·앞선 선택)이 맞는 것만 고른다. 없으면 null */
  Engine.prototype.failRecall = function () {
    var x = this.s.executed, R = DATA.failRecall, self = this, o = x && x.officialResult;
    if (!o || !R || !XF() || this.xfLegacy || !OFFICIAL_LABELS[o.resultId] || OFFICIAL_LABELS[o.resultId][1] !== 'FAILURE') return null;
    function pick(list) { for (var i = 0; i < (list || []).length; i++) if (self.test(list[i].when)) return list[i].t; return ''; }
    var seen = {}, causes = (R.causes || []).filter(function (c) { if (seen[c.id] || !self.test(c.when)) return false; seen[c.id] = true; return true; }).slice(0, R.maxCauses || 3).map(function (c) { return c.t; });
    var tail = [pick(R.people), pick(R.close)].filter(Boolean).join(' ');
    var paras = [pick(R.open), causes.join(' '), tail].filter(Boolean);
    return paras.length ? { title: R.title, paras: paras } : null;
  };
  Engine.prototype._captureCheckpoint = function (cardId) {
    try { this._checkpoints = this._checkpoints || {}; this._checkpoints[cardId] = { cardId: cardId, day: this.s.day, state: this.exportState() }; }
    catch (e) { /* 복귀 지점을 만들지 못해도 진행에는 영향이 없다 */ }
  };
  Engine.prototype.checkpointFor = function (contentId) {
    var cps = this._checkpoints || {}, order = DEAD_END_RETURN[contentId] || [];
    for (var i = 0; i < order.length; i++) if (cps[order[i]]) return { cardId: order[i], day: cps[order[i]].day };
    return null;
  };
  Engine.prototype.restoreCheckpoint = function (contentId) {
    var c = this.checkpointFor(contentId); if (!c) return { ok: false, reason: 'NO_CHECKPOINT' };
    var keep = this._checkpoints, r = this.importState(this._checkpoints[c.cardId].state);
    this._checkpoints = keep;
    return r;
  };
  Engine.prototype.enterGameOver = function (contentId) {
    var s = this.s;
    if (typeof contentId !== 'string' || !contentId.replace(/\s/g, '') || !s.started || s.gameOver || s.executed || s.ending) return false;
    s.gameOver = { contentId: contentId, day: +s.day.toFixed(3) };
    this._log('gameover', contentId); this._emit('gameover'); return true;
  };

  Engine.scenario = SC;
  Engine.forScenario = forScenario;
  return Engine;
}
  var S01 = { id: 's01', config: G.COUP_CONFIG, data: G.COUP_DATA, flow: G.COUP_FLOW, rules: G.COUP_RULES, presentation: G.COUP_PRESENTATION }, built = [];      // 시나리오를 주지 않은 호출과 전역 이름은 언제나 S01
  function forScenario(sc) {
    if (!sc || !sc.config || !sc.data || !sc.flow || !sc.rules) throw new Error('시나리오에 config 와 data 와 flow 와 rules 가 있어야 한다');
    for (var i = 0; i < built.length; i++) if (built[i].sc === sc) return built[i].E;
    var E = build(sc); built.push({ sc: sc, E: E }); return E;
  }
  G.CoupEngine = forScenario(S01);
})(typeof window !== 'undefined' ? window : globalThis);
