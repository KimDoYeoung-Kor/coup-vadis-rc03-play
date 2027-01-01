/* 쿠를 하자! S01 — Layer 1~2 시나리오 데이터 (UI·엔진 코드와 분리).
 * 원천: 부록 R1 ③ 3.3~3.6 (B-001 ~ B-022, T-SB/T-PE/T-OC). 화면에는 가칭과 "항쟁 후 N주 M일"만 쓴다 (F12).
 * status 표기: SCENARIO_CONTENT(창작 콘텐츠) / PROTOTYPE_ONLY(시연 대역) / OWNER_OPEN(정본 미정, 대역 사용).
 *
 * 조건부 문안: 모든 항목에 when 을 달 수 있다. 예) when:{C1:'A'} · {C1:['A','B']} · {rc:'RC14a'} · {rc:['RC03a','RC03b'], holder:'CIC'}
 *   · {op:'PE1'}(완료한 공작) · {flag:'x'} · {any:[...]} · {not:{...}}. 해석은 engine.js 한 곳에서만 한다.
 * 효과 타입(R1 4.1): TAG, EVENT, RC, DEPLOY, ACTUAL, PLAYER_INFO, POL_ENV  + 엔진 내부 SYS_PANEL, SYS_EXECUTE_UNLOCK, SYS_SCHEDULE.
 * ACTOR_REL / ORG_CAP / REGIME_RESP 는 공작 완료·정권 대응이 필요하므로 Layer 3 이후에서만 생긴다. 이 파일에는 없다.
 * Influence 를 직접 바꾸는 효과 타입은 없다 (증가 경로는 income / 플레이어가 누른 opportunity 둘뿐, F6). */
(function (G) {
  var T = function (week, day) { return week * 7 + day; };

  /* ---------- 시간 문구 정리 (Layer 2 착수 시 반영, 진행 원장 참조) ----------
   * 1) B-002/B-003: 지휘관 회의는 항쟁 후 0주 4일 한 번이다. B-002(0주 0일)의 "모레"와 B-003(0주 2일)의 "모레"가
   *    서로 다른 날을 가리키던 것을, 절대 날짜(0주 4일)와 말한 시점 기준 "이틀 뒤"로 고쳤다. (R1 검수 메모: 상대 날짜 대신 절대 주·일)
   * 2) B-004: "C1 처리 후 사흘"은 (가) 편지 0주 2일 + 3일 = 0주 5일, (나) 회의 0주 4일 + 3일 = 1주 0일 로 갈라져
   *    표 3.1 의 "1주"와 맞지 않았다. 발생 시점을 C1 과 무관한 절대 시점 1주 0일 로 고정하고 "사흘" 상대 표현을 쓰지 않는다.
   *    (나) 의 회의 자체는 0주 4일에 일어나므로 지연 카드 B-003R(0주 4일)·B-003N(0주 5일 신문)로 분리했다.
   * 3) Layer 2 신규 문안의 같은 종류 오류 3건: "사흘 전 신문"(19주→20주 2일), "지난달 장성 아홉"(19주→20주 2일),
   *    "두 달 반"(10주→18주)은 각각 "19주의 신문", "지난주", "여덟 주"로, "지난 ○일"은 "항쟁 후 20주 2일"로 채웠다. */

  /* ---------- 패널·공작 목록 (R1 4.3). 비용·기간 전부 PROTOTYPE_ONLY, 매핑은 후보(OWNER_OPEN-R24).
   * Layer 2 는 "개방(표시)"까지만. 착수·진행·완료는 Layer 3 (engine.canStartOp 가 거부한다). */
  var panels = {
    sb: { id: 'sb', name: '세력기반', tutorial: 'T-SB', summary: '여덟 세력의 사람·조직과 관계를 쌓는다. 한 세력에는 한 번에 공작 하나만 걸 수 있다.' },
    pe: { id: 'pe', name: '정치환경', tutorial: 'T-PE', summary: '정부에 대한 신뢰, 정권 중심의 결속, 비상 개입의 명분을 다룬다. 세력과의 관계는 여기서 바꿀 수 없다.' },
    oc: { id: 'oc', name: '조직역량', tutorial: 'T-OC', summary: '정보 판단력과 조직의 유지 능력을 기르고 보안을 강화한다. 바깥의 여론과 사람의 마음은 여기서 바꿀 수 없다.' }
  };
  /* ---------- Layer 3-A/3-B: Actor / 귀속 미정 인물 / 내부 조직 관계 / 패널 권한 경계 ----------
   * 8 Actor 는 R1 4.2 ActorId 고정 목록 (F1). 귀속 미정 인물(브란트·엘스, OWNER_OPEN-R24)은 Actor 가 아니다 → s.personRel 로 따로 둔다.
   * 내부 젊은 장교 관계(SB_YOUNG)도 Actor 가 아닌 조직 내부 관계 → s.internalRel 로 따로 둔다. 셋 모두 서로 합산·교차 갱신하지 않는다. */
  var actors = {
    CIVIL_GOV:         { id: 'CIVIL_GOV',         name: '민간정부',         status: 'PROTOTYPE_ONLY', people: '세베린, 마렌', note: '진행할 관계 공작이 없습니다' },
    HEAD_OF_STATE:     { id: 'HEAD_OF_STATE',     name: '국가원수',         status: 'PROTOTYPE_ONLY', people: '뇌른', nis: true, note: '아직 준비되지 않았습니다' },
    ARMY_HIGH_COMMAND: { id: 'ARMY_HIGH_COMMAND', name: '군 최고사령부',    status: 'PROTOTYPE_ONLY', people: '오텐 → 바른 → 하겔', note: 'SB_HAGEL' },
    CAPITAL_GARRISON:  { id: 'CAPITAL_GARRISON',  name: '수도 수비전력',    status: 'PROTOTYPE_ONLY', people: '카스, 로흐', note: 'SB_ROCH', activeSupportCandidate: true },
    FIELD_ARMY:        { id: 'FIELD_ARMY',        name: '지방 야전군',      status: 'PROTOTYPE_ONLY', people: '바이스', note: '진행할 관계 공작이 없습니다' },
    POLICE_INTERNAL:   { id: 'POLICE_INTERNAL',   name: '경찰·내부치안',    status: 'PROTOTYPE_ONLY', people: '치안국', note: '진행할 관계 공작이 없습니다' },
    STATE_BROADCAST:   { id: 'STATE_BROADCAST',   name: '국영방송·통신망',  status: 'PROTOTYPE_ONLY', people: '송신소 당직', note: 'SB_BROADCAST', activeSupportCandidate: true },
    FOREIGN_PATRON:    { id: 'FOREIGN_PATRON',    name: '외국 후원국',      status: 'PROTOTYPE_ONLY', people: '홀트, 고문단', note: '진행할 관계 공작이 없습니다' }
  };
  var ACTOR_TOTAL = 8;
  var persons = {       // 귀속 OWNER_OPEN-R24 — Actor 아님, 결행 적극지원으로 계산하지 않음
    BRANDT: { id: 'BRANDT', name: '상륙여단장 브란트', attribution: 'OWNER_OPEN-R24', status: 'PROTOTYPE_ONLY' },
    ELS:    { id: 'ELS',    name: '예비사단 참모장 엘스', attribution: 'OWNER_OPEN-R24', status: 'PROTOTYPE_ONLY' }
  };
  var internalGroups = { YOUNG_OFFICERS: { id: 'YOUNG_OFFICERS', name: '젊은 장교 인맥', attribution: 'OWNER_OPEN', status: 'PROTOTYPE_ONLY' } };
  /* 패널별로 완료 시 바꿀 수 있는 효과 타입 (R1 4.3 권한 경계). 엔진이 착수 전에 검사하고, 테스트가 데이터 전체를 검사한다.
   *  - 세력기반: Actor/인물/내부 관계만 · 정치환경: 정치환경 축만 (Actor 관계 불가) · 조직역량: 조직 능력만 (세계·사람의 마음 불가) */
  var panelAuth = { sb: ['ACTOR_REL', 'PERSON_REL', 'INTERNAL_REL', 'LIAISON'], pe: ['POL_ENV_AXIS'], oc: ['ORG_CAP'] };
  var polEnvAxes = { regimeTrust: '정부에 대한 신뢰', coreCohesion: '정권 중심의 결속', justification: '비상 개입의 명분' };
  var orgCapAxes = { intel: '정보 판단', security: '보안', durability: '조직의 내구력' };

  /* 공작. cost·weeks·effect 의 수치는 전부 PROTOTYPE_ONLY (정본 LOCK 아님). ownership: 'OWNER_OPEN' = 귀속·매핑이 정본 미정.
   * effect 는 완료 시점에만 적용된다 (착수·진행 중에는 아무 효과 없음). lock = 동시 1개 공작 잠금 단위 (R1 ①1.4 X1 보수적 묶음 CG_CAPITAL_PERSONS:
   *   로흐·브란트·엘스·엘스 재접촉은 하나의 묶음으로 보고 동시에 1개만). observe = 진행 중 정권 측 관측(RC): hq=작전참모부장 재직 중(CAPITAL_HQ),
   *   south=부사령관 시기(SOUTH_FIELD_ARMY), always. 착수 전에 S1 이 완료돼 있으면 관측 없음 (G4, PROTOTYPE_ONLY·관측 Owner OWNER_OPEN).
   * onDone: rc=완료 시 공개 기록 생성, card=완료 장면 카드(OP, 자동정지). */
  var P = 'PROTOTYPE_ONLY', CG = 'group:CG_CAPITAL_PERSONS';
  var ops = {
    SB_YOUNG:     { id: 'SB_YOUNG', panel: 'sb', name: '젊은 장교 인맥 유지', map: '젊은 장교들과의 연줄', cost: 2, weeks: 2, opensAt: 'B-006', lock: 'internal:YOUNG_OFFICERS', ownership: 'OWNER_OPEN', status: P,
                    onDone: { card: 'IF-N01' },      // FB-021: 완료 장면(소른·베크 재직 중 본부 근무일 때만 출력, 아니면 장면만 생략)
                    effect: { type: 'INTERNAL_REL', group: 'YOUNG_OFFICERS', delta: 1 } },
    SB_HAGEL:     { id: 'SB_HAGEL', panel: 'sb', name: '하겔과의 사적 관계', map: '군 최고사령부 쪽', cost: 3, weeks: 3, opensAt: 'B-006', actor: 'ARMY_HIGH_COMMAND', status: P,
                    effect: { type: 'ACTOR_REL', actor: 'ARMY_HIGH_COMMAND', delta: 1, label: '하겔에게 더 깊은 말을 꺼낼 수 있다' } },
    SB_HEAD:      { id: 'SB_HEAD', panel: 'sb', name: '국가원수 경로', map: '국가원수', nis: true, reason: '아직 준비되지 않았습니다.', opensAt: 'B-011', actor: 'HEAD_OF_STATE' },
    SB_ROCH:      { id: 'SB_ROCH', panel: 'sb', name: '경비연대장 로흐 접촉', map: '수도 수비전력 쪽', cost: 4, weeks: 3, opensAt: 'B-018', actor: 'CAPITAL_GARRISON', lock: CG, status: P,
                    observe: { hq: 'RC06T', south: 'RC06RO' }, onDone: { card: 'B-025' },
                    effect: { type: 'ACTOR_REL', actor: 'CAPITAL_GARRISON', delta: 1, label: '묵인 의사' } },
    SB_BROADCAST: { id: 'SB_BROADCAST', panel: 'sb', name: '방송 당직 계통 접촉', map: '국영방송·통신망 쪽', cost: 4, weeks: 3, opensAt: 'B-018', actor: 'STATE_BROADCAST', status: P,
                    observe: { hq: 'RC06T', south: 'RC06BC' },
                    onDone: { card: 'IF-N03' },
                    effect: { type: 'ACTOR_REL', actor: 'STATE_BROADCAST', delta: 1, label: '준비 관계 있음' } },
    SB_BRANDT:    { id: 'SB_BRANDT', panel: 'sb', name: '상륙여단장 브란트 접촉', map: '기타 인물', cost: 5, weeks: 2, opensAt: 'B-023', person: 'BRANDT', lock: CG, ownership: 'OWNER_OPEN', status: P,
                    observe: { always: 'RC06BR' }, onDone: { card: 'B-034' },
                    effect: { type: 'PERSON_REL', person: 'BRANDT', delta: 1, label: '조건부 약속' } },
    SB_ELS:       { id: 'SB_ELS', panel: 'sb', name: '예비사단 참모장 엘스 접촉', map: '기타 인물', cost: 4, weeks: 2, opensAt: 'B-023', person: 'ELS', lock: CG, ownership: 'OWNER_OPEN', status: P,
                    observe: { hq: 'RC06T', south: 'RC06EL' }, onDone: { card: 'B-036' },
                    effect: { type: 'PERSON_REL', person: 'ELS', delta: 1, label: '정보 제공' } },
    SB_ELS_RE:    { id: 'SB_ELS_RE', panel: 'sb', name: '엘스 재접촉', map: '끊긴 연락을 다시 잇는다', cost: 2, weeks: 2, opensAt: 'B-042', person: 'ELS', lock: CG, ownership: 'OWNER_OPEN', status: P,
                    observe: { always: 'RC06EL' }, onDone: { card: 'B-043' },       // 회신 장면 B-043 은 Layer 4-B. 완료 효과는 연락 상태(ELS_SILENT 해제)뿐 — 완료된 엘스 접촉의 관계값은 건드리지 않는다
                    effect: { type: 'LIAISON', person: 'ELS', state: 'ACTIVE' } },
    PE1:          { id: 'PE1', panel: 'pe', name: '정군 미이행 공론화', map: '정권의 책임을 묻는 쟁점', cost: 3, weeks: 4, opensAt: 'B-012', ownership: 'OWNER_OPEN', status: P,
                    onDone: { rc: 'RC10', card: 'IF-N04' },
                    effect: { type: 'POL_ENV_AXIS', axis: 'regimeTrust', delta: -1 } },
    PE3:          { id: 'PE3', panel: 'pe', name: '감군·처우 불만 공론화', map: '감군과 안보 공백을 묻는 쟁점', cost: 3, weeks: 4, opensAt: 'B-016', ownership: 'OWNER_OPEN', status: P,
                    onDone: { rc: 'RC11', card: 'IF-N05' },
                    effect: { type: 'POL_ENV_AXIS', axis: 'justification', delta: 1 } },
    I2:           { id: 'I2', panel: 'oc', name: '교차검증', map: '자료를 서로 맞대어 본다', cost: 3, weeks: 2, opensAt: 'B-018', status: P,
                    onDone: { card: 'IF-N06' },
                    effect: { type: 'ORG_CAP', axis: 'intel', delta: 1 } },
    I3:           { id: 'I3', panel: 'oc', name: '상황 판독', map: '발표와 원문을 대조한다', cost: 3, weeks: 2, opensAt: 'B-018', status: P,
                    onDone: { card: 'IF-N07' },
                    effect: { type: 'ORG_CAP', axis: 'intel', delta: 1 } },
    S1:           { id: 'S1', panel: 'oc', name: '조직 보안 강화', map: '드러날 일을 줄여 줄 수는 있어도, 모든 눈을 피하지는 못한다', cost: 3, weeks: 2, opensAt: 'B-018', status: P,
                    onDone: { card: 'OP-S1' },
                    effect: { type: 'ORG_CAP', axis: 'security', delta: 1 } },
    N2:           { id: 'N2', panel: 'oc', name: '공작 격리', map: '한 곳이 무너져도 다른 곳이 버티게 한다', cost: 3, weeks: 3, opensAt: 'B-018', status: P,
                    effect: { type: 'ORG_CAP', axis: 'durability', delta: 1 } }
  };

  /* ---------- RC 원장 정의 (R1 4.4). 정권 측 관측 기록. 플레이어 UI 에는 노출하지 않는다 (디버그 뷰만). 어느 기관도 TAG 를 읽지 않는다 (F5). */
  var rc = {
    RC01REF: { id: 'RC01REF', eventId: 'N-103', primarySource: '편지', holders: ['COS_PERSONAL', 'PERSONNEL'], nature: 'REFERENCE',
               observed: '넬 기지사령관이 총장 앞으로 편지를 보냈다 (참고 기록)', notObserved: '편지 이후의 의도' },
    RC01:    { id: 'RC01', eventId: 'N-104', primarySource: '회의록', holders: ['PUBLIC'], nature: 'LEGAL_PERSONNEL',
               observed: '지휘관 회의에서 총장 퇴진 건의 (정군·인사)', notObserved: '건의 이후의 의도' },
    RC02:    { id: 'RC02', eventId: 'N-107', primarySource: '신원보증서', holders: ['CIC'], nature: 'LEGAL_PERSONNEL',
               observed: '발렉 명의 신원보증서 8장 (정군·인사)', notObserved: '보증의 목적' },
    RC03a:   { id: 'RC03a', eventId: 'N-303', primarySource: '천거서', holders: ['PERSONNEL'], nature: 'LEGAL_PERSONNEL',
               observed: '면담 신청 이튿날 날짜로 작전참모부장이 면담 신청자 6명을 수도 인근 보직에 천거', notObserved: '천거의 목적' },
    RC03b:   { id: 'RC03b', eventId: 'N-303', primarySource: '개인 청원서', holders: ['PERSONNEL'], nature: 'LEGAL_PERSONNEL',
               observed: '면담 신청자 6명이 같은 주에 수도 인근 보직 전속을 개별 청원', notObserved: '청원의 공통 목적' },
    RC14a:   { id: 'RC14a', eventId: 'N-306', primarySource: '연명 문안', holders: ['PUBLIC', 'COURT_MARTIAL'], nature: 'LEGAL_POLITICAL',
               observed: '합참의장 사퇴 권고 연명 (면담 신청 경위 문단 포함)', notObserved: '연명 이후의 계획' },
    RC14b:   { id: 'RC14b', eventId: 'N-306', primarySource: '연명 문안', holders: ['PUBLIC', 'COURT_MARTIAL'], nature: 'LEGAL_POLITICAL',
               observed: '합참의장 사퇴 권고 연명 (오텐 퇴진 요구만)', notObserved: '연명 이후의 계획' },
    RC05a:   { id: 'RC05a', eventId: 'N-308', primarySource: '할름 1차 진술', holders: ['CIC'], nature: 'LEGAL_PERSONNEL',
               observed: '할름 진술: 면담 신청 날 밤 모임이 있었고 먼저 나왔다 (모임의 존재)', notObserved: '참석자, 논의 내용' },
    /* ---- Layer 3-B (R1 4.4). 관측 여부는 관측 Owner(OWNER_OPEN) — 시연 대역 G4 는 S1 완료 뒤 착수한 활동을 관측하지 않는다 ---- */
    RC06T:   { id: 'RC06T', eventId: 'N-601', primarySource: '방문 기록', holders: ['CIC'], nature: 'ROUTINE',
               observed: '재직 중 직무 범위의 부대 방문 (일시·부대·체류 시간·공식 방문 목적)', notObserved: '대화 내용' },
    RC06RO:  { id: 'RC06RO', eventId: 'N-601', primarySource: '출장 동선', holders: ['CIC'], nature: 'ANOMALY',
               observed: '부사령관이 관할 밖 사적 장소에서 연대장과 면담 (출장 신고 목적과 불일치)', notObserved: '대화 내용·목적' },
    RC06BC:  { id: 'RC06BC', eventId: 'N-601', primarySource: '출장 동선', holders: ['CIC'], nature: 'ANOMALY',
               observed: '방송 당직 계통 인사와 관할 밖 면담', notObserved: '대화 내용·목적' },
    RC06BR:  { id: 'RC06BR', eventId: 'N-602', primarySource: '출장 동선 · 고문관 보고', holders: ['CIC', 'PATRON'], nature: 'ANOMALY',
               observed: '여단장이 야간에 외부 장성과 여단 본부에서 면담 (사건 1건, 1차 출처 2)', notObserved: '대화 내용·목적' },
    RC06EL:  { id: 'RC06EL', eventId: 'N-603', primarySource: '출장 동선', holders: ['CIC'], nature: 'ANOMALY',
               observed: '예비사단 참모장이 사단 밖에서 외부 장성과 면담', notObserved: '대화 내용·목적' },
    RC10:    { id: 'RC10', eventId: 'N-B-PE1', primarySource: '공개 기고·발언', holders: ['PUBLIC'], nature: 'LEGAL_POLITICAL',
               observed: '정군 미이행에 관한 공개 기고·발언 (합법적 정치 언동)', notObserved: '발언 이후의 계획' },
    RC11:    { id: 'RC11', eventId: 'N-B-PE3', primarySource: '공개 기고·발언', holders: ['PUBLIC'], nature: 'LEGAL_POLITICAL',
               observed: '감군·처우 불만에 관한 공개 기고·발언 (합법적 정치 언동)', notObserved: '발언 이후의 계획' },
    RC06S:   { id: 'RC06S', eventId: 'N-503', primarySource: '치안국 관측', holders: ['POLICE_INTEL'], nature: 'ANOMALY',
               observed: '예편 장교의 무역상 사무실에 현역 장교들이 주 2~3회, 야간 포함 출입', notObserved: '대화·목적' },
    RC16:    { id: 'RC16', eventId: 'N-503', primarySource: '방첩대 관측', holders: ['CIC'], nature: 'ANOMALY',
               observed: '예편 장교와 포병 장교의 반복 회동', notObserved: '목적' },
    RC07:    { id: 'RC07', eventId: 'N-703', primarySource: '부대 보고 · 차량 배차 기록', holders: ['CIC'], nature: 'ANOMALY',
               observed: '기념일 전날 밤 서로 다른 부대 소속 장교·사병이 같은 시각 영외 대기 후 다음 날 복귀, 차량 배차 기록 (여러 부대의 동기화, 사건 1건)', notObserved: '대기의 목적' },
    RC15:    { id: 'RC15', eventId: 'N-802', primarySource: '신문 (1차 출처 꼬리표 RC06s)', holders: ['PUBLIC'], nature: 'PUBLIC_RUMOR',
               observed: '군 일각 불온 움직임 풍설 (공개 풍설 — 원 기록의 출처를 물려받으며 새 사건이 아니다. 어떤 후보 자격 조건에도 쓰이지 않는다)', notObserved: '풍설의 사실 여부' },
    RC05b:   { id: 'RC05b', eventId: 'N-805', primarySource: '할름 2차 진술', holders: ['CIC'], nature: 'CONTENT_STATEMENT',
               observed: '할름 진술: 그날 밤 모임에 남은 참석자의 이름(발렉 포함)과 "숙정 권한이 있는 자리를 바꿔야 한다"는 말이 나왔다', notObserved: '그 뒤의 결정 (할름은 먼저 나왔다)' },
    RC07L:   { id: 'RC07L', eventId: 'N-805', primarySource: '할름 진술', holders: ['CIC'], nature: 'ANOMALY',
               observed: '할름 진술: 기념일 전날 밤 배차 대상·인원 (RC07 과 같은 하나의 사건)', notObserved: '목적' },
    RC13:    { id: 'RC13', eventId: 'N-505', primarySource: '총장실 대화', holders: ['COS_PERSONAL'], nature: 'PERSONAL_MEMORY',
               observed: '추대 암시 (하겔 한 사람의 기억 — 기관 기록 아님)', notObserved: '—' }
  };

  /* G6-C HIF-4: B-045 불허 문안(B-045H) 조건 — op PE1 완료 또는 (HIF3=SILENT 그리고 HIF3-M 발생). 같은 식을 data_hif.js 가 D.hifCond.B045H 로 노출한다 */
  var B045H = { any: [{ op: 'PE1' }, { all: [{ HIF3: 'SILENT' }, { fired: 'HIF3-M' }] }] };
  var cards = {
    /* ================= A1 항쟁과 편지 (0~4주) ================= */

    /* ---------- B-001 시작 화면 ---------- */
    'B-001': {
      id: 'B-001', scene: 'OPENING', source: ['N-101'], pause: 'AP', status: 'SCENARIO_CONTENT',
      isStart: true,
      title: '쿠오바디스 — 서명한 사람은 누구인가',
      lead: [
        '벨마르 공화국. 부정선거에 맞선 시민의 항쟁으로 구정권이 무너졌다. 군은 그 사태를 수수방관했을 뿐이었다.',
        '당신은 항구도시 넬의 군수기지사령관 아론 발렉 소장으로, 항쟁 날 당신은 탄약 출고를 막았고, 오후에는 차량 마흔 대의 출고전표에 서명했었다. 이제부터 당신의 이야기이다.',
        '역사가 정해 둔 날짜에 무엇을 할지는 당신이 정할 것이다!'
      ],
      detail: [
        '본 작품은 실제 역사적 사실과 직접적인 관계가 없는 창작물로, 등장인물과 사건 및 배경은 허구로 구성하고 각색하였습니다.'
      ],
      startLabel: '시작한다',
      effects: [
        { type: 'EVENT', id: 'N-101', label: '구정권 붕괴, 과도내각' },
        { type: 'POL_ENV', note: '초기 상태: 정본 Owner 값 없음 → PROTOTYPE_ONLY 기본값(표시 전용)' }
      ]
    },

    /* ---------- B-002 신문 2건 + 내부보고 + 수첩 (같은 정지, 0주 0일) ----------
     * FB-005 최종: 승인된 사건 배경(육군본부의 경찰국 지원 지시 · 발렉은 탄약 불허/차량 40대 승인 · 차량의 실제 용도는 확정하지 않음). 문안은 승인본 그대로. */
    'B-002': {
      id: 'B-002', scene: 'N101_NEWS', source: ['N-101'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '0주 0일 (시간)',
      parts: [
        {
          kind: 'news', label: '신문 1',
          title: '시민 항쟁으로 구정권 붕괴 … 군의 부정선거 개입 의혹 조사',
          lead: [
            '【카스텐】 부정선거에 항의하며 거리로 나선 학생들과 시민들의 시위가 전국으로 확산되면서 결국 구정권이 무너졌다.',
            '항쟁 과정에서 경찰의 발포로 수많은 시민이 죽거나 다쳤다. 정권은 무너졌지만 희생자들의 유족과 학생들은 부정선거와 유혈 진압에 대한 철저한 진상 규명과 책임자 처벌을 요구하고 있다.',
            '과도내각은 지난 선거에서 군 지휘관들이 장병들의 투표에 부당하게 관여했다는 의혹도 조사하겠다고 밝혔다.',
            '선거를 앞두고 각 부대에 내려간 투표 지침에는 육군참모총장의 직인이 찍혀 있었다. 총장실은 이를 통상적인 투표 안내였다고 해명했다.'
          ]
        },
        {
          kind: 'news', label: '신문 2',
          title: '넬 시민 열한 명 희생 … 유족들 진상 규명 요구',
          lead: [
            '【넬】 계엄 기간 경찰의 발포로 시민 열한 명이 목숨을 잃은 항구도시 넬에서는 항쟁이 끝난 이후에도 희생자들을 향한 애도가 이어지고 있다.',
            '정권이 무너졌다는 소식에도 가족을 잃은 유족들의 슬픔은 가시지 않고 있다.',
            '유족회와 부두노조는 당시 발포 경위를 밝히고 책임자를 처벌해야 한다며 군과 경찰의 계엄 관련 기록을 공개할 것을 요구했다.',
            '조사단은 넬 지구에서 군의 발포는 없었던 것으로 보고 있다. 그러나 유족회와 부두노조는 군과 경찰이 각각 어떤 역할을 했으며, 군이 경찰에 어떤 지원을 제공했는지도 밝혀야 한다고 주장했다.'
          ]
        },
        {
          kind: 'internal', label: '내부보고 · 본부 동향 (사신)',
          after: ['발렉은 보고서의 마지막 문장을 읽고 희미하게 미소를 지었다. 소른다운 말이었다.'],
          from: '정보참모부 중령 소른', to: '발렉 소장',
          items: [   // 시간 문구: "모레" 금지. 0주 0일 기준 "나흘 뒤" = 0주 4일 (B-003 의 "이틀 뒤 0주 4일"과 일치)
            '각하, 넬의 유족회와 부두노조가 계엄 당시 군과 경찰의 기록을 모두 공개하라고 요구하고 있습니다.',
            '항쟁 당일 육군본부에서는 우리 기지에 탄약과 차량을 경찰국으로 보내라는 지시를 내렸습니다. 각하께서는 탄약 출고를 막으셨지만 계엄 업무에 필요한 차량 마흔 대의 출고는 승인하셨습니다. 당시 경찰은 시민들을 연행했고, 유족회는 우리 군이 경찰에 어떤 지원을 제공했는지 밝히라고 요구하고 있습니다.',
            '마렌 조사단장은 각하께서 제출하신 탄약 봉인 기록과 차량 출고전표를 가지고 있습니다. 우리가 시민에게 총을 쏘지 않았더라도, 당시 경찰에 차량을 제공한 경위에 대해서는 해명을 요구받을 수 있습니다.',
            '나흘 뒤면 지휘관 회의가 열립니다. 공식 안건은 계엄 해제와 군기 확립입니다. 다만 영관 장교들 사이에서는 총장의 퇴진을 요구해야 한다는 목소리도 나오고 있습니다. 각하께서는 어떻게 생각하시는지 묻는 이들도 있습니다.',
            '총장 부관에게 들은 바로는, 총장실에서 총장의 유임을 전제로 인사안을 준비하고 있다고 합니다.',
            '각하께서도 요 며칠 제대로 쉬지 못하셨다고 들었습니다. 부디 건강을 챙기시기를 바랍니다.'
          ]
        },
        {   // 수첩 쪽: 이 쪽이 처음 공개될 때 비로소 수첩 패널에 올라간다 (engine._recordPage)
          kind: 'notebook', label: '수첩',
          sections: [
            { title: '당면 위협', text: '군의 부정선거 개입 의혹과 항쟁 진압에 대한 책임론이 커지고 있다. 나는 탄약 출고를 막았지만 경찰에 차량을 제공했다. 계엄 기록이 공개되면 차량을 제공한 경위에 대해 해명을 요구받을 수 있다.' },
            { title: '다가오는 문제', day: 4, text: '0주 4일 지휘관 회의. 군 내부에서 총장 퇴진 요구가 나오고 있으며 장교들이 내 입장을 묻고 있다.' },
            { title: '기억할 사실', text: '탄약을 내보내지 않은 기록과 차량 출고를 승인한 기록을 모두 마렌이 이끄는 조사단에 제출했다. 총장 직인이 찍힌 투표 지침은 우리 기지에도 내려왔다.' }
          ]
        }
      ],
      feed: [{ kind: '신문', text: '시민 항쟁으로 구정권 붕괴 … 군의 부정선거 개입 의혹 조사' }, { kind: '신문', text: '넬 시민 열한 명 희생 … 유족들 진상 규명 요구' }]
    },

    /* ---------- B-003 장면 1 「편지」 (C1) ---------- */
    'B-003': {
      id: 'B-003', scene: 'SC1_HAGEL_CALL', source: ['N-102', 'N-103', 'N-104'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '0주 2일 (시간, B-002 닫힘)',
      parts: [
        {
          kind: 'scene', label: '하겔의 전화', title: '하겔의 전화',
          note: [
            '육군참모차장 하겔에게서 전화가 걸려 왔다.',
            '하겔은 발렉의 능력을 높이 평가해 온 선배 장군이었다. 다만 군의 문제를 바라보는 두 사람의 생각이 언제나 같았던 것은 아니었다.'
          ],
          dialogue: [
            { who: '하겔', text: '발렉 소장, 모레 오전 열 시에 지휘관 회의가 열리네. 계엄 해제와 군기 확립에 관한 회의야.' },
            { who: '발렉', text: '총장님의 거취에 대해서는 논의하지 않는 겁니까?' },
            { who: '하겔', text: '안건에는 없네. 그런데 자네가 총장의 퇴진을 요구할 생각이라는 이야기를 들었어.' },
            { who: '발렉', text: '부정선거에 군이 동원됐습니다. 우리 기지에도 총장님의 직인이 찍힌 투표 지침이 내려왔습니다. 누군가는 책임을 져야 하지 않겠습니까?' },
            { who: '하겔', text: '자네는 항쟁 당시 경찰에 차량 마흔 대를 내주었지. 총장의 책임을 묻겠다면 자네 역시 당시의 행동에 대해 책임을 추궁당할 수 있다는 걸 명심하게.' },
            { who: '발렉', text: '저는 탄약 출고를 막았습니다. 차량을 내준 사실도 숨기지 않았습니다. 관련 기록은 모두 조사단에 제출했습니다.' },
            { who: '하겔', text: '알고 있네. 하지만 세상 사람들이 자네의 사정을 모두 헤아려 줄 것 같은가?' },
            { who: '발렉', text: '그렇다고 아무도 군 수뇌부에 책임을 물을 수 없다면, 군이 어떻게 달라지겠습니까?' },
            { who: '하겔', text: '자네의 뜻은 알겠네. 다만 회의장에서 총장의 퇴진을 공개적으로 요구하는 것은 개인적인 건의와는 다른 문제야.' },
            { who: '하겔', text: '나는 자네처럼 능력 있는 장군이 앞으로도 군에 남아 있었으면 좋겠네. 부디 신중하게 생각하게.' },
            { who: '발렉', text: '말씀 감사합니다.' },
            { narr: '전화가 끊겼다. 발렉은 하겔의 충고가 자신을 걱정해서 나온 것인지, 군 수뇌부를 지키기 위한 것인지 쉽게 판단할 수 없었다.' }
          ],
          choice: {
            id: 'C1', prompt: '어떻게 뜻을 전달하겠는가?',
            options: [
              {
                value: 'A', label: '총장에게 직접 편지를 보낸다.', desc: '총장실에 나의 의견을 서면으로 전달한다.', hideRecord: true, record: '총장실 서류함에 편지 한 통',
                effects: [
                  { type: 'TAG', key: 'C1', value: 'A' },
                  { type: 'RC', op: 'create', id: 'RC01REF' }
                ],
                notebook: { known: ['총장에게 퇴진을 요구하는 편지를 보냈다.'], unknown: ['총장이 이미 사의를 굳혔는지는 알 수 없다.', '총장실에서 누가 편지를 읽었는지도 알 수 없다. 총장이 읽지 않았을 수도 있다.'] },
                parts: [
                  {
                    kind: 'letter', label: '편지', title: '총장에게 보낸 편지',
                    lines: [
                      '총장 각하.',
                      '지난 선거를 앞두고 각 부대에 내려간 투표 지침에는 각하의 직인이 찍혀 있었습니다. 제가 지휘하는 넬 군수기지에도 그 지침이 내려왔습니다.',
                      '지난 선거에 군이 동원된 것은 명백한 잘못입니다. 그 책임을 지고 각하께서 물러나시는 것이 군이 국민의 신뢰를 되찾는 길이라고 믿습니다.',
                      '이 글에 대한 책임은 전적으로 제게 있습니다. 다른 사람들에게 책임을 묻지 말아 주십시오.'
                    ],
                    sign: '— 넬 군수기지사령관 소장 아론 발렉'
                  },
                  { kind: 'feedback', label: '그 뒤', lines: ['편지는 총장실로 보내졌지만 답장은 오지 않았다.'] }
                ]
              },
              {
                value: 'B', label: '지휘관 회의에서 총장의 퇴진을 요구한다.', desc: '회의에 참석한 지휘관들 앞에서 나의 입장을 밝힌다.', hideRecord: true, record: '회의록과 다음 날 신문',
                effects: [
                  { type: 'TAG', key: 'C1', value: 'B' },
                  { type: 'SYS_SCHEDULE', card: 'B-003R', at: [0, 4], rank: 1 },     // 회의 당일 (0주 4일)
                  { type: 'SYS_SCHEDULE', card: 'B-003N', at: [0, 5], rank: 0 }      // 다음 날 신문 (0주 5일)
                ],
                notebook: { known: ['지휘관 회의(0주 4일)에서 총장 퇴진을 직접 건의하기로 했다.'], unknown: ['하지만 회의의 반응 역시 장담할 수 없다.'] },
                parts: [
                  { kind: 'feedback', label: '그 뒤', lines: ['지휘관 회의는 항쟁 후 0주 4일이다. 당신은 그 자리에서 일어나 총장의 퇴진을 건의하기로 한다.'] }
                ]
              }
            ]
          }
        }
      ]
    },

    /* ---------- B-003R (나) 회의 당일 0주 4일 — 지연 카드 (Layer 1 의 즉시 연출을 시간에 맞게 분리) ---------- */
    'B-003R': {
      id: 'B-003R', scene: 'SC1_MEETING', source: ['N-104'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: 'C1=B 선택 시 예약, 0주 4일',
      parts: [
        { kind: 'feedback', label: '지휘관 회의', title: '지휘관 회의', lines: ['계엄 해제와 군기 확립, 두 안건의 보고가 끝났다. 의견을 묻는 순서가 오자 발렉이 자리에서 일어난다. 회의장의 시선이 한쪽으로 모인다.', '발렉: 안건에 없는 말씀을 드리겠습니다. 지난 선거에 군이 동원됐습니다. 각 부대에 내려간 투표 지침에는 총장의 직인이 찍혀 있었고, 제 기지에도 그 지침이 왔습니다. 군이 다시 국민 앞에 서려면 그 책임을 져야 합니다. 총장께서 물러나셔야 한다고 건의합니다.', '아무도 대답하지 않는다. 앞줄의 장성들은 서류에서 눈을 들지 않는다. 뒷줄에 앉은 대령들의 펜만 움직인다.', '잠시 뒤 회의는 정회된다.'] },
        {
          kind: 'internal', label: '내부보고 · 사신', from: '정보참모부 중령 소른', to: '발렉 소장',
          items: ['각하, 오늘 회의장 이야기가 벌써 본부 복도에 돌고 있습니다.', '가장 뒷줄에서 이 이야기를 받아 적은 사람 가운데 제 동기가 네 명이라는 것을 알아주십시오.']
        }
      ],
      effects: [{ type: 'RC', op: 'create', id: 'RC01' }],     // 회의록 (보유: 공개) — 회의가 열린 날 생긴다
      notebook: { known: ['지휘관 회의에서 총장 퇴진을 직접 건의했고 회의가 정회되었다.', '뒷줄에서 받아 적은 사람 가운데 소른의 동기가 넷이다.'], unknown: ['총장이 이미 사의를 굳혔는지는 여전히 알 수 없다.'] }
    },
    'B-003N': {
      id: 'B-003N', scene: 'SC1_MEETING_NEWS', source: ['N-104'], pause: 'FD', status: 'SCENARIO_CONTENT',
      trigger: 'C1=B 선택 시 예약, 0주 5일 (회의 다음 날 신문)',
      feed: [{ kind: '신문', title: '넬 군수기지사령관, 지휘관 회의서 총장 퇴진 건의 … 회의 정회', text: '【카스텐】 계엄 해제와 군기 확립을 안건으로 열린 육군 지휘관 회의에서 넬 군수기지사령관 아론 발렉 소장이 육군참모총장의 퇴진을 건의했다. 하지만 뚜렷한 결론 없이 회의가 정회됐다.' }]
    },

    /* ---------- B-004 FD (1주 0일 고정, C1 과 무관한 절대 시점) ---------- */
    'B-004': {
      id: 'B-004', scene: 'N105_TELEGRAM', source: ['N-105'], pause: 'FD', status: 'SCENARIO_CONTENT',
      trigger: '1주 0일 (절대 시점. C1 처리 시점과 무관)',
      byTag: {
        key: 'C1',
        A: { kind: '전보', text: '발신 참모차장 하겔. 귀관에게 휴가를 권함.', after: ['발렉은 전보를 두 번 읽었다. 모처럼 쉬라는 말인데도 마음이 편하지 않았다.'] },      // H13-R2 QA05: 전보 뒤 발렉의 반응 서술(§596 후보 문안, 사용자 확인 대기). 선택·효과·시점 불변
        B: { kind: '신문', title: '총장실, 퇴진 건의에 “답변할 사안 아니다”', text: '총장실은 지난주 지휘관 회의에서 제기된 육군참모총장 퇴진 건의에 대해 “답변할 사안이 아니다”라고 밝혔다.' }
      }
    },

    /* ---------- B-005 연판장 발각 (C2) ---------- */
    'B-005': {
      id: 'B-005', scene: 'N106_ARREST', source: ['N-106', 'N-107'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '2주 1일 (시간, C1 과 독립)',
      parts: [
        {
          kind: 'internal', label: '내부보고 · 긴급', from: '정보참모부 소령(소른의 동기)', to: '발렉 소장',
          items: [
            '각하, 급히 알려 드립니다. 어젯밤 소른 중령을 포함한 영관급 장교 여덟 명이 방첩대에 연행되었습니다. 군 수뇌의 퇴진을 요구하는 연판장을 준비했다는 이유입니다. 서명자 명단은 방첩대가 가지고 있습니다. 그 명단에는 넬 수송대 할름 대위의 이름도 있습니다.',
            '방첩대는 "규율 위반 조사"라고만 밝혔습니다. 기소할지는 아직 알 수 없습니다.',
            '방첩대는 이번에 서명한 사람들만 적어 두는 것이 아니라, 이들을 위해 나서는 사람이 누구인지도 함께 적어 둔다고 합니다.'      // H13 QA21 E1 (사용자 직접 수정 HISTORY 02 §617)
          ],
          detail: [
            '연판장은 총장과 군 수뇌가 함께 물러날 것을 요구하는 내용입니다. 서명한 사람은 스물 남짓이고, 각하의 이름은 없습니다. 소른 중령은 연행되기 전에 "소장님께는 알리지 말라"고 했습니다. 그래도 알려 드리는 것이 낫다고 판단했습니다.',
            '신문에는 "육군본부 영관급 장교 여러 명 조사 중"이라는 단신이 났습니다.'
          ],
          after: ['발렉은 보고서를 다시 읽었다.', '소른이 자신 때문에 곤란해진 것은 아닌지 마음에 걸렸다.', '발렉은 한동안 보고서를 내려놓지 못했다.'],
          choice: {
            id: 'C2', prompt: '여덟 명을 위해 이름을 걸 것인가.',
            options: [
              {
                value: 'A', label: '여덟 명의 신원보증서에 개인 명의로 서명하고 참모차장에게 전화한다', record: '당신 명의의 보증서 여덟 장이 방첩대에 들어간다',
                effects: [
                  { type: 'TAG', key: 'C2', value: 'A' },
                  { type: 'RC', op: 'create', id: 'RC02' },
                  { type: 'EVENT', id: 'N-SIGNERS', label: '방첩대에 항쟁 직후 연판 서명자 명부 생성 (합법 정군운동의 기록, 할름 포함)' },
                  { type: 'SYS_SCHEDULE', card: 'B-006', at: { byTag: 'C2', A: [2, 6], B: [3, 6] }, rank: 0 }
                ],
                notebook: { known: ['여덟 명의 신원보증서에 내 이름으로 서명했다.'], unknown: ['어떻게 해서 방첩대가 이 일을 알게 되었는지는 아직 알 수 없다.'] },
                parts: [
                  { kind: 'scene', label: '통화', title: '참모차장과의 통화', sign: { doc: '신원보증서 여덟 장' }, note: [],
                    dialogue: [{ who: '발렉', text: '차장님, 방첩대에 들어간 여덟 명의 신원보증서에 제 이름으로 서명했습니다.' }, { who: '하겔', text: '(잠시 말이 없다.) 자네 이름이 그 서류에 있는 게 좋은 일인지 모르겠네. (짧은 숨) 알았네.' },
                      { who: '하겔', text: '사람은 며칠이면 풀려나겠지. 그런데 보증서는 기록에서 없어지지 않네. 그걸 알고 한 일이겠지.' }, { who: '발렉', text: '예.' }] }      // H13 QA21 E2 (사용자 직접 수정 HISTORY 02 §618)
                ]
              },
              {
                value: 'B', label: '관여하지 않는다', record: '없음',
                effects: [
                  { type: 'TAG', key: 'C2', value: 'B' },
                  { type: 'EVENT', id: 'N-SIGNERS', label: '방첩대에 항쟁 직후 연판 서명자 명부 생성 (합법 정군운동의 기록, 할름 포함)' },
                  { type: 'SYS_SCHEDULE', card: 'B-006', at: { byTag: 'C2', A: [2, 6], B: [3, 6] }, rank: 0 }
                ],
                notebook: { known: ['여덟 명의 일에 관여하지 않았다.'], unknown: ['어떻게 해서 방첩대가 이 일을 알게 되었는지는 아직 알 수 없다.'] },
                parts: [
                  { kind: 'feedback', label: '그 뒤', lines: ['당신은 이 일에 관여하지 않는다. 방첩대에도, 참모차장에게도 연락하지 않는다.'] }
                ]
              }
            ]
          }
        }
      ],
      feed: [{ kind: '신문', text: '육군본부 영관급 장교 여러 명 조사 중' }]
    },

    /* ---------- B-006 석방 (+ 세력기반 개방, T-SB) ---------- */
    'B-006': {
      id: 'B-006', scene: 'N108_RELEASE', source: ['N-108'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: 'C2 선택 시 예약: (가) 2주 6일 / (나) 3주 6일',
      parts: [
        { kind: 'scene', label: '석방', title: '여덟 장교의 석방', when: { C2: 'A' },
          note: ['여덟 명은 며칠간의 조사를 마치고 견책 처분을 받은 뒤 풀려났다. 그날 저녁 소른이 기지 관사로 전화를 걸었다.'],
          dialogue: [
            { who: '소른', text: '각하, 소른입니다. 오늘 풀려났습니다.' },
            { who: '발렉', text: '몸은 괜찮나?' },
            { who: '소른', text: '괜찮습니다. 걱정을 끼쳐 드려 죄송합니다.' },
            { who: '발렉', text: '무사히 나왔으면 됐네.' },
            { who: '소른', text: '각하께서 저희 때문에 곤란해지시는 것은 바라지 않았습니다.' },
            { who: '발렉', text: '자네가 나를 걱정할 처지는 아닌 것 같군. 며칠은 아무 생각 말고 푹 쉬게.' },
            { narr: '전화기 너머로 소른의 작은 웃음소리가 들렸다.' },
            { who: '소른', text: '감사합니다, 각하. 잊지 않겠습니다.' }
          ] },
        { kind: 'scene', label: '석방', title: '여덟 장교의 석방', when: { C2: 'B' },
          note: ['여덟 명은 열흘 넘게 조사를 받고 견책 처분을 받은 뒤 풀려났다. 소른에게서는 아무 소식도 없었다. 넬 수송대의 할름 대위만 짧은 인사 편지를 보내왔을 뿐이었다.', '발렉은 소른에게서 연락이 오지 않는 것이 마음에 걸렸다.', '소른이 자신을 원망하고 있는 것인지, 아니면 더 이상 폐를 끼치고 싶지 않은 것인지 알 수 없었다.', '발렉 역시 먼저 전화를 걸지는 못했다.'], dialogue: [] },
        { kind: 'letter', label: '편지', title: '할름 대위의 인사', when: { C2: 'B' },
          lines: ['사령관님께.', '사령관님 이름은 명단에 없었습니다. 그게 맞다고 생각합니다.'], sign: '— 넬 수송대 중대장 할름 대위' }
      ],
      effects: [
        { type: 'TAG', key: 'SORN_TRUST_BASIS', copy: 'C2' },            // 소른 신뢰 원인 자료 (C2)
        { type: 'SYS_PANEL', panel: 'sb', ops: ['SB_YOUNG', 'SB_HAGEL'] }
      ],
      notebook: { known: ['세력기반 패널이 열렸다. 결의 이전 젊은 장교 인맥 유지와 하겔과의 사적 관계 유지가 가능해졌다.', '풀려난 장교들은 견책을 받은 채 각자의 부대로 돌아갔다. 그들과 계속 연락할지는 내가 정할 일이다.'], unknown: ['하겔에게 어디까지 속을 보일 수 있을지는 아직 알 수 없다.'] },   // B1: H13-NG01 (사용자 승인 2026-12-11)
      then: 'T-SB'
    },
    'T-SB': {
      id: 'T-SB', scene: 'TUTORIAL_SB', pause: 'AP', status: 'SCENARIO_CONTENT', tutorial: true, closeLabel: '확인',
      parts: [{
        kind: 'tutorial', label: '안내 · 세력기반', title: '세력기반',
        lines: [
          '이제부터 세력기반 패널을 이용할 수 있습니다.',
          '세력기반 패널에서는 현재 인물 및 세력과의 관계를 확인할 수 있습니다.',
          '각 항목에는 필요한 영향력과 소요 시간이 표시됩니다. 항목의 효과는 완료된 이후에 반영됩니다.',
          '영향력은 시간이 흐르거나 뉴스 피드의 기회를 이용하면 획득할 수 있습니다.'
        ],
        devNote: '시연 안내(Layer 3-A): 공작 착수·진행·완료와 영향력 사용이 구현되어 있습니다. 비용·기간·효과 수치는 시연용입니다.'
      }]
    },

    /* ---------- B-007 FD (4주) ---------- */
    'B-007': {
      id: 'B-007', scene: 'N109_RESIGN', source: ['N-109'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '4주 0일',
      feed: [{ kind: '신문', title: '총장 크란 사의 … 오텐 대장 총장 대리',
               text: '【카스텐】 육군참모총장 크란 대장이 사의를 밝혔다. 총장의 직무는 당분간 오텐 대장이 대리한다. 크란 총장은 지난 선거 때 각 부대에 내려간 투표 지침에 직인이 찍혀 있던 일로 책임론의 중심에 서 왔다. 군 안팎에서는 과도내각의 판단과 여론, 군 내부의 요구가 겹친 결과로 보고 있다. 육군본부는 "개인 사유"라고만 밝혔고, 사의를 굳힌 결정적 이유는 알려지지 않았다.' }],
      effects: [{ type: 'EVENT', id: 'N-109', label: '군 최고사령부 수장 교체 (크란 → 오텐 대리)' }]
    },

    /* ================= A2 헌정 복구와 좌천 (5~19주) ================= */
    'B-008': {
      id: 'B-008', scene: 'N201_CONST', source: ['N-201'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '7주 0일',
      feed: [{ kind: '신문', title: '개헌안 통과 … 의원내각제로', text: '【카스텐】 정부 형태를 의원내각제로 바꾸는 개헌안이 통과됐다. 새 헌법에서 대통령은 의회가 선출하고, 행정은 총리가 맡는다. 새 헌법에 따른 총선은 여섯 주 뒤 치러질 예정이다.' }],
      effects: [{ type: 'EVENT', id: 'N-201', label: '개헌 (의원내각제)' }, { type: 'POL_ENV', note: '민간정부 정당성 관련 상태: 정본 Owner (프로토타입: 표시만)' }]
    },

    'B-009': {
      id: 'B-009', scene: 'N202_TRANSFER', source: ['N-202'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '10주 0일 (필요: B-007)',
      closeLabel: '부임한다',
      parts: [{
        kind: 'order', label: '명령지', title: '인사 명령', seal: true,
        lead: [
          '소장 아론 발렉',
          '넬 군수기지사령관 겸 넬 지구 계엄사무소장의 직을 면하고 서부 관구사령관에 보함',
          '총장 대리 오텐 · 참모차장 하겔'
        ],
        detail: [
          { when: { C1: 'A' }, text: '소른의 편지: "본부에서는 정기 인사라고 합니다. 하지만 저는 그렇게 생각하지 않습니다. 다들 입 밖에 내지 않을 뿐이지요. 새로운 근무지에서도 부디 건강하십시오. 다시 뵐 날이 있기를 바랍니다. 소른 올림."' },
          { when: { C1: 'B' }, text: '신문 한 줄: “지휘관 회의서 발언한 장성, 변방 관구로 전보”' },
          { when: { C1: 'B' }, text: '소른의 편지: "각하, 새로운 근무지에서도 부디 건강하십시오. 다시 뵐 날이 있기를 바랍니다. 소른 올림."' }
        ],
        after: [      // H13-R2 QA10: 승인 원고 [공통 장면] — 문장·순서 그대로, 접힌 상세가 아니라 본문에 보인다
          '발렉은 편지를 접어 서랍에 넣었다.',
          '넬을 떠나게 되었다는 사실이 그제야 실감 났다.',
          '넬의 할름 대위는 수송대에 남는다.'
        ]
      }],
      feed: [{ kind: '신문', text: '지휘관 회의서 발언한 장성, 변방 관구로 전보', when: { C1: 'B' } }],
      effects: [
        { type: 'DEPLOY', set: { location: 'WEST_DISTRICT' } },
        { type: 'EVENT', id: 'N-202', label: '서부 관구사령관 부임 (넬 권한 상실)' }
      ],
      notebook: { known: ['서부 관구사령관으로 전보되었다.'], unknown: ['이런 발령을 지시한 것은 누구지?'] }
    },

    'B-010': {
      id: 'B-010', scene: 'N201_ELECTION', source: ['N-201'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '13주 0일',
      feed: [{ kind: '신문', title: '총선, 구 야당 압승', text: '【카스텐】 새 헌법에 따른 첫 총선에서 구 야당이 압승했다. 새 의회는 다음 달 대통령을 선출한다. 이번 개표에서는 군 부재자 투표가 일반 투표와 따로 관리되지 않았다.' }]
    },

    'B-011': {
      id: 'B-011', scene: 'N203_PRESIDENT', source: ['N-203'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '16주 0일',
      feed: [{ kind: '신문', title: '의회, 뇌른 대통령 선출 … 첫 총리 지명안 부결',
               text: '【카스텐】 의회가 뇌른을 대통령으로 선출했다. 그러나 이어 표결에 부친 첫 총리 지명안은 여당 두 계파의 표가 갈리면서 부결됐다. 의회는 사흘 뒤 세베린을 총리로 하는 새 지명안을 표결한다. 뇌른 대통령은 군 인사에 관해 아직 입장을 밝히지 않았다.' }],
      effects: [
        { type: 'EVENT', id: 'N-203', label: '국가원수 Actor 활성 (뇌른 대통령)' },
        { type: 'SYS_PANEL', panel: 'sb', ops: ['SB_HEAD'] }      // 개방하되 NOT_IN_THIS_SLICE 로 비활성 표시
      ]
    },

    'B-012': {
      id: 'B-012', scene: 'N204_CABINET', source: ['N-204'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '17주 0일',
      parts: [{
        kind: 'news', label: '신문',
        title: '세베린 내각 출범 … 총리, 군 책임자 정리·병력 조정 약속',
        lead: ['【카스텐】 의회 인준을 받은 세베린 총리가 내각을 출범시켰다. 세베린 총리는 취임 연설에서 지난 선거에 관여한 군 책임자를 정리하고 병력 규모를 조정하겠다고 약속했다. 넬 조사단장이던 유스트 마렌은 국방부 정무차관에 임명됐다.'],
        detail: ['총리는 "군의 일은 절차대로 진행할 뿐"이라고 말했다. 장성 인사 심사는 의회 국방위원회가 맡을 예정이다.']
      }],
      feed: [{ kind: '신문', text: '세베린 내각 출범 … 총리, 군 책임자 정리·병력 조정 약속' }],
      effects: [
        { type: 'EVENT', id: 'N-204', label: '세베린 내각 출범, 마렌 국방부 정무차관' },
        { type: 'SYS_PANEL', panel: 'pe', ops: ['PE1'] }
      ],
      notebook: { known: ['장성 인사 심사는 의회 국방위원회가 맡는다.', '넬에서 내 기록을 받아 간 마렌이 국방부 정무차관이 되었다.', '정치환경 패널이 열렸다.', '정부가 약속한 군 책임자 정리가 말에 그친다면, 누군가는 그 약속을 공개적으로 다시 물어야 한다.'], unknown: ['정부가 군 인사를 어디까지 단행할지는 아직 알 수 없다.'] },   // B2: H13-NG01 (사용자 승인 2026-12-11)
      then: 'T-PE'
    },
    'T-PE': {
      id: 'T-PE', scene: 'TUTORIAL_PE', pause: 'AP', status: 'SCENARIO_CONTENT', tutorial: true,
      parts: [{
        kind: 'tutorial', label: '안내 · 정치환경', title: '정치환경',
        lines: [
          '이제부터 정치환경 패널을 이용할 수 있습니다.',
          '정치환경은 사회적 여론과 정부의 정치적 상황을 나타냅니다. 패널에서 현재 상태를 확인할 수 있습니다.',
          '정치환경은 게임 내 사건에 따라 변화합니다.',
          '각 항목의 상세 효과는 해당 항목의 설명에서 확인할 수 있습니다.'
        ],
        devNote: '시연 안내(Layer 3-A): 공작 착수·완료가 구현되어 있습니다. 쟁점 갈아타기 비용은 Layer 3-B 이후입니다.'
      }]
    },

    'B-013': {
      id: 'B-013', scene: 'N205_BARN_CALL', source: ['N-205'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '18주 0일 (필요: B-012)',
      closeLabel: '할름 대위를 본부 수송과에 천거한다',      // 선택이 아닌 진행 버튼 (이 슬라이스에서 고정)
      parts: [{
        kind: 'scene', label: '장면', title: '총장 집무실',
        note: ['육군본부, 새 총장 바른 대장의 집무실. 창밖으로 국방부 청사가 보인다. 서부 관구에서 불려 올라온 발렉이 책상 앞에 선다.'],
        dialogue: [
          { who: '바른', text: '관구에서 여덟 주면 충분히 쉬었네. 본부 작전참모부장 자리가 비었어. 정군을 하려면 본부에 정군을 아는 사람이 있어야지.' },   // 시간 문구 정리 3): "두 달 반" → "여덟 주"
          { who: '발렉', text: '정부가 총장께 무엇을 약속받았는지 여쭤도 되겠습니까.' },
          { who: '바른', text: '묻지 말게. 나도 다 듣지 못했으니. (잠시) 넬에서 데려오고 싶은 사람이 있으면 천거하게. 발령은 인사 계통을 통해서 하도록 하겠네.' },
          { narr: '발렉은 넬에서 함께 근무했던 할름 대위를 떠올렸다.' },
          { narr: '할름은 자신의 의견을 숨기지 않는 장교였다. 때로는 상관인 발렉에게도 이견을 밝혔지만, 맡은 일에는 성실했다.' },
          { narr: '발렉은 그런 장교가 군에 더 많이 필요하다고 생각했다.' }
        ]
      }],
      effects: [
        { type: 'DEPLOY', set: { location: 'CAPITAL_HQ' } },
        { type: 'EVENT', id: 'N-205', label: '본부 작전참모부장 부임, 할름 본부 수송과 발령' }
      ],
      notebook: { known: ['본부 작전참모부장이 되었다. 장교를 발령할 권한은 없고 천거할 수 있을 뿐이다.'], unknown: ['바른이 정부에 한 약속은 알 수 없었다.'] }
    },

    'B-014': {
      id: 'B-014', scene: 'N206_HOLT', source: ['N-206'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '18주 0일',
      feed: [{ kind: '신문', title: '연방 고문단 홀트 퇴역 대장, 대규모 장교 숙정에 우려',
               text: '【카스텐】 연방 고문단의 홀트 퇴역 대장은 “장교단을 대규모로 정리하면 군의 전력이 약해진다”고 공개적으로 밝혔다. 합참의장 오텐 대장은 기자들에게 "경청할 만한 의견"이라고 답했지만 연방 정부는 공식 입장을 내지 않았다.' }],
      effects: [{ type: 'EVENT', id: 'N-206', label: '외국 후원국의 공개 입장 (홀트 발언)' }]
    },

    'B-015': {
      id: 'B-015', scene: 'N207_NINE', source: ['N-207'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '19주 0일',
      feed: [{ kind: '신문', title: '국방위 심사로 장성 아홉 예편 … 정부 "추가 숙정은 하지 않는다"',
               text: '【카스텐】 의회 국방위원회 심사를 거쳐 장성 아홉 명이 예편됐다. 명단에는 선거 당시 군단장 셋과 전 총장의 측근 둘이 포함됐다. 전 총장 크란은 이미 퇴역했다. 정부는 추가 숙정은 없다고 밝혔지만, 명단에 오르지 않은 인사들을 두고 군 안팎에서는 여러 해석이 나오고 있다.' }],
      opportunity: { label: '장교 동기들과 이번 인사에 대해 의견을 나눈다.', note: '군 내부의 인맥을 유지하며 장교들의 반응을 살핀다.' },
      effects: [{ type: 'EVENT', id: 'N-207', label: '정군 부분 이행·중단 (장성 아홉 예편)' }]
    },

    'B-016': {
      id: 'B-016', scene: 'N208A_CUTS', source: ['N-208A'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '19주 0일',
      feed: [{ kind: '신문', title: '국방부 감군안 … "병력 대폭 감축 검토"',
               text: '【카스텐】 국방부가 대규모 감군안을 검토하고 있다. 국방부는 감군 대상과 시기는 국방위에서 정한다고 밝혔다. "장성 정원도 예외가 아니다"라는 소문에 대해 국방부 관계자는 "검토 중인 안이 여럿"이라고만 답했다. 장성 정원 조항이 최종안에 포함될지는 정해지지 않았다.' }],
      opportunity: { label: '감군 대상 부대의 참모들과 의견을 나눈다.', note: '감군안에 대한 해당 부대의 반응과 사정을 듣는다.' },
      effects: [
        { type: 'EVENT', id: 'N-208A', label: '감군안 보도' },
        { type: 'SYS_PANEL', panel: 'pe', ops: ['PE3'] }
      ],
      notebook: { known: ['감군의 파도는 장성에게도 닥쳐 올 수 있다.', '정치환경 패널에 「감군·처우 불만 공론화」가 열렸다.'], unknown: ['장성 정원 조항이 확정될지는 아무도 모른다.'] }
    },

    /* ================= A3 면담 거절과 결의의 밤 (20~24주) ================= */

    /* ---------- B-017 장면 2 「회신문」·결의의 밤 (C3, C4) ---------- */
    'B-017': {
      id: 'B-017', scene: 'SC2_REPLY_NIGHT', source: ['N-301', 'N-302', 'N-303', 'N-304'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '20주 2일 (시간, 필요: B-015)',
      parts: [
        {
          kind: 'scene', label: '장면 · 지금의 자리', title: '회신문과 결의의 밤',
          note: [
            '새 정부가 출범하면서 군 내부에서는 본격적인 개혁이 이루어질 것이라는 기대가 높았다.',
            '그러나 정부가 장성 아홉 명을 예편시키고 추가 숙정은 없다고 발표하자, 군의 개혁을 요구해 온 젊은 장교들 사이에서는 불만이 터져 나왔다. 여기에 감군안 검토 소식까지 전해지면서 자신들의 앞날을 걱정하는 장교들도 늘어났다.',
            '오늘 소른을 비롯한 열한 명의 장교는 군 개혁과 감군 문제에 관한 의견을 전달하기 위해 국방부 장관에게 면담을 신청했다.'
          ],
          dialogue: []
        },
        {
          kind: 'internal', label: '내부보고 · 국방부 정무차관 회신문', from: '국방부 정무차관 유스트 마렌', to: '육군 중령 소른 외 10인',
          items: [
            '육군 중령 소른 외 10인 귀하.',
            '귀관들의 면담 신청은 접수하지 않겠습니다. 현역 장교 여럿이 지휘계통을 거치지 않고 장관에게 인사 문제를 집단으로 요구하는 것은 군인복무규율에 어긋납니다.',
            '귀관들이 제기하려는 사항은 총장을 경유한 서면 건의로 내십시오. 제가 직접 검토하고 서면으로 답하겠습니다.',
            '덧붙입니다. 정부는 지난주 장성 아홉 명을 예편시켰습니다. 그 명단을 정한 것은 장교들의 연판장이 아니라 의회 국방위원회의 심사였습니다. 앞으로도 그럴 것입니다.',   // 시간 문구 정리 3): "지난달" → "지난주"
            '국방부 정무차관 유스트 마렌'
          ]
        },
        {
          kind: 'scene', label: '장면', title: '그날 밤, 레스토랑 2층',
          note: ['할름 외 11명. 상은 차려져 있지만 아무도 젓가락을 들지 않는다. 소른이 회신문을 상 위에 내려놓는다.'],
dialogue: [
            { who: '소른', when: { C1: 'A' }, text: '넉 달 전에는 각하께서 편지를 쓰셨고, 우리는 연판장을 썼지. 오늘은 면담 신청서를 냈고. 그런데 이번에도 서면으로 건의하라는군. 대체 언제까지 이렇게 해야 하는 건가?' },
            { who: '소른', when: { C1: 'B' }, text: '넉 달 전에는 각하께서 회의장에서 말씀하셨고, 우리는 연판장을 썼지. 오늘은 면담 신청서를 냈고. 그런데 이번에도 서면으로 건의하라는군. 대체 언제까지 이렇게 해야 하는 건가?' },
            { who: '할름', text: '서면 건의를 내라지 않습니까. 답을 해주겠다고요.' },
            { who: '소른', text: '(비웃으며) 그래봤자 뻔하지. 군의 안정을 위해 받아들일 수 없다는 답이나 돌아오겠지.' },
            { who: '할름', text: '실제로 그런 답변을 받고 나서 이야기해도 늦지 않습니다.' },
            { who: '베크', text: '자네는 아직 정부를 믿나? 부정선거에 앞장섰던 장성들 중 상당수가 여전히 자리를 지키고 있어. 그런데 이제는 감군까지 하겠다니, 우리 같은 장교들의 앞날은 어떻게 되겠나?' },
            { who: '베크', text: '나도 군복을 입고 평생을 살고 싶었네. 부끄럽지 않은 군인이 되고 싶었다고. 그런데 요즘은 내가 무엇을 위해 군에 남아 있는지 모르겠어.' },
            { narr: '베크는 자신의 술잔을 내려다보았다.' },
            { who: '할름', text: '그렇다고 정부가 하는 일이 모두 잘못됐다고 할 수는 없지 않습니까?' },
            { who: '소른', text: '할름, 자네는 이번 정부가 정말로 군을 개혁할 의지가 있다고 생각하나?' },
            { who: '할름', text: '적어도 저는 아직 그렇게 믿고 싶습니다.' },
            { narr: '소른은 대답하지 않았다. 베크는 못마땅한 표정으로 술잔을 내려놓았다.' },
            { narr: '소른의 연락을 받고 발렉이 레스토랑에 도착했다. 소른은 자리에서 일어나 발렉을 맞이하고 차관의 회신문을 건넸다.', when: { C2: 'A' } },
            { who: '소른', when: { C2: 'A' }, text: '오랜만에 뵙습니다, 각하. 그동안 건강하셨습니까?' },
            { who: '발렉', when: { C2: 'A' }, text: '나는 잘 지내네. 자네는 얼굴이 많이 상했군.' },
            { who: '소른', when: { C2: 'A' }, text: '요즘은 마음 편히 지낼 날이 별로 없습니다.' },
            { narr: '발렉은 소른의 어깨를 가볍게 두드렸다.', when: { C2: 'A' } },
            { narr: '베크의 연락을 받고 발렉이 레스토랑에 도착했다. 다른 장교들이 자리에서 일어났지만, 소른은 잠시 머뭇거리다 뒤늦게 일어났다.', when: { C2: 'B' } },
            { who: '발렉', when: { C2: 'B' }, text: '오랜만이군, 소른. 그동안 잘 지냈나?' },
            { who: '소른', when: { C2: 'B' }, text: '예, 각하. 덕분에 잘 지냈습니다.' },
            { narr: '발렉은 무언가 더 말을 건네려 했으나 소른은 이미 자리에 앉아 있었다.', when: { C2: 'B' } },
            { narr: '발렉은 자리에 앉아 차관의 회신문을 읽었다.' },
            { who: '발렉', text: '마렌 차관은 넬에서 조사단장을 맡았던 사람이네. 내가 겪어 본 바로는 꽤 원칙적인 사람이야. 자네들의 의견을 무시할 사람은 아닐 걸세.' },
            { who: '소른', text: '각하께서는 아직 정부에 기대를 걸고 계시는군요.' },
            { who: '발렉', text: '적어도 이전 정부와는 달라야 하지 않겠나.' },
            { who: '베크', text: '저희도 그렇게 생각했습니다. 처음에는 말입니다.' },
            { narr: '베크가 씁쓸한 표정으로 술잔을 비웠다.' },
            { who: '소른', text: '저희가 바랐던 건 이런 군대가 아니었습니다. 부정선거에 협력했던 사람들은 여전히 높은 자리에 앉아 있고, 정작 군을 바꾸자고 했던 사람들은 징계를 받았습니다.' },
            { who: '발렉', text: '자네들이 실망한 건 이해하네. 하지만 정부가 들어선 지 얼마나 됐다고 벌써 모든 것을 단정하는 건가?' },
            { who: '소른', text: '각하, 저희도 처음에는 기다리면 달라질 거라고 생각했습니다. 그런데 이제는 무엇을 믿고 기다려야 할지 모르겠습니다.' },
            { who: '발렉', text: '소른, 자네가 군을 얼마나 아끼는지 나는 알고 있네. 그래서 더 걱정되는 걸세.' },
            { who: '소른', text: '저도 각하께서 어떤 분인지 잘 알고 있습니다. 하지만 요즘은 제가 믿어 왔던 것들이 하나씩 무너지는 기분입니다.' },
            { who: '발렉', text: '실망했다고 해서 우리가 처음에 옳다고 믿었던 것까지 버려서는 안 되네.' },
            { narr: '소른은 아무 말 없이 고개를 숙였다.' },
            { narr: '발렉은 회신문을 다시 내려다보았다. 젊은 장교들의 불만이 자신이 생각했던 것보다 훨씬 깊다는 것을 느꼈다.' },
            { who: '소른', text: '각하, 저희는 각하를 믿습니다. 지난날 군의 잘못을 바로잡아야 한다고 말씀하셨던 분도 각하셨습니다.' },
            { who: '발렉', text: '자네들은 내게 무엇을 바라는 건가?' },
            { who: '소른', text: '저희와 뜻을 함께해 주십시오.' },
            { who: '발렉', text: '그 말에 따르는 책임이 얼마나 무거운지 알고 있나?' },
            { who: '소른', text: '알고 있습니다.' },
            { narr: '발렉은 장교들의 얼굴을 하나씩 살폈다. 그들의 눈에는 기대와 불안이 뒤섞여 있었다. 이제 그는 자신의 입장을 분명히 밝혀야 했다.' }
          ],
          choice: {
            id: 'C3', prompt: '젊은 장교들은 당신에게 자신들과 뜻을 함께할 것을 요청했다. 이들의 제안을 받아들일 것인가? 받아들인다면 어느 정도의 책임을 맡을 것인가?',
            info: { known: ['천거서를 쓰는 것은 당신의 평범한 직무다.', '발령은 여섯 주 뒤 정기 인사.'], unknown: ['방첩대가 이 모임을 아는지', '인사 계통이 천거를 받아들일지'] },
            options: [
              {
                value: 'A', label: '지도자로서 모든 책임을 맡는다.', hideRecord: true, record: '당신 명의 천거서 여섯 장, 날짜는 면담 신청 이튿날',
                effects: [
                  { type: 'TAG', key: 'C3', value: 'A' },
                  { type: 'RC', op: 'create', id: 'RC03a' },
                  { type: 'EVENT', id: 'N-408', label: '26주 정기 인사 예약 (수용은 OWNER_OPEN-R16, 대역 G3=수용)', status: 'RESERVED', week: 26 },
                  { type: 'ACTUAL', action: 'ILLEGAL_RESOLUTION', note: '장교 집단의 비합법 결의 (노출압력 Owner 입력). 이 모임 자체는 어떤 기관도 관측하지 않는다' }
                ],
                parts: [{
                  kind: 'feedback', label: '연출 · 그 뒤', detailLabel: '선택의 부담 보기', sign: { ord: '두 번째 서명', doc: '천거서 여섯 장' },      // S01-SIGNATURE-IMPACT-01 R1 (문구 문학 검수 대기)
                  lines: ['발렉이 천거서 여섯 장에 서명했다. 열한 명 가운데 여섯 명이었다. 소른과 베크는 본부에 남았으니 자기 직무 안의 평범한 서류가 처음으로 합법이 아닌 목적에 쓰인 것이다.'],
                  detail: [
                    '당신은 이제 장교들의 불만을 들어주는 선배가 아니라 이들을 대표하는 지도자가 되었다.',
                    '앞으로 이들의 행동에 대한 책임에서 자유로울 수 없으며, 정부와 군 수뇌부의 신뢰를 잃을 수도 있다.',
                    '장교들의 기대에 부응하는 것과 군인으로서의 본분을 지키는 것 사이에서 어려운 선택을 마주하게 될 것이다.'
                  ]
                }]
              },
              {
                value: 'B', label: '동등한 구성원으로 참여한다.', hideRecord: true, record: '여섯 장의 개인 청원서, 같은 주에',
                effects: [
                  { type: 'TAG', key: 'C3', value: 'B' },
                  { type: 'RC', op: 'create', id: 'RC03b' },
                  { type: 'EVENT', id: 'N-408', label: '26주 정기 인사 예약 (수용은 OWNER_OPEN-R16, 대역 G3=수용)', status: 'RESERVED', week: 26 },
                  { type: 'ACTUAL', action: 'ILLEGAL_RESOLUTION', note: '장교 집단의 비합법 결의 (노출압력 Owner 입력). 이 모임 자체는 어떤 기관도 관측하지 않는다' }
                ],
                parts: [{ kind: 'feedback', label: '연출 · 그 뒤', sign: { ord: '두 번째 서명', doc: '서약서' }, lines: ['발렉: 자네들과 뜻을 함께하겠네. 하지만 나 혼자 모든 것을 결정하지는 않을 걸세. 우리 모두가 함께 의논하고 책임을 져야 하네.', '소른은 고개를 끄덕였다. 발렉은 다른 장교들과 함께 서약서에 자신의 이름을 적었다.', '그날 밤, 발렉은 공동 지도부의 일원이 되었다.'] }]
              },
              {
                value: 'C', label: '제안을 받아들이지 않는다.', hideRecord: true, record: '없음',
                disabled: true, reason: '이 이야기에서는 고를 수 없는 선택입니다.'      // CORE-FUN-01 N2-I (§268 D4): 개발 진행 문구 대신 고를 수 없다는 사실만 정직하게
              }
            ]
          }
        },
        {
          kind: 'scene', label: '장면 — 할름의 반대', title: '문 앞, 할름',
          note: [],
dialogue: [
            { narr: '한동안 말없이 앉아 있던 할름이 자리에서 일어나 모자를 집어 들었다.' },
            { who: '할름', text: '각하, 군이 달라져야 한다는 제 생각에는 변함이 없습니다. 하지만 군이 정치에 개입하는 것에는 동의할 수 없습니다.' },
            { who: '베크', text: '자네는 이대로 정부가 하는 일만 지켜보겠다는 건가?' },
            { who: '할름', text: '잘못된 일이 있다면 정당한 절차를 통해 바로잡아야 한다고 생각합니다. 지난 항쟁에서 시민들이 목숨을 걸고 싸운 이유도 그것 아니겠습니까?' },
            { narr: '베크의 표정이 굳어졌다.' },
            { who: '소른', text: '할름, 각하께서도 함께하시기로 했네. 그래도 생각을 바꿀 마음이 없나?' },
            { who: '할름', text: '죄송합니다, 각하. 저는 여기까지인 것 같습니다.' },
            { who: '할름', text: '각하께서 저를 본부로 불러 주신 일은 늘 감사하게 생각하고 있습니다. 각하를 존경하는 마음도 변하지 않았습니다.' },
            { narr: '할름은 잠시 말을 멈추었다.' },
            { who: '할름', text: '하지만 존경하는 분의 뜻이라고 해서 모든 일에 동의할 수는 없습니다.' },
            { narr: '할름은 발렉을 향해 경례했다.' }
          ],
          choice: {
            id: 'C4', prompt: '할름은 당신과 다른 길을 선택했다. 그의 뜻을 어떻게 받아들이겠는가?',
            info: { known: ['할름의 이름은 방첩대가 가진 연판장 서명자 명단에 있다.', '전출 요청은 당신 명의의 서류로 인사 계통에 남는다.'], unknown: ['할름이 이 밤의 일을 누구에게, 어떻게 말할지'] },   // H13-NG01 A2 (사용자 승인 2026-12-11)
            options: [
              {
                value: 'A', label: '할름의 뜻을 존중하고 돌려보낸다.', hideRecord: true, record: '없음',
                effects: [{ type: 'TAG', key: 'C4', value: 'A' }],
                parts: [{ kind: 'feedback', label: '연출 · 그 뒤', lines: ['발렉: 알겠네. 자네의 뜻도 존중하겠네.', '할름: 감사합니다, 각하.', '할름이 방을 나섰다. 장교들 사이에 무거운 침묵이 흘렀다.', '발렉은 할름이 떠난 자리를 바라보았다.', '자신이 높이 평가했던 할름의 소신이 오늘만큼은 마음을 무겁게 했다.'] }]
              },
              { value: 'B', label: '인사 계통에 할름의 전출을 요청한다.', hideRecord: true, record: '당신 명의 전출 요청서',
                effects: [{ type: 'TAG', key: 'C4', value: 'B' }],
                notebook: { known: ['할름의 전출을 인사 계통에 요청했다.'], unknown: [] },
                parts: [{ kind: 'scene', label: '그 뒤', title: '닫히는 문', note: [],
                  dialogue: [
                    { who: '발렉', text: '할름, 잠깐 서게.' },
                    { who: '발렉', text: '자네를 본부에 두고 있으면 자네까지 같은 눈으로 보일 걸세. 인사 계통에 전출을 요청하겠네. 앞길에 흠이 되지 않을 자리로 알아보지.' },
                    { who: '할름', text: '……제가 불편해지신 것은 아닙니까, 각하.' },
                    { who: '발렉', text: '그렇게 들렸다면 내 말이 서툴렀네.' },
                    { narr: '할름은 한동안 대답하지 않았지만 지켜주겠다는 말인지 내보내겠다는 말인지 가늠하는 듯했다.' },
                    { who: '할름', text: '명령이시라면 따르겠습니다.' },
                    { who: '발렉', text: '명령이 아닐세. 부탁이지.' },
                    { who: '할름', text: '제게는 같은 말씀입니다.' },
                    { narr: '할름은 다시 한번 경례하고 문을 닫았다. 문틈으로 복도의 불빛이 한 줄 들어왔다가 사라졌다.' },
                    { narr: '발렉은 방금 한 말이 어느 쪽으로 들렸을지 생각했다. 지켜 주려는 말이었다고 스스로에게 말해 보았지만, 확신은 서지 않았다.' }
                  ] }] },
              { value: 'C', label: '정식 절차를 통해 군 개혁을 건의하겠다고 약속한다.', hideRecord: true, record: '(이행 시) 서면 건의서',
                effects: [{ type: 'TAG', key: 'C4', value: 'C' }],
                notebook: { known: ['할름에게 정식 절차를 통한 군 개혁 건의를 약속했다.'], unknown: [] },
                parts: [{ kind: 'scene', label: '그 뒤', title: '문 앞의 약속', note: [],
                  dialogue: [
                    { who: '발렉', text: '자네 말이 틀리지 않네. 군이 바뀌어야 한다면, 절차를 통해 바뀌어야 하지.' },
                    { who: '할름', text: '각하께서도 그렇게 생각하십니까. 그렇다면 오늘 이 자리는……' },
                    { who: '발렉', text: '오늘 밤의 일과는 별개로, 건의서를 쓰겠네. 총장을 경유해서, 내 이름을 걸고.' },
                    { who: '소른', text: '각하, 말씀은 옳습니다만 그 서류가 어디서 멈출지는 여기 있는 사람 모두가 압니다.' },
                    { who: '발렉', text: '멈추더라도 올려는 보내야 하네. 올리지도 않고 불평만 해서는 안 되지.' },
                    { who: '할름', text: '약속하신 겁니다, 각하.' },
                    { who: '발렉', text: '그래. 기억해 두게.' },
                    { narr: '할름은 경례하고 방을 나섰다. 이번에는 조금 오래 발렉을 바라보았다.' },
                    { narr: '발렉은 방금 한 약속을 되짚어 보았다. 지킬 수 있을지는 알 수 없었다. 다만 입 밖에 낸 이상 가볍게 여기지는 않을 생각이었다.' }
                  ] }] }
            ]
          }
        }
      ],
      notebook: {
        known: ['국방부 정무차관 마렌은 장교들의 면담 요청을 거절하고 정식 서면 건의를 권했다.', '할름은 군 개혁에는 찬성하지만 군의 정치 개입에는 반대한다.', '감군안의 장성 감축 조항은 아직 확정되지 않았다.'],
        unknown: ['방첩대가 이 모임을 아는지', '마렌이 면담 거절을 장관·총리에게 보고했는지', '감군안의 장성 조항이 확정될지']
      }
    },

    /* ---------- B-018 결의 + 조직역량 개방 + 결행 조건 (T-OC) ---------- */
    'B-018': {
      id: 'B-018', scene: 'N305_RESOLVED', source: ['N-305'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '20주 2일 (B-017 직후, 필요: C3 ∈ {A, B}). 결행 최초 허용요건은 OWNER_OPEN-R2 (대역: 지도자 성립)',
      parts: [{
        kind: 'scene', label: '장면 — 그날 밤 이후', title: '결의',
        note: [
          '할름이 떠난 뒤에도 장교들의 이야기는 한동안 이어졌다.',
          '늦은 밤, 집으로 돌아온 발렉은 좀처럼 잠들지 못했다. 군의 잘못을 바로잡겠다는 생각으로 시작했던 일이 이제는 전혀 다른 방향으로 흘러가고 있었다.',
          '할름의 마지막 말이 머릿속을 떠나지 않았다.',
          { when: { C3: 'A' }, text: '이제 장교들은 발렉을 자신들의 지도자로 여기고 있다. 그들의 기대는 발렉에게 힘이 되는 동시에 무거운 부담이 되었다.' },
          { when: { C3: 'B' }, text: '발렉은 장교들과 뜻을 함께하기로 했다. 그러나 같은 뜻을 품었다고 해서 모두가 같은 생각을 가지고 있는 것은 아니었다.' },
          '발렉은 지난 항쟁에서 시민들이 무엇을 위해 싸웠는지 떠올렸다.',
          '자신이 선택한 길은 과연 그들의 바람과 같은 방향을 향하고 있는 것일까.',
        ],
        dialogue: [],
        unlock: { title: '새로운 기능이 해금되었습니다.', items: ['조직역량', '결행 선언'] },
        devNote: '시연 안내(Layer 2): 결행 조건이 열린 상태만 표시됩니다. 결행 화면과 결과는 Layer 5 에서 구현되며, 지금은 결행 버튼이 비활성입니다.'
      }],
      effects: [
        { type: 'DEPLOY', set: { commandForm: 'SOLE' }, when: { C3: 'A' } },
        { type: 'DEPLOY', set: { commandForm: 'COUNCIL' }, when: { C3: 'B' } },
        { type: 'SYS_EXECUTE_UNLOCK' },
        { type: 'SYS_PANEL', panel: 'sb', ops: ['SB_ROCH', 'SB_BROADCAST'] },
        { type: 'SYS_PANEL', panel: 'oc', ops: ['I2', 'I3', 'S1', 'N2'] },
        { type: 'EVENT', id: 'N-305', label: '결의 성립 (E0 시간 경계: 이 시점 이후 생긴 기록만 이례 정황·내용 진술이 될 수 있다)' }
      ],
      notebook: { known: ['젊은 장교들과 뜻을 함께하기로 했다.', '할름은 군의 정치 개입에 반대하며 모임을 떠났다.'], unknown: ['열한 명 가운데 누가 망설이는지'] },
      then: 'T-OC'
    },
    'T-OC': {
      id: 'T-OC', scene: 'TUTORIAL_OC', pause: 'AP', status: 'SCENARIO_CONTENT', tutorial: true,
      parts: [{
        kind: 'tutorial', label: '안내 · 조직역량', title: '조직역량',
        lines: [
          '이제부터 조직역량 패널을 이용할 수 있습니다.',
          '조직역량은 게임 내 조직의 관리 수준을 나타냅니다. 패널에서 현재 역량과 이용 가능한 항목, 필요한 영향력 및 소요 시간을 확인할 수 있습니다.',
          '조직역량의 변화는 게임 내 판정에 반영되며, 이미 발생한 사건의 결과를 되돌리지는 않습니다.',
          '각 항목의 상세 효과는 해당 항목의 설명에서 확인할 수 있습니다.'
        ],
        devNote: '시연 안내(Layer 2): 패널 개방과 결행 조건 표시까지만 구현되어 있습니다. 공작과 결행 화면은 이후 Layer 에서 구현됩니다.'
      }]
    },

    /* ---------- B-019 연명 사퇴 권고 초안 (C5) ---------- */
    'B-019': {
      id: 'B-019', scene: 'N306_C5', source: ['N-306'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '22주 1일 (시간, 필요: N-305)',
      parts: [{
        kind: 'scene', label: '장면', title: '합참의장 사퇴 권고문 초안',
        note: ['소른과 베크가 발렉을 찾아왔다. 두 사람이 가져온 것은 오텐 합참의장의 사퇴를 요구하는 권고문 초안이었다. 이미 열여섯 명의 장교가 뜻을 함께하고 있었다.'],
dialogue: [
          { who: '발렉', text: '오텐 의장의 사퇴까지 요구할 생각인가?' },
          { who: '베크', text: '그렇습니다. 의장께서는 군의 개혁보다 안정을 우선하고 계십니다. 저희는 지금의 군 수뇌부로는 개혁을 기대하기 어렵다고 생각합니다.' },
          { who: '베크', text: '각하, 저도 처음에는 시간이 지나면 군이 달라질 거라고 믿었습니다. 그런데 이제는 그런 기대를 품었던 제 자신이 어리석게 느껴집니다.' },
          { who: '발렉', text: '베크, 자네가 실망했다는 것은 이해하네. 하지만 실망과 분노만으로 옳고 그름을 판단해서는 안 돼.' },
          { narr: '베크는 대답하지 않았다.' },
          { narr: '발렉은 두 사람이 가져온 권고문을 천천히 읽었다.' },
          { who: '소른', when: { C2: 'A' }, text: '발표하기 전에 각하의 의견을 듣고 싶었습니다.' },
          /* H13 QA21 E4 (사용자 직접 수정 HISTORY 02 §620): 보증서에 서명한 판만, C5 선택 전 */
          { who: '소른', when: { C2: 'A' }, text: '세번째 문단의 날짜가 마음에 걸립니다. 날짜를 조사하는 사람이 있다면, 근처 인사 계통에 올라간 서류들까지 조사가 이어질 겁니다.' },
          { who: '베크', when: { C2: 'A' }, text: '그 날짜를 지우면 면담을 거절당한 일도 없던 일이 됩니다. 저희가 왜 여기까지 왔는지 아무도 모르게 되고요.' },
          { narr: '두 사람은 서로를 보지 않았다. 발렉은 세번째 문단을 한 번 더 읽었다.', when: { C2: 'A' } },
          { who: '소른', when: { C2: 'B' }, text: '각하께도 말씀드리는 것이 도리라고 생각했습니다. 다만 저희의 뜻은 이미 정해졌습니다.' }
        ],
        detail: [
          '우리는 새 정부 출범 이후에도 군의 개혁이 충분히 이루어지지 않고 있는 현실에 깊은 유감을 표한다. 국방부에 요청한 면담마저 받아들여지지 않았다.',
          '이에 군 수뇌부의 책임을 묻고 오텐 합참의장의 사퇴를 권고한다.'
        ],
        choice: {
          id: 'C5', prompt: '권고문에 대해 어떤 입장을 밝히겠는가?',
          info: {
            known: ['어느 쪽을 택하든 연명 권고문은 그대로 발송된다.', '셋째 문단에는 면담 신청 날짜가 적혀 있다.',
                    { when: { C3: 'A' }, text: '천거서 여섯 장의 날짜는 그 이튿날이다.' }, { when: { C3: 'B' }, text: '전속 청원서 여섯 장은 같은 주에 접수되었다.' }],
            unknown: ['군법회의가 기소 자료를 누구에게 넘길지']
          },
          options: [
            {
              value: 'A', label: '장교들의 의견을 존중하고 관여하지 않는다.', hideRecord: true, record: '공개되는 것은 실제로 나간 문안뿐',
              effects: [
                { type: 'TAG', key: 'C5', value: 'A' },       // 어느 기관도 이 태그를 읽지 않는다 (F5)
                { type: 'RC', op: 'create', id: 'RC14a' }
              ],
              feed: [{ kind: '신문', text: '육군본부 영관 장교 16명, 합참의장 사퇴 권고' }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉: 자네들의 뜻은 알겠네.', '장교들은 기존 권고문을 발표했다.'] }]
            },
            {
              value: 'B', label: '면담 거절 문제를 권고문에 포함하는 것에 이의를 제기한다.', hideRecord: true, record: '공개되는 것은 실제로 나간 문안뿐. 당신이 한 말은 이 방 밖으로 나가지 않는다',
              effects: [
                { type: 'TAG', key: 'C5', value: 'B' },
                { type: 'TAG', key: 'BECK_RESENT', value: true },   // 베크의 반감 (원인 자료)
                { type: 'RC', op: 'create', id: 'RC14b', when: { C2: 'A' } },   // 실제 문안: 만류 × C2(가) 일 때만 RC14b
                { type: 'RC', op: 'create', id: 'RC14a', when: { C2: 'B' } }
              ],
              feed: [{ kind: '신문', text: '육군본부 영관 장교 16명, 합참의장 사퇴 권고' }],
              parts: [
                { kind: 'scene', label: '그 뒤', title: '만류 이후', when: { C2: 'A' }, note: [],
                  dialogue: [{ who: '발렉', text: '국방부가 면담을 거절한 것과 오텐 의장의 책임은 별개의 문제 아닌가.' }, { who: '소른', text: '무슨 말씀이신지 알겠습니다. 다시 검토하겠습니다.' }, { narr: '소른과 베크는 발렉의 의견을 받아들여 권고문을 수정했다.' }] },
                { kind: 'scene', label: '그 뒤', title: '만류 이후', when: { C2: 'B' }, note: [],
                  dialogue: [{ who: '발렉', text: '국방부가 면담을 거절한 것과 오텐 의장의 책임은 별개의 문제 아닌가.' }, { who: '소른', text: '죄송합니다만, 저희는 이번 권고문에 저희의 입장을 그대로 담고 싶습니다.' }, { narr: '장교들은 기존 권고문을 발표했다.' }] }
              ]
            }
          ]
        }
      }]
    },

    /* ---------- B-020 군법회의 회부 (23주 0일) ---------- */
    'B-020': {
      id: 'B-020', scene: 'N307_COURT', source: ['N-307'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '23주 0일 (교정 1.3: 23주 시작 고정)',
      parts: [
        { kind: 'news', label: '신문', title: '합참의장 사퇴 요구 장교 16명, 군법회의 회부',
          lead: ['【카스텐】 오텐 합참의장의 사퇴를 요구하는 권고문에 서명한 영관 장교 16명이 군법회의에 회부됐다.', '국방부는 이번 조치가 군기 확립을 위한 것이며 정치적 문제와는 무관하다고 밝혔다.'] },
        { kind: 'internal', label: '내부보고 · 소른의 사신', from: '정보참모부 중령 소른', to: '발렉 소장',
          items: [
            { when: { rc: 'RC14a' }, text: '각하, 권고문에 서명한 장교들이 군법회의에 회부됐습니다. 지난 국방부 면담 신청에 관한 내용도 기소 자료에 포함됐다고 합니다. 할름 대위도 방첩대의 면담 통지를 받았습니다. 항쟁 직후 작성했던 연판장에 관한 조사라고 합니다.' },
            { when: { rc: 'RC14b' }, text: '각하, 권고문에 서명한 장교들이 군법회의에 회부됐습니다. 할름 대위도 항쟁 직후 작성했던 연판장과 관련해 방첩대의 면담 통지를 받았다고 합니다.' },
            { when: { C4: 'B' }, text: '그리고 할름 대위의 전출 요청서가 인사참모부에 올라간 지 얼마 되지 않아 면담 통지가 나왔습니다. 방첩대가 부른 사람을 멀리 보내버리려는 것 아니냐고 말하는 사람이 있습니다.' }      // H13 QA21 E5 (사용자 직접 수정 HISTORY 02 §621)
          ] }
      ],
      feed: [{ kind: '신문', text: '합참의장 사퇴 요구 장교 16명, 군법회의 회부' }],
      effects: [
        { type: 'EVENT', id: 'N-307', label: '군법회의 회부. 방첩대장 드레거 "정군파 동향" 철 생성' },
        /* 공유: RC03a·b 는 RC14a 일 때만 방첩대로 공유 (RC04 는 B 에 없음) */
        { type: 'RC', op: 'share', ids: ['RC03a', 'RC03b'], to: 'CIC', when: { rc: 'RC14a' } }
      ],
      notebook: { known: ['합참의장의 사퇴를 요구한 장교 16명이 군법회의에 회부되었다.', '할름 대위가 방첩대의 면담 통지를 받았다.'], unknown: ['방첩대 철의 실제 내용'] }
    },

    /* ---------- B-021 할름의 1차 면담 (24주 0일) ---------- */
    'B-021': {
      id: 'B-021', scene: 'N308_SORN_RELAY', source: ['N-308'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '24주 0일 (교정: 24주 시작 고정, 필요: N-307)',
      parts: [
        { kind: 'internal', label: '내부보고 · 소른의 전언', from: '정보참모부 중령 소른', to: '발렉 소장',
          items: [
            { when: { rc: 'RC03a', holder: 'CIC' }, text: '각하, 할름 대위가 방첩대의 조사를 받고 돌아왔다고 합니다. 지난번 장교들의 모임에 대해서도 질문을 받았다고 합니다.' },
            { when: { rc: 'RC03b', holder: 'CIC' }, text: '각하, 할름 대위가 방첩대의 조사를 받고 돌아왔다고 합니다. 지난번 장교들의 모임에 대해서도 질문을 받았다고 합니다.' },
            { when: { not: { rc: ['RC03a', 'RC03b'], holder: 'CIC' } }, text: '각하, 할름 대위가 방첩대의 조사를 받고 돌아왔다고 합니다. 항쟁 이후 장교들이 제출한 연판장과 이번 사퇴 권고문에 관한 조사였다고 합니다.' }
          ] },
        { kind: 'letter', label: '편지', title: '할름의 편지 (면담 뒤)', when: { C4: 'A' },
          lines: ['각하께.', '얼마 전 저의 뜻을 존중해 주신 것에 감사드립니다.', '오늘 방첩대의 조사를 받았습니다. 저는 제가 알고 있는 사실을 있는 그대로 이야기했습니다.', '그날 모임에서 각하께 제 뜻을 말씀드리기까지 많이 고민했습니다.', '각하께서 저에게 실망하실까 두려웠습니다. 그럼에도 제 생각을 숨기는 것이 오히려 각하에 대한 예의가 아니라고 여겼습니다.', '각하께서도 저의 입장을 이해해 주시리라 믿습니다.', '부디 건강하십시오.'], sign: '할름 올림.' },
        { kind: 'letter', label: '편지', title: '할름의 편지 (면담 뒤)', when: { C4: 'B' },
          lines: ['각하께.', '인사참모부에서 전출 요청 건으로 연락이 왔습니다.', '오늘 방첩대의 조사를 받았습니다. 아는 사실만 말씀드렸습니다.', '처음에는 쫓겨나는 줄 알았습니다. 지금은 저를 위한 말씀이었다고 믿어 보려 합니다.', '어디로 가든 맡은 일은 하겠습니다.', '부디 건강하십시오.'], sign: '할름 올림.' },
        { kind: 'letter', label: '편지', title: '할름의 편지 (면담 뒤)', when: { C4: 'C' },
          lines: ['각하께.', '그날 밤 문 앞에서 하신 말씀을 기억하고 있습니다.', '오늘 방첩대의 조사를 받았습니다. 아는 사실을 그대로 말씀드렸습니다.', '약속하신 건의서를 재촉하려는 것은 아닙니다. 다만 그 말씀이 있어서 모임을 떠난 뒤에도 각하를 존경할 수 있었습니다.', '부디 건강하십시오.'], sign: '할름 올림.' }
      ],
      effects: [
        { type: 'TAG', key: 'HALM_FIRST_INTERVIEW_DONE', value: true },   // 24주 면담 자체. RC05a 유무와 무관
        { type: 'RC', op: 'create', id: 'RC05a', when: { rc: ['RC03a', 'RC03b'], holder: 'CIC' } },
        { type: 'EVENT', id: 'N-308', label: '할름의 1차 면담 (방첩대)' },
        { type: 'PLAYER_INFO', known: ['할름 대위가 방첩대의 조사를 받았다.'], unknown: [], when: { rc: 'RC05a' } },
        { type: 'PLAYER_INFO', known: ['할름 대위가 방첩대의 조사를 받았다.'], unknown: [], when: { not: { rc: 'RC05a' } } },
        { type: 'PLAYER_INFO', known: [], unknown: ['방첩대가 이 면담을 내부적으로 어떻게 해석했는지'] }
      ]
    },

    /* ---------- B-022 FD + 기회 이용 (24주) ---------- */
    'B-022': {
      id: 'B-022', scene: 'N402_STUDENTS', source: ['N-402'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '24주 0일',
      feed: [{ kind: '신문', title: '발포 책임자 재판에 반발한 학생들, 의사당 진입',
               text: '【카스텐】 지난 항쟁 당시 부상을 입었던 학생들이 발포 책임자들에 대한 재판 결과에 반발해 의사당에 들어갔다. 학생들은 항쟁 당시 시민들이 목숨을 잃거나 다친 데 대한 책임이 제대로 규명되지 않았다며 발포 책임자들의 엄중한 처벌을 요구했다. 의장은 학생들을 만나 발포 책임자 처벌을 위한 특별법을 제정하겠다고 약속했다.',
               extra: { when: { op: 'PE1' }, text: '한편 이날 한 신문은 사설에서 군 개혁 역시 미진하다고 지적했다.' } }],   // PE1 완료 시 사설 문구 추가 (공작 완료는 Layer 3 — 지금은 연결부만)
      opportunity: { label: '젊은 장교들과 이번 재판에 관한 기사를 읽는다.', note: '발포 책임자 재판과 학생들의 반응에 관해 이야기를 나눈다. 소요 시간: 즉시 · 실행 횟수: 1회' },
      effects: [{ type: 'EVENT', id: 'N-402', label: '부상 학생들 의사당 진입' }]
    },

    /* ================= Layer 3-B: A4~A5 군법회의·분당·총장 교체 (26~44주) — R1 ③ 3.7, B-023~B-031 ================= */

    /* ---------- B-023 정기 인사: 여섯 발령 (AP, 26주 0일) ---------- */
    'B-023': {
      id: 'B-023', scene: 'N408_POSTINGS', source: ['N-408'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: '26주 0일 (필요: C3 ∈ {A,B}) · 수용 여부 OWNER_OPEN-R16 (대역 G3: 수용)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'order', label: '명령지', title: '정기 인사 명령(발췌)',
        unlock: { title: '새로운 항목이 해금되었습니다.', items: ['세력기반 패널에서 확인할 수 있습니다.'] },
        lead: ['장교 6명(을)', '수도 인근 각 부대의 참모 및 부지휘관에 보함.', '인사참모부장'],
        detail: ['각하께.', '여섯 장교 모두 인사발령을 받고 새로운 근무지로 떠났습니다.', '그날 밤 한자리에 모여 군의 앞날을 이야기하던 사람들이 이제 각자의 부대에서 새로운 임무를 맡게 되었습니다.', '모두 새 근무지에서 무사히 지냈으면 좋겠습니다.', { when: { C4: 'B' }, text: '추신. 요청하셨던 할름 대위의 전출도 이번 발령에 포함되었습니다. 지방의 한 수송 부대라고 합니다.' }, '소른 올림.']
      }],
      effects: [
        { type: 'EVENT', id: 'N-408', label: '정기 인사: 여섯 발령 (수용은 OWNER_OPEN-R16, 대역 G3=수용)', status: 'ACTIVE' },
        { type: 'DEPLOY', set: { contactsInCapital: 6 } },          // 수도 인근 접점 6: 지휘권 없는 배치·연락 상태 (OWNER_OPEN-R26). Actor 관계값·포섭·명령권·지원 자격이 아니다
        { type: 'SYS_PANEL', panel: 'sb', ops: ['SB_BRANDT', 'SB_ELS'] }
      ],
      notebook: { known: ['장교 여섯 명이 수도 인근 부대로 전보되었다.', '이들에게 독자적인 지휘권이 부여된 것은 아니다.'], unknown: [] }
    },

    /* ---------- B-024 여당 분당 (FD, 28주) ---------- */
    'B-024': {
      id: 'B-024', scene: 'N403_SPLIT', source: ['N-403'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '28주 0일',
      feed: [{ kind: '신문', title: '여당 분당 … 대통령 계파 신당 창당 선언', text: '【카스텐】 여당 내 뇌른 대통령 지지 의원들이 집단 탈당하고 신당 창당을 선언했다. 총리 지명 과정에서부터 갈등을 빚어 온 두 계파는 세베린 내각 출범 뒤에도 대립을 이어 왔다. 탈당 의원들은 세베린 총리의 독단적인 운영을 비판하며 새 당으로 내각을 견제하겠다고 밝혔다.' }],
      effects: [{ type: 'EVENT', id: 'N-403', label: '여당 분당' }]
    },

    /* ---------- B-025 로흐의 회신 (OP — 로흐 접촉 공작 완료 시 자동정지) ---------- */
    'B-025': {
      id: 'B-025', scene: 'N601_ROCH_REPLY', source: ['N-601'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '로흐 접촉 공작 완료 (SB_ROCH)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '로흐의 회신', title: '근무표',
        note: [
          { when: { loc: 'CAPITAL_HQ' }, text: '[만남 장소 : 로흐 대령의 근무지]' },      // 승인 원고의 장소 표기는 본부 재직(근무지 방문) 상태에서만 — 위치 상태가 다르면 표기하지 않는다
          '발렉이 경비연대장 로흐 대령을 만났다.'
        ],
        dialogue: [
          { who: '발렉', text: '지난 항쟁 때 자네의 연대도 광장에 있었다고 들었네.' },
          { who: '로흐', text: '그렇습니다, 각하. 아직도 그날의 광경을 잊을 수가 없습니다.' },
          { who: '발렉', text: '자네도 요즘 군의 상황을 걱정하고 있겠군.' },
          { who: '로흐', text: '군인으로서 걱정되는 일이 많습니다. 다만 어떤 상황에서도 시민들에게 총부리를 겨누는 일만은 없어야 한다고 생각합니다.' },
          { narr: '로흐는 잠시 말을 멈추었다.' },
          { who: '로흐', text: '적어도 제 부하들에게는 그런 일을 시키고 싶지 않습니다.' }
        ]
      }],
      effects: [
        { type: 'EVENT', id: 'N-601', label: '로흐와의 접촉 완료 (수도 수비전력 경로)' },
        { type: 'PLAYER_INFO', known: ['로흐 대령은 시민을 대상으로 한 군의 무력 사용에 반대한다.'], unknown: ['로흐가 카스에게 보고하는지'] }
      ]
    },

    /* ---------- IF-N01 같은 날의 기억 (OP — 젊은 장교 인맥 유지 공작 완료 시 자동정지, FB-021) ----------
     * 소른·베크가 재직 중(B-029 예편 전)이고 발렉이 본부 근무(CAPITAL_HQ)일 때만 출력. 아니면 이 장면만 생략(공작 효과·비용은 그대로). 수치·RC·판정 효과 없음, 선택은 TAG IFN01 만. */
    'IF-N01': {
      id: 'IF-N01', scene: 'IF_N01_SAME_DAY', source: ['IF-N01'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '젊은 장교 인맥 유지 공작 완료 (SB_YOUNG) · 본부 근무 중 · 소른·베크 재직 중(B-029 이전)',
      closeLabel: '닫고 시간 재개',
      requires: { all: [{ loc: 'CAPITAL_HQ' }, { not: { fired: 'B-029' } }] },
      fallback: 'IF-N02',                  // 만남이 성립하지 않으면(조건 불충족) 대체 기록 IF-N02 — 둘은 동시에 나오지 않는다
      parts: [{
        kind: 'scene', label: '같은 날의 기억', title: '같은 날의 기억',
        note: [],
        dialogue: [
          { who: '소른', text: '신문에는 그날의 날짜가 남아 있습니다. 그런데 제가 기억하는 것은 날짜가 아닙니다.' },
          { who: '베크', text: '저는 신문을 다시 읽을 때마다, 그날 제가 어디에 서 있었는지는 빠져 있다는 생각을 합니다.' }
        ],
        choice: {
          id: 'IFN01', prompt: '두 사람에게 어떻게 답하겠는가?',
          options: [
            { value: 'LISTEN', label: '그날을 자네들은 어떻게 기억하나?', hideRecord: true, record: '없음',
              effects: [{ type: 'TAG', key: 'IFN01', value: 'LISTEN' }],
              parts: [{ kind: 'feedback', label: '연출 · 그 뒤', lines: ['소른과 베크가 각자의 기억을 이야기했고 발렉은 말을 끊지 않았다.'] }] },
            { value: 'STATE', label: '같은 날을 겪어도 모두 같은 기억을 갖는 것은 아니겠지.', hideRecord: true, record: '없음',
              effects: [{ type: 'TAG', key: 'IFN01', value: 'STATE' }],
              parts: [{ kind: 'feedback', label: '연출 · 그 뒤', lines: ['소른은 고개를 끄덕였고 베크는 잠시 생각에 잠겼다.'] }] }
          ]
        }
      }],
      effects: []
    },

    /* ---------- FB-021 G8: 짧은 기록 (FD — 자동정지 없음, 피드에만 쌓임. 수치·RC·판정 효과 없음) ---------- */
    'IF-N02': {
      id: 'IF-N02', scene: 'IF_N02_KEPT_RECORD', source: ['IF-N02'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: 'IF-N01 장면이 성립하지 않을 때만 (젊은 장교 인맥 유지 공작 완료 시 대체)',
      feed: [{ kind: '소식', title: '남아 있는 기록', text: '항쟁 당시의 신문이 아직 수첩 사이에 끼워져 있었다. 「넬 시민 열한 명 희생」이라는 제목 한가운데로 접힌 자국이 나 있었고, 그 자국을 따라 종이가 닳아 있었다.' }],
      effects: []
    },
    'IF-N03': {
      id: 'IF-N03', scene: 'IF_N03_RADIO', source: ['IF-N03'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '방송 당직 계통 접촉 공작 완료 (SB_BROADCAST)',
      feed: [{ kind: '소식', title: '라디오의 목소리', text: '라디오에서는 오늘의 소식이 끝난 뒤 음악이 흘러나왔다. 발렉은 같은 방송을 듣는 사람들이 저마다 다른 하루를 보내고 있으리라고 생각했다.' }],
      effects: []
    },
    'IF-N04': {
      id: 'IF-N04', scene: 'IF_N04_REFORM_WORD', source: ['IF-N04'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '정군 미이행 공론화 공작 완료 (PE1)',
      feed: [{ kind: '소식', title: '개혁이라는 말', text: '신문에는 개혁이라는 단어가 자주 등장했다. 그 말을 제도의 변화로 이해하는 사람도 있었고, 일상이 달라지는 것으로 이해하는 사람도 있었다.' }],
      effects: []
    },
    'IF-N05': {
      id: 'IF-N05', scene: 'IF_N05_OUTSIDE_PAPER', source: ['IF-N05'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '감군·처우 불만 공론화 공작 완료 (PE3)',
      feed: [{ kind: '소식', title: '숫자 뒤의 사람들', text: '신문에는 감군으로 제대하는 사람의 수가 실렸다. 그들이 앞으로 무엇으로 생계를 이어 갈지는 어느 기사에도 적혀 있지 않았다.' }],
      effects: []
    },
    'IF-N06': {
      id: 'IF-N06', scene: 'IF_N06_TWO_RECORDS', source: ['IF-N06'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '교차검증 공작 완료 (I2)',
      feed: [{ kind: '소식', title: '신문과 수첩', text: '신문에는 그날 무슨 일이 있었는지가 적혀 있었고 오래된 수첩에는 그날을 보낸 사람의 기억이 남아 있다.' }],
      effects: []
    },
    'IF-N07': {
      id: 'IF-N07', scene: 'IF_N07_UNRECORDED', source: ['IF-N07'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '상황 판독 공작 완료 (I3)',
      feed: [{ kind: '소식', title: '문서에 없는 이유', text: '발표문과 원문을 나란히 놓으면 무엇을 썼는지는 알 수 있었다. 그러나 왜 그런 말을 썼는지는 두 문서 어디에도 적혀 있지 않았다.' }],
      effects: []
    },

    /* ---------- B-026 처벌 특별법 (FD, 31주) ---------- */
    'B-026': {
      id: 'B-026', scene: 'N402_LAW', source: ['N-402'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '31주 0일',
      feed: [{ kind: '신문', title: '항쟁 당시 발포 책임자 처벌 특별법 공포', text: '【카스텐】 시민 항쟁 당시의 발포 책임자를 처벌하기 위한 특별법이 공포됐다. 그동안 희생자 유족들과 학생들은 발포 책임자에 대한 엄정한 처벌을 요구해 왔다. 한편 법 시행 이전의 행위에 대해서도 처벌할 수 있도록 한 소급처벌 조항을 둘러싸고 법조계의 의견이 엇갈리고 있다. 항쟁 당시의 국가권력 남용에 대해 반드시 책임을 물어야 한다는 주장과 소급입법이 법치주의의 원칙을 훼손할 수 있다는 우려가 맞서고 있다.' }]
    },

    /* ---------- B-027 남부야전군 부사령관 (AP, 33주 0일) ---------- */
    'B-027': {
      id: 'B-027', scene: 'N405_DEPUTY', source: ['N-405', 'N-406'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '33주 0일 (필요: N-307)',
      closeLabel: '부임한다',
      parts: [
        {
          kind: 'order', label: '명령지', title: '인사 명령', seal: true,
          lead: [
            '소장 아론 발렉을',
            '본부 작전참모부장의 직을 면하고 남부야전군 부사령관에 보함.',
            { when: { rc: 'RC10' }, text: '사유: 정치적 언동' },        // 군이 RC10(PE1 완료로 생긴 공개 정치 언동)을 보유하면
            { when: { not: { rc: 'RC10' } }, text: '사유: 본부 정비' },
            '육군참모총장 바른'
          ]
        },
        {
          kind: 'scene', label: '장면', title: '남부야전군 사령부',
          note: ['발렉은 부임 인사를 위해 남부야전군 사령관 바이스 중장을 찾았다.'],
          dialogue: [
          { who: '발렉', text: '부사령관 아론 발렉 소장입니다. 부임을 명 받았습니다.' },
          { who: '바이스', text: '발렉 소장. 자네에 관한 이야기는 많이 들었네.' },
          { who: '발렉', text: '앞으로 잘 부탁드리겠습니다.' },
          { who: '바이스', text: '우리 야전군은 정치와 무관한 곳이네. 나는 부대가 정치적 문제로 구설에 오르는 것을 원하지 않아.' },
          { who: '발렉', text: '명심하겠습니다. 제가 담당할 업무는 무엇입니까?' },
          { who: '바이스', text: '당분간은 별도로 맡길 업무가 없네. 필요한 일이 있으면 그때 지시하도록 하지.' },
          { who: '발렉', text: '알겠습니다.' },
          { who: '바이스', when: { rc: 'RC10' }, text: '그리고 본부에서도 자네의 출장에 대해 사전에 보고하라는 지시가 내려왔네. 참고하게.' },
          { narr: '발렉은 사령관실을 나섰다.' },
          { narr: '부사령관이라는 직함은 얻었지만, 정작 그에게 주어진 권한은 없었다.' }
          ]
        }
      ],
      effects: [
        { type: 'DEPLOY', set: { location: 'SOUTH_FIELD_ARMY' } },                       // 병력·결재권 없음. 직무 방문의 통상 기록 범위 종료
        { type: 'DEPLOY', set: { travelRestriction: 'HQ_ORDER' }, when: { rc: 'RC10' } },
        { type: 'DEPLOY', set: { travelRestriction: 'WEISS_DISCRETION' }, when: { not: { rc: 'RC10' } } },
        { type: 'EVENT', id: 'N-405', label: '남부야전군 부사령관 부임 (병력·결재권 없음, 출장 제한)' },
        { type: 'PLAYER_INFO', known: ['남부야전군 부사령관으로 부임했다.', '독자적인 병력 지휘권과 결재권이 없다.', '출장은 사령관의 승인이 필요하다.'],
          unknown: ['누가 먼저 이 인사를 요구했는지', '바이스가 본부에 무엇을 보고하는지'] }
      ]
    },

    /* ---------- B-028 회합 자제 공문 (AP, 36주) — 정권 대응 대역 G1 (PROTOTYPE_ONLY) ---------- */
    'B-028': {
      id: 'B-028', scene: 'N606A_DIRECTIVE', source: ['N-606a'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '36주 0일 · 대응 선택은 PROTOTYPE_ONLY (G1)',
      /* 정권 측 처리(숨김): 방첩대 철 → 총장 바른. 방첩대가 정군·인사 기록을 보유할 때만 공문이 난다. 정권 측 코드는 TAG 를 읽지 않는다 (F5) */
      requires: { rc: ['RC02', 'RC03a', 'RC03b', 'RC05a', 'RC14a', 'RC14b'], holder: 'CIC' },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'order', label: '공문', title: '육군본부 공문',
        lead: ['수신: 각 부대 지휘관', '제목: 군법회의 계류 장교에 관한 지시', '각 부대 소속 장교는 군법회의에 회부되어 재판이 진행 중인 장교와의 사적인 회합을 자제할 것.', '각 부대 지휘관은 소속 장교들에게 본 지시의 내용을 주지시키기 바람.', '육군참모총장 바른']
      }],
      effects: [{ type: 'REGIME_RESP', id: 'MEETING_RESTRAINT', label: '회합 자제 공문 (대역 G1)' }],
      notebook: { known: ['육군본부가 군법회의에 회부된 장교들과의 사적인 회합을 자제하도록 지시했다.'], unknown: ['이 공문이 누구의 무슨 보고로 나왔는지'] }
    },

    /* ---------- B-029 하겔 총장, 소른·베크 예편 (AP, 42주) ---------- */
    'B-029': {
      id: 'B-029', scene: 'N501_N502', source: ['N-501', 'N-502'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '42주 0일',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'news', label: '신문', title: '바른 총장 경질 … 하겔 대장 신임 총장 임명',
        lead: [
          '【카스텐】 정부는 바른 육군참모총장을 경질하고 하겔 대장을 신임 육군참모총장에 임명했다.',
          '정부는 이번 인사가 군 지휘 체계의 안정을 위한 조치라고 밝혔다.',
          '군 관계자들에 따르면 바른 총장은 최근 병력 운용 문제를 둘러싸고 연방 군사고문단과 이견을 보여 온 것으로 알려졌다.',
          { strong: '연명 사건 군법회의, 소른 중령 등 예편 처분', text: '' },
          '【카스텐】 연명 사건으로 군법회의에 회부된 소른 중령과 베크 등 관련 장교들에게 예편 처분이 내려졌다.',
          '군 수뇌부의 사퇴를 요구했던 장교들은 결국 군을 떠나게 됐다.'
        ],
        detail: ['각하께.', '저와 베크는 결국 군복을 벗게 되었습니다.', '오늘 마지막으로 군복을 정리했습니다. 평생 입고 살 줄 알았던 옷인데, 이제는 다시 입을 일이 없겠지요.', '부하들에게 제대로 작별 인사도 하지 못한 것이 마음에 걸립니다.', '저는 수도에서 무역업을 시작할 생각입니다. 군인이 아닌 사람으로 살아가는 것이 아직은 낯설게 느껴집니다.', '그동안 각하께 많은 걱정을 끼쳐 드렸습니다. 때로는 각하의 뜻을 이해하지 못했고, 제 생각만을 고집했던 적도 있었습니다.', '하지만 각하와 함께했던 세월만큼은 잊지 않겠습니다.', '언젠가 모든 걱정을 내려놓고 편안하게 식사라도 함께할 수 있었으면 좋겠습니다.', '부디 건강하십시오.', '소른 올림.',
          /* FB-018 R6: 편지 상세(선택 열람)의 마지막 발렉 반응만 C2 경로별로 바꾼다. C2 미선택(대역)이면 기존 두 줄 */
          { when: { C2: 'A' }, text: '발렉은 편지를 처음부터 한 번 더 읽었다. 소른이 군복을 정리했다는 대목에서 오래 멈추었다. 여덟 장의 보증서에 자기 이름을 적던 날이 떠올랐다. 그는 종이를 꺼내 \'소른에게.\'라고 썼다. 그다음 말을 고르지 못한 채 펜을 내려놓았다.' },
          { when: { C2: 'B' }, text: '발렉은 편지를 내려놓았다. 자신의 뜻을 이해하지 못했던 적이 있었다는 소른의 고백이 마음에 남아서였다. 그때 무슨 말을 했어야 했을까. 발렉은 전화기에 손을 뻗다가 거두었다. 꺼내 놓은 편지지는 그대로 비어 있었다.' },
          { when: { not: { C2: ['A', 'B'] } }, text: '발렉은 편지를 내려놓았다.' },
          { when: { not: { C2: ['A', 'B'] } }, text: '답장을 쓰기 위해 펜을 들었지만, 무슨 말부터 써야 할지 알 수 없었다.' }]
      }],
      feed: [{ kind: '신문', title: '바른 총장 경질 … 하겔 대장 신임 총장 임명', text: '정부는 이번 인사가 군 지휘 체계의 안정을 위한 조치라고 밝혔다.' },
             { kind: '신문', title: '연명 사건 군법회의, 소른 중령 등 예편 처분', text: '' }],
      effects: [
        { type: 'EVENT', id: 'N-501', label: '군 최고사령부 수장 = 하겔 (헌병·방첩대 지휘)' },
        { type: 'EVENT', id: 'N-502', label: '소른·베크 등 예편' },
        { type: 'TAG', key: 'SORN_BECK_RETIRED', value: true }       // 예편자 상태
      ],
      notebook: { known: ['하겔 대장이 신임 육군참모총장으로 임명되었다.', '소른과 베크가 예편되었다.', '소른은 수도에서 무역업에 종사할 예정이다.'],
                  unknown: ['총리가 하겔에게 받은 약속'] }
    },

    /* ---------- B-030 소른의 무역상 사무실 (FD, 43주) ---------- */
    'B-030': {
      id: 'B-030', scene: 'N503_OFFICE', source: ['N-503'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '43주 0일 · 관측 여부 G4 PROTOTYPE_ONLY',
      feed: [
        { kind: '내부보고', text: '소른은 수도에서 무역업을 시작했다. 군을 떠난 이후에도 그를 찾는 옛 동료들이 있다고 한다.',
          extra: { when: { not: { op: 'N2' } }, text: '예편한 장교 가운데 두 명은 더 이상 군 내부의 문제에 관여하고 싶지 않다는 뜻을 밝혔다.' } },       // 조직내구 N2 미실효
        { kind: '내부보고', text: '베크는 예편 이후에도 옛 포병 동기들과 교류하고 있다.', when: { all: [{ C5: 'B' }, { not: { op: 'N2' } }] } }
      ],
      effects: [
        { type: 'EVENT', id: 'N-503', label: '예편자 사무실이 연락 거점이 됨' },
        { type: 'ACTUAL', action: 'OFFICE_OPERATION', note: '예편자 사무실 운영 (노출압력 입력, 정권 인지로 해석하지 않음)' },
        /* 보안 S1 이 이 활동(42주 예편·사무실 개설) 전에 실효였으면 관측 없음 (G4) */
        { type: 'RC', op: 'create', id: 'RC06S', when: { not: { opBefore: ['S1', 42] } } },
        { type: 'RC', op: 'create', id: 'RC16', when: { all: [{ C5: 'B' }, { not: { op: 'N2' } }] } }
      ]
    },

    /* ---------- B-031 총장실 (AP, 43주 2일) — 선택 C6 ---------- */
    'B-031': {
      id: 'B-031', scene: 'N504_C6', source: ['N-504', 'N-505'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '43주 2일 (필요: N-501)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '총장실',
        note: ['하겔이 육군참모총장에 취임한 뒤 처음으로 발렉을 불렀다.'],
        dialogue: [
          { who: '하겔', text: '남부 생활은 어떤가?' },
          { who: '발렉', text: '덕분에 조용히 지내고 있습니다.' },
          { who: '하겔', text: '바이스가 자네에게 별다른 일을 맡기지 않는다는 이야기는 들었네.' },
          { who: '하겔', text: '자네처럼 일하기 좋아하는 사람이 그렇게 지내려니 답답하겠군.' },
          { who: '발렉', text: '군인이 군에서 할 일이 없다는 게 생각보다 괴로운 일이더군요.' },
          { narr: '하겔은 안타깝다는 듯 고개를 끄덕였다.' },
          { narr: '하겔은 잠시 말을 멈추었다.' },
          { who: '하겔', text: '발렉, 지난 몇 달 동안 군에서 너무 많은 일이 있었네. 총장의 퇴진을 요구하는 장교들이 있었고, 군법회의까지 열렸지. 이제는 군복을 벗은 사람들도 생겼어.' },
          { who: '발렉', text: '그들이 처음부터 군을 떠나고 싶었던 것은 아니지 않습니까?' },
          { who: '하겔', text: '알고 있네. 나라고 젊은 장교들이 군복을 벗는 모습을 보고 싶었겠나?' },
          { who: '발렉', text: '그렇다면 그들이 왜 그런 행동을 했는지도 생각해 주셔야 합니다.' },
          { who: '하겔', text: '자네는 여전히 군을 바꿔야 한다고 생각하는군.' },
          { who: '발렉', text: '그렇습니다.' },
          { who: '하겔', text: '나 역시 지금의 군이 완벽하다고 생각하지는 않네. 하지만 군인들이 서로를 적으로 여기기 시작하면 그때는 정말 돌이킬 수 없게 돼.' },
          { narr: '하겔은 발렉을 바라보았다.' },
          { who: '하겔', text: '자네의 생각을 듣고 싶네. 지금 우리 군의 상황을 어떻게 보고 있나?' }
        ],
        footnote: '결행 시 하겔의 행동은 어느 선택으로도 보장되지 않는다.',
        choice: {
          id: 'C6', prompt: '하겔에게 무엇을 말할 것인가.',
          info: {
            known: ['하겔은 이제 방첩대를 지휘한다.', '곧 취임 업무보고를 받는다.', '그는 "군의 일은 군 안에서"를 말해 온 사람이다.'],
            unknown: ['방첩대 철에 무엇이 있는지', '하겔이 들은 것을 누구에게 옮기는지']
          },
          options: [
            {
              value: 'A', label: '[말하지 않는다] "드릴 말씀이 없습니다."', record: '없음',
              effects: [{ type: 'TAG', key: 'C6', value: 'A' }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: [], dialogue: [{ who: '하겔', text: '(잠시 발렉을 본다.) 말이 없는 게 답이군.' }] }]
            },
            {
              value: 'B', label: '[경고만 한다] "젊은 장교들의 불만이 위험합니다."', record: '없음',
              effects: [{ type: 'TAG', key: 'C6', value: 'B' }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: [], dialogue: [{ who: '하겔', text: '처리할 일이 생기면 내게 먼저 말하게.' }] }]
            },
            {
              value: 'C', label: '[암시한다] "총장께서 앞에 서 주신다면 따를 사람들이 있습니다."', record: '하겔 한 사람의 기억 (기관 기록 아님)',
              enableWhen: { op: 'SB_HAGEL' },       // 하겔과의 사적 관계 공작을 완료했을 때만 개방
              reason: '이 말을 꺼낼 만큼 하겔과 가깝지 않다.',
              effects: [{ type: 'TAG', key: 'C6', value: 'C' }, { type: 'RC', op: 'create', id: 'RC13' }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: ['하겔은 답하지 않는다. 창밖을 한참 본다.'], dialogue: [{ who: '하겔', text: '남부는 날씨가 어떤가.' }] }]
            }
          ]
        }
      }],
      effects: [{ type: 'EVENT', id: 'N-504', label: '하겔과의 총장실 면담 (C6)' }],
      notebook: { known: ['하겔 총장은 군 내부의 분열을 우려하고 있다.', '하겔 총장은 발렉의 견해를 직접 듣고자 한다.'], unknown: ['하겔이 들은 것을 누구에게 옮기는지'] }
    },

    /* ================= Layer 3-C: A6~A7 수도 외곽과 조용한 기념일 (44~50주) — R1 ③ 3.7~3.8, B-032~B-039 ================= */

    /* ---------- B-032 셋의 원 소속 복귀 (AP, 44주 0일) — N-606b, 정권 대응 대역 G1 (PROTOTYPE_ONLY) ----------
     * 정권 측 입력은 방첩대의 실제 보유분(RC)뿐이다. 선택 TAG(C1~C5)는 읽지 않는다 (F5). 예외: 하겔이 직접 들은 C6(다)의 개인 반응 규칙(억제).
     * 조건: 방첩대가 인사 서류(RC03a 또는 RC03b)와 모임 기록(RC05a)을 함께 보유 + C6(다)가 아님 → 분산 인사(접점 6 → 3).
     * 조건 불충족이거나 C6(다)로 억제되면 이 카드 대신 B-032F(FD "특별한 인사 없음"). */
    'B-032': {
      id: 'B-032', scene: 'N606B_DISPERSAL', source: ['N-606b'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '44주 0일 · 대응 선택은 PROTOTYPE_ONLY (G1)',
      requires: { all: [{ rc: ['RC03a', 'RC03b'], holder: 'CIC' }, { rc: 'RC05a', holder: 'CIC' }, { not: { C6: 'C' } }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'order', label: '명령지', title: '육군본부 인사 명령',
        lead: ['대상: 소령 ○○ 외 2명', '명령: 원 소속 부대로 복귀할 것.', '사유: 정기 순환 인사', '육군참모총장 하겔 대장'],
        detail: ['각하께.', '장교 세 명이 원 소속 부대로 복귀하라는 명령을 받았습니다.', '공식적인 인사 사유는 정기 순환이라고 합니다만, 이번 인사에 다른 이유가 있는 것은 아닌지 우려스럽습니다.', '하겔 총장이 취임한 이후 군 내부의 분위기도 이전과는 달라진 듯합니다.', '소른 올림.']
      }],
      effects: [
        { type: 'REGIME_RESP', id: 'DISPERSAL', label: '정군파 분산 인사 (대역 G1)' },
        { type: 'DEPLOY', set: { contactsInCapital: 3 } },
        { type: 'REGIME_RESP', id: 'SURVEILLANCE_UP', label: '감시 강화 (표시 없음, 대역 G1)', hidden: true,
          when: { rc: ['RC06RO', 'RC06BC', 'RC06BR', 'RC06EL', 'RC16'], holder: 'CIC' } },          // 방첩대가 이례 정황을 보유하면 감시 강화 후보 추가
        { type: 'EVENT', id: 'N-606b', label: '정군파 분산 인사 (접점 6 → 3)' }
      ],
      notebook: { known: ['장교 세 명이 원 소속 부대로 복귀하게 되었다.', '공식적인 인사 사유는 정기 순환 인사이다.'], unknown: ['하겔이 철에서 무엇을 읽었는지'] }
    },
    'B-032F': {
      id: 'B-032F', scene: 'N606B_NONE', source: ['N-606b'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '44주 0일 (B-032 조건 불충족 또는 하겔 개인 규칙으로 억제)',
      requires: { not: { all: [{ rc: ['RC03a', 'RC03b'], holder: 'CIC' }, { rc: 'RC05a', holder: 'CIC' }, { not: { C6: 'C' } }] } },
      feed: [{ kind: '동정', title: '하겔 총장, 취임 업무보고 받아', text: '하겔 신임 육군참모총장이 취임 업무보고를 받았다. 별도의 인사 발령은 없었다.' }],
      effects: [{ type: 'REGIME_RESP', id: 'SURVEILLANCE_UP', label: '감시 강화 (표시 없음, 대역 G1)', hidden: true,
                  when: { all: [{ rc: ['RC06RO', 'RC06BC', 'RC06BR', 'RC06EL', 'RC16'], holder: 'CIC' }, { not: { C6: 'C' } }] } }]
    },

    /* ---------- B-033 감군안 축소 (FD, 44주) ---------- */
    'B-033': {
      id: 'B-033', scene: 'N404_CUTS_SHRINK', source: ['N-404'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '44주 0일',
      feed: [{ kind: '신문', title: '정부, 감군 규모 축소 … 국토건설사업 추진',
               text: '【카스텐】 정부가 당초 추진했던 감군 계획을 연방과 군부의 반대에 따라 축소하기로 했다. 정부는 실업 문제를 해결하기 위한 국토건설사업에도 착수했다. 넬에서 일자리를 잃었던 부두 노동자 일부도 이 사업에 고용될 예정이다. 다만 장성 정원을 줄이기 위한 감축안은 여전히 국방위원회에서 논의되고 있다.',
               extra: { when: { op: 'PE3' }, text: '한편 현역 장성 일부도 정부의 감군 정책에 공개적으로 반대하고 나섰다.' } }],
      effects: [{ type: 'EVENT', id: 'N-404', label: '감군안 축소·국토건설사업 착수' },
                { type: 'PLAYER_INFO', known: ['정부가 감군 규모를 축소했다.', '장성 정원 감축안은 여전히 국방위원회에 계류 중이다.'], unknown: [] }]
    },

    /* ---------- B-034 브란트의 회신 (OP — 브란트 접촉 공작 완료 시 자동정지) ---------- */
    'B-034': {
      id: 'B-034', scene: 'N602_BRANDT_REPLY', source: ['N-602'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '브란트 접촉 공작 완료 (SB_BRANDT) · 기간·비용 PROTOTYPE_ONLY · 귀속 OWNER_OPEN-R24',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '브란트의 회신', title: '강 건너 상륙여단',
        note: ['발렉이 상륙여단장 브란트 준장을 만났다.'],
        dialogue: [
          { who: '발렉', text: '자네는 지금의 군과 정부를 어떻게 보고 있나?' },
          { who: '브란트', text: '정부에도 군 수뇌부에도 실망한 지 오래입니다. 감군안 첫 줄에 저희 여단의 이름이 올라 있어도 이제는 놀랍지 않습니다.' },
          { who: '발렉', text: '자네도 고민이 많겠군.' },
          { who: '브란트', text: '저는 이미 마음을 정했습니다. 누군가 이 군을 바로 세우겠다고 나선다면, 그 사람 곁에 서겠습니다.' },
          { narr: '브란트는 잠시 발렉을 바라보았다.' },
          { who: '브란트', text: '각하라면 믿고 따르겠습니다. 다만 한 가지 약속해 주십시오. 제 부하들을 헛되이 잃지 않게 해 주십시오. 그리고 어떤 경우에도 무고한 시민이 다치는 일만은 없게 해 주십시오.' },
          { who: '발렉', text: '약속하지. 자네가 곁에 있어 든든하군.' },
          { narr: '브란트는 말없이 경례했다. 그의 얼굴에는 한결 홀가분한 기색이 돌았다.' }
        ]
      }],
      effects: [
        { type: 'EVENT', id: 'N-602', label: '브란트와의 접촉 완료 (귀속 미정 인물, 결행 적극지원으로 계산하지 않음)' },
        { type: 'PLAYER_INFO', known: ['브란트 준장은 발렉을 믿고 따르겠다고 했다.', '브란트 준장은 부하와 시민이 희생되지 않게 해 달라고 당부했다.'],
          unknown: ['연합사령부가 여단을 어떻게 볼지', '고문관이 무엇을 보고했는지'] }
      ]
    },

    /* ---------- B-035 야간 시위 (FD + 기회 이용, 47주) ---------- */
    'B-035': {
      id: 'B-035', scene: 'N506_PROTEST', source: ['N-506'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '47주 0일',
      feed: [{ kind: '신문', title: '반공·집회 규제 법안 반대 시위 … 정부, 법안 처리 보류',
               text: '【카스텐】 정부가 추진하는 반공 및 집회 규제 법안에 반대하는 야간 시위가 벌어졌다. 경찰이 시위대를 저지하는 가운데 정부는 법안 처리를 보류하기로 했다. 치안국은 혁명 1주년을 앞두고 사회적 갈등이 더욱 심해질 가능성을 우려하고 있다.' }],
      opportunity: { label: '치안국의 발표 내용을 공유한다.', note: '시위와 법안 보류에 관한 소식을 조직 구성원들에게 전한다. 소요 시간: 즉시 · 실행 횟수: 1회' },
      effects: [{ type: 'EVENT', id: 'N-506', label: '치안국의 기념일 소요 예측 근거' }]
    },

    /* ---------- OP-S1 보안 규율 완료 (OP, 짧은 내부보고) ---------- */
    'OP-S1': {
      id: 'OP-S1', scene: 'S1_DONE', source: ['S1'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '보안 규율 공작 완료 (S1) · 이후 착수하는 활동에만 시연용 관측 억제(G4, PROTOTYPE_ONLY)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'internal', label: '내부보고', title: '조직 보안 강화 완료', from: '조직 내부 보고', to: '발렉 소장',
        items: ['조직의 보안 수준이 향상되었습니다.',
                '변경된 능력치는 조직역량 패널에서 확인할 수 있습니다.']
      }],
      notebook: { known: ['보안 규율은 완료한 날부터 시작하는 활동에만 적용된다. 이미 남은 기록은 지워지지 않는다.'], unknown: [] }
    },

    /* ---------- B-036 엘스의 회신 (OP — 엘스 접촉 공작 완료 시 자동정지) ---------- */
    'B-036': {
      id: 'B-036', scene: 'N603_ELS_REPLY', source: ['N-603'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '엘스 접촉 공작 완료 (SB_ELS) · 기간·비용 PROTOTYPE_ONLY · 귀속 OWNER_OPEN-R24',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'internal', label: '내부보고', title: '엘스 대령의 편지', from: '예비사단 참모장 엘스 대령', to: '아론 발렉 소장',
        items: [
          { when: { all: [{ not: { fired: 'B-033' } }, { not: { op: 'PE3' } }] }, text: '각하께. 저 역시 군의 앞날을 깊이 걱정하고 있습니다. 사단 참모장으로서 제 자리를 비울 수는 없습니다만, 각하께서 필요로 하시는 소식은 성심껏 전해 드리겠습니다. 언제든 연락 주십시오. 엘스 올림.' },     // 축소형: 감군안 축소(N-404) 이전 완료 + PE3 미완료 (대사 분기일 뿐 관계값이 아님)
          { when: { not: { all: [{ not: { fired: 'B-033' } }, { not: { op: 'PE3' } }] } },
            text: '각하께. 저희 사단은 벌써 두 차례나 감군 대상으로 거론되었습니다. 평생을 군에 바친 장교들과 부사관들이 하루아침에 군복을 벗어야 할지도 모르는 상황입니다. 정부가 이들의 앞날을 얼마나 진지하게 고민하고 있는지 의문입니다.' },
          { when: { not: { all: [{ not: { fired: 'B-033' } }, { not: { op: 'PE3' } }] } }, text: '저 역시 군의 현 상황에 깊은 불만을 품고 있습니다. 다만 사단장님은 제가 존경하는 상관입니다. 그분께 누가 되는 일만은 피하고 싶습니다. 그 선을 지킬 수 있다면, 저는 각하의 뜻을 따르겠습니다. 엘스 올림.' }
        ]
      }],
      effects: [
        { type: 'EVENT', id: 'N-603', label: '엘스와의 접촉 완료 (귀속 미정 인물, 결행 적극지원으로 계산하지 않음)' },
        { type: 'DEPLOY', set: { liaison: { ELS: 'ACTIVE' } } },
        { type: 'PLAYER_INFO', known: ['엘스는 사단의 일정, 경계 근무 편성, 연락선을 줄 수 있다고 했다. 병력은 사단장의 것이다.'], unknown: ['엘스가 이 연락을 언제까지 유지할지'] },
        { type: 'PLAYER_INFO', when: { all: [{ not: { fired: 'B-033' } }, { not: { op: 'PE3' } }] }, known: ['엘스 대령은 앞에 나서지는 않되, 필요한 소식은 전해 주겠다고 했다.'], unknown: [] },
        { type: 'PLAYER_INFO', when: { not: { all: [{ not: { fired: 'B-033' } }, { not: { op: 'PE3' } }] } }, known: ['엘스 대령은 정부의 감군 정책에 강한 불만을 품고 있다.', '엘스 대령은 사단장에 대한 신의를 중요하게 여긴다.'], unknown: [] }
      ]
    },

    /* ---------- B-037 수도경비사 출동 대기 (FD, 48주) ---------- */
    'B-037': {
      id: 'B-037', scene: 'N605_PLAN', source: ['N-605'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '48주 0일',
      feed: [
        { kind: '신문', title: '정부, 혁명 1주년 앞두고 경계 강화',
          text: '【카스텐】 정부가 혁명 1주년을 앞두고 수도의 경계 태세를 강화했다. 내무부는 기념행사 기간 발생할 수 있는 혼란에 대비하기 위한 조치라고 설명했다.' },
        { kind: '내부보고', text: '혁명 1주년을 앞둔 방송국의 경비 관련 소식이 전해졌다.', when: { op: 'SB_BROADCAST' } }       // 방송 당직 계통 공작 완료 시 추가
      ],
      effects: [{ type: 'EVENT', id: 'N-605', label: '진압 출동 계획 (활성 Event, Snapshot 대상)', snapshot: true }]
    },

    /* ---------- B-038 회합: 역할 분담 (AP, 49주) — 선택 아님 ---------- */
    'B-038': {
      id: 'B-038', scene: 'N604_MEETING', source: ['N-604'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '49주 0일 (필요: 지도자 성립)',
      requires: { exec: true },
      closeLabel: '[역할을 정한다]',
      parts: [{
        kind: 'scene', label: '장면', title: '소른의 사무실 안쪽 방',
        note: ['[장소 : 소른의 무역회사 사무실]', '발렉이 소른의 사무실을 찾았다. 그곳에는 군을 떠난 옛 동료들과 현역 장교들이 모여 있었다.'],
        dialogue: [
          /* FB-018 R6: C2 경로별 도입(국소 삽입). 아래 기존 대사·조건부 대사는 그대로다 */
          { narr: '소른이 문까지 나와 발렉을 맞았다.', when: { C2: 'A' } },
          { who: '발렉', when: { C2: 'A' }, text: '일이 좀 익숙해졌나?' },
          { who: '소른', when: { C2: 'A' }, text: '아직 멀었습니다. 그래도 이제 제 사무실이지 않습니까.' },
          { narr: '소른은 발렉에게 차를 내주었다.', when: { C2: 'A' } },
          { who: '발렉', when: { C2: 'A' }, text: '차는 괜찮군.' },
          { who: '소른', when: { C2: 'A' }, text: '다행입니다, 각하.' },
          /* G6-C HIF-2 (표시 삽입, 승인 원문·발생 조건 불변): 소른 천거 수락 — 부임은 예정으로만 말한다 */
          { who: '발렉', when: { HIF2R: 'SORN_ACCEPT' }, text: '넬 일은 정했나?' },
          { who: '소른', when: { HIF2R: 'SORN_ACCEPT' }, text: '부임은 차관실에 미뤄 두었습니다. 그때까지는 이 방이 제 자리입니다.' },
          { who: '베크', when: { HIF2R: 'SORN_ACCEPT' }, text: '넬 자리는 소른이 받았다더군.' },
          { who: '소른', when: { HIF2R: 'SORN_ACCEPT' }, text: '부임은 아직 멀었네.' },
          { who: '베크', when: { HIF2R: 'SORN_ACCEPT' }, text: '(잠시) 그래, 아직 멀었지.' },
          { narr: '소른이 자리에서 일어나 발렉을 맞았다.', when: { C2: 'B' } },
          { who: '소른', when: { C2: 'B' }, text: '오셨습니까, 각하.' },
          { who: '발렉', when: { C2: 'B' }, text: '일은 좀 어떤가?' },
          { who: '소른', when: { C2: 'B' }, text: '아직 배울 게 많습니다. 그래도 재미있습니다.' },
          { narr: '소른은 발렉에게 자리를 권했다.', when: { C2: 'B' } },
          /* G6-C HIF-2: 소른 천거 거절 */
          { who: '발렉', when: { HIF2R: 'SORN_REFUSE' }, text: '넬 일은 미안하게 됐네.' },
          { who: '소른', when: { HIF2R: 'SORN_REFUSE' }, text: '미안하실 일은 아닙니다. 편지에 쓴 대로입니다.' },
          { who: '소른', text: '벌써 일 년이 다 되어 갑니다. 각하.' },
          { who: '발렉', text: '많은 일이 있었지.' },
          { who: '소른', text: '저는 그동안 우리가 옳은 일을 하고 있다고 믿었습니다. 군의 잘못을 바로잡고, 나라를 바꿀 수 있을 것이라고 생각했습니다.' },
          { narr: '소른은 잠시 자신의 손을 내려다보았다.' },
          { who: '소른', text: '그런데 이제 저는 군인도 아니군요.' },
          { who: '베크', text: '후회하는 건가?' },
          { who: '소른', text: '후회하지 않는다고 하면 거짓말이겠지.' },
          { who: '베크', text: '나는 아직도 아침에 눈을 뜨면 군복부터 찾게 되네.' },
          { narr: '베크는 씁쓸하게 웃었다.' },
          { who: '베크', text: '그렇게 오랫동안 입었던 옷인데, 이제는 입을 수가 없군.' },
          /* G6-C HIF-2: 베크 천거 수락 (승인 지문 「두 사람 모두 군을 떠났지만…」으로 이어진다) */
          { who: '베크', when: { HIF2R: 'BECK_ACCEPT' }, text: '그래서 다음 주부터는 다른 걸 입기로 했네. 넬 부두 현장 감독 완장이야.' },
          { who: '소른', when: { HIF2R: 'BECK_ACCEPT' }, text: '각하께서 천거하셨다고 들었습니다.' },
          { who: '발렉', when: { HIF2R: 'BECK_ACCEPT' }, text: '천거는 내가 했지만, 가겠다고 한 건 베크일세.' },
          { who: '소른', when: { HIF2R: 'BECK_ACCEPT' }, text: '(잠시) 그렇겠지요.' },
          { narr: '소른은 베크를 바라보았다. 두 사람 모두 군을 떠났지만, 그 사실을 받아들이는 방식은 서로 달랐다.' },
          { who: '발렉', text: '자네들이 군복을 벗게 된 일에 대해서는 나도 마음이 편치 않네.' },
          { who: '소른', text: '각하의 잘못이라고 생각하지는 않습니다. 다만 우리가 무엇을 위해 여기까지 왔는지는 잊지 않았으면 합니다.' },
          { who: '발렉', text: '나도 같은 생각이네.' },
          { who: '여단 작전참모', when: { op: 'SB_BRANDT' }, text: '여단장님께서는 지도자가 자신의 결정에 책임을 져야 한다고 말씀하셨습니다.' },
          { who: '소른', when: { cmd: 'COUNCIL' }, text: '우리 모두가 함께 결정한 일이라면 그 책임도 함께 져야 한다고 생각합니다.' },
          { who: '여단 작전참모', when: { cmd: 'COUNCIL' }, text: '책임을 함께 진다는 것이 아무도 책임지지 않는다는 뜻은 아니어야 합니다.' },
          { who: '베크', when: { HIF2R: 'BECK_REFUSE' }, text: '넬 자리 일은 고맙게 들었습니다. 받지는 않았지만요.' },       // G6-C HIF-2: 베크 천거 거절
          { who: '베크', when: { C5: 'B' }, text: '각하께서는 아직도 저희와 같은 생각을 하고 계십니까?' },
          { narr: '발렉은 모인 사람들의 얼굴을 바라보았다. 그들 가운데에는 이미 군인으로서의 미래를 잃은 이들도 있었다.' },
          { narr: '자신의 결정은 이제 혼자만의 문제로 끝날 수 없었다.' }
        ],
        footnote: '회의가 끝날 때 방 안의 모든 사람이 날짜를 정하는 방식을 안다. 날짜를 아는 사람은 이제 스물이 넘는다.'
      }],
      effects: [
        { type: 'ACTUAL', action: 'KNOWLEDGE_SPREAD', note: '날짜를 아는 사람 증가 (노출압력 입력, 기관 기록 아님)' },
        { type: 'DEPLOY', set: { roleMemo: true } },
        { type: 'EVENT', id: 'N-604', label: '회합: 역할 분담 (다리·의사당·방송국)' }
      ],
      notebook: { known: ['방송국 경로에는 아직 사람이 없다 (조직 내부의 상태 보고).'], unknown: [] }
    },

    /* ---------- B-039 공동 추모 합의 (FD, 49주) — 모든 경로에서 본다 ---------- */
    'B-039': {
      id: 'B-039', scene: 'N702A_AGREEMENT', source: ['N-702a'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '49주 0일',
      feed: [{ kind: '신문', title: '정부·유족회·학생연합, 혁명 1주년 공동 추모식 합의',
               text: '【카스텐】 정부와 항쟁 희생자 유족회, 학생연합이 혁명 1주년을 맞아 공동 추모식을 열기로 합의했다. 정부와 두 단체는 추모식 당일에는 별도의 거리 행진을 하지 않기로 했다. 학생연합 의장 니나 오스트는 희생자들을 추모하고 혁명의 뜻을 되새기는 자리가 되어야 한다고 밝혔다. 다만 학생연합 내부에서는 혁명 이후에도 해결되지 않은 사회적 문제들을 이유로 이번 합의에 반대하는 목소리가 나오고 있다.',
               }],
      /* M4-FB-012: 「확인되지 않은 것」은 기사가 아니라 수첩(주인공이 아직 모르는 것)의 정보다. 신문 지면에는 싣지 않고 같은 내용을 수첩에 남긴다 */
      notebook: { known: [], unknown: ['학생연합 내부 반대파가 합의를 따를지는 아직 알 수 없다.'] },
      effects: [{ type: 'EVENT', id: 'N-702a', label: '공동 추모 합의 (공개 기념행사 예고)' }]
    },

    /* ================= Layer 4-A: A7~A8 조용한 기념일과 소문 (50~53주) — R1 ③ 3.8~3.9, B-040~B-044 + 52주 N-801·N-606c ================= */

    /* ---------- B-040 소른의 편승안 (AP, 50주 1일) — 선택 D-701 ----------
     * 선택은 TAG D701 과 ACTUAL(노출압력 입력)만 남긴다. 정부 측 관측 기록(RC07)은 이 선택 TAG 로 만들지 않는다 — B-042 에서 실제 영외 대기가
     * 여러 부대에 걸쳐 일어났는지(multiUnit)로만 정한다. */
    'B-040': {
      id: 'B-040', scene: 'N701_D701', source: ['N-701'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '50주 1일 (필요: N-605, N-702a, 지도자 성립)',
      requires: { all: [{ exec: true }, { fired: ['B-037', 'B-039'] }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '소른의 판단',
        dialogue: [
          { who: '소른', text: '혁명 1주년이 다가오고 있습니다. 치안국에서는 기념일에 다시 혼란이 벌어질 가능성이 있다고 보고 있습니다.' },
          { who: '발렉', text: '정부와 학생들이 공동 추모식을 열기로 합의하지 않았나?' },
          { who: '소른', text: '학생들 모두가 그 합의에 찬성하는 것은 아니라고 합니다.' },
          { who: '발렉', text: '이번에도 시민들이 거리로 나설 거라고 생각하는 건가?' },
          { who: '소른', text: '그럴 가능성을 배제할 수는 없다고 생각합니다.' },
          { narr: '발렉은 책상 위에 놓인 신문을 다시 읽었다.' },
          { who: '발렉', text: '자네의 판단이 틀릴 수도 있네.' },
          { who: '소른', text: '물론입니다. 결국 결정은 각하께서 내리셔야 합니다.' }
        ],
        detail: [
          { strong: '자료 ①: ', text: '경비사 대대 부대대장(우리 사람)의 전언. 출동 대비 브리핑에 "학생연합 내 반대파가 합의를 깰 가능성 높음(치안국)"이라는 문장이 있었다.' },
          { strong: '자료 ②: ', text: '오늘 자 신문의 공동 추모 합의 기사.' },
          { when: { op: 'I3' }, strong: '자료 ③: ', text: '합의문 원문 대조. 반대파 대표 두 사람의 서명이 합의문에 있다. 치안국 브리핑은 합의 발표 이전 날짜로 작성되었다.' }     // 정보판단 I3 실효 시 추가
        ],
        choice: {
          id: 'D701', prompt: '기념일 전날 밤, 어디까지 부를 것인가.',
          info: { known: ['소집 범위에 따라 기념일 전날 밤 영외에서 대기하는 사람의 수가 달라진다.', '전면 소집을 하면 여러 부대의 사람이 같은 시각에 움직인다.'], unknown: [] },
          options: [
            { value: 'FULL', label: '[전면 소집] 접점과 접촉한 부대 사람까지', record: '여러 부대의 같은 시각 영외 대기, 차량 배차 기록',
              effects: [{ type: 'TAG', key: 'D701', value: 'FULL' }, { type: 'ACTUAL', action: 'D701_FULL', note: '전면 소집 명령 (노출압력 입력, 정권 인지로 해석하지 않음)' },
                        { type: 'PLAYER_INFO', known: ['전면 소집을 명했다. 여러 부대의 사람이 같은 시각에 움직인다.'], unknown: [] }] },
            { value: 'CORE', label: '[핵심만 소집] 결의한 장교들만', record: '소수의 대기',
              effects: [{ type: 'TAG', key: 'D701', value: 'CORE' }, { type: 'ACTUAL', action: 'D701_CORE', note: '핵심 소집 명령 (노출압력 입력)' },
                        { type: 'PLAYER_INFO', known: ['핵심만 소집했다. 결의한 장교들만 움직인다.'], unknown: [] }] },
            { value: 'NONE', label: '[소집하지 않는다]', record: '없음',
              effects: [{ type: 'TAG', key: 'D701', value: 'NONE' }, { type: 'PLAYER_INFO', known: ['소집하지 않기로 했다.'], unknown: [] }],
              /* H13-NARR-RECONFIRM-01 R2 W4-3 (사용자 승인 2026-12-14): DE-4 실마리 — 선택 뒤 인물 반응만. 효과·조건 불변 */
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['소른: 알겠습니다. 다들 기념일 밤을 집에서 보내라고 전하겠습니다.', '소른: 베크는 서운해하겠지요. 벌써 군화를 닦아 두었다고 했는데 말입니다.', '발렉은 웃지 않았다. 베크처럼 군화를 닦아 둔 사람이 한 둘이 아닐테니.'] }] }
          ]
        }
      }],
      effects: [{ type: 'EVENT', id: 'N-701', label: '소른의 편승안 (D-701)' }]
    },

    /* ---------- B-041 기념일 (AP, 51주 0일) — 모든 경로 ---------- */
    'B-041': {
      id: 'B-041', scene: 'N702B_DAY', source: ['N-702b'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '51주 0일',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'news', label: '신문', title: '혁명 1주년 … 시민과 유족, 학생들 함께 희생자 추모',
        lead: ['【카스텐】 구정권을 무너뜨린 시민 항쟁이 일어난 지 일 년이 되었다.', '수도에서 열린 혁명 1주년 기념식에는 시민들과 희생자 유족, 학생들이 함께 참석해 희생자들의 넋을 기렸다.', '당초 우려와 달리 기념식은 별다른 충돌 없이 마무리됐다.'],
        detail: [{ when: { D701: ['FULL', 'CORE'] }, text: '기념일이 지나갔다. 우려했던 혼란은 일어나지 않았다.' }]
      }],
      effects: [
        { type: 'EVENT', id: 'N-702b', label: '조용한 기념일 (출동 명령 없음)', snapshot: true },
        { type: 'EVENT', id: 'N-605', label: '진압 출동 계획 — 출동 대기 해제', status: 'LIFTED', snapshot: true }
      ]
    },

    /* ---------- B-042 헛걸음의 흔적과 반응 (AP, 51주 1일) ----------
     * 규모(7.7)는 실제 참여 부대로 정한다. RC07(여러 부대의 동시 영외 대기·차량 움직임)은 전면 소집이고 참여 부대가 둘 이상일 때만 생긴다.
     * 연방은 브란트 접촉을 완료했을 때만 RC07 을 함께 보유한다 (고문관 보고). 결의 장교·예편자뿐이면 다부대 동기화 관측이 아니다 (시연 규칙, R1 표와 다름 → 진행 원장 기록). */
    'B-042': {
      id: 'B-042', scene: 'N703_N704_AFTER', source: ['N-703', 'N-704'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '51주 1일 (필요: D-701 전면 또는 핵심)',
      requires: { D701: ['FULL', 'CORE'] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'internal', label: '내부보고', title: '소른의 보고', from: '소른', to: '아론 발렉 소장',
        items: [
          '각하께.', '어제의 일에 대해 보고드립니다.',
          { when: { all: [{ D701: 'FULL' }, { op: 'SB_BRANDT' }, { multiUnit: true }] }, text: '어젯밤 영외에서 대기한 사람은 서른넷입니다. 여단 둘, 예비사단 하나, 경비사 하나, 그리고 예편자들입니다. 차량은 일곱 대가 나갔습니다. 오늘 오전까지 전원 복귀했고 이탈자는 없습니다. 누가 밖에서 무슨 말을 했는지는 모릅니다.' },
          { when: { all: [{ D701: 'FULL' }, { not: { op: 'SB_BRANDT' } }, { multiUnit: true }] }, text: '어젯밤 영외에서 대기한 사람은 열 남짓입니다. 예비사단 하나, 경비사 하나, 그리고 예편자들입니다. 오늘 오전까지 전원 복귀했고 이탈자는 없습니다. 누가 밖에서 무슨 말을 했는지는 모릅니다.' },
          { when: { all: [{ D701: 'FULL' }, { not: { multiUnit: true } }] }, text: '어젯밤 영외 대기는 결의한 장교들뿐이었습니다. 다른 부대의 사람은 없었습니다. 전원 복귀했습니다.' },
          { when: { D701: 'CORE' }, text: '어젯밤 영외 대기는 여섯이었습니다. 차량은 쓰지 않았습니다. 전원 복귀했습니다.' },
          '다행히 별다른 사고는 없었습니다.', '하지만 저의 판단이 틀렸습니다. 각하와 여러 동료에게 걱정을 끼쳐 드린 점에 대해 송구스럽게 생각합니다.', '소른 올림.'
        ],
        detail: [
          { when: { all: [{ D701: 'FULL' }, { op: 'SB_BRANDT' }] }, strong: '브란트: ', text: '각하, 제 부하들은 제가 내리는 판단을 믿고 있습니다. 그 신뢰를 잃게 되는 일이 없었으면 합니다.' },
          { when: { all: [{ D701: 'FULL' }, { op: 'SB_ELS' }] }, text: '엘스의 직접 회신은 없었다. 다만 예비사단 정보참모를 통해 그가 당분간 연락을 받고 싶지 않다고 전해왔다.' },
          { when: { all: [{ D701: 'FULL' }, { op: 'SB_ROCH' }] }, strong: '로흐: ', text: '시민들이 무사히 기념식을 마쳤다는 소식을 듣고 안도했습니다. 그날의 희생이 되풀이되는 일은 없어야겠지요.' },
          { when: { D701: 'CORE' }, text: '별다른 추가 소식은 전해지지 않았다.' }
        ]
      }],
      effects: [
        { type: 'ACTUAL', action: 'WASTED_TRIP', note: '헛걸음한 사람들의 입 (노출압력 입력)' },
        { type: 'EVENT', id: 'N-703', label: '헛걸음의 흔적' },
        /* RC07: 실제로 여러 부대가 같은 시각 영외 대기·배차한 경우에만. 선택 TAG 만으로는 만들지 않는다 */
        { type: 'RC', op: 'create', id: 'RC07', when: { all: [{ D701: 'FULL' }, { multiUnit: true }] } },
        { type: 'RC', op: 'share', ids: ['RC07'], to: 'PATRON', when: { all: [{ D701: 'FULL' }, { multiUnit: true }, { op: 'SB_BRANDT' }] } },     // 연방: 브란트 장면 완료 시 고문관 보고
        { type: 'TAG', key: 'BRANDT_WARNED', value: true, when: { all: [{ D701: 'FULL' }, { op: 'SB_BRANDT' }] } },                               // 원인 자료 (세력기반 Owner). 완료된 접촉은 지워지지 않는다
        { type: 'DEPLOY', set: { liaison: { ELS: 'SILENT' } }, when: { all: [{ D701: 'FULL' }, { op: 'SB_ELS' }] } },                           // 엘스 연락 상태만 단절 — personRel.ELS 는 그대로
        { type: 'SYS_PANEL', panel: 'sb', ops: ['SB_ELS_RE'], when: { all: [{ D701: 'FULL' }, { op: 'SB_ELS' }] } },                             // 엘스 재접촉 공작 개방 (단절 회복 조건)
        { type: 'EVENT', id: 'N-704', label: '엘스 연락 단절 (ELS_SILENT) — 재접촉으로 회복', when: { all: [{ D701: 'FULL' }, { op: 'SB_ELS' }] } },
        { type: 'PLAYER_INFO', known: ['엘스 대령은 당분간 연락을 원하지 않는다는 뜻을 밝혔다.'], unknown: ['엘스가 다음 헛걸음을 얼마나 참을지'],
          when: { all: [{ D701: 'FULL' }, { op: 'SB_ELS' }] } },
        { type: 'PLAYER_INFO', known: ['브란트 준장은 부하들의 신뢰를 잃는 것을 우려하고 있다.'], unknown: [], when: { all: [{ D701: 'FULL' }, { op: 'SB_BRANDT' }] } }
      ]
    },
    'B-042F': {
      id: 'B-042F', scene: 'N703_QUIET', source: ['N-703'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '51주 1일 (D-701 소집하지 않음)',
      requires: { D701: 'NONE' },
      feed: [{ kind: '내부보고', text: '혁명 1주년 기념식은 별다른 충돌 없이 끝났다. 조직 내부에서도 특이 사항은 없었다.' }]
    },

    /* ---------- B-044 총리·총장 접견 (FD, 52주) ---------- */
    'B-044': {
      id: 'B-044', scene: 'N801_PM_MEETS', source: ['N-801'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '52주 0일',
      feed: [{ kind: '동정', title: '세베린 총리, 하겔 육군참모총장 접견', text: '【카스텐】 세베린 총리가 하겔 육군참모총장을 접견했다. 총리실은 이번 접견이 통상적인 업무 보고를 위한 자리였다고 밝혔다.' }],
      effects: [{ type: 'PLAYER_INFO', known: [], unknown: ['총리와 총장 사이에 무엇이 오갔는지'] }]
    },

    /* ---------- 52주 정권 측 처리(숨김) — N-801 연방→총리, N-606c 방첩대→하겔 (대역 G1, PROTOTYPE_ONLY) ----------
     * 정보 경계: 연방 보유분만 총리에게(N-801), 방첩대 보유분만 하겔 개인에게(N-606c). 연방→하겔, 방첩대→총리 경로는 없다.
     * 입력은 기관의 실제 보유 RC 와 하겔 개인 C6 반응 규칙뿐이다. D-701 선택 TAG·C1~C5 는 읽지 않는다 (F5). 플레이어 화면 표시 없음. */
    'R-N801': {
      id: 'R-N801', scene: 'N801_HIDDEN', source: ['N-801'], pause: 'FD', hidden: true, status: 'PROTOTYPE_ONLY', trigger: '52주 0일 (연방 → 총리)',
      effects: [
        { type: 'RC', op: 'share', ids: ['RC06BR', 'RC07'], to: 'PM', from: 'PATRON' },
        { type: 'REGIME_RESP', id: 'N801_PM_INQUIRY', hidden: true, label: '총리가 하겔에게 문의 — 특정 부대의 이상 움직임 (연방 보유분: 만남과 움직임까지)', when: { rc: ['RC06BR', 'RC07'], holder: 'PM' } },
        { type: 'REGIME_RESP', id: 'N801_PM_INQUIRY', hidden: true, label: '총리가 하겔에게 문의 — 정가 풍설 수준', when: { not: { rc: ['RC06BR', 'RC07'], holder: 'PM' } } },
        { type: 'REGIME_RESP', id: 'N801_HAGEL_REPLY', hidden: true, label: '하겔의 답: "확인해 보겠습니다"', when: { C6: 'A' } },
        { type: 'REGIME_RESP', id: 'N801_HAGEL_REPLY', hidden: true, label: '하겔의 답: "근거 없는 풍설입니다. 군 내부 일은 총장이 처리합니다"', when: { C6: 'B' } },
        { type: 'REGIME_RESP', id: 'N801_HAGEL_REPLY', hidden: true, label: '하겔의 답: "근거 없습니다"', when: { C6: 'C' } }
      ]
    },
    'R-N606C': {
      id: 'R-N606C', scene: 'N606C_HIDDEN', source: ['N-606c'], pause: 'FD', hidden: true, status: 'PROTOTYPE_ONLY', trigger: '52주 0일 (방첩대 → 하겔, N-801 직후)',
      effects: [
        { type: 'RC', op: 'share', ids: ['RC06RO', 'RC07'], to: 'COS_PERSONAL', from: 'CIC' },                       // 방첩대 특별 보고: 수도 경비 부대 관련 이례 정황만
        { type: 'REGIME_RESP', id: 'ROSTER_CHECK', label: '근무표 점검 (대역 G1)',
          when: { all: [{ rc: ['RC06RO', 'RC07'], holder: 'CIC' }, { not: { C6: 'C' } }] } },
        { type: 'REGIME_RESP', id: 'N606C_SUPPRESSED', hidden: true, label: '방첩대 특별 보고 — 하겔이 서랍에 둠 (발렉·조직 대상 조치 억제)',
          when: { all: [{ rc: ['RC06RO', 'RC07'], holder: 'CIC' }, { C6: 'C' }] } }
      ]
    },

    /* ---------- Layer 4-A 경계 (콘텐츠 아님, 진행 표시) ---------- */
    'L4A-END': {
      id: 'L4A-END', scene: 'LAYER4A_BOUNDARY', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, chip: 'Layer 4-A 완료 경계',
      title: '항쟁 후 53주 — 여기까지가 Layer 4-A 입니다',
      lead: [
        '0~53주의 사건·대사, 선택 C1~C6·D-701, 소집 규모에 따른 헛걸음·엘스 연락 단절, 52주 정권 측 정보 전달(연방→총리, 방첩대→하겔)이 구현되어 있습니다.',
        '이 경계에서 아직 끝나지 않은 공작(엘스 재접촉 등)은 폐기되거나 강제로 완료되지 않고, 다음 단계에서 시간이 흐르면 원래 완료 예정일에 처리됩니다. 53주 이후(엘스 재접촉 회신, 두 번째 날짜, 할름의 2차 면담, 하겔의 호출, 결행)는 아직 구현되지 않았습니다.'
      ]
    },

    /* ================= Layer 4-B: A8 소문과 두 번째 날짜 (53~56주) — R1 ③ 3.9, B-043·B-045~B-052 ================= *
     * 날짜는 모두 절대 값이다 (상대 표현 "다음 주 엿새째", "모레", "이번 주 여섯째 날" 은 쓰지 않는다 — 진행 원장 참조):
     *   원래 날짜 = 항쟁 후 54주 6일(day 384) · 시청 앞 집회 = 54주 6일 ~ 55주 0일(day 384~386 미만) · 재지정 날짜 = 55주 3일(day 388), 18시에 B-052.
     * 결행 선언(X-00)·Snapshot·결과는 Layer 5. 예약일/선언 요청에 닿으면 X-HANDOFF-R / X-HANDOFF-D 로 안전하게 정지한다. */

    /* ---------- B-043 엘스 재접촉 완료 (OP — SB_ELS_RE 완료 시, 51주 1일 착수 → 53주 1일) ---------- */
    'B-043': {
      id: 'B-043', scene: 'ELS_RECONTACT_DONE', source: ['N-704'], pause: 'AP', status: 'SCENARIO_CONTENT', opCard: true,
      trigger: '엘스 재접촉 공작 완료 (SB_ELS_RE) · 기간 PROTOTYPE_ONLY · 귀속 OWNER_OPEN-R24',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '엘스의 회신', title: '엘스와의 재회',
        note: ['발렉이 엘스 대령을 다시 만났다. 엘스는 자리에 앉아서도 외투를 벗지 않았다.'],
        dialogue: [
          { who: '발렉', text: '다시 만나 주어서 고맙네.' },
          { who: '엘스', when: { op: 'SB_BRANDT' }, text: '사실 오늘 이 자리에 나오는 것도 많이 고민했습니다.' },
          { who: '엘스', when: { not: { op: 'SB_BRANDT' } }, text: '사실 오늘 이 자리에 나오는 것도 많이 고민했습니다.' },   // 시연 변형(PROTOTYPE_ONLY): 브란트 접촉이 없으면 소집 규모가 다르다
          { who: '발렉', text: '지난번 일 때문인가?' },
          { who: '엘스', text: '그렇습니다. 제가 내린 판단 때문에 아무 잘못도 없는 부하들이 곤란한 처지가 될 수 있다는 생각이 들었습니다.' },
          { who: '발렉', text: '자네가 무엇을 걱정하는지 알고 있네.' },
          { who: '엘스', text: '사단장님께도 면목이 없습니다. 그분은 지금도 저를 믿고 계십니다.' },
          { narr: '엘스는 한동안 말이 없었다.' },
          { who: '엘스', text: '각하, 더 이상 그분과 제 부하들을 실망시키고 싶지 않습니다.' },
          { who: '발렉', text: '자네의 뜻을 이해하네.' }
        ]
      }],
      /* 완료 효과(연락 상태 ELS_SILENT 해제)는 공작 효과(LIAISON)가 이미 적용했다. 엘스 관계값(personRel)은 올리지 않는다 — 이중 보상 없음 */
      effects: [
        { type: 'EVENT', id: 'N-704', label: '엘스 연락 회복 (재접촉 완료)', status: 'RESOLVED' },
        { type: 'TAG', key: 'ELS_WARNED', value: true },                    // 원인 자료 "다음에 또 헛걸음이면 없다" (세력기반 Owner)
        { type: 'PLAYER_INFO', known: ['엘스 대령과 다시 연락이 이루어졌다.', '엘스는 상관과 부하들에 대한 책임 때문에 깊이 고민하고 있다.'], unknown: ['사단장이 알았는지'] }
      ]
    },

    /* ---------- B-046 두 번째 날짜 (FD, 53주 0일) — N-804. 성립 조건: 브란트 장면 완료, 또는 (접점 ≥ 1 그리고 로흐 장면 완료) ---------- */
    'B-046': {
      id: 'B-046', scene: 'N804_DATE', source: ['N-804'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '53주 0일 (성립: 브란트 장면 완료 또는 접점 ≥ 1 + 로흐 장면 완료)',
      requires: { any: [{ op: 'SB_BRANDT' }, { all: [{ op: 'SB_ROCH' }, { contacts: true }] }] },
      feed: [{ kind: '내부보고', title: '소른의 편지', text: '각하께. 앞으로의 일정에 관한 논의가 마무리되었습니다. 지난번과 같은 일이 되풀이되지 않기를 바랍니다. 소른 올림.' }],
      effects: [
        { type: 'TAG', key: 'SECOND_DATE', value: '54-6' },
        { type: 'SYS_EXEC', original: 384 },                                 // 원래 날짜 = 54주 6일 (day 384)
        { type: 'ACTUAL', action: 'KNOWLEDGE_SPREAD', note: '날짜를 아는 사람 증가 (노출압력 입력, 기관 기록 아님)' },
        { type: 'PLAYER_INFO', dates: [{ text: '조직이 잡은 날짜 (두 번째 날짜): 항쟁 후 54주 6일 밤', day: 384 }], known: [], unknown: [] },
        { type: 'EVENT', id: 'N-804', label: '두 번째 날짜 설정 (54주 6일)' }
      ]
    },
    /* N-806s: 날짜를 잡을 근거가 없을 때의 대체 카드 — "준비 태세 유지/해제" (문안·효과 PROTOTYPE_ONLY. 원문에 문안 없음) */
    'B-046F': {
      id: 'B-046F', scene: 'N806S_STANDBY', source: ['N-806s'], pause: 'AP', status: 'PROTOTYPE_ONLY', trigger: '53주 0일 (두 번째 날짜 불성립)',
      requires: { not: { any: [{ op: 'SB_BRANDT' }, { all: [{ op: 'SB_ROCH' }, { contacts: true }] }] } },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'internal', label: '내부보고', title: '소른의 보고', from: '소른', to: '발렉 소장',
        items: ['각하, 아직 앞으로의 일정을 확정하지 못했습니다.', '동료들도 각하의 결정을 기다리고 있습니다. 지금의 상태를 계속 유지할 것인지 결정해 주십시오.'],
        choice: {
          id: 'N806S', prompt: '조직을 어떻게 둘 것인가.',
          info: { known: ['날짜가 없으면 결행을 예약할 수도, 날짜를 다시 잡을 수도 없다.', '결행 버튼은 이 결정과 따로 쓸 수 있다.'], unknown: [] },
          options: [
            /* H13-NARR-RECONFIRM-01 R2 WG-1·WG-2 (사용자 승인 2026-12-14): GO-B·DE-4 실마리 — 두 선택지에 같은 무게의 답신. 효과·조건 불변 */
            { value: 'KEEP', label: '[준비 태세를 유지한다]', record: '없음', effects: [{ type: 'TAG', key: 'N806S', value: 'KEEP' }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['소른의 답신은 짧았다.', '「알겠습니다. 모두 지금 있는 자리에서 기다리겠습니다.」', '답신 끝에는 한 줄이 더 붙어 있었다. 「저희들 모두 결행 날짜만 기다리고 있습니다.」', '수첩을 덮으려던 발렉의 눈길이 날짜를 적으려고 비워 둔 칸에 잠시 머물렀다.'] }] },
            { value: 'RELEASE', label: '[준비 태세를 해제한다]', record: '없음', effects: [{ type: 'TAG', key: 'N806S', value: 'RELEASE' }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['소른의 답신은 하루 늦게 왔다.', '「알겠습니다. 사람들에게는 각하의 뜻이라고 전하겠습니다.」', '답신은 그게 전부였다. 그 말을 들은 사람들이 어디로 갔는지는 알 수 없었다.'] }] }
          ]
        }
      }]
    },

    /* ---------- B-045 신문: 풍설과 집회 예고 (AP, 53주 2일) — N-802·N-803 ----------
     * 가십은 치안국이 이례 정황(RC06S)을 보유할 때만 생긴다(RC08 대통령 측근은 이 시연에서 비활성). 공개 풍설 RC15 는 어떤 후보 조건에도 쓰이지 않는다. */
    'B-045': {
      id: 'B-045', scene: 'N802_N803_PAPER', source: ['N-802', 'N-803'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '53주 2일',
      closeLabel: '닫고 시간 재개',
      parts: [
        /* G6-C HIF-4: 불허 문안(B045H)은 별도 카드가 아니라 같은 카드의 조건부 문안이다 — 앞의 두 문안(승인 원문)은 B045H 가 아닐 때만, 뒤의 두 문안은 B045H 일 때만 나온다 */
        {
          when: { all: [{ rc: 'RC06S' }, { not: B045H }] }, kind: 'news', label: '신문', title: '군 내부 집단행동설 … 국방부 "사실무근"',
          lead: ['【카스텐】 일부 장교들이 정부에 반대하는 집단행동을 준비하고 있다는 소문이 정가에서 확산되고 있다.',
                 '국방부 대변인은 이러한 소문은 사실무근이며 군 내부에 별다른 동요가 없다고 밝혔다.',
                 '육군본부는 공식적인 논평을 내놓지 않았다.'],
          detail: [
            '지난주 세베린 총리는 하겔 육군참모총장을 접견한 바 있다. 총리실은 통상적인 업무 보고를 위한 자리였다고 설명했다.',
            { strong: '학생연합 등, 통일 문제 토론 집회 예고', text: '' },
            '【카스텐】 전국학생연합과 일부 혁신 단체들이 통일 문제를 논의하기 위한 이틀간의 집회를 예고했다.',
            '내무부는 아직 집회 허가 여부를 결정하지 않았다.'
          ]
        },
        {
          when: { all: [{ not: { rc: 'RC06S' } }, { not: B045H }] }, kind: 'news', label: '신문', title: '학생연합 등, 통일 문제 토론 집회 예고',
          lead: ['【카스텐】 전국학생연합과 일부 혁신 단체들이 통일 문제를 논의하기 위한 이틀간의 집회를 예고했다.', '내무부는 아직 집회 허가 여부를 결정하지 않았다.']
        },
        {
          when: { all: [{ rc: 'RC06S' }, B045H] }, kind: 'news', label: '신문', title: '군 내부 집단행동설 … 국방부 "사실무근"',
          lead: ['【카스텐】 일부 장교들이 정부에 반대하는 집단행동을 준비하고 있다는 소문이 정가에서 확산되고 있다.',
                 '국방부 대변인은 이러한 소문은 사실무근이며 군 내부에 별다른 동요가 없다고 밝혔다.',
                 '육군본부는 공식적인 논평을 내놓지 않았다.'],
          detail: [
            '지난주 세베린 총리는 하겔 육군참모총장을 접견한 바 있다. 총리실은 통상적인 업무 보고를 위한 자리였다고 설명했다.',
            { strong: '내무부, 통일 문제 토론 집회 불허 … 학생연합 "예고한 날 광장에서 연다"', text: '' },
            '【카스텐】 내무부가 전국학생연합과 일부 혁신 단체가 예고한 통일 문제 토론 집회를 허가하지 않기로 했다. 내무부는 보류된 집회 규제 법안을 적용한게 아니라 현행 집회법에 따라 결정했다고 밝혔다.',
            '학생연합 의장 니나 오스트는 "추모는 정부와 함께했지만, 토론까지 허가받을 생각은 아니다"라며 예고한 날 시청 앞에서 집회를 열겠다고 말했다.',
            { when: { any: [{ op: 'I2' }, { op: 'I3' }] }, text: '자료: 학생연합 안에서도 의견이 갈린다. 공동 추모 합의에 반대했던 쪽은 불허를 오히려 반기는 분위기라고 한다.' },
            { when: { op: 'I3' }, text: '대조: 학생연합 공고문의 날짜는 불허 통지 이후에도 바뀌지 않았다.' }
          ]
        },
        {
          when: { all: [{ not: { rc: 'RC06S' } }, B045H] }, kind: 'news', label: '신문', title: '내무부, 통일 문제 토론 집회 불허 … 학생연합 "예고한 날 광장에서 연다"',
          lead: ['【카스텐】 내무부가 전국학생연합과 일부 혁신 단체가 예고한 통일 문제 토론 집회를 허가하지 않기로 했다. 내무부는 보류된 집회 규제 법안을 적용한게 아니라 현행 집회법에 따라 결정했다고 밝혔다.',
                 '학생연합 의장 니나 오스트는 "추모는 정부와 함께했지만, 토론까지 허가받을 생각은 아니다"라며 예고한 날 시청 앞에서 집회를 열겠다고 말했다.'],
          detail: [
            { when: { any: [{ op: 'I2' }, { op: 'I3' }] }, text: '자료: 학생연합 안에서도 의견이 갈린다. 공동 추모 합의에 반대했던 쪽은 불허를 오히려 반기는 분위기라고 한다.' },
            { when: { op: 'I3' }, text: '대조: 학생연합 공고문의 날짜는 불허 통지 이후에도 바뀌지 않았다.' }
          ]
        }
      ],
      effects: [
        { type: 'RC', op: 'create', id: 'RC15', when: { rc: 'RC06S' } },                                           // 공개 풍설 (1차 출처 꼬리표 RC06s). 재보도는 사건을 늘리지 않는다
        { type: 'RC', op: 'share', ids: ['RC06S'], to: 'PM', from: 'POLICE_INTEL', when: { rc: 'RC06S' } },       // N-802: 치안국 보유분 → 총리
        { type: 'REGIME_RESP', id: 'CAFE_SURVEILLANCE', label: '소른 사무실 맞은편 다방 감시 (대역 G1)', hidden: true, when: { rc: 'RC06S', holder: 'PM' } },
        { type: 'EVENT', id: 'N-802', label: '군 일각 불온 움직임 풍설 (공개 풍설)', when: { rc: 'RC06S' } },
        { type: 'EVENT', id: 'N-803', label: '시청 앞 집회 예고 (54주 6일 ~ 55주 0일, 광장 점유 창)', window: [384, 386], snapshot: true },
        { type: 'PLAYER_INFO', dates: [{ text: '시청 앞 집회: 항쟁 후 54주 6일 ~ 55주 0일', day: 384 }],
          known: [], unknown: ['풍설의 출처', '접견에서 오간 내용'], when: { not: B045H } },
        /* G6-C HIF-4 (B045H): 같은 N-803 창·같은 결과 입력. 바뀌는 것은 표시 문구·후속 보도·후일담 표식(TAG HIF4)뿐이다 */
        { type: 'TAG', key: 'HIF4', value: 'DENIED', when: B045H },
        { type: 'SYS_SCHEDULE', card: 'HIF4-F', at: [55, 1], rank: 0, when: B045H },
        { type: 'PLAYER_INFO', dates: [{ text: '시청 앞 집회(당국 불허): 항쟁 후 54주 6일 ~ 55주 0일', day: 384 }],
          known: ['학생들은 불허에도 예고한 날 모이겠다고 했다.'], unknown: ['풍설의 출처', '접견에서 오간 내용'], when: B045H }
      ]
    },

    /* ---------- B-047 할름의 2차 면담 · 편지 · 정세 판단 메모 (AP, 53주 4일) — N-805 ----------
     * 2차 면담(RC05b)은 방첩대가 RC05a 와 이례 정황(사건 단위, 공개 풍설 RC15 제외)을 함께 보유하고 N-801 이 일어난 뒤에만. 할름은 질문받은 범위만 진술한다.
     * RC07L(배차)은 RC07 을 방첩대가 보유할 때만 묻는다. C5 태그는 방첩대 입력이 아니다 — RC05a 보유 여부(실제 기록)로만 갈린다. */
    'B-047': {
      id: 'B-047', scene: 'N805_HALM_LETTER', source: ['N-805'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '53주 4일 (2차 면담: RC05a + 방첩대 이례 정황 + N-801)',
      closeLabel: '닫고 시간 재개',
      parts: [
        {
          when: { all: [{ rc: 'RC05b' }, { C4: 'A' }] }, kind: 'letter', label: '편지', title: '할름의 편지',
          lines: [
            '각하께.',
            '얼마 전 방첩대에서 저를 다시 불렀습니다.',
            '지난번과 마찬가지로 제가 직접 보고 알고 있는 사실에 대해서만 답했습니다.',
            { when: { rc: 'RC07L' }, text: '기념일 전날 밤의 차량 배차 대장도 물었습니다. 제 책상을 지나간 것이니 답했습니다.' },
            '저 역시 이 일이 어디까지 이어질지 걱정하고 있습니다.',
            '각하께서 저를 어떻게 생각하실지는 모르겠습니다. 그러나 군인으로서 사실을 숨기는 것이 옳다고는 생각하지 않습니다.',
            '넬에서 각하와 함께 근무했던 시절은 제게도 소중한 기억입니다.',
            '언젠가 다시 뵙게 된다면 서로에게 떳떳한 모습으로 인사드릴 수 있었으면 좋겠습니다.',
            '부디 제 입장을 헤아려 주시기를 바랍니다.'
          ],
          sign: '할름 올림.'
        },
        {
          when: { all: [{ rc: 'RC05b' }, { C4: 'B' }] }, kind: 'letter', label: '편지', title: '할름의 편지',
          lines: [
            '각하께.',
            '새 근무지에도 방첩대가 찾아왔습니다.',
            '지난번처럼 제가 직접 보고 알고 있는 사실에 대해서만 답했습니다.',
            '전출을 요청하셨던 날의 말씀이 저를 지켜 준 것이었는지는 지금도 알지 못합니다.',
            '다만 이 일이 어디까지 이어질지는 저도 걱정이 됩니다.',
            '언젠가 다시 뵙게 된다면, 그날 문 앞에서 하지 못한 말을 드리고 싶습니다.',
            '부디 건강하십시오.'
          ],
          sign: '할름 올림.'
        },
        {
          when: { all: [{ rc: 'RC05b' }, { C4: 'C' }] }, kind: 'letter', label: '편지', title: '할름의 편지',
          lines: [
            '각하께.',
            '얼마 전 방첩대에서 저를 다시 불렀습니다.',
            '지난번과 마찬가지로 제가 직접 보고 알고 있는 사실에 대해서만 답했습니다.',
            { when: { rc: 'RC07L' }, text: '기념일 전날 밤의 차량 배차 대장도 물었습니다. 제 책상을 지나간 것이니 답했습니다.' },
            '약속하신 건의에 대해서는 이제 여쭙지 않겠습니다. 그 건의가 어떻게 되었는지 저는 알지 못합니다. 다만 그날 약속하시던 각하의 얼굴은 기억하고 있습니다.',
            '저 역시 이 일이 어디까지 이어질지 걱정하고 있습니다.',
            '언젠가 다시 뵙게 된다면 서로에게 떳떳한 모습으로 인사드릴 수 있었으면 좋겠습니다.',
            '부디 건강하십시오.'
          ],
          sign: '할름 올림.'
        },
        {
          kind: 'internal', label: '내부보고 · 정세 판단 보고', title: '정세 판단 보고', from: '조직 정보 담당', to: '발렉 소장',
          items: [
            { when: { all: [{ resp: 'ROSTER_CHECK' }, { op: 'SB_ROCH' }] }, text: '자료 ①: 경비연대 로흐 대령의 전언. 방첩대 요원이 연대 근무표 사본을 가져갔다. 무엇 때문인지는 말하지 않았다.' },
            { when: { all: [{ op: 'SB_BRANDT' }, { rc: 'RC06BR', holder: 'PM' }] }, text: '자료 ②: 상륙여단 브란트 준장의 전언. 연합사 검열관이 여단을 찾아오겠다고 알려 왔다. 정해진 검열 날짜와는 석 주나 차이가 난다.' },
            { when: { resp: 'CAFE_SURVEILLANCE' }, text: '자료 ③: 소른의 사무실 맞은편 다방에 같은 손님이 사흘째 앉아 있다. 차 한 잔으로 하루를 보낸다.' },
            { when: { all: [{ fired: 'B-045' }, { rc: 'RC06S' }] }, text: '자료 ④: 이틀 전 신문 보도. 「군 내부 집단행동설 … 국방부 "사실무근"」' },
            { when: { any: [{ all: [{ resp: 'ROSTER_CHECK' }, { op: 'SB_ROCH' }] }, { all: [{ op: 'SB_BRANDT' }, { rc: 'RC06BR', holder: 'PM' }] }, { resp: 'CAFE_SURVEILLANCE' }] },
              text: '종합하면, 여러 곳에서 저마다 저희 주변을 살피기 시작한 것으로 보입니다. 다만 지금까지 드러난 사실만으로는 누가 무엇을 얼마나 알고 있는지 단정하기 어렵습니다.' },
            { when: { not: { any: [{ all: [{ resp: 'ROSTER_CHECK' }, { op: 'SB_ROCH' }] }, { all: [{ op: 'SB_BRANDT' }, { rc: 'RC06BR', holder: 'PM' }] }, { resp: 'CAFE_SURVEILLANCE' }] } },
              text: '현재까지 별다른 이상 징후는 확인되지 않았습니다.' },
            { when: { any: [{ all: [{ resp: 'ROSTER_CHECK' }, { op: 'SB_ROCH' }] }, { all: [{ op: 'SB_BRANDT' }, { rc: 'RC06BR', holder: 'PM' }] }] },
              text: '총리와 총장 사이에 어떤 이야기가 오갔는지는 아직 확인하지 못했습니다.' },
            { when: { all: [{ op: 'I2' }, { resp: 'ROSTER_CHECK' }, { op: 'SB_BRANDT' }, { rc: 'RC06BR', holder: 'PM' }] },
              text: '교차검증: 연합사 정기 검열표와 맞춰 보면 ②는 정기 검열이 아닙니다. 연합사가 여단만 따로 들여다보려는 것입니다. ①은 방첩대, ②는 연합사에서 나온 움직임으로, 출처가 서로 다릅니다.' }     // 정보판단 I2 실효 시 추가
          ]
        }
      ],
      effects: [
        /* 2차 면담: RC05a 보유 + 방첩대 이례 정황(RC15 제외) + N-801 발생 */
        { type: 'RC', op: 'create', id: 'RC05b', when: { all: [{ rc: 'RC05a', holder: 'CIC' }, { rc: ['RC06BR', 'RC06RO', 'RC06EL', 'RC06BC', 'RC07', 'RC16'], holder: 'CIC' }, { fired: 'R-N801' }] } },
        { type: 'RC', op: 'create', id: 'RC07L', when: { all: [{ rc: 'RC05b' }, { rc: 'RC07', holder: 'CIC' }, { fired: 'B-013' }] } },
        { type: 'EVENT', id: 'N-805', label: '할름의 2차 면담 (방첩대)', when: { rc: 'RC05b' } },
        { type: 'PLAYER_INFO', known: ['할름은 방첩대에서 두 번째 조사를 받았다.'], unknown: [], when: { rc: 'RC05b' } },
        { type: 'PLAYER_INFO', known: [], unknown: ['방첩대가 두 번째 면담을 어떻게 해석했는지'] }
      ]
    },

    /* ---------- B-048 장면 3 ① 총장실 (AP, 54주 1일) — N-807, 하겔 규칙(7.4): C6(나)+하겔이 보고받은 수도 경비 관련 이례 → 호출·질문 / (가) 공문+휴가 권고+출장 승인 지연 / (나, 이례 없음) 공문 / (다) 미발생 ---------- */
    'B-048': {
      id: 'B-048', scene: 'N807_HAGEL', source: ['N-807'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '54주 1일 (하겔 호출 — C6(나) + 하겔이 방첩대 보고로 아는 수도 경비 부대 관련 이례 정황) · 대응 선택 G1',
      requires: { all: [{ C6: 'B' }, { rc: ['RC06RO', 'RC07'], holder: 'COS_PERSONAL' }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '',
        note: [
          '[장소 : 육군본부 총장실]',
          '하겔 총장의 호출을 받은 발렉이 수도에 올라왔다.',
        ],
        dialogue: [
          { narr: '하겔은 발렉에게 자리를 권하지 않았다.', when: { HIF5: 'REFUSE' } },       // G6-C HIF-5 (표시 삽입): 관저에서 제안을 거절한 판
          { who: '하겔', text: '얼마 전에 총리를 만났네. 군 내부에 심상치 않은 움직임이 있다는 이야기를 하더군.' },
          { who: '발렉', text: '그렇습니까.' },
          { who: '하겔', text: '나는 그런 이야기를 쉽게 믿지 말라고 했네. 군 내부의 문제라면 내가 책임지고 처리하겠다고도 했지.' },
          /* G6-C HIF-3 (표시 삽입): 마렌의 메모(문서, 내용 비공개)와 기다림은 HIF3-M 이 실제로 발생한 판에서만 */
          { who: '하겔', when: { all: [{ HIF3: 'SILENT' }, { fired: 'HIF3-M' }] }, text: '총리가 차관이 쓴 메모 한 장을 보여 주더군.' },
          { who: '하겔', when: { all: [{ HIF3: 'NEL' }, { fired: 'HIF3-M' }] }, text: '차관이 일주일을 기다렸다더군. 무엇을 기다렸는지는 말하지 않았어.' },
          { narr: '하겔은 발렉을 바라보았다.' },
          { who: '하겔', text: '지난번에 자네가 젊은 장교들의 불만이 위험하다고 하지 않았나?' },
          { who: '발렉', text: '그랬습니다.' },
          { who: '하겔', text: '나는 그 말을 우리 군을 걱정하는 사람의 충고로 받아들였네.' },
          { narr: '하겔은 잠시 말을 멈추었다.' },
          { who: '하겔', text: '내가 자네를 잘못 보고 있었던 건가?' },
          { who: '발렉', text: '총장님.' },
          { who: '하겔', text: '자네가 군을 아끼는 사람이라고 생각했네. 지금도 그렇게 생각하고 싶어.' },
          { narr: '발렉은 하겔의 시선을 피했다.' },
          { narr: '발렉은 쉽게 대답하지 못했다.' },
          { who: '하겔', when: { any: [{ HIF5: 'ACCEPT' }, { HIF5L: 'ACCEPT_LATE' }] }, text: '연수 서류에 서명한 사람과 이 방에서 다시 이런 이야기를 하게 될 줄은 몰랐네.' },       // G6-C HIF-5 (표시 삽입)
          { who: '하겔', text: '발렉, 군은 어느 한 사람의 것이 아니야. 자네도 그 정도는 알고 있겠지.' },
          { who: '발렉', text: '알고 있습니다.' },
          { who: '하겔', text: '그럼 됐네. 앞으로 매주 일정표를 제출하게.' },
          { narr: '하겔은 더 이상 발렉에게 질문하지 않았다.' },
          { narr: '발렉은 경례를 올리고 총장실을 나왔다.' },
          { narr: '처음 하겔에게 전화를 받았던 날이 떠올랐다.' },
          { narr: '그때도 하겔은 발렉의 앞날을 걱정해 주었다. 그러나 이제 두 사람 사이에는 예전처럼 편하게 나눌 수 있는 이야기가 거의 남아 있지 않았다.' }
        ]
      }],
      effects: [
        { type: 'REGIME_RESP', id: 'SUMMONS', label: '하겔의 호출·질문 (대역 G1)' },
        { type: 'REGIME_RESP', id: 'SCHEDULE_REPORT', label: '매주 일정 제출 (대역 G1)' },
        { type: 'DEPLOY', set: { location: 'CAPITAL_TEMP' } },              // 호출에 따른 합법 체류
        { type: 'EVENT', id: 'N-807', label: '하겔의 호출 (중단 통보)' }
      ]
    },
    'B-048D': {
      id: 'B-048D', scene: 'N807_DIRECTIVE', source: ['N-807'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '54주 1일 (호출 대신 공문)',
      requires: { all: [{ not: { all: [{ C6: 'B' }, { rc: ['RC06RO', 'RC07'], holder: 'COS_PERSONAL' }] } }, { not: { C6: 'C' } }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'order', label: '공문', title: '육군본부 업무 지시',
        lead: ['수신: 아론 발렉 소장',
               { when: { C6: 'A' }, text: '매주 업무 일정표를 육군본부에 제출할 것.' },
               { when: { C6: 'A' }, text: '당분간 휴가를 사용할 것을 권고함.' },
               { when: { not: { C6: 'A' } }, text: '매주 업무 일정표를 육군본부에 제출할 것.' },
               '육군참모총장 하겔 대장'],
        detail: [{ when: { C6: 'A' }, text: '바이스 사령관의 출장 승인 절차가 이전보다 늦어지고 있다.' }]
      }],
      effects: [
        { type: 'REGIME_RESP', id: 'SCHEDULE_REPORT', label: '일정표 제출 공문 (대역 G1)' },
        { type: 'REGIME_RESP', id: 'LEAVE_ADVISED', label: '휴가 권고 (대역 G1)', when: { C6: 'A' } },
        { type: 'DEPLOY', set: { travelRestriction: 'APPROVAL_DELAY' }, when: { C6: 'A' } },
        { type: 'EVENT', id: 'N-807', label: '하겔의 공문 (호출 없음)' }
      ]
    },
    'B-048Q': {
      id: 'B-048Q', scene: 'N807_QUIET', source: ['N-807'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '54주 1일 (C6(다): 부르지 않는다)',
      requires: { C6: 'C' },
      feed: [{ kind: '동정', text: '육군참모총장으로부터 별도의 호출이나 업무 지시는 없었다.' }]
    },

    /* ---------- B-049 장면 3 ② 의사당 뒤 찻집 (AP, 54주 2일) — 로흐 장면 완료 + 수도 체류. 호출이 없었으면 먼저 출장 승인 한 줄 카드 ---------- */
    'B-049T': {
      id: 'B-049T', scene: 'ROCH_TEAHOUSE_TRIP', source: ['ROCH_TEAHOUSE'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '54주 2일 (호출 없이 상경: 출장 신청)',
      requires: { all: [{ op: 'SB_ROCH' }, { not: { loc: 'CAPITAL_TEMP' } }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'order', label: '출장', title: '출장 신청 결과',
        lead: [{ when: { not: { C6: 'A' } }, text: '바이스 사령관이 출장 신청을 승인했다.' },
               { when: { C6: 'A' }, text: '바이스 사령관의 출장 승인이 하루 늦게 이루어졌다.' }]
      }],
      effects: [{ type: 'DEPLOY', set: { location: 'CAPITAL_TEMP' } }]
    },
    'B-049': {
      id: 'B-049', scene: 'ROCH_TEAHOUSE', source: ['ROCH_TEAHOUSE'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '54주 2일 (필요: 로흐 장면 완료 + 수도 체류)',
      requires: { all: [{ op: 'SB_ROCH' }, { loc: 'CAPITAL_TEMP' }] },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '',
        note: ['[장소 : 의사당 뒤 찻집]', '발렉이 로흐 대령을 만났다.'],
        dialogue: [
          { who: '로흐', text: '각하, 얼마 전 혁명 1주년 기념식이 있었습니다.' },
          { who: '발렉', text: '알고 있네.' },
          { who: '로흐', text: '그날 시민들이 아무런 사고 없이 집으로 돌아갔다는 소식을 듣고 안도했습니다.' },
          { who: '발렉', text: '자네는 여전히 시민들의 희생을 걱정하는군.' },
          { who: '로흐', text: '군인이 국민에게 총을 겨누는 일이 다시 일어나서는 안 됩니다. 그 생각만큼은 앞으로도 변하지 않을 겁니다.' },
          { who: '발렉', text: '자네의 뜻은 잘 알겠네.' },
          { who: '로흐', text: '그리고 각하께서도 제가 동의한 일과 그렇지 않은 일을 구분해 주셨으면 합니다. 저는 제가 감당할 수 없는 일까지 약속한 적은 없습니다.' }
        ]
      }],
      effects: [
        { type: 'ACTUAL', action: 'ROCH_TEAHOUSE', note: '로흐 재면담 (같은 사건의 갱신, 노출압력 입력)' },
        { type: 'RC', op: 'create', id: 'RC06RO', when: { not: { op: 'S1' } } },       // S1 실효 뒤의 만남이면 시연 G4(관측 없음). 이미 있는 기록(RC06-로 등)은 그대로 보존된다
        { type: 'PLAYER_INFO', known: ['로흐 대령은 시민에 대한 무력 사용에 반대한다.', '로흐는 자신의 동의가 무조건적인 지지를 의미하지 않는다고 밝혔다.'], unknown: [] }
      ]
    },

    /* ---------- B-050 브란트의 마지막 회신 (FD, 54주 3일) ---------- */
    'B-050': {
      id: 'B-050', scene: 'BRANDT_LAST', source: ['BRANDT_LAST'], pause: 'FD', status: 'SCENARIO_CONTENT', trigger: '54주 3일 (필요: 브란트 장면 완료)',
      requires: { op: 'SB_BRANDT' },
      feed: [
        { kind: '내부보고', when: { D701: 'FULL' }, title: '브란트의 회신',
          text: '각하께. 지난번 말씀드렸듯이 저는 지도자가 자신의 결정에 책임을 져야 한다고 생각합니다. 제게는 책임져야 할 부하들이 있습니다. 그리고 무고한 시민의 희생은 어떤 경우에도 용납할 수 없습니다. 지난번 일로 부하들의 신뢰를 잃을까 걱정하고 있습니다. 같은 일이 되풀이되지 않기를 바랍니다. 브란트 올림.' },
        { kind: '내부보고', when: { not: { D701: 'FULL' } }, title: '브란트의 회신',          // 시연 변형(PROTOTYPE_ONLY): 헛걸음이 없었으면 "한 번 더" 문장 없음
          text: '각하께. 지난번 말씀드렸듯이 저는 지도자가 자신의 결정에 책임을 져야 한다고 생각합니다. 제게는 책임져야 할 부하들이 있습니다. 그리고 무고한 시민의 희생은 어떤 경우에도 용납할 수 없습니다. 브란트 올림.' }
      ]
    },

    /* ---------- B-051 소른의 사무실 — D-806 (AP, 54주 4일) ---------- */
    'B-051': {
      id: 'B-051', scene: 'SORN_OFFICE_D806', source: ['N-806'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '54주 4일 (필요: N-804 성립)',
      requires: { flag: 'SECOND_DATE' },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '',
        note: ['[장소 : 소른의 무역회사 사무실]', '소른의 얼굴에는 피곤한 기색이 역력했다.'],
        dialogue: [
          { who: '발렉', text: '요즘 많이 지친 모양이군.' },
          { who: '소른', text: '조금 그렇습니다. 각하도 마찬가지 아니십니까?' },
          { narr: '발렉은 대답 대신 자리에 앉았다.' },
          { who: '발렉', text: '야스퍼 일이 마음에 걸리는군.' },
          { narr: '소른은 잠시 눈을 내리깔았다.' },
          { who: '발렉', when: { rc: 'RC05b' }, text: '할름이 방첩대의 조사에 응했다는군.' },
          { who: '소른', when: { all: [{ rc: 'RC05b' }, { C3: 'A' }] }, text: '알고 있습니다. 그 친구는 처음부터 자기 생각을 숨기지 않았습니다.' },
          { who: '소른', when: { all: [{ rc: 'RC05b' }, { C3: 'B' }] }, text: '알고 있습니다. 그 친구는 처음부터 자기 생각을 숨기지 않았습니다.' },
          { who: '발렉', when: { rc: 'RC05b' }, text: '그랬지.' },
          { who: '소른', when: { rc: 'RC05b' }, text: '저희와 생각이 다르다고 해서 그 친구가 잘못한 것은 아니겠지요.' },
          { who: '발렉', when: { C5: 'A' }, text: '자네들이 군을 떠나게 된 일에 나도 책임이 있네.' },
          { who: '소른', when: { C5: 'A' }, text: '그건 제가 내린 결정이기도 했습니다. 각하 혼자 짊어지실 일은 아닙니다.' },
          { who: '발렉', when: { C5: 'B' }, text: '그때 내가 자네들의 뜻에 반대했던 일이 아직도 마음에 남는군.' },
          { who: '소른', when: { C5: 'B' }, text: '베크는 아직도 그 일에 마음이 상해 있습니다. 저 역시 각하의 뜻을 모두 이해하지는 못했습니다.' },
          /* FB-018 R6: C2 경로별 대화(C5 분기 뒤, 공통 말미 앞). 넬 국수 두 줄은 D3 A 를 실제로 읽고 닫은 경우만 */
          { who: '발렉', when: { C2: 'A' }, text: '이제는 자네에게 이것저것 묻기도 조심스럽군.' },
          { who: '소른', when: { C2: 'A' }, text: '안부 정도는 물어 주셔도 됩니다, 각하.' },
          { who: '발렉', when: { C2: 'A', read: 'G5-D3' }, text: '자네가 넬에서 사 주겠다던 국수는 아직 못 먹었군.' },
          { who: '소른', when: { C2: 'A', read: 'G5-D3' }, text: '잊지 않았습니다, 각하.' },
          { who: '발렉', when: { C2: 'B' }, text: '그동안 자네에게 하지 못한 말이 많았네.' },
          { who: '소른', when: { C2: 'B' }, text: '저도 그렇습니다.' },
          { who: '발렉', when: { C2: 'B' }, text: '자네가 처음 조사를 받았을 때도 무사히 돌아오기를 바랐네.' },
          { narr: '소른은 잠시 발렉을 바라보았다.', when: { C2: 'B' } },
          { who: '소른', when: { C2: 'B' }, text: '그 말씀을 듣고 싶었습니다.' },
          /* G6-C HIF-2 (표시 삽입): 소른 천거 수락 — 공통 장면 앞. 부임은 예정으로만 말한다 */
          { who: '소른', when: { HIF2R: 'SORN_ACCEPT' }, text: '넬 현장에서는 제가 부임할 때까지 자리를 비워 두겠다고 합니다.' },
          { who: '발렉', when: { HIF2R: 'SORN_ACCEPT' }, text: '그 자리는 아직 자네 몫일세.' },
          { who: '소른', when: { HIF2R: 'SORN_ACCEPT' }, text: '압니다. 그래서 각하께 결정을 미루시라는 말씀은 드리지 않겠습니다.' },
          { narr: '잠시 침묵이 이어졌다.' },
          { who: '소른', text: '각하, 일 년 전에는 모든 것이 지금보다 나아질 거라고 생각했습니다.' },
          { who: '발렉', text: '나도 그랬네.' },
          { who: '소른', text: '지금도 그렇게 생각하십니까?' },
          { narr: '발렉은 쉽게 대답하지 못했다.' }
        ],
        /* 판단 패널: 현재 상태에서 자동 구성 (플레이어가 실제로 아는 것만) */
        panel: [
          { title: '지금 가진 것', lines: [
            '지금이 훈련 기간이라는 구실.',
            { when: { all: [{ op: 'SB_BRANDT' }, { D701: 'FULL' }] }, text: '브란트의 여단. 다만 그의 인내도 바닥에 가깝다.' },
            { when: { all: [{ op: 'SB_BRANDT' }, { not: { D701: 'FULL' } }] }, text: '브란트의 여단. 그가 내건 조건을 지키는 한.' },
            { when: { op: 'SB_ROCH' }, text: '로흐는 눈감아 주기로 했다. 그가 생각하는 규모를 넘지 않는 한.' },
            { when: { C6: ['B', 'C'] }, text: '하겔은 총리에게 "근거 없다"고 답해 두었다.' },
            { when: { C6: 'A' }, text: '하겔은 총리에게 "확인해 보겠다"고만 답해 두었다.' },
            { when: { all: [{ op: 'SB_ELS' }, { liaison: { ELS: 'ACTIVE' } }] }, text: '엘스가 알려 주는 사단 일정과 연락.' },
            { when: { op: 'SB_BROADCAST' }, text: '방송국 당직이 바뀌는 시각.' }
          ] },
          { title: '지금 없는 것', lines: [
            { when: { resp: 'DISPERSAL' }, text: '분산 인사로 원래 부대에 돌아간 정군파 세 사람.' },
            '누가 무엇을 알고 있는지에 대한 확신.',
            { when: { liaison: { ELS: 'SILENT' } }, text: '엘스와의 연락.' },
            { when: { not: { op: 'SB_BROADCAST' } }, text: '방송국에 들어갈 사람.' }
          ] },
          { title: '날짜', lines: ['두 번째로 잡은 날짜: 항쟁 후 54주 6일 밤.',
            { when: { not: { HIF4: 'DENIED' } }, text: '시청 앞 집회: 항쟁 후 54주 6일 ~ 55주 0일.' },
            { when: { HIF4: 'DENIED' }, text: '시청 앞 집회(당국 불허): 항쟁 후 54주 6일 ~ 55주 0일.' }] },       // G6-C HIF-4: 집회 불허 표시(승인)
          { title: '기다리면 닥칠 일', lines: ['총리가 하겔의 답을 믿지 않으면, 다음에는 날짜를 아는 서른 명을 하나씩 캐물을 것이다.', '감군 정리 명단에 내 예편이 들어갈 수도 있다.'] }
        ],
        /* M4-FB-013: 문장 가독성만 교정(정보·규칙 불변). 「아는 것」 줄(진행 중인 공작은 결행하면 효과가 없다)은 바로 위 「진행 중인 공작」 각 줄의 (결행하면 효과가 없다)와 같은 말이라 중복을 없앴다 */
        footnote: '결행 버튼은 이 결정과 별개로 언제든 쓸 수 있다. 오늘 밤 선언하든 열흘 뒤에 선언하든, 선언한 그 순간의 상태가 결행으로 이어진다. 예약을 걸어 두었다면 예약한 날의 상태가 이어진다.',
        choice: {
          id: 'D806', prompt: '두 번째 날짜를 어떻게 할 것인가.',
          options: [
            { value: 'ON_TIME', label: '[예정대로 한다] (항쟁 후 54주 6일에 결행 선언을 예약)', record: '54주 6일 결행 선언 예약',
              effects: [{ type: 'TAG', key: 'D806', value: 'ON_TIME' }, { type: 'SYS_EXEC', reserve: 384 },
                        { type: 'PLAYER_INFO', dates: [{ text: '결행 선언 예약: 항쟁 후 54주 6일', day: 384 }], known: [], unknown: [] }] },
            { value: 'RESCHEDULE', label: '[중단을 통보하고 날짜를 다시 잡는다]', record: '중단 통보가 날짜를 아는 사람 전원에게 간다. 조직이 다음 훈련 주기(항쟁 후 55주 3일 밤)를 새 날짜로 잡는다',
              effects: [{ type: 'TAG', key: 'D806', value: 'RESCHEDULE' }, { type: 'TAG', key: 'SECOND_DATE', value: '55-3' },
                        { type: 'ACTUAL', action: 'STOP_NOTICE', note: '중단 통보 (날짜를 아는 사람 전원, 지식 확산)' },
                        { type: 'SYS_EXEC', rescheduled: 388 }, { type: 'SYS_SCHEDULE', card: 'B-052', at: [55, 3], hour: 18, rank: 3 },
                        { type: 'PLAYER_INFO', dates: [{ text: '다시 잡은 날짜: 항쟁 후 55주 3일 밤 (18시)', day: 388 }], known: [], unknown: [] }] },
            { value: 'INDEFINITE', label: '[무기 연기한다]', record: '중단 통보가 전원에게 간다. 날짜 없음',
              effects: [{ type: 'TAG', key: 'D806', value: 'INDEFINITE' }, { type: 'ACTUAL', action: 'STOP_NOTICE', note: '중단 통보 (날짜를 아는 사람 전원, 지식 확산)' }, { type: 'SYS_EXEC', release: 'rescheduled' },
                        { type: 'PLAYER_INFO', known: ['날짜 없이 기다린다. 결행 버튼은 언제든 쓸 수 있다.'], unknown: [] }],
              /* H13-NARR-RECONFIRM-01 R2 W4-1 (사용자 승인 2026-12-14): DE-4 실마리 — 선택 뒤 인물 반응만. 효과·조건 불변 */
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['소른은 한참 동안 대답하지 않았다.', '소른: 알겠습니다. 날짜를 아는 사람들에게 모두 전하겠습니다.', '소른: 다만 각하, 그 사람들이 그 날짜에 무엇을 하려 했는지는 잊지 않을 겁니다.', '사무실을 나서던 발렉이 돌아보았다. 소른은 벌써 수화기를 들고 있었다.'] }] }
          ]
        }
      }],
      effects: [{ type: 'EVENT', id: 'N-806', label: '두 번째 날짜에 대한 결정 (D-806)' }]
    },

    /* ---------- B-052 재지정한 날 (AP, 55주 3일 18시) — D-806(나) 로만 예약된다 ---------- */
    'B-052': {
      id: 'B-052', scene: 'RESCHEDULED_DAY', source: ['D-806'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '항쟁 후 55주 3일 18시 (D-806(나))',
      requires: { execDate: 'rescheduled' },
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '다시 잡은 날', title: '마지막 선택',
        note: ['발렉은 한동안 아무 말 없이 앉아 있었다.', '지난 일 년 동안 많은 사람이 그의 곁을 떠났고, 또 다른 사람들이 그에게 기대를 걸었다.', '그가 처음 군의 변화를 요구했을 때만 해도 오늘과 같은 순간을 마주하리라고는 생각하지 못했다.', '소른이 발렉을 바라보았다.'],
        dialogue: [{ who: '소른', text: '각하, 결정하셔야 합니다.' }],
        choice: {
          id: 'B052', prompt: '어떻게 결정할 것인가.',
          info: { known: ['[결행을 선언한다]를 고르면 결행 선언 화면이 이어진다. 되돌릴 수 없다.'], unknown: [] },
          options: [
            { value: 'DECLARE', label: '[결행을 선언한다]', record: '결행 선언 화면으로 — 이 순간의 상태가 넘어간다',
              effects: [{ type: 'TAG', key: 'B052', value: 'DECLARE' }, { type: 'SYS_EXEC', declare: true }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 자신의 결정을 내렸다.'] }] },
            { value: 'DEFER', label: '[오늘은 미룬다]', record: '날짜 해제. 브란트에게는 두 번째 헛걸음이 된다',
              effects: [{ type: 'TAG', key: 'B052', value: 'DEFER' }, { type: 'TAG', key: 'SECOND_WASTED', value: true }, { type: 'SYS_EXEC', release: 'rescheduled' },
                        { type: 'PLAYER_INFO', known: ['날짜가 해제되었다. 조직은 준비 태세만 유지한다. 결행 버튼은 언제든 쓸 수 있다.'], unknown: [] }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 고개를 저었다.', '발렉: 오늘은 아니네.', '소른은 잠시 발렉을 바라보다가 고개를 끄덕였다.',
                '소른은 아무것도 묻지 않고 외투를 챙겨 나갔다.', '문이 닫히고 얼마 뒤, 계단 아래에서 소른이 누군가와 낮게 말을 주고받는 소리가 들렸다. 발렉이 모르는 목소리였다.'] }] }      // H13-NARR-RECONFIRM-01 R2 W4-2 (사용자 승인 2026-12-14): 기존 3줄 뒤 덧붙임
          ]
        }
      }]
    },

    /* ---------- 결행 선언 X-00 (Layer 5-A) ----------
     * 예약일(X-HANDOFF-R)·재지정 후 선언(X-HANDOFF-D)은 더 이상 정지 카드가 아니라 실제 X-00 진입이다 (엔진 _fire 가 openDeclare 로 연결).
     * X-00 = 화면 1 확인 → 화면 2 발표 명의 → 화면 3 명령서 서명. 서명하면 ExecutionStartSnapshot 을 정확히 1회 만들고 준비 단계를 멈춘다.
     * 결과 판정·후일담은 Layer 5-B (기존 Execution 이 없어 판정 규칙을 신설하지 않는다 — R2 §0.4). */
    'X-HANDOFF-R': { id: 'X-HANDOFF-R', scene: 'EXEC_RESERVED_REACHED', pause: 'AP', status: 'SCENARIO_CONTENT', declareTrigger: 'RESERVED', trigger: 'D-806(가) 예약일 54주 6일' },
    'X-HANDOFF-D': { id: 'X-HANDOFF-D', scene: 'EXEC_DECLARE_REQUESTED', pause: 'AP', status: 'SCENARIO_CONTENT', declareTrigger: 'RESCHEDULED', trigger: 'B-052 [결행을 선언한다]' },
    'X-00': {
      id: 'X-00', scene: 'DECLARE', source: ['X-00'], pause: 'AP', status: 'SCENARIO_CONTENT', declareCard: true,
      trigger: '결행 버튼(20주 이후 상시) · D-806 예약일 · B-052 · 필요: 지도자 성립(OPEN-R2) · 명의의 Execution 입력 여부 OWNER_OPEN-R6',
      closeLabel: '닫는다',
      parts: [
        {
          kind: 'feedback', label: '결행 확인', title: '세 번째 서명', showOps: true, showNotes: true,
          lines: ['발렉은 자신의 이름이 적힐 서류를 바라보았다.', '항쟁 당일 차량 출고전표에 서명했던 순간이 떠올랐다.', '그날의 서명은 줄곧 그를 따라다녔다. 이제 그는 다시 자신의 이름을 남기려 하고 있었다.', '결행을 선언하면 지금 이 순간의 상태가 그대로 결행으로 넘어간다. 되돌릴 수 없다.'],
          choice: {
            id: 'X00_CONFIRM', prompt: '결행을 선언하시겠습니까?',
            info: null,
            options: [
              { value: 'DECLARE', label: '[결행을 선언한다]', record: '되돌릴 수 없다 — 이 순간의 상태가 넘어간다', effects: [{ type: 'TAG', key: 'X00_CONFIRM', value: 'DECLARE' }] },
              { value: 'CANCEL', label: '[아직 아니다]', record: '없음', enableWhen: { declSource: 'FREE' }, reason: '날짜를 정해 둔 결행은 여기서 취소할 수 없다.',
                effects: [{ type: 'TAG', key: 'X00_CONFIRM', value: 'CANCEL' }, { type: 'SYS_DECLARE', cancel: true }] }
            ]
          }
        },
        {
          kind: 'feedback', label: '발표 명의', title: '누구의 이름으로 발표하시겠습니까?',
          lines: [
                  { when: { C6: 'C' }, text: '하겔은 발렉의 말에 답하지 않았다. 한참 창밖을 바라보다 남부의 날씨를 물었을 뿐이었다.' },
                  { when: { all: [{ C6: 'C' }, { any: [{ HIF5: 'ACCEPT' }, { HIF5L: 'ACCEPT_LATE' }] }] }, text: '관저에서 발렉이 받아들인 것은 하겔의 연수 제안이었다.' }],       // G6-C HIF-5 (표시 삽입)
          choice: {
            id: 'NAME_TAG', prompt: '발표 명의를 고른다.',
            info: null,
            options: [
              { value: 'VALEK', label: '[발렉의 이름으로]', record: '발표문의 이름', effects: [{ type: 'TAG', key: 'NAME_TAG', value: 'VALEK' }] },
              { value: 'COUNCIL', label: '[군사평의회의 이름으로]', record: '발표문의 이름', enableWhen: { cmd: 'COUNCIL' }, reason: '평의회가 없다.', effects: [{ type: 'TAG', key: 'NAME_TAG', value: 'COUNCIL' }] },
              { value: 'HAGEL', label: '[총장 하겔의 이름으로]', record: '발표문의 이름 — 하겔의 동의도, 군 최고사령부의 지원도 아니다', enableWhen: { C6: 'C' }, reason: '하겔에게 그런 말을 한 적이 없다.', effects: [{ type: 'TAG', key: 'NAME_TAG', value: 'HAGEL' }] }
            ]
          }
        },
        {
          kind: 'order', label: '서명', title: '',
          lead: ['발렉은 펜을 들었다.', '이번에는 누구의 지시를 따른 것이 아니었다. 스스로 내린 결정이었다.',
                 { when: { NAME_TAG: 'VALEK' }, text: '서명: 아론 발렉' },
                 { when: { NAME_TAG: 'COUNCIL' }, text: '서명: 아론 발렉' },
                 { when: { NAME_TAG: 'HAGEL' }, text: '서명: 아론 발렉' }],
          choice: {
            id: 'X00_SIGN', prompt: '명령서에 서명한다.',
            info: null,
            options: [{ value: 'SIGN', label: '[탭하여 서명한다]', record: '결행 선언 — 되돌릴 수 없다', effects: [{ type: 'TAG', key: 'X00_SIGN', value: 'SIGN' }, { type: 'SYS_DECLARE', sign: true }] }]
          }
        }
      ]
    },
    /* ---------- X-01 결행 화면 — S01-M4-LATEGAME-01 L2 「그날 밤의 보고」 (원장 §260~261 승인 범위: 비작전적 허구 서사·보고 형식·결과 비연동 서사 기록) ----------
     * · 승인 X-01 공통 문안 5줄은 원문·순서 그대로 첫 비트(1~2줄)와 마지막 비트(3~5줄)에 나눠 싣는다. 시연 경계 띠(banner)는 모든 비트에 그대로 둔다.
     * · 보고 비트(kind 'report')는 「들어온 말 / 확인된 것 / 아직 모르는 것」 세 칸이다. 어떤 결과(5종·시연 3종)와도 모순되지 않는 문장만 쓴다.
     *   결과 판정 입력(수도 수비전력·국영방송·광장)·결과 ID·준비 상태(snapFact)를 조건으로 쓰지 않는다 — 판정 입력·인과의 노출 없음(§260 미채택 범위).
     *   조건은 플레이어가 X-00 에서 고른 발표 명의(NAME_TAG)와 가족 장면 발생 이력(fired)뿐이다. 실행 절차·병력·경로·시각표 서술 없음.
     * · BRANCH-01 (2026-12-04 사용자 승인, S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §8.4): 위 승인 비트는 문안·순서 그대로 두고, 그 사이에 갈림길 보고 비트(xfBeat)를 끼운다.
     *   갈림길 비트만 xf·xfStage·xfStop 조건(CoupXF 판정)을 쓴다. 실시간 선택 XC1~3 은 갈림길 보정에 들어간다. 갈림길 비트 문안은 시제(사용자 원고 승인 대기).
     * · 결심 2회(X01_NOTE·X01_HOME)는 인물의 소회 기록이다. TAG 만 남기며 결과·Snapshot·후일담 본문·판정·저장 규칙에 쓰이지 않는다(결과 화면 「수첩의 마지막 장」에만 표시).
     * · 역사 맥락(비작전적, L0 보고 §4 H4·H7·H9·H10): 정변 아침 시민이 잠에서 깬 뒤에야 알게 된 점, 서로 다른 신문 보도, 외국 현지 책임자의 합헌정부 지지 성명과 본국의 유보. 가상국가로 각색. */
    'X-01': {
      id: 'X-01', scene: 'EXEC_SCREEN', pause: 'AP', status: 'PROTOTYPE_ONLY', then: 'X-02', closeLabel: '결과를 본다', beats: true,
      trigger: '결행 선언(X-00 서명) 직후',
      parts: [
        { kind: 'report', label: '그날 밤', time: '그날 밤', title: '', banner: '그 밤 발렉이 알 수 있는 것은 전해 들은 말뿐이었다.',
          lines: ['밤이 깊어졌다.', '발렉은 자신과 뜻을 함께했던 사람들을 떠올렸다.', '책상 위의 전화기는 아직 조용했다.'] },
        /* BRANCH-01 (S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §8.4): 결행 갈림길 보고 비트. xf 조건은 갈림길 판정(CoupXF)의 결과만 본다. 확률·판정이라는 말은 쓰지 않는다. 원고 상태: 시제(사용자 원고 승인 대기) */
        { kind: 'report', label: '약속한 곳', time: '그날 밤', title: '약속한 곳', xfBeat: true, when: { xf: 'XF01' },
          lines: ['첫 전화는 생각보다 일찍 왔다.'],
          rows: [
            { k: '들어온 말', v: '약속한 곳에서 차가 나왔다고 했다.' },
            { k: '확인된 것', v: '명령서를 받은 사람들이 영문을 나섰다.' },
            { k: '아직 모르는 것', v: '나머지 부대가 뒤따를지.' }
          ] },
        { kind: 'report', label: '오지 않는 부대', time: '그날 밤', title: '오지 않는 부대', xfBeat: true, when: { xf: '!XF01' },
          lines: ['기다리던 전화가 오지 않았다.'],
          rows: [
            { k: '들어온 말', v: '출발했다는 말보다 출발하지 못했다는 말이 먼저 들어왔다.' },
            { k: '확인된 것', v: '약속한 곳 몇 군데에서 아무 연락이 없었다.' },
            { k: '아직 모르는 것', v: '늦는 것인지, 오지 않는 것인지.' }
          ] },
        /* H4-QA-FOLLOWUP-01 R1 (2026-12-15 사용자 지시 §2): 문안 불변, 조건만 넓힌다 — 브란트 판(xfSure)이 시청 앞 집회와 겹친 밤에도 이 비트를 띄우고, 오후의 「지휘소의 문」이 그 밤을 받는다 */
        { kind: 'report', label: '광장', time: '그날 밤', title: '광장', xfBeat: true, when: { any: [{ xfStop: 'PLAZA' }, { all: [{ xfSure: true }, { xfPlaza: true }] }] },
          lines: ['자정이 가까워져도 시청 앞 광장의 불빛은 꺼지지 않았다.'],
          rows: [
            { k: '들어온 말', v: '광장에 모인 사람들이 흩어지지 않는다고 했다.' },
            { k: '확인된 것', v: '명령서를 받은 장교들이 광장 앞에서 차에서 내리지 않았다.' },
            { k: '아직 모르는 것', v: '이 밤을 누가 끝낼 것인지.' }
          ] },
        { kind: 'report', label: '첫 보고', time: '자정 무렵', title: '첫 보고',
          lines: ['전화가 울리기 시작했다. 보고는 한꺼번에, 서로 다른 목소리로 들어왔다.'],
          rows: [
            { k: '들어온 말', v: '어떤 전화는 계획대로라고 했고, 어떤 전화는 아무 말 없이 끊겼다.' },
            { k: '확인된 것', v: '발렉의 서명이 적힌 명령서가 이미 나갔다.' },
            { k: '아직 모르는 것', v: '누가 그 명령서를 따르고, 누가 따르지 않을지.' }
          ] },
        { kind: 'report', label: '첫 저지선', time: '자정 무렵', title: '첫 저지선', xfBeat: true, when: { any: [{ xf: 'XF01' }, { xf: '!XF01' }] },
          lines: ['자정을 넘기자 지휘소에서 다급한 전화가 왔다.'],
          rows: [
            { k: '들어온 말', v: '헌병이 지휘소를 둘러싸고 있다고 했다.' },
            { k: '확인된 것', v: '총장의 명령을 받고 온 사람들이라고 했다.' },
            { k: '아직 모르는 것', v: '그들이 누구의 말을 듣게 될지.' }
          ],
          choice: {
            id: 'XC1', prompt: '지휘소로 갈 것인가.',
            info: null,
            options: [
              { value: 'GO', label: '[직접 가서 말한다]', record: '지휘소 앞에서 발렉이 한 말 — 들은 사람이 기억한다', effects: [{ type: 'TAG', key: 'XC1', value: 'GO' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 모자를 집어 들었다.'] }] },
              { value: 'WAIT', label: '[여기서 기다린다]', record: '없음', hideRecord: true, effects: [{ type: 'TAG', key: 'XC1', value: 'WAIT' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 수화기를 손에서 놓지 못했다.'] }] }
            ]
          } },
        { kind: 'report', label: '첫 저지선', time: '자정 무렵', title: '첫 저지선', xfBeat: true, when: { xf: 'XF03' },
          lines: ['지휘소 앞에서 한참 동안 말이 오갔다.'],
          rows: [
            { k: '들어온 말', v: '총을 쏘는 소리는 없었다고 했다.' },
            { k: '확인된 것', v: '포위하러 온 지휘관이 총을 내리고 이쪽에 섰다.' },
            { k: '아직 모르는 것', v: '그가 무엇을 듣고 마음을 바꾸었는지.' }
          ] },
        { kind: 'report', label: '포위', time: '자정 무렵', title: '포위', xfBeat: true, when: { xf: '!XF03' },
          lines: ['지휘소 쪽 전화가 말을 하다 끊겼다.'],
          rows: [
            { k: '들어온 말', v: '지휘소 앞에서 오가던 말이 어느 순간 멎었다고 했다.' },
            { k: '확인된 것', v: '포위는 풀리지 않았다. 뜻을 함께한 장교 몇이 끌려 나갔다.' },
            { k: '아직 모르는 것', v: '다음 전화가 누구에게서 올지.' }
          ] },
        { kind: 'report', label: '합류', time: '자정이 지나', title: '합류', xfBeat: true, when: { xf: ['XF03', 'XF04'] },
          lines: ['기다리던 차들의 불빛이 다리 건너편에 보였다는 전화가 왔다.'],
          rows: [
            { k: '들어온 말', v: '바다 쪽 사람들이 오고 있다고 했다.' },
            { k: '확인된 것', v: '함께 오기로 한 부대가 도착했다.' },
            { k: '아직 모르는 것', v: '그들이 비워 두고 온 자리를 누가 지키고 있는지.' }
          ] },
        { kind: 'report', label: '합류', time: '자정 넘어', title: '오지 않는 차', xfBeat: true, when: { xf: ['XF03', '!XF04'] },
          lines: ['함께 오기로 한 부대의 전화는 끝내 울리지 않았다.'],
          rows: [
            { k: '들어온 말', v: '그쪽 길은 조용하다고 했다.' },
            { k: '확인된 것', v: '함께 오기로 한 부대에서 연락이 끊겼다.' },
            { k: '아직 모르는 것', v: '그들이 오지 않기로 한 것인지, 오지 못한 것인지.' }
          ] },
        /* H13-REPLAY-FOLLOWUP-01 추가 요구 1: 브란트 가담으로 상황이 역전되는 역사적 노드(XFR). 첫 밤이 무너진 판에서 브란트 접촉을 끝냈을 때만 나온다 */
        { kind: 'report', label: '합류', time: '새벽', title: '강을 건너온 사람들', xfBeat: true, when: { xfStop: 'REVERSAL' },
          lines: ['모든 것이 끝났다고 여길 무렵, 강 건너편에서 전화가 왔다.', '브란트: 지금 다리를 건너고 있습니다. 그때 하신 약속, 잊지 않으셨겠지요.', '발렉은 수화기를 쥔 채 한동안 말을 잇지 못했다.'],
          rows: [
            { k: '들어온 말', v: '브란트의 여단이 다리를 건너 시내로 들어오고 있다고 했다.' },
            { k: '확인된 것', v: '지휘소를 둘러쌌던 사람들이 길을 비켜 물러났다. 다친 사람은 없었다.' },
            { k: '아직 모르는 것', v: '날이 밝으면 이 밤이 어떻게 기억될지.' }
          ] },
        /* H4-QA-FOLLOWUP-01 R1 §2 신규 XB-1 「강 건너의 불빛」(원고 상태: LITERARY_REVIEW_PENDING). 브란트 접촉을 누르기만 하고 끝내지 못한 판(xfSure·역전 없음)에서
         * 첫 밤이 무너졌을 때(xfCrisis) — 포위·오지 않는 부대 뒤, 결말 ①과 이어지도록 브란트가 대답 대신 여단을 이끌고 온다. 판정·확률·효과 없음(표시 전용) */
        { kind: 'report', label: '합류', time: '새벽', title: '강 건너의 불빛', xfBeat: true, when: { all: [{ xfSure: true }, { xfCrisis: true }, { not: { xfStop: 'REVERSAL' } }] },
          lines: ['새벽이 가까워지도록 지휘소의 전화는 거의 울리지 않았다.',
                  '발렉은 의자에 걸어 둔 군복 상의를 내려다보았다. 이 밤이 어떻게 끝나든, 마지막 순간만큼은 군복을 입고 있어야 한다고 생각했다.',
                  '그때 강 쪽 하늘이 희끄무레해졌다. 해가 뜨기에는 아직 이른 시각이었다. 다리 위로 차량의 불빛이 길게 이어지고 있었다.',
                  '전화가 울렸다.',
                  '브란트: 각하께서 청하신 일에 아직 대답을 드리지 못했습니다. 대답은 이것으로 대신하겠습니다.',
                  '발렉: 오지 않을 줄 알았네.',
                  '브란트: 저도 올 줄은 몰랐습니다. 그런데 강 건너에서 보니, 이쪽에 켜진 불이 너무 적더군요.',
                  '브란트: 한 가지만 지켜 주십시오. 시민에게는 총을 겨누지 않습니다.',
                  '발렉은 그러겠다고 대답했다. 목소리는 생각만큼 떨리지 않았다.'],
          rows: [
            { k: '들어온 말', v: '상륙여단이 다리를 건너 시내로 들어오고 있다고 했다.' },
            { k: '확인된 것', v: '흩어졌던 장교들이 다시 지휘소로 전화를 걸어오기 시작했다. 총소리는 없었다.' },
            { k: '아직 모르는 것', v: '브란트가 강 건너에서 무엇을 보고 마음을 정했을지.' }
          ] },
        { kind: 'report', label: '포위', time: '날이 밝기 전', title: '남은 사람들', xfBeat: true, when: { xfStop: ['NIGHT', 'PLAZA'] },
          lines: ['지휘소로 들어오는 전화가 하나둘 끊겼다.'],
          rows: [
            { k: '들어온 말', v: '서명한 명령서를 따른 사람은 많지 않았다고 했다.' },
            { k: '확인된 것', v: '발렉 곁에 남은 사람은 처음보다 훨씬 적었다.' },
            { k: '아직 모르는 것', v: '날이 밝으면 누구의 이름이 불리게 될지.' }
          ] },
        { kind: 'report', label: '수첩', time: '자정 무렵', title: '수첩',
          lines: ['발렉은 전화가 뜸해진 틈에 수첩을 펼쳤다.', '오늘 날짜 아래에는 아직 아무것도 적혀 있지 않았다.'],
          choice: {
            id: 'X01_NOTE', prompt: '수첩에 무엇을 적을 것인가.',
            info: null,
            options: [
              { value: 'DATE', label: '[날짜만 적는다]', record: '수첩의 마지막 장', effects: [{ type: 'TAG', key: 'X01_NOTE', value: 'DATE' }] },
              { value: 'SAFE', label: '[「오늘 밤 누구도 다치지 않기를.」이라고 적는다]', record: '수첩의 마지막 장', effects: [{ type: 'TAG', key: 'X01_NOTE', value: 'SAFE' }] },
              { value: 'OWN', label: '[「이 서명의 책임은 내가 진다.」라고 적는다]', record: '수첩의 마지막 장', effects: [{ type: 'TAG', key: 'X01_NOTE', value: 'OWN' }] }
            ]
          } },
        { kind: 'report', label: '다리 앞', time: '새벽', title: '다리 앞', xfBeat: true, when: { xf: 'XF06' },
          lines: ['강 쪽에서 소식이 왔다.'],
          rows: [
            { k: '들어온 말', v: '다리 위에서 한동안 서로 마주 보고 서 있었다고 했다.' },
            { k: '확인된 것', v: '다리를 넘었다. 다친 사람은 없었다.' },
            { k: '아직 모르는 것', v: '마주 섰던 사람들이 어디로 갔는지.' }
          ] },
        { kind: 'report', label: '다리 앞', time: '새벽', title: '다리 앞', xfBeat: true, when: { xf: '!XF06' },
          lines: ['강 쪽에서 소식이 왔다.'],
          rows: [
            { k: '들어온 말', v: '다리 앞에서 서로 마주 보고 서 있다고 했다.' },
            { k: '확인된 것', v: '날이 밝을 무렵까지 다리를 넘지 못했다.' },
            { k: '아직 모르는 것', v: '그 시간 동안 도시 안에서 누가 움직였는지.' }
          ] },
        /* 라디오 비트: 발표 명의(X-00 NAME_TAG)별 한 가지만 나온다 (부분 단위 조건 — 엔진의 기존 when 처리) */
        { kind: 'report', label: '라디오', time: '날이 밝기 전', title: '라디오', when: { NAME_TAG: 'VALEK' },
          lines: ['발렉은 라디오를 켰다. 잡음 사이로 목소리가 들렸다가 끊기기를 되풀이했다.'],
          rows: [
            { k: '들어온 말', v: '곧 중대한 발표가 있을 것이라는 말이 전해졌다.' },
            { k: '확인된 것', v: '발표문 첫 줄에 들어갈 이름은 발렉 자신의 이름이었다.' },
            { k: '아직 모르는 것', v: '그 이름을 듣게 될 사람들이 무엇을 생각할지.' }
          ] },
        { kind: 'report', label: '라디오', time: '날이 밝기 전', title: '라디오', when: { NAME_TAG: 'COUNCIL' },
          lines: ['발렉은 라디오를 켰다. 잡음 사이로 목소리가 들렸다가 끊기기를 되풀이했다.'],
          rows: [
            { k: '들어온 말', v: '곧 중대한 발표가 있을 것이라는 말이 전해졌다.' },
            { k: '확인된 것', v: '발표문은 군사평의회의 이름으로 준비되어 있었다.' },
            { k: '아직 모르는 것', v: '그 이름을 듣게 될 사람들이 무엇을 생각할지.' }
          ] },
        { kind: 'report', label: '라디오', time: '날이 밝기 전', title: '라디오', when: { NAME_TAG: 'HAGEL' },
          lines: ['발렉은 라디오를 켰다. 잡음 사이로 목소리가 들렸다가 끊기기를 되풀이했다.'],
          rows: [
            { k: '들어온 말', v: '곧 중대한 발표가 있을 것이라는 말이 전해졌다.' },
            { k: '확인된 것', v: '발표문에는 총장 하겔의 이름이 적혀 있었다. 하겔은 아직 그 사실을 알지 못했다.' },
            { k: '아직 모르는 것', v: '그 이름을 듣게 될 사람들이 무엇을 생각할지.' }
          ] },
        { kind: 'report', label: '라디오', time: '날이 밝기 전', title: '음악', xfBeat: true, when: { xf: '!XF08' },
          lines: ['라디오에서는 한동안 음악만 흘러나왔다.'],
          rows: [
            { k: '들어온 말', v: '발표는 곧 나간다는 말만 되풀이되었다.' },
            { k: '확인된 것', v: '날이 밝을 때까지 발표는 나가지 않았다.' },
            { k: '아직 모르는 것', v: '방송국 안에서 무슨 일이 있었는지.' }
          ] },
        { kind: 'report', label: '빈 집무실', time: '새벽', title: '빈 집무실', xfBeat: true, when: { any: [{ xf: 'XF06' }, { xf: '!XF06' }] },
          lines: ['총리 집무실로 간 사람들에게서 전화가 왔다.'],
          rows: [
            { k: '들어온 말', v: '집무실은 비어 있었다고 했다.' },
            { k: '확인된 것', v: '책상 위에 마시다 만 찻잔이 있었다. 비서 한 사람이 남아 있었다.' },
            { k: '아직 모르는 것', v: '총리가 어디로 갔는지.' }
          ],
          choice: {
            id: 'XC2', prompt: '총리를 찾게 할 것인가.',
            info: null,
            options: [
              { value: 'SEARCH', label: '[찾게 한다]', record: '시내 곳곳을 도는 차들', effects: [{ type: 'TAG', key: 'XC2', value: 'SEARCH' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉: 어디에 계신지 알아 오게.'] }] },
              { value: 'LEAVE', label: '[두고 라디오를 먼저 지킨다]', record: '없음', hideRecord: true, effects: [{ type: 'TAG', key: 'XC2', value: 'LEAVE' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉: 사람을 쫓는 것은 나중 일이네.'] }] }
            ]
          } },
        { kind: 'report', label: '빈 집무실', time: '새벽', title: '빈 집무실', xfBeat: true, when: { xf: 'XF07' },
          lines: ['찾으러 나간 사람들은 빈손으로 돌아오거나 돌아오지 않았다.'],
          rows: [
            { k: '들어온 말', v: '총리가 어느 집 지하에 있다는 말, 도시를 빠져나갔다는 말이 함께 들어왔다.' },
            { k: '확인된 것', v: '총리는 아무 데서도 명령을 내리지 않았다.' },
            { k: '아직 모르는 것', v: '총리가 언제 다시 나타날지.' }
          ] },
        { kind: 'report', label: '빈 집무실', time: '새벽', title: '엇갈리는 소식', xfBeat: true, when: { xf: '!XF07' },
          lines: ['찾으러 나간 사람들은 빈손으로 돌아왔다.'],
          rows: [
            { k: '들어온 말', v: '총리 이름으로 된 전화가 여기저기 돈다고 했다.' },
            { k: '확인된 것', v: '몇몇 부대가 총리의 지시를 받았다고 말했다.' },
            { k: '아직 모르는 것', v: '그 전화가 정말 총리에게서 나온 것인지.' }
          ] },
        { kind: 'report', label: '흔들리는 참모총장', time: '새벽', title: '흔들리는 참모총장', xfBeat: true, when: { xf: 'XF05' },
          lines: ['육군본부 쪽에서 소식이 왔다.'],
          rows: [
            { k: '들어온 말', v: '총장이 위에는 막고 있다고, 아래에는 기다리라고 했다고 했다.' },
            { k: '확인된 것', v: '총장은 막지도, 앞장서지도 않았다.' },
            { k: '아직 모르는 것', v: '총장이 끝내 어느 쪽에 이름을 줄지.' }
          ] },
        { kind: 'report', label: '총장', time: '새벽', title: '총장', xfBeat: true, when: { xf: '!XF05' },
          lines: ['육군본부 쪽에서 소식이 왔다.'],
          rows: [
            { k: '들어온 말', v: '총장이 진압을 말했다고 했다.' },
            { k: '확인된 것', v: '총장의 명령서가 몇몇 부대에 내려갔다.' },
            { k: '아직 모르는 것', v: '그 명령서를 누가 따를지.' }
          ] },
        { kind: 'report', label: '총장', time: '아침', title: '아무도 받지 않는 명령', xfBeat: true, when: { xfStop: 'DAWN' },
          lines: ['날이 밝자 전화가 오히려 줄었다.'],
          rows: [
            { k: '들어온 말', v: '각 부대가 누구의 명령을 받아야 하는지 묻는 전화만 이어졌다.' },
            { k: '확인된 것', v: '도시의 주요 건물은 이쪽 사람들이 지키고 있었다. 그러나 그 밖의 곳에서는 누구의 명령도 듣지 않았다.' },
            { k: '아직 모르는 것', v: '이 나라를 지금 누가 움직이고 있는지.' }
          ] },
        { kind: 'report', label: '아침의 도시', time: '아침', title: '아침의 도시',
          lines: ['카스텐은 여느 날처럼 아침을 맞았다. 가게의 덧문이 올라가고, 신문 가판대 앞으로 사람들이 하나둘 모여들었다.'],
          rows: [
            { k: '들어온 말', v: '신문마다 제목이 달랐다는 것.' },
            { k: '확인된 것', v: '많은 사람이 아침에 눈을 뜨고 나서야 밤사이 무슨 일이 있었는지 알았다.' },
            { k: '아직 모르는 것', v: '버스를 기다리는 사람들이 어느 소식을 믿을지.' }
          ] },
        { kind: 'report', label: '아침의 도시', time: '아침', title: '정류장', xfBeat: true, when: { xf: 'XF12' },
          lines: ['버스 정류장에서 사람들이 신문을 나눠 읽었다.'],
          rows: [
            { k: '들어온 말', v: '이제야 나라가 바로잡힐 것이라는 사람이 있는가 하면, 아직 그렇게 말하기엔 이르다는 사람도 있었다. 또 누군가는 말없이 신문을 접었다.' },
            { k: '확인된 것', v: '사람들은 가판대 앞에 머물렀다. 거리로 나서는 사람은 없었다.' },
            { k: '아직 모르는 것', v: '그 침묵이 무엇을 뜻하는지.' }
          ] },
        { kind: 'report', label: '아침의 도시', time: '아침', title: '광장', xfBeat: true, when: { xf: '!XF12' },
          lines: ['오전이 되자 광장 쪽에서 소란이 일었다.'],
          rows: [
            { k: '들어온 말', v: '학생들과 시민들이 광장으로 모이고 있다고 했다.' },
            { k: '확인된 것', v: '광장 앞에 선 병사들이 어찌할 줄 모르고 있었다.' },
            { k: '아직 모르는 것', v: '사람들이 누구를 향해 소리치고 있는지.' }
          ] },
        { kind: 'report', label: '집', time: '아침', title: '집', when: { fired: 'G5-F1' },
          lines: ['발렉은 수화기를 들었다가 내려놓았다.', '지금쯤 집에서도 라디오를 켜 놓았을 것이다.'],
          choice: {
            id: 'X01_HOME', prompt: '집에 연락할 것인가.',
            info: null,
            options: [
              { value: 'NONE', label: '[연락하지 않는다]', record: '없음', hideRecord: true, effects: [{ type: 'TAG', key: 'X01_HOME', value: 'NONE' }] },
              { value: 'LIDA', label: '[리다에게 전화를 건다]', record: '수첩의 마지막 장', effects: [{ type: 'TAG', key: 'X01_HOME', value: 'LIDA' }] },
              { value: 'EDA', label: '[에다에게 남길 편지를 쓴다]', record: '수첩의 마지막 장', enableWhen: { fired: 'G5-F2' }, reason: '에다의 편지를 받은 적이 없다.', effects: [{ type: 'TAG', key: 'X01_HOME', value: 'EDA' }] }
            ]
          } },
        /* 집 결심의 뒤 장면: 결심 비트가 있는 판에서 항상 한 장 (고른 것에 따라 문장만 다르다 — 진행 표시 수가 선택 뒤에 바뀌지 않게) */
        { kind: 'report', label: '집', time: '아침', title: '집', when: { fired: 'G5-F1' },
          lines: [
            { when: { X01_HOME: 'NONE' }, text: '발렉은 수화기를 제자리에 두었다.' },
            { when: { X01_HOME: 'NONE' }, text: '지금은 집에 연락할 때가 아니라고 스스로에게 말했다.' },
            { when: { X01_HOME: 'LIDA' }, text: '신호음이 두 번 울린 뒤 리다가 전화를 받았다.' },
            { when: { X01_HOME: 'LIDA' }, text: '리다는 한참 동안 아무 말도 하지 않다가 물었다.' },
            { when: { X01_HOME: 'LIDA' }, text: '리다: 밥은 먹었어요?' },
            { when: { X01_HOME: 'LIDA' }, text: '발렉은 대답 대신 그녀의 이름을 불렀다.' },
            { when: { X01_HOME: 'EDA' }, text: '발렉은 수첩을 한 장 찢어 에다의 이름을 적었다.' },
            { when: { X01_HOME: 'EDA' }, text: '몇 줄을 쓰다가 멈추었다. 딸에게 무슨 말을 더 써야 할지 알 수 없었다.' }
          ] },
        { kind: 'report', label: '대통령의 응접실', time: '오전', title: '대통령의 응접실', xfBeat: true, when: { any: [{ xf: 'XF12' }, { xf: '!XF12' }] },
          lines: ['대통령이 사람들을 만나고 있다는 말이 들어왔다.'],
          rows: [
            { k: '들어온 말', v: '대통령이 군 수뇌부와 외국 손님들을 차례로 만난다고 했다.' },
            { k: '확인된 것', v: '대통령은 아직 아무 데도 이름을 주지 않았다.' },
            { k: '아직 모르는 것', v: '응접실에서 어떤 말이 오갈지.' }
          ],
          choice: {
            id: 'XC3', prompt: '대통령에게 누가 갈 것인가.',
            info: null,
            options: [
              { value: 'HAGEL', label: '[총장을 들여보낸다]', record: '응접실에 들어간 사람의 이름', effects: [{ type: 'TAG', key: 'XC3', value: 'HAGEL' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 총장의 차가 떠나는 것을 창밖으로 지켜보았다.'] }] },
              { value: 'SELF', label: '[직접 들어간다]', record: '응접실에 들어간 사람의 이름', effects: [{ type: 'TAG', key: 'XC3', value: 'SELF' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 군복 단추를 하나씩 만지작거렸다.'] }] },
              { value: 'WAIT', label: '[부를 때까지 기다린다]', record: '없음', hideRecord: true, effects: [{ type: 'TAG', key: 'XC3', value: 'WAIT' }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 자리에 앉아 자꾸만 시계를 바라보았다.'] }] }
            ]
          } },
        { kind: 'report', label: '대통령의 응접실', time: '한낮', title: '대통령의 응접실', xfBeat: true, when: { xf: 'XF09' },
          lines: ['응접실에서 나온 사람들의 말이 서로 달랐다.'],
          rows: [
            { k: '들어온 말', v: '대통령이 올 것이 왔다고 했다는 말과, 끝까지 거절했다는 말이 함께 들어왔다.' },
            { k: '확인된 것', v: '대통령은 진압을 위한 동원에 동의하지 않았다.' },
            { k: '아직 모르는 것', v: '대통령이 무엇을 바라고 있는지.' }
          ] },
        { kind: 'report', label: '대통령의 응접실', time: '한낮', title: '대통령의 응접실', xfBeat: true, when: { xf: '!XF09' },
          lines: ['응접실에서 나온 사람들의 말이 서로 달랐다.'],
          rows: [
            { k: '들어온 말', v: '대통령이 동원에 동의했다는 말이 돌았다.' },
            { k: '확인된 것', v: '대통령 명의의 문서가 어디론가 나갔다.' },
            { k: '아직 모르는 것', v: '그 문서가 누구에게 닿을지.' }
          ] },
        { kind: 'report', label: '바깥의 반응', time: '그날 오후', title: '바깥의 반응',
          lines: ['오후가 되자 나라 밖에서도 말이 나오기 시작했다.'],
          rows: [
            { k: '들어온 말', v: '연방 고문단은 벨마르의 합헌 정부를 지지한다는 짧은 성명을 냈다.' },
            { k: '확인된 것', v: '연방 본국은 그 성명이 현지 책임자의 권한 안에서 나온 것이라고만 밝혔다.' },
            { k: '아직 모르는 것', v: '연방이 이 일을 끝내 어떻게 받아들일지.' }
          ] },
        { kind: 'report', label: '바깥의 반응', time: '그날 오후', title: '연방 본국', xfBeat: true, when: { xf: 'XF10' },
          lines: ['연방 쪽 소식이 하나 더 들어왔다.'],
          rows: [
            { k: '들어온 말', v: '그 성명은 이 나라 라디오에서는 들리지 않았다고 했다.' },
            { k: '확인된 것', v: '본국은 아직 말이 없었다.' },
            { k: '아직 모르는 것', v: '본국이 언제, 무엇을 말할지.' }
          ] },
        { kind: 'report', label: '바깥의 반응', time: '그날 오후', title: '본국', xfBeat: true, when: { xf: '!XF10' },
          lines: ['연방 쪽 소식이 하나 더 들어왔다.'],
          rows: [
            { k: '들어온 말', v: '본국이 현지 성명을 그대로 확인했다고 했다.' },
            { k: '확인된 것', v: '연방 고문단이 각 부대에 원대 복귀를 권하기 시작했다.' },
            { k: '아직 모르는 것', v: '그 말을 따르는 부대가 얼마나 될지.' }
          ] },
        { kind: 'report', label: '야전군', time: '그날 오후', title: '야전군의 침묵', xfBeat: true, when: { xf: 'XF11' },
          lines: ['북쪽 야전군 사령부의 전화는 조용했다.'],
          rows: [
            { k: '들어온 말', v: '대통령 명의의 편지가 야전군으로 갔다는 소문이 돌았다.' },
            { k: '확인된 것', v: '북쪽은 움직이지 않았다.' },
            { k: '아직 모르는 것', v: '그 침묵이 언제까지 이어질지.' }
          ] },
        { kind: 'report', label: '야전군', time: '그날 오후', title: '야전군', xfBeat: true, when: { xf: '!XF11' },
          lines: ['북쪽에서 전화가 왔다.'],
          rows: [
            { k: '들어온 말', v: '야전군이 움직인다는 보고가 들어왔다.' },
            { k: '확인된 것', v: '야전군 사령부가 수도로 향하는 차량을 모으고 있었다.' },
            { k: '아직 모르는 것', v: '그들이 어디에서 멈출지.' }
          ] },
        /* H4-QA-FOLLOWUP-01 R1 §2 신규 XB-2 「지휘소의 문」(원고 상태: LITERARY_REVIEW_PENDING). 브란트 판(xfSure, 결말 ①)에서 불리한 보고가 나온 뒤 — 새벽 이후 갈림길을 놓쳤거나
         * (DAWN·!XF05~!XF12), 시청 앞 집회와 겹친 밤이었거나, 첫 밤에 함께 오기로 한 부대가 오지 않은 채 끝난 판 — 늦은 오후 브란트가 지휘소에 직접 나타나 하루를 돌려놓는다.
         * 줄 조건: 여단이 아직 오지 않은 판(xfArrived false = 합류 갈림길을 놓쳤고 첫 밤은 무너지지 않음)과 이미 온 판(합류·역전·XB-1)을 나누고, 감나무 장면(R2-Q7C)의 「늦지 않겠다」·접촉 완료(op)·집회(xfPlaza)를 되받는다.
         * X-01 에는 CF 선택을 싣지 않는다(CF-PROTECT). 판정·확률·효과 없음 */
        { kind: 'report', label: '지휘소', time: '늦은 오후', title: '지휘소의 문', xfBeat: true,
          when: { all: [{ xfSure: true }, { any: [{ xfStop: 'DAWN' }, { xf: '!XF05' }, { xf: '!XF06' }, { xf: '!XF07' }, { xf: '!XF08' }, { xf: '!XF09' }, { xf: '!XF10' }, { xf: '!XF11' }, { xf: '!XF12' }, { xfPlaza: true }, { xfArrived: false }] }] },
          lines: ['오후가 기울도록 나쁜 소식이 좋은 소식보다 먼저 들어왔다.',
                  '책상 위에는 아직 회신이 오지 않았다는 메모가 쌓여 갔다. 발렉은 자신이 서명한 명령서를 떠올렸다. 그 종이 한 장을 믿고 나선 사람들에게 이제 무엇이라고 말해야 할지 알 수 없었다.',
                  '그때 복도에서 군화 소리가 났다. 지휘소의 문이 열렸다.',
                  '먼지를 뒤집어쓴 브란트가 문 앞에 서 있었다.',
                  { when: { xfArrived: false }, text: '브란트: 늦었습니다. 강을 건너는 데 생각보다 오래 걸렸습니다.' },
                  { when: { xfArrived: false }, text: '발렉: 끝내 오지 않을 줄 알았네.' },
                  { when: { xfArrived: true }, text: '브란트: 시내는 조용합니다. 길목마다 저희 부하들이 서 있으니, 머뭇거리던 부대들도 이제 어느 쪽에 설지 정한 모양입니다.' },
                  { when: { xfPlaza: true }, text: '브란트: 시청 앞에는 아직 학생들이 있습니다. 저희는 광장을 비켜서 돌아왔습니다.' },
                  { when: { all: [{ op: 'SB_BRANDT' }, { read: 'R2-Q7C' }, { xfArrived: true }] }, text: '브란트: 그날이 오면 늦지 않겠다고 말씀드렸지요. 그 약속을 지켰습니다.' },
                  { when: { op: 'SB_BRANDT' }, text: '브란트: 다만 전에 드린 말씀은 잊지 마십시오. 오늘 제 부하들은 누구에게도 총을 겨누지 않았습니다.' },
                  { when: { not: { op: 'SB_BRANDT' } }, text: '브란트: 오늘 제 부하들은 누구에게도 총을 겨누지 않았습니다. 앞으로도 그래야 합니다.' },
                  '발렉은 고개를 끄덕였다. 손에 들고 있던 수화기를 그제야 내려놓았다.',
                  '창밖에서 누군가 웃는 소리가 들렸다. 그날 처음 듣는 웃음소리였다.'],
          rows: [
            { k: '들어온 말', v: '머뭇거리던 부대들이 하나둘 지휘소로 전화를 걸어 명령을 물었다.' },
            { k: '확인된 것', v: '상륙여단이 시내 곳곳에 자리를 잡았다. 다친 사람은 없었다.' },
            { k: '아직 모르는 것', v: '이 하루가 누구의 이름으로 기억될 것인가.' }
          ] },
        { kind: 'report', label: '야전군', time: '저녁', title: '두 개의 명령', xfBeat: true, when: { xfStage: '3' },
          lines: ['저녁이 되자 명령이 두 갈래로 내려왔다.'],
          rows: [
            { k: '들어온 말', v: '같은 부대에 서로 다른 두 곳의 명령이 닿았다고 했다.' },
            { k: '확인된 것', v: '수도는 이쪽이 쥐었지만, 다른 곳에서도 정부를 자처하는 목소리가 나왔다.' },
            { k: '아직 모르는 것', v: '어느 쪽이 먼저 물러설지.' }
          ] },
        { kind: 'report', label: '이름', time: '늦은 오후', title: '이름의 책임을 받아들인 사람', xfBeat: true, when: { all: [{ xf: 'XF05' }, { xfStage: ['1', '2'] }] },
          lines: ['늦은 오후, 육군본부에서 전화가 왔다.'],
          rows: [
            { k: '들어온 말', v: '총장이 의장 자리를 받아들였다고 했다.' },
            { k: '확인된 것', v: '발표문의 이름과 의장의 이름이 같아졌다.' },
            { k: '아직 모르는 것', v: '그 이름이 동의였는지, 다른 무엇이었는지.' }
          ] },
        { kind: 'report', label: '이름', time: '늦은 오후', title: '빈 의자', xfBeat: true, when: { all: [{ xf: '!XF05' }, { xfStage: ['1', '2', '3'] }] },
          lines: ['늦은 오후, 육군본부에서 온 전화는 짧았다.'],
          rows: [
            { k: '들어온 말', v: '총장은 끝내 그 자리를 받지 않았다고 했다.' },
            { k: '확인된 것', v: '의장 자리는 비어 있었다.' },
            { k: '아직 모르는 것', v: '그 의자에 누가 앉게 될지.' }
          ] },
        { kind: 'report', label: '다시, 밤', time: '', title: '',
          lines: ['군의 개혁을 바란 사람도, 부당한 처우에 분노한 사람도 있었다. 그저 발렉이라는 사람을 믿은 이도 있었다.', '그렇다고 모두가 같은 미래를 꿈꾼 것은 아니었다.', '이제 발렉과 그들이 내린 선택은 역사의 일부로 남을 것이었다.'] }
      ]
    },
    /* ---------- X-02 결과와 후일담 — 결과는 엔진의 PROTOTYPE_ONLY fixture(R1 4.8)가 Snapshot 에서만 정한다. 후일담은 결과를 바꾸지 않는다 ---------- */
    'X-02': { id: 'X-02', scene: 'RESULT_AFTERWORD', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, resultCard: true, chip: '결과와 후일담', title: '한 판이 끝났습니다.', lead: [], trigger: 'X-01 종료' },
    /* ---------- 비결행 종료 (B-055 [결행하지 않는다]) — PROTOTYPE_ONLY 후일담. 실제 생성된 기록만 언급한다 ---------- */
    'X-END-NOEXEC': { id: 'X-END-NOEXEC', scene: 'NOEXEC_END', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, endCard: true, endsGame: 'NOEXEC', chip: '결행하지 않고 종료 (PROTOTYPE_ONLY)', title: '한 판이 끝났습니다.', lead: [], trigger: 'B-055 [결행하지 않는다]' },
    /* ---------- MVP-R4 GO-B 서사 배치 (제7부 끝, 55주 6일) — 승인 원고 「날짜가 오지 않는다」. 내용 없는 진입 카드: 엔진이 Game Over 공통 진입으로 넘긴다.
     * 서사 분기만 본다: 두 번째 날짜가 성립하지 않은 판(B-046F 「소른의 보고」)에서 [준비 태세를 유지한다](N806S KEEP)를 고르고 — 오지 않을 날짜를 기다리고 —
     * 제7부가 끝날 때까지 결행 버튼을 쓰지 않은 경우. [준비 태세를 해제한다]·두 번째 날짜가 성립한 판·결행한 판은 기존 그대로(60주 최종 선택). 정변 작전·성패 인과는 쓰지 않는다 */
    'GO-B-55': { id: 'GO-B-55', scene: 'GO_B_DATE_NEVER_CAME', source: ['GO-B'], pause: 'AP', status: 'SCENARIO_CONTENT', gameOver: 'GO-B',
                 requires: { N806S: 'KEEP' }, trigger: '55주 6일 — B-046F [준비 태세를 유지한다] 뒤 결행하지 않은 채 제7부가 끝날 때 (MVP-R4 서사 배치)' },
    /* ---------- BRANCH-01 Dead End (S01-M4-HISTORY-BRANCH-DESIGN-01 R0 §3.4) — 공식 결과가 아닌 짧은 종단. 내용 없는 진입 카드: 엔진이 Game Over 공통 진입으로 넘긴다(GO-B 와 같은 방식).
     * DE-2 「이른 예편」: 26주 정기 인사 직전 확률 노드(방첩대에 남은 이름·할름 전출 요청 −15, 조직 보안 강화 +15). 복귀 지점 B-019.
     * DE-4 「다른 이름의 밤」: 수동 태도(VA ≤ −2)로 날짜를 놓아 버린 판(1주년 소집 안 함·D-806 무기 연기·다시 잡은 날 미룸)에서 제7부가 끝날 때. 준비 태세 유지(N806S KEEP) 판은 기존 GO-B. 복귀 지점 B-051.
     * DE-1 「새벽의 연행」은 카드가 아니라 결행 선언 순간의 누설 갈림길(엔진 _executeDeclaration)에서 들어간다. 원고 상태: 시제(사용자 원고 승인 대기) */
    'DE-2-26': { id: 'DE-2-26', scene: 'DE2_EARLY_RETIRE', source: ['DE-2'], pause: 'AP', status: 'SCENARIO_CONTENT', gameOver: 'DE-2',
                 requires: { all: [{ xfOn: true }, { exec: true }, { C2: 'A' }, { de2Fail: true }] }, trigger: '26주 0일 정기 인사 직전 — 여덟 명을 위해 이름을 건 판(C2 서명)·결의 뒤, 방첩대 기록과 보안 상태에 따른 확률 노드(기획 §3.4)' },
    /* H13-NARRATIVE-GUIDANCE-01 A1 「인사 기안」(사용자 승인 2026-12-11, 보고서 S01-H13-NG01_R0 §4-2 원문 그대로). 25주 0일, 보증서에 서명한 판(C2=A)만, 새 판(FU-ARM)만.
     * 선택·효과·수치·판정 연결 없음. 조건부 대사 v1(할름 진술이 방첩대에 있는 판)·v2(할름 전출을 요청한 판)는 기존 상태만 읽는다. DE-2 규칙·확률은 그대로 */
    'NG-A1-25': { id: 'NG-A1-25', scene: 'NG_A1_PERSONNEL_DRAFT', source: ['H13-NG01'], pause: 'AP', status: 'SCENARIO_CONTENT',
                  trigger: '25주 0일 (정기 인사 한 주 전, C2 서명 판) · H13-NG01 A1',
                  requires: { all: [{ fired: 'FU-ARM' }, { C2: 'A' }] }, effects: [], closeLabel: '닫고 시간 재개',
                  parts: [
                    { kind: 'scene', label: '장면', title: '인사 기안',
                      note: ['[장소 : 육군본부 참모차장실 앞 복도]', '정기 인사를 한 주 앞둔 저녁이었다.'],
                      dialogue: [
                        { narr: '퇴근하려던 발렉을 하겔이 불러 세웠다. 하겔은 방으로 들어오라는 말 없이 복도 끝 창가로 걸어갔다.' },
                        { who: '하겔', text: '다음 주 정기 인사 기안이 올라왔네. 이번에는 제목에 「인사 쇄신」이라는 말이 붙었어.' },
                        { who: '하겔', text: '열여섯 명을 군법회의에 넘긴 뒤라, 위에서는 군이 스스로 정리하는 모습을 보여 주고 싶은 모양이네.' },
                        { who: '발렉', text: '정리할 이름이 따로 있다는 말씀입니까.' },
                        { who: '하겔', text: '방첩대가 참고하라고 올린 명단이 기안과 함께 돌고 있네. 나도 다 보지는 못했어.' },
                        { narr: '하겔은 창밖 연병장을 내려다보았다.' },
                        { who: '하겔', text: '여덟 명의 보증서는 아직 방첩대 철에 있네. 그 보증서에 누구의 이름이 적혀 있는지는 자네가 더 잘 알 테고.' },
                        { when: { rc: 'RC05a', holder: 'CIC' }, who: '하겔', text: '할름이라는 대위가 방첩대에서 한 진술도 같은 철에 붙어 있다더군. 면담 신청이 있던 날 밤에 장교들이 모였고, 자기는 먼저 나왔다고 했다지.' },
                        { when: { C4: 'B' }, who: '하겔', text: '그 대위의 전출 요청서에 자네 이름이 있는 것도 인사참모부에서 봤다더군. 방첩대가 그를 부르던 무렵에 말이야.' },
                        { who: '발렉', text: '알고 있습니다.' },
                        { who: '하겔', text: '자네를 겁주려고 하는 말이 아니네. 기안은 기안일 뿐이고, 다음 주까지 몇 번은 고쳐질 걸세.' },
                        { narr: '하겔은 더 말하지 않고 방으로 돌아갔다.' },
                        { narr: '발렉은 계단을 내려가며 넬에서 보증서에 서명하던 날을 떠올렸다. 펜을 내려놓을 때, 그 이름이 언젠가 자신에게 돌아올 수 있다는 것을 모르지 않았다. 그날이 다음 주가 될지도 몰랐다.' }
                      ] }
                  ],
                  notebook: { known: ['다음 주 정기 인사 기안에 「인사 쇄신」이라는 말이 붙었다. 방첩대가 올린 참고 명단도 함께 돈다.'], unknown: ['그 명단에 내 이름이 있는지는 알 수 없다.'] } },
    'DE-4-55': { id: 'DE-4-55', scene: 'DE4_OTHER_NAME', source: ['DE-4'], pause: 'AP', status: 'SCENARIO_CONTENT', gameOver: 'DE-4',
                 requires: { all: [{ xfOn: true }, { any: [{ D806: 'INDEFINITE' }, { B052: 'DEFER' }, { D701: 'NONE' }] }, { not: { N806S: 'KEEP' } }, { va: { max: -2 } }] }, trigger: '55주 6일 — 수동 태도로 날짜를 놓아 버린 판' },
    'X-HANDOFF-C': { id: 'X-HANDOFF-C', scene: 'EXEC_CAP', pause: 'AP', status: 'SCENARIO_CONTENT', declareTrigger: 'CAP', trigger: 'B-055 [결행을 선언한다]' },

    /* ================= 미결행 경로 56~60주 (R1 3.11) — 시간 상한·비결행 종료 내용 OWNER_OPEN-R7 ================= */
    /* ---------- B-053 방첩대장 교체 (AP, 56주) — N-901: 총리가 실제로 보유한 이례 정황(연방·치안국 보유분)이 사건 단위로 있을 때만. 공개 풍설(RC15)·정치 언동은 제외 ---------- */
    'B-053': {
      id: 'B-053', scene: 'N901_DCI', source: ['N-901'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '56주 0일 (미결행 + 총리 보유분의 이례 정황) · 선택·시점은 정권 대응 대역 G1 (PROTOTYPE_ONLY)',
      requires: { rc: ['RC06BR', 'RC07', 'RC06S'], holder: 'PM' },
      closeLabel: '닫고 시간 재개',
      parts: [
        { kind: 'news', label: '신문 · 인사란', title: '정부, 방첩대장 교체 … 군 정보 체계 점검',
          lead: ['【카스텐】 정부가 방첩대장을 교체했다.',
                 '세베린 총리는 이번 인사가 군 정보 체계를 점검하기 위한 조치라고 밝혔다.',
                 { when: { C6: 'A' }, text: '정부 관계자들 사이에서는 육군본부의 대응이 충분하지 않았다는 불만이 나오고 있다.' },
                 { when: { C6: ['B', 'C'] }, text: '정부 관계자들 사이에서는 육군본부의 대응이 충분하지 않았다는 불만이 나오고 있다.' }] },
        { kind: 'internal', label: '내부보고', title: '내부보고', from: '조직 정보 담당', to: '발렉 소장', items: ['신임 방첩대장이 군 내부의 문제에 대한 조사를 지시했다는 이야기가 나오고 있습니다.'] }
      ],
      effects: [
        { type: 'REGIME_RESP', id: 'AGENCY_CONTROL', label: '방첩대장 교체 — 기관 통제 (대역 G1)' },
        { type: 'REGIME_RESP', id: 'SURVEILLANCE_UP', label: '감시 강화 (표시 없음, 대역 G1)', hidden: true },
        { type: 'EVENT', id: 'N-901', label: '방첩대장 교체·내사' },
        { type: 'PLAYER_INFO', known: [], unknown: ['새 방첩대장이 무엇을 보고받았는지'] }
      ]
    },
    /* ---------- B-054 예편 내정 (AP, 57주) — 고정 인사 일정의 결과. 앞당김 없음 (교정 ①1.1) ---------- */
    'B-054': {
      id: 'B-054', scene: 'N902_RETIRE', source: ['N-902'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '57주 0일 (미결행, 앞당김 없음)',
      closeLabel: '닫고 시간 재개',
      parts: [{ kind: 'order', label: '명령지', title: '육군본부 인사 통보', seal: true, lead: ['대상: 아론 발렉 소장', '차기 정기 인사에서 예편 예정.', '사유: 감군에 따른 인원 정리.'] }],
      effects: [
        { type: 'DEPLOY', set: { retirementScheduled: true } },
        { type: 'EVENT', id: 'N-902', label: '예편 내정 (57주, 고정 인사 일정)' },
        { type: 'PLAYER_INFO', known: ['차기 정기 인사에서 예편할 예정이다.'], unknown: [] }
      ]
    },
    /* ---------- B-055 최종 선택 (AP, 60주) — 결행하거나, 결행하지 않고 끝낸다 ---------- */
    'B-055': {
      id: 'B-055', scene: 'N903_CAP', source: ['N-903'], pause: 'AP', status: 'SCENARIO_CONTENT', trigger: '60주 0일 (미결행) · 시간 상한 OWNER_OPEN-R7',
      closeLabel: '닫는다',
      parts: [{
        kind: 'scene', label: '장면', title: '군복을 벗기 전에',
        note: ['발렉은 예편 통보서를 다시 읽었다.', '그는 군복 깃을 손가락으로 한 번 매만졌다.', '오래 입은 옷인데도 목에 닿는 감촉은 여전히 까슬했다.', '발렉은 종이를 접어 내려놓았다.', '아직 마지막 선택이 남아 있었다.'],
        choice: {
          id: 'B055', prompt: '마지막 선택.',
          info: { known: ['결행하면 이 순간의 상태가 그대로 넘어간다. 진행 중인 공작은 효과가 없다.', '결행하지 않으면 이야기는 여기서 끝난다.'], unknown: [] },
          options: [
            { value: 'DECLARE', label: '[결행을 선언한다]', record: '결행 선언 화면으로 — 이 순간의 상태가 넘어간다',
              effects: [{ type: 'TAG', key: 'B055', value: 'DECLARE' }, { type: 'SYS_EXEC', declare: 'CAP' }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['결행 선언 화면으로 넘어간다.'] }] },
            { value: 'STOP', label: '[결행하지 않는다]', record: '결행하지 않고 한 판을 끝낸다',
              effects: [{ type: 'TAG', key: 'B055', value: 'STOP' }, { type: 'SYS_SCHEDULE', card: 'IF-H01', at: [60, 0], rank: 3 }],      // IF-H01 이 조건 불충족이면 requires/fallback 으로 곧바로 X-END-NOEXEC (기존 종료와 동일)
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['결행하지 않기로 한다. 한 판이 끝난다.'] }] }
          ]
        }
      }]
    },

    /* ---------- IF-H01 그날의 기록 (AP — 비결행 확정(B-055 STOP) 직후, 최종 종료 화면 앞. IF-H01 승인 원고) ----------
     * 제공 조건: IF-N01 을 실제로 읽고 닫았고(read) 유효 선택(IFN01)이 있을 때만. 아니면 requires 불충족 → fallback 으로 기존 종료 화면(X-END-NOEXEC) 직행.
     * 결정 번복·시간 재개 없음: 닫으면 then 으로 곧바로 종료 카드가 열린다(ended). 수치·RC·판정·결과 분류 효과 없음. 선택·귀결은 TAG(H01, H01R)로만 보존. */
    'IF-H01': {
      id: 'IF-H01', scene: 'IF_H01_THE_RECORD', source: ['IF-H01'], pause: 'AP', status: 'SCENARIO_CONTENT',
      trigger: 'B-055 [결행하지 않는다] 직후 · IF-N01 경험(읽고 닫음)과 유효 선택(IFN01)이 있을 때만',
      closeLabel: '닫는다',
      requires: { all: [{ B055: 'STOP' }, { read: 'IF-N01' }, { IFN01: ['LISTEN', 'STATE'] }] },
      fallback: 'X-END-NOEXEC',
      then: 'X-END-NOEXEC',
      parts: [{
        kind: 'scene', label: '그날의 기록', title: '그날의 기록',
        note: ['발렉이 군복을 벗은 뒤, 넬의 시민 기록실에서 그에게 항쟁 당시의 수첩을 남겨 줄 수 있겠느냐고 물었다.'],
        choice: {
          id: 'H01', prompt: '',
          options: [
            { value: 'EXHIBIT', label: '공개 전시 자료로 남기겠습니다.', hideRecord: true, record: '없음',
              effects: [{ type: 'TAG', key: 'H01', value: 'EXHIBIT' }, { type: 'TAG', key: 'H01R', value: 'H01-E' }],
              parts: [{ kind: 'feedback', label: '그 뒤', title: '전시실의 기록', lines: ['그해 넬의 작은 전시실에는 항쟁을 겪은 사람들의 기록이 모였다. 발렉의 수첩도 그 가운데 놓였다. 전시실을 찾은 사람들은 같은 날을 서로 다른 사람의 눈으로 읽었다.'] }] },
            { value: 'ARCHIVE', label: '기록실에 보존해 주십시오.', hideRecord: true, record: '없음',
              effects: [{ type: 'TAG', key: 'H01', value: 'ARCHIVE' }, { type: 'TAG', key: 'H01R', value: 'H01-A' }],
              parts: [{ kind: 'feedback', label: '그 뒤', title: '보존된 기록', lines: ['발렉의 수첩은 기록실에 보존되었다. 전시되지는 않았지만 훗날 그 시기를 연구하는 사람이 열람할 수 있는 기록으로 남았다.'] }] },
            { value: 'DECLINE', label: '기록은 제가 간직하겠습니다.', hideRecord: true, record: '없음',
              effects: [{ type: 'TAG', key: 'H01', value: 'DECLINE' }] }      // 귀결: 기존 비결행 후일담 유지 (신규 문안 없음)
          ]
        }
      }],
      effects: []
    },

    /* ---------- Layer 4-B 경계 (콘텐츠 아님, 진행 표시) ---------- */
    'L4B-END': {
      id: 'L4B-END', scene: 'LAYER4B_BOUNDARY', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, chip: 'Layer 4-B 완료 경계',
      title: '항쟁 후 56주 — 여기까지가 Layer 4-B 입니다',
      lead: [
        '0~56주의 사건·대사, 선택 C1~C6·D-701·D-806, 두 번째 날짜(원래 날짜 54주 6일 → 재지정 55주 3일), 결행 예약·대기 상태까지 구현되어 있습니다.',
        '이 경계에서 아직 끝나지 않은 공작은 폐기되거나 강제로 완료되지 않고, 다음 단계에서 시간이 흐르면 원래 완료 예정일에 처리됩니다. 결행 선언(X-00)·Snapshot·결과·후일담, 56주 이후 정권 대응(방첩대장 교체)과 예편 내정은 아직 구현되지 않았습니다.'
      ]
    },

    /* ---------- Layer 3-C 경계 (콘텐츠 아님, 진행 표시) ---------- */
    'L3C-END': {
      id: 'L3C-END', scene: 'LAYER3C_BOUNDARY', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, chip: 'Layer 3-C 완료 경계',
      title: '항쟁 후 50주 — 여기까지가 Layer 3-C 입니다',
      lead: [
        '0~50주의 사건·대사, 선택 C1~C6, 세 패널의 공작(착수·진행·완료·효과)과 브란트·엘스·보안 규율의 완료 장면, 정군파 분산 인사, 역할 분담 회합이 구현되어 있습니다.',
        '이 경계에서 아직 끝나지 않은 공작은 폐기되거나 강제로 완료되지 않고, 다음 단계에서 시간이 흐르면 원래 완료 예정일에 처리됩니다. 소른의 편승안(D-701), 기념일, 엘스 단절과 재접촉, 정권 대응 AI, 결행은 아직 구현되지 않았습니다.'
      ]
    },

    /* ---------- Layer 3-B 경계 (콘텐츠 아님, 진행 표시) ---------- */
    'L3B-END': {
      id: 'L3B-END', scene: 'LAYER3B_BOUNDARY', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, chip: 'Layer 3-B 완료 경계',
      title: '항쟁 후 44주 — 여기까지가 Layer 3-B 입니다',
      lead: [
        '0~44주의 사건·대사, 선택 C1~C6, 세 패널의 공작(착수·진행·완료·효과)과 8 Actor·귀속 미정 인물·내부 관계의 분리 집계가 구현되어 있습니다.',
        '이 경계에서 아직 끝나지 않은 공작은 폐기되거나 강제로 완료되지 않고, 다음 단계에서 시간이 흐르면 원래 완료 예정일에 처리됩니다. 44주 이후(정기 인사 형식의 복귀 인사, 브란트·엘스의 회신, 1주년 계획, 정권 대응, 결행)는 아직 구현되지 않았습니다.'
      ]
    },

    /* ---------- Layer 2 경계 (콘텐츠 아님, 진행 표시) ---------- */
    'L2-END': {
      id: 'L2-END', scene: 'LAYER2_BOUNDARY', pause: 'AP', status: 'PROTOTYPE_ONLY', final: true, chip: 'Layer 2~3-A 시험 경계 (CFG.HALT_WEEK=24)',
      title: '항쟁 후 24주 — 여기까지가 Layer 3-A 입니다',
      lead: [
        '0~24주(A1~A3)의 사건·대사, 선택 C1~C5, 세 패널의 개방, 영향력을 내고 시작하는 공작의 착수·시간 경과·완료와 그 효과가 구현되어 있습니다.',
        '이 경계에서 아직 끝나지 않은 공작은 완료되지 않습니다. 26주 정기 인사(B-023) 이후, 8 Actor 판세, 정권 대응, 결행 화면은 아직 구현되지 않았습니다. 다음 Layer에서 이어집니다.'
      ]
    }
  };

  /* 시간표: at = 일 단위 절대 시점. rank = 같은 시점 처리 순서 (O8')
   * 0 고정 세계 사건 → 1 인물 반응 → 2 공작 완료(Layer 3~) → 3 플레이어 입력 → 9 경계
   * 'sys' 항목(INCOME)은 engine 이 CFG 에서 생성한다. 조건부 지연 카드(B-003R/N, B-006)는 선택 효과 SYS_SCHEDULE 로 들어간다. */
  var timeline = [
    { card: 'B-002', at: T(0, 0), rank: 0 },
    { card: 'B-003', at: T(0, 2), rank: 1 },
    { card: 'B-004', at: T(1, 0), rank: 0 },
    { card: 'B-005', at: T(2, 1), rank: 1 },
    { card: 'B-007', at: T(4, 0), rank: 0 },
    { card: 'B-008', at: T(7, 0), rank: 0 },
    { card: 'B-009', at: T(10, 0), rank: 0 },
    { card: 'B-010', at: T(13, 0), rank: 0 },
    { card: 'B-011', at: T(16, 0), rank: 0 },
    { card: 'B-012', at: T(17, 0), rank: 0 },
    { card: 'B-013', at: T(18, 0), rank: 0 },
    { card: 'B-014', at: T(18, 0), rank: 0 },
    { card: 'B-015', at: T(19, 0), rank: 0 },
    { card: 'B-016', at: T(19, 0), rank: 0 },
    { card: 'B-017', at: T(20, 2), rank: 1 },
    { card: 'B-018', at: T(20, 2), rank: 1 },
    { card: 'B-019', at: T(22, 1), rank: 1 },
    { card: 'B-020', at: T(23, 0), rank: 0 },
    { card: 'B-021', at: T(24, 0), rank: 0 },
    { card: 'B-022', at: T(24, 0), rank: 0 },
    { card: 'NG-A1-25', at: T(25, 0), rank: 0, fromHalt: 60 },      // H13-NG01 A1 「인사 기안」 (C2 서명 판, 새 판만)
    { card: 'DE-2-26', at: T(26, 0), rank: -1, fromHalt: 60 },      // BRANCH-01: Dead End DE-2 (정기 인사 직전 확률 노드)
    { card: 'B-023', at: T(26, 0), rank: 0 },
    { card: 'B-024', at: T(28, 0), rank: 0 },
    // B-025 는 시간표가 아니라 로흐 접촉 공작 완료(OPDONE, rank 2)로 발생한다
    { card: 'B-026', at: T(31, 0), rank: 0 },
    { card: 'B-027', at: T(33, 0), rank: 0 },
    { card: 'B-028', at: T(36, 0), rank: 0 },
    { card: 'B-029', at: T(42, 0), rank: 0 },
    { card: 'B-030', at: T(43, 0), rank: 0 },
    { card: 'B-031', at: T(43, 2), rank: 1 },
    /* 경계 카드: haltWeek 이 CFG.HALT_WEEK 와 같은 하나만 큐에 들어간다 (게임은 44, Layer 2~3-A 회귀 시험은 24). 경계 주보다 늦은 카드는 큐에 들어가지 않는다 */
    /* Layer 3-C (HALT_WEEK ≥ 50 에서만 큐에 들어간다 — fromHalt). B-034·B-036·OP-S1 은 시간표가 아니라 공작 완료(OPDONE, rank 2)로 발생한다 */
    { card: 'B-032', at: T(44, 0), rank: 0, fromHalt: 50 },
    { card: 'B-032F', at: T(44, 0), rank: 0, fromHalt: 50 },
    { card: 'B-033', at: T(44, 0), rank: 0, fromHalt: 50 },
    { card: 'B-035', at: T(47, 0), rank: 0, fromHalt: 50 },
    { card: 'B-037', at: T(48, 0), rank: 0, fromHalt: 50 },
    { card: 'B-038', at: T(49, 0), rank: 0, fromHalt: 50 },
    { card: 'B-039', at: T(49, 0), rank: 0, fromHalt: 50 },
    /* Layer 4-A (HALT_WEEK ≥ 53 에서만). B-043(엘스 재접촉 회신)·53주 이후는 4-B */
    { card: 'B-040', at: T(50, 1), rank: 1, fromHalt: 53 },
    { card: 'B-041', at: T(51, 0), rank: 0, fromHalt: 53 },
    { card: 'B-042', at: T(51, 1), rank: 1, fromHalt: 53 },
    { card: 'B-042F', at: T(51, 1), rank: 1, fromHalt: 53 },
    { card: 'B-044', at: T(52, 0), rank: 0, fromHalt: 53 },
    { card: 'R-N801', at: T(52, 0), rank: 1, fromHalt: 53 },
    { card: 'R-N606C', at: T(52, 0), rank: 1, fromHalt: 53 },
    /* Layer 4-B (HALT_WEEK ≥ 56 에서만). B-052·X-HANDOFF-R/D 는 D-806 선택이 SYS_EXEC/SYS_SCHEDULE 로 예약한다. B-043 은 엘스 재접촉 공작 완료(OPDONE) */
    { card: 'B-046', at: T(53, 0), rank: 0, fromHalt: 56 },
    { card: 'B-046F', at: T(53, 0), rank: 1, fromHalt: 56 },
    { card: 'B-045', at: T(53, 2), rank: 0, fromHalt: 56 },
    { card: 'B-047', at: T(53, 4), rank: 1, fromHalt: 56 },
    { card: 'B-048', at: T(54, 1), rank: 1, fromHalt: 56 },
    { card: 'B-048D', at: T(54, 1), rank: 1, fromHalt: 56 },
    { card: 'B-048Q', at: T(54, 1), rank: 1, fromHalt: 56 },
    { card: 'B-049T', at: T(54, 2), rank: 0, fromHalt: 56 },
    { card: 'B-049', at: T(54, 2), rank: 1, fromHalt: 56 },
    { card: 'B-050', at: T(54, 3), rank: 0, fromHalt: 56 },
    { card: 'B-051', at: T(54, 4), rank: 1, fromHalt: 56 },
    { card: 'DE-4-55', at: T(55, 6), rank: 1, fromHalt: 60 },      // BRANCH-01: Dead End DE-4 (GO-B 보다 먼저 본다)
    { card: 'GO-B-55', at: T(55, 6), rank: 2, fromHalt: 60 },      // MVP-R4: GO-B 서사 배치 (requires N806S KEEP — 해당 판에서만 종단)
    /* Layer 5-B 미결행 경로 (HALT_WEEK ≥ 60 에서만). 60주 0일이 마지막: B-055 에서 결행하거나 끝낸다 (시간 상한 OWNER_OPEN-R7) */
    { card: 'B-053', at: T(56, 0), rank: 0, fromHalt: 60 },
    { card: 'B-054', at: T(57, 0), rank: 0, fromHalt: 60 },
    { card: 'B-055', at: T(60, 0), rank: 1, fromHalt: 60 },
    { card: 'L2-END', at: T(24, 0), rank: 9, haltWeek: 24 },
    { card: 'L3B-END', at: T(44, 0), rank: 9, haltWeek: 44 },
    { card: 'L3C-END', at: T(50, 0), rank: 9, haltWeek: 50 },
    { card: 'L4A-END', at: T(53, 0), rank: 9, haltWeek: 53 },
    { card: 'L4B-END', at: T(56, 0), rank: 9, haltWeek: 56 }      // 24주 0일 = COUP_CONFIG.L2_BOUNDARY_WEEK. B-023(26주) 이후는 Layer 3
  ];

  /* 수첩 표시 제외 목록: 승인 원고의 수첩 기록에 없는 문구. 내부 기록(s.notebook.known/unknown)에는 그대로 쌓이고 수첩 화면에서만 보이지 않는다. 선택 화면의 정보 안내(info)에는 영향 없음 */
  var notebookHidden = [
    '천거서를 쓰는 것은 당신의 평범한 직무다.',
    '발령은 여섯 주 뒤 정기 인사.',
    '방첩대가 이 모임을 아는지',
    '인사 계통이 천거를 받아들일지',
    '마렌이 면담 거절을 장관·총리에게 보고했는지',
    '감군안의 장성 조항이 확정될지',
    '열한 명 가운데 누가 망설이는지',
    '어느 쪽을 택하든 연명 권고문은 그대로 나간다.',
    '어느 쪽을 택하든 연명 권고문은 그대로 발송된다.',
    '셋째 문단에는 면담 신청 날짜가 적혀 있다.',
    '천거서 여섯 장의 날짜는 그 이튿날이다.',
    '전속 청원서 여섯 장은 같은 주에 접수되었다.',
    '군법회의가 기소 자료를 누구에게 넘길지',
    '방첩대 철의 실제 내용',
    '방첩대가 이 면담을 내부적으로 어떻게 해석했는지',
    '로흐가 카스에게 보고하는지',
    '누가 먼저 이 인사를 요구했는지',
    '바이스가 본부에 무엇을 보고하는지',
    '이 공문이 누구의 무슨 보고로 나왔는지',
    '총리가 하겔에게 받은 약속',
    '하겔이 철에서 무엇을 읽었는지',
    '연합사령부가 여단을 어떻게 볼지',
    '고문관이 무엇을 보고했는지',
    '보안 규율은 완료한 날부터 시작하는 활동에만 적용된다. 이미 남은 기록은 지워지지 않는다.',
    '엘스는 사단의 일정, 경계 근무 편성, 연락선을 줄 수 있다고 했다. 병력은 사단장의 것이다.',
    '엘스가 이 연락을 언제까지 유지할지',
    '방송국 경로에는 아직 사람이 없다 (조직 내부의 상태 보고).',
    '엘스가 다음 헛걸음을 얼마나 참을지',
    '총리와 총장 사이에 무엇이 오갔는지',
    '사단장이 알았는지',
    '풍설의 출처',
    '접견에서 오간 내용',
    '방첩대가 두 번째 면담을 어떻게 해석했는지',
    '새 방첩대장이 무엇을 보고받았는지'
  ];
  G.COUP_DATA = { cards: cards, timeline: timeline, panels: panels, ops: ops, rc: rc,
                  actors: actors, ACTOR_TOTAL: ACTOR_TOTAL, persons: persons, internalGroups: internalGroups, panelAuth: panelAuth, polEnvAxes: polEnvAxes, orgCapAxes: orgCapAxes, notebookHidden: notebookHidden };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= S01-M4-CORE-FUN-01 (N2-I) · 정치드라마 척추와 인물 관계 =================
 * 원고: References/S01-M4-CORE-FUN-01_N2I_Final_Manuscript.md (N2-W + 원장 §268-A 교정 E1~E4 반영본).
 * 규칙: 표시·서사 전용. 효과는 TAG(CF_*)뿐 — 결과 판정·Snapshot·RC·공작·결행·예약·종료·저장 형식(STATE_VERSION) 불변.
 *       승인 카드의 문장은 고치지 않는다. 새 카드는 시간표(fromHalt 60)로, 기존 카드에는 파트·대사를 덧붙이기만 한다.
 *       「실제로 본 장면」 조건은 fired(건너뛴 카드도 들어간다)가 아니라 read·선택 TAG 로 판정한다. */
(function (G) {
  var D = G.COUP_DATA; if (!D) return;
  var P = 'SCENARIO_CONTENT';
  function T(w, d) { return w * 7 + d; }
  function S(who, text) { return { who: who, text: text }; }
  function N(text) { return { narr: text }; }
  function opt(key, value, label, dialogue) {      // 새 선택지: 「남는 기록」 칸은 쓰지 않는다(§268-A E1·E3)
    return { value: value, label: label, hideRecord: true, record: '없음', effects: [{ type: 'TAG', key: key, value: value }],
             parts: [{ kind: 'scene', label: '그 뒤', title: '', note: [], dialogue: dialogue }] };
  }

  /* ---------- 발렉이 수첩에 적는 줄 (동기 세 갈래: 대의 CAUSE · 사람 PEOPLE · 흔들림 WAVER) ---------- */
  var WHY = {
    CF_WHY1: { CAUSE: '군은 바로잡혀야 한다.', PEOPLE: '저들을 혼자 두지 않는다.', WAVER: '할름의 말이 틀렸기를.' },
    CF_WHY2: { CAUSE: '그들이 옳았다.', PEOPLE: '이 빚은 내가 갚는다.', WAVER: '더는 누구도 잃지 않기를.' },
    CF_WHY3: { CAUSE: '그래도 군은 바로잡혀야 한다.', PEOPLE: '그들을 두고 갈 수는 없다.', WAVER: '나를 위해서였는지도 모른다.' }
  };
  var VALS = ['CAUSE', 'PEOPLE', 'WAVER'];

  /* ---------- 「사람들」: 인물마다 위에서부터 처음 맞는 줄 하나 (발렉의 인식만) ---------- */
  var PEOPLE_ORDER = ['VALEK', 'SORN', 'HALM', 'HAGEL', 'LIDA', 'BECK', 'MAREN', 'ROCH', 'BRANDT', 'ELS'];
  var PEOPLE_NAME = { VALEK: '발렉', SORN: '소른', HALM: '할름', HAGEL: '하겔', LIDA: '리다와 에다', BECK: '베크', MAREN: '마렌', ROCH: '로흐', BRANDT: '브란트', ELS: '엘스' };
  function valekRules() {
    var out = [];
    ['CF_WHY3', 'CF_WHY2', 'CF_WHY1'].forEach(function (k) {
      VALS.forEach(function (v) {
        var w = {}; w[k] = v;
        out.push({ when: w, t: (k === 'CF_WHY1' ? '결의의 밤, 수첩에 「' : '최근 수첩에 「') + WHY[k][v] + '」라고 적었다.' });
      });
    });
    return out;
  }
  var PEOPLE = {
    VALEK: valekRules(),
    SORN: [
      { when: { all: [{ read: 'B-051' }, { CF_WHY3: 'CAUSE' }] }, t: '내 대답에 「그럼 저도 그렇게 믿겠습니다」라고 했다.' },
      { when: { all: [{ read: 'B-051' }, { CF_WHY3: 'PEOPLE' }] }, t: '「저희 때문이라면, 그건 이유가 되지 않습니다」라고 했다. 목소리가 흔들렸다.' },
      { when: { all: [{ read: 'B-051' }, { CF_WHY3: 'WAVER' }] }, t: '내 대답을 듣고 「그 말씀을 해 주셔서 다행입니다」라고 했다.' },
      { when: { CF_WHY2: 'CAUSE' }, t: '군복을 벗었다. 나는 그에게 자네들이 옳았다고 썼다.' },
      { when: { CF_WHY2: 'PEOPLE' }, t: '군복을 벗었다. 나는 그에게 빚을 갚겠다고 썼다.' },
      { when: { CF_WHY2: 'WAVER' }, t: '군복을 벗었다. 나는 이제 그에게 몸을 아끼라고 조언을 남길 뿐이었다.' },
      { when: { fired: 'B-030' }, t: '군복을 벗고 수도에서 무역업을 시작했다.' },
      { when: { read: 'B-029' }, t: '군복을 벗었다. 무역업을 시작할 생각이라고 했다.' },
      { when: { C2: 'A' }, t: '보증서 여덟 장에 얽힌 일을 잊지 않겠다고 했다.' },
      { when: { C2: 'B' }, t: '그 일 이후로 먼저 연락하지 않는다. 나도 그렇다.' },
      { t: '듣기 좋은 말만 하지 않는 후배. 나는 그 점을 믿는다.' }
    ],
    HALM: [
      { when: { all: [{ rc: 'RC05b' }, { read: 'B-047' }] }, t: '방첩대에서 두 번 답했다. 아는 것만 말했다고 했다.' },
      { when: { all: [{ C4: 'C' }, { HIF1: 'KEEP' }] }, t: '그에게 건의서를 약속했다. 건의서는 아직 서랍에 있다.' },
      { when: { all: [{ C4: 'C' }, { HIF1: ['BARN', 'HAGEL'] }] }, t: '그에게 건의서를 약속했다. 건의서는 냈다. 그는 그 일을 모른다.' },
      { when: { C4: 'C' }, t: '그에게 정식 절차로 건의하겠다고 약속했다.' },
      { when: { C4: 'B' }, t: '내가 그를 본부에서 내보냈다. 지키려 한 일이었는지 나도 모르겠다.' },
      { when: { C4: 'A' }, t: '나와 다른 길을 택했다. 나는 그 뜻을 존중했다.' },
      { when: { read: 'B-013' }, t: '본부 수송과에 천거했다. 이견을 숨기지 않는 장교다.' },
      { t: '넬 수송대의 젊은 중대장.' }
    ],
    HAGEL: [
      { when: { read: 'B-048' }, t: '「내가 자네를 잘못 보고 있었던 건가」라고 물었다.' },
      { when: { any: [{ HIF5: 'REFUSE' }, { HIF5L: 'REFUSE_LATE' }] }, t: '관저에서 한 제안을 내가 거절했다.' },
      { when: { any: [{ HIF5: 'ACCEPT' }, { HIF5L: 'ACCEPT_LATE' }] }, t: '관저에서 한 제안을 내가 받아들였다.' },
      { when: { HIF5: 'DEFER' }, t: '관저에서 한 제안에 나는 아직 답하지 않았다.' },
      { when: { C6: 'C' }, t: '앞에 서 달라는 뜻을 비쳤다. 그는 답하지 않았다.' },
      { when: { C6: 'B' }, t: '젊은 장교들의 불만이 위험하다고 그에게 말했다.' },
      { when: { C6: 'A' }, t: '총장실에서 나는 드릴 말씀이 없다고만 했다.' },
      { when: { read: 'B-031' }, t: '이제 총장이다. 방첩대도 그의 지휘 아래 있다.' },
      { when: { read: 'B-029' }, t: '이제 총장이다.' },
      { t: '나를 아껴 온 선배다. 그 충고가 누구를 위한 것인지는 여전히 알 수 없다.' }
    ],
    LIDA: [
      { when: { CF_HOME1: 'TRUTH' }, t: '리다에게 모른다고, 묻는다면 답하겠다고 했다. 헛기침은 하지 않았다.' },
      { when: { CF_HOME1: 'REASSURE' }, t: '리다에게 다 끝난 일이라고 했다. 헛기침이 먼저 나왔다.' },
      { when: { CF_HOME1: 'SILENT' }, t: '리다의 물음에 대답하지 않았다.' },
      { when: { read: 'G5-F4' }, t: '리다는 위험한 일이냐고 물었는데, 나는 옳은 일이라고만 답했다.' },
      { when: { read: 'G5-F2' }, t: '에다는 그날 내가 무엇을 했는지 듣기 전에는 판단하지 않겠다고 썼다.' },
      { when: { read: 'G5-F1' }, t: '에다에게 전화하겠다고 리다에게 말했다.' },
      { t: '넬 관사의 아내와, 수도에서 공부하는 딸.' }
    ],
    BECK: [
      { when: { read: 'B-038' }, t: '군복을 벗었다. 아침마다 군복부터 찾게 된다고 했다.' },
      { when: { C5: 'B' }, t: '권고문에 면담 거절 문제를 넣자, 내가 즉시 이의를 제기했다.' },
      { when: { read: 'B-017' }, t: '부끄럽지 않은 군인이 되고 싶었다고 했다.' }
    ],
    MAREN: [
      { when: { HIF3: ['DENY', 'SILENT', 'NEL'] }, t: '한밤에 전화로 내게 물었다.' },
      { when: { HIF1M: ['VOICE', 'DENY'] }, t: '차관실에서 내 건의서를 직접 펴 보았다.' },
      { when: { all: [{ HIF1: 'BARN' }, { fired: 'HIF1-R' }] }, t: '내 건의서에 서면으로 답했다.' },
      { when: { read: 'B-017' }, t: '장교들의 면담을 거절하고 서면으로 내라고 했다.' },
      { when: { read: 'B-012' }, t: '국방부 정무차관이 되었다. 넬에서 내 기록을 받아 간 사람이다.' },
      { t: '넬 조사단장. 내 기록을 받아 간 사람.' }
    ],
    ROCH: [
      { when: { CF_ROH: 'NEL' }, t: '그날 광장에 있었던 사람. 그에게 넬의 차량 이야기를 했다.' },
      { when: { CF_ROH: 'LISTEN' }, t: '그날 광장에 있었던 사람. 나는 그의 이야기를 끝까지 들었다.' },
      { when: { CF_ROH: 'FORMAL' }, t: '그날 광장에 있었던 사람. 아직 깊은 이야기는 하지 못했다.' }
    ],
    BRANDT: [
      { when: { CF_BRANDT: 'NEL' }, t: '이름 하나를 종이 한 장이라고 하는 사람. 나는 출고전표 이야기를 했다.' },
      { when: { CF_BRANDT: 'MEN' }, t: '젊은 장교들을 믿으라고 했다.' },
      { when: { CF_BRANDT: 'DEFLECT' }, t: '그의 물음에 나는 답하지 못했다.' }
    ],
    ELS: [
      { when: { liaison: { ELS: 'SILENT' } }, t: '지금은 연락을 받지 않는다.' },
      { when: { CF_ELS: 'RESPECT' }, t: '상관을 아끼는 사람. 그 마음을 지키라고 답장했다.' },
      { when: { CF_ELS: 'SHARE' }, t: '감군에 밀려나는 사람. 나에게도 칼날이 온다고 답장했다.' },
      { when: { CF_ELS: 'NONE' }, t: '그의 편지에 답하지 않았다.' }
    ]
  };
  var PEOPLE_PLUS = {      // 첫 줄 뒤에 덧붙는 줄 (수첩에서만)
    VALEK: [{ when: { read: 'CF-K2' }, t: '군복을 벗게 될지도 모른다.' }],
    LIDA: [{ when: { read: 'G5-F7' }, t: '에다에게, 군인이 어디에 서야 하는지 아직 정하지 못했다고 썼다.' }],
    ROCH: [{ when: { read: 'B-049' }, t: '자신이 동의한 일과 아닌 일을 구분해 달라고 했다.' }]
  };
  /* 조건 목록 → 서로 배타인 조건부 줄 (막 카드처럼 엔진이 표시 시점에 풀어 쓰는 곳) */
  function exclusive(rules, prefix) {
    var prev = [];
    return rules.map(function (r) {
      var parts = r.when ? [r.when] : [];
      prev.forEach(function (p) { parts.push({ not: p }); });
      if (r.when) prev.push(r.when);
      return parts.length ? { when: { all: parts }, text: prefix + r.t } : { text: prefix + r.t };
    });
  }
  function actLines(ids) {
    var out = [];
    ids.forEach(function (id) { out = out.concat(exclusive(PEOPLE[id], PEOPLE_NAME[id] + ' — ')); });
    return out;
  }
  function act(n, title, note, question, lines, sign) {      // sign: S01-SIGNATURE-IMPACT-01 R1 서명란(표시 전용)
    return { id: 'CF-ACT' + n, scene: 'CF_ACT' + n, source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '막 표제',
             closeLabel: '이어서', parts: [{ kind: 'act', label: '제' + n + '막', title: title, note: note, question: question, lines: lines, sign: sign }] };
  }

  /* ---------- 마지막 방문(58주): 할름 / 소른 / 리다 / 빈 숙소 중 하나 ---------- */
  var HAS3 = { CF_WHY3: VALS }, HAS2 = { CF_WHY2: VALS };
  var P_WAVER = { any: [{ CF_WHY3: 'WAVER' }, { all: [{ not: HAS3 }, { CF_WHY2: 'WAVER' }] }, { all: [{ not: HAS3 }, { not: HAS2 }, { CF_WHY1: 'WAVER' }] }] };
  var HALM_OK = { C4: ['A', 'C'] }, SORN_OK = { CF_WHY2: ['CAUSE', 'PEOPLE'] }, LIDA_OK = { not: { CF_HOME1: 'SILENT' } };
  var LAST = {
    HALM: { any: [{ all: [P_WAVER, HALM_OK] }, { all: [{ not: P_WAVER }, { not: SORN_OK }, HALM_OK] }] },
    SORN: { any: [{ all: [{ not: P_WAVER }, SORN_OK] }, { all: [P_WAVER, { not: HALM_OK }, SORN_OK] }] },
    LIDA: { all: [{ not: HALM_OK }, { not: SORN_OK }, LIDA_OK] },
    EMPTY: { all: [{ not: HALM_OK }, { not: SORN_OK }, { not: LIDA_OK }] }
  };

  var cards = {
    'CF-ACT1': act(1, '첫 번째 서명', [
      '항쟁은 끝났다. 정권은 무너졌지만 거리에는 돌아오지 못한 사람들의 이름이 남았다.',
      '넬 군수기지에 보관된 탄약 봉인 기록과 차량 마흔 대의 출고전표에는 발렉의 이름이 적혀 있었다.'
    ], '책임은 누가 지는가.', [
      { text: '소른 — 듣기 좋은 말만 하지 않는 후배.' },
      { text: '할름 — 넬 수송대의 젊은 중대장.' },
      { text: '리다와 에다 — 넬 관사의 아내와, 수도에서 공부하는 딸.' }
    ], { doc: '차량 출고전표', still: true }),
    'CF-ACT2': act(2, '기다림의 끝', [
      '새 헌법과 새 의회가 들어섰다. 사람들은 이번에는 다를 것이라고 말했다.',
      '발렉은 그 이야기를 서부 관구의 낯선 관사에서 신문으로 읽었다.'
    ], '제도는 군을 바꿀 수 있는가.', actLines(['SORN', 'HALM', 'HAGEL', 'LIDA'])),
    'CF-ACT3': act(3, '대가', [
      '결의의 밤이 지나고, 열여섯 명의 장교가 군법회의에 회부되었다.',
      '뜻을 함께한 일에 처음으로 값이 매겨졌다.'
    ], '그 값은 누가 치르는가.', actLines(['SORN', 'HALM', 'HAGEL', 'LIDA'])),
    'CF-ACT4': act(4, '세 번째 서명', [
      '일 년이 지났다. 군복을 벗은 사람이 있고, 떠난 사람이 있고, 아직 곁에 남은 사람이 있다.',
      '넬의 출고전표 이후로, 발렉은 많은 종이에 이름을 적었다.',
      '그의 길을 바꾼 서명은 두 번 이었다. 항쟁 날의 출고전표, 그리고 결의의 밤에 적은 이름.'      // S01-SIGNATURE-IMPACT-01 R1: 「세 번째」의 셈을 밝히는 새 문장(2026-12-22 검수 확정: 직접 수정, 띄어쓰기 그대로). B-017 은 어느 선택이든 서명하므로 모든 판에서 참
    ], '누구를 위해 서명하는가.', actLines(['VALEK', 'SORN', 'HALM', 'LIDA']), { blank: true }),

    /* 31주 1일 · 소급 (가정 장면, 개인적 불안만) */
    'CF-K1': {
      id: 'CF-K1', scene: 'CF_RETROACTIVE', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '31주 1일 (B-026 특별법 공포 다음 날)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '소급',
        note: ['[장소 : 수도 관사]', '저녁 신문 한 면이 특별법 기사로 덮여 있었다. 리다는 그 기사를 두 번 읽은 모양이었다. 접힌 자리가 두 군데였다.'],
        dialogue: [
          S('리다', '법이 생기기 전의 일도 처벌할 수 있대요.'),
          S('발렉', '발포 책임자들에 관한 법이오.'),
          S('리다', '알아요.'),
          N('리다는 신문을 내려놓고 식탁 위에 두 손을 모았다.'),
          S('리다', '당신이 넬에서 내준 차들 말이에요. 그것도 이 법이 묻는 일에 들어가요?'),
          N('발렉은 서재 서랍을 떠올렸다. 마렌이 이끄는 조사단에 낸 기록의 사본이 거기 있었다. 출고전표 맨 아래, 자기 이름이 적힌 칸까지.')
        ],
        choice: {
          id: 'CF_HOME1', prompt: '리다에게 어떻게 답하겠는가.',
          options: [
            opt('CF_HOME1', 'TRUTH', '「모르오. 그래서 기록을 다 냈소. 묻는다면 답할 생각이오.」', [
              S('리다', '……그 말이 듣고 싶었어요. 모른다는 말이요.'),
              N('발렉은 헛기침을 하지 않았다. 리다도 그것을 알아챘다.')]),
            opt('CF_HOME1', 'REASSURE', '「걱정 마시오. 그 일은 다 끝났소.」', [
              N('말을 마치기도 전에 헛기침이 먼저 나왔다. 리다는 신문을 반으로 접었다.'),
              S('리다', '그래요. 끝났다고 해 두죠.')]),
            opt('CF_HOME1', 'SILENT', '대답하지 않는다.', [
              N('발렉은 신문을 집어 다른 면을 펼쳤다. 리다는 한동안 그 손을 바라보다가 부엌으로 갔다. 수돗물 소리가 오래 이어졌다.')])
          ]
        }
      }],
      notebook: { known: ['특별법에는 시행 전의 일도 처벌할 수 있는 조항이 있다.'], unknown: ['넬의 차량 출고가 이 법이 묻는 일에 들어가는지'] }
    },

    /* 42주 3일 · 답장 (소른의 예편 편지 사흘 뒤) */
    'CF-B029R': {
      id: 'CF-B029R', scene: 'CF_REPLY_TO_SORN', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '42주 3일 (B-029 사흘 뒤)',
      requires: { read: 'B-029' }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '답장',
        note: ['[장소 : 남부야전군 숙소]', '소른의 편지는 사흘째 책상 위에 펼쳐져 있었다.', '「저와 베크는 결국 군복을 벗게 되었습니다.」',
               '그 줄을 읽은 날 밤에는 끝내 답장을 쓰지 못했다. 발렉은 다시 펜을 들었다.'],
        dialogue: [],
        choice: {
          id: 'CF_WHY2', prompt: '소른에게 무엇이라고 쓰겠는가.',
          options: [
            opt('CF_WHY2', 'CAUSE', '「자네들이 옳았네. 군은 자네들을 내보냈지만, 자네들이 한 말까지 내보내지는 못할 걸세.」', [
              N('발렉은 편지를 봉했다. 그리고 수첩에 한 줄을 적었다. 「그들이 옳았다.」')]),
            opt('CF_WHY2', 'PEOPLE', '「미안하네. 자네들이 치른 값은 내 이름으로 진 빚일세. 내가 갚겠네.」', [
              N('봉투를 봉하고 나서도 발렉은 한참 책상 앞에 앉아 있었다. 수첩에는 「이 빚은 내가 갚는다.」라고 적었다.')]),
            opt('CF_WHY2', 'WAVER', '「이제는 몸을 아끼게. 자네들은 할 만큼 했네.」', [
              N('쓰고 보니 걱정인지 작별인지 모를 편지였다. 발렉은 그대로 부쳤다. 수첩에는 「더는 누구도 잃지 않기를.」라고 적었다.')])
          ]
        }
      }]
    },

    /* 46주 0일 · 명단 (바이스, 개인적 불안만 — 결행·시한과 잇지 않는다) */
    'CF-K2': {
      id: 'CF-K2', scene: 'CF_THE_LIST', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '46주 0일',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '명단',
        note: ['[장소 : 남부야전군 사령관실]', '바이스 사령관이 발렉을 불렀다. 책상 위에는 서류철 하나가 놓여 있었다.'],
        dialogue: [
          S('바이스', '본부에서 자네 인사 기록 사본을 보내 달라고 하더군. 장성 정원 심사 자료라고.'),
          S('발렉', '제 이름이 명단에 있다는 뜻입니까.'),
          S('바이스', '명단이 있다는 말은 듣지 못했네. 기록을 보내라는 말만 들었지.'),
          N('바이스는 서류철을 덮었다. 그리고 처음으로 발렉에게 의자를 권했다.'),
          S('바이스', '나도 이 옷을 서른 해 넘게 입었네. 벗는 날이 오면 무엇부터 하게 될지, 생각해 본 적 있나.'),
          S('발렉', '없습니다.'),
          S('바이스', '나도 없네. 그래서 물어본 걸세.'),
          N('숙소로 돌아온 발렉은 옷걸이에 걸린 군복을 오래 바라보았다. 고향 마을을 떠난 뒤로, 그는 군복을 입지 않은 자기 얼굴을 떠올려 본 적이 없었다.')
        ]
      }],
      notebook: { known: ['본부가 장성 정원 심사 자료로 내 인사 기록을 보내라고 했다.', '차기 정기 인사 명단에 내 이름이 오를지도 모른다.'], unknown: ['명단이 정말 있는지'] }
    },

    /* 53주 0일 · 짧은 편지 (B-046 피드 편지를 받은 사람의 마음만. 날짜·결정 과정은 쓰지 않는다) */
    'CF-B046P': {
      id: 'CF-B046P', scene: 'CF_SHORT_LETTER', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '53주 0일 (B-046 바로 뒤)',
      requires: { flag: 'SECOND_DATE' }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '짧은 편지',
        note: [
          '소른의 편지는 짧았다. 「앞으로의 일정에 관한 논의가 마무리되었습니다.」',
          { when: { C3: 'A' }, text: '편지 어디에도 발렉의 이름은 없었다. 그래도 발렉은 그 편지가 자기 이름으로 쓰였다는 것을 알았다. 레스토랑 2층에서 모든 책임을 맡겠다고 한 사람은 그 자신이었다.' },
          { when: { C3: 'B' }, text: '「우리 모두가 함께 의논하고 책임을 져야 하네.」 그렇게 말한 것은 발렉 자신이었다. 그렇게 논의는 마무리 되었지만 자신이 얼마나 관여했는지 편지는 말해 주지 않고 있었다.' },
          { when: { D701: ['FULL', 'CORE'] }, text: '마지막 줄은 「지난번과 같은 일이 되풀이되지 않기를 바랍니다」였다. 발렉은 소른의 지난 편지를 떠올렸다. 자신의 판단이 틀렸다며 동료들에게 걱정을 끼친 일을 사과하던 편지였다.' },
          '발렉은 편지를 접어 수첩 사이에 끼웠다.'
        ],
        dialogue: []
      }]
    },

    /* 58주 0일 · 마지막 방문 (결행하지 않은 판, 한 판에 한 장면) */
    'CF-LAST': {
      id: 'CF-LAST', scene: 'CF_LAST_VISIT', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '58주 0일 (시계가 흐르는 판)',
      closeLabel: '닫고 시간 재개',
      parts: [
        { when: LAST.HALM, kind: 'scene', label: '장면', title: '휴가 길',
          note: ['[장소 : 남부야전군 숙소]', '예편 통보를 받은 지 한 주가 지났다. 숙소 앞에 낯익은 얼굴이 서 있었다.'],
          dialogue: [
            S('할름', '휴가를 얻었습니다. 넬에 가는 길에 들렀습니다.'),
            S('발렉', '남부는 넬로 가는 길이 아닐 텐데.'),
            S('할름', '돌아가는 길로 정했습니다.'),
            N('두 사람은 숙소 앞 긴 의자에 앉았다. 할름은 레스토랑의 그 밤을 꺼내지 않았다. 발렉도 묻지 않았다.'),
            { who: '할름', when: { C4: 'A' }, text: '그날 각하께서 제 뜻을 존중해 주셨을 때, 사실은 붙잡아 주시기를 조금 바랐습니다.' },
            { who: '발렉', when: { C4: 'A' }, text: '그랬나.' },
            { who: '할름', when: { C4: 'A' }, text: '붙잡지 않으셔서 다행이었습니다. 그래서 오늘 올 수 있었습니다.' },
            { who: '할름', when: { C4: 'C' }, text: '약속하신 건의서 이야기는 꺼내지 않겠습니다. 각하께서 기억하고 계신 줄 압니다.' },
            { narr: '발렉은 건의서를 냈다고 말하려다 그만두었다. 그것만으로 지킨 약속이 되는지는 알 수 없었다.', when: { all: [{ C4: 'C' }, { HIF1: ['BARN', 'HAGEL'] }] } },
            { narr: '서랍 속 건의서가 떠올랐다. 발렉은 아무 말도 하지 못했다.', when: { all: [{ C4: 'C' }, { not: { HIF1: ['BARN', 'HAGEL'] } }] } },
            { who: '할름', when: { rc: 'RC05b' }, text: '방첩대에서는 제가 아는 것만 말했습니다. 그건 각하께 직접 말씀드리고 싶었습니다.' },
            N('할름은 해가 지기 전에 일어섰다. 경례는 넬에서 처음 만났을 때와 같았다.')
          ] },
        { when: LAST.SORN, kind: 'scene', label: '장면', title: '형편없는 차',
          note: ['[장소 : 남부야전군 숙소]', '옛 동기들에게서 소식을 들었다며, 소른이 남부까지 내려왔다. 양복 차림이었다.'],
          dialogue: [
            { who: '소른', when: { read: 'G5-D5' }, text: '차는 여전히 형편없습니다. 그래도 가져왔습니다.' },
            { who: '소른', when: { not: { read: 'G5-D5' } }, text: '빈손으로 오기가 뭣해서 차를 조금 가져왔습니다.' },
            N('두 사람은 숙소 식탁에 마주 앉았다. 앞으로의 일은 둘 다 꺼내지 않았다.'),
            { who: '소른', when: { CF_WHY2: 'CAUSE' }, text: '옳았다고 쓰셨던 편지, 아직 가지고 있습니다. 군에 있는 동안에는 그 말을 들어 본 적이 없었습니다.' },
            { who: '소른', when: { CF_WHY2: 'PEOPLE' }, text: '빚이라고 쓰셨지요. 오늘은 그걸 받으러 온 게 아닙니다. 받을 것이 없다고 말씀드리러 왔습니다.' },
            { who: '발렉', when: { all: [{ C2: 'A' }, { read: 'G5-D3' }] }, text: '넬 국수는 아직이군.' },
            { who: '소른', when: { all: [{ C2: 'A' }, { read: 'G5-D3' }] }, text: '넬에 가시면 제가 사겠습니다. 그건 아직 유효합니다.' },
            { who: '소른', when: { all: [{ C2: 'A' }, { read: 'G5-D3' }, { HIF2R: 'SORN_ACCEPT' }] }, text: '어차피 저도 넬로 갑니다.' },
            N('소른은 막차 시간에 맞춰 일어섰다. 문 앞에서 돌아보며 말했다.'),
            S('소른', '각하, 건강하십시오. 이번에는 제가 먼저 연락드리겠습니다.')
          ] },
        { when: LAST.LIDA, kind: 'scene', label: '장면', title: '작은 가방',
          note: ['[장소 : 남부야전군 숙소]', '리다가 수도에서 내려왔다. 짐은 작은 가방 하나였다.'],
          dialogue: [
            S('리다', '통보받았다는 말을 전화로만 듣고 있을 수는 없어서요.'),
            { who: '리다', when: { CF_HOME1: 'TRUTH' }, text: '넬 일은, 이제 물어봐도 돼요?' },
            { who: '발렉', when: { CF_HOME1: 'TRUTH' }, text: '물어보시오. 이번에는 다 답하겠소.' },
            { who: '리다', when: { CF_HOME1: 'REASSURE' }, text: '이번에도 다 끝났다고 할 거예요?' },
            { narr: '발렉은 헛기침을 하려다 그만두었다.', when: { CF_HOME1: 'REASSURE' } },
            { who: '리다', when: { not: { CF_HOME1: ['TRUTH', 'REASSURE'] } }, text: '군복 다림질은, 이번에는 내가 해도 되죠?' },
            { who: '리다', when: { read: 'G5-F7' }, text: '에다가 당신 답장을 몇 번이나 읽었대요. 아직 정하지 못했다는 말이 좋았대요.' },
            N('그날 밤 숙소의 불은 일찍 꺼졌다. 발렉은 오랜만에 깊이 잠들었다.')
          ] },
        { when: LAST.EMPTY, kind: 'scene', label: '장면', title: '다림질',
          note: ['[장소 : 남부야전군 숙소]', '예편 통보를 받은 지 한 주가 지났다. 숙소를 찾는 사람은 없었다.',
                 '발렉은 다리미를 꺼내 군복을 다렸다. 소매 주름을 세우고, 단추를 하나씩 닦았다.',
                 '다 다리고 나서야, 이 군복을 앞으로 몇 번이나 더 입게 될지 세어 보았다.',
                 '다리미는 한참 동안 따뜻했다.'],
          dialogue: [] }
      ]
    }
  };
  Object.keys(cards).forEach(function (k) { D.cards[k] = cards[k]; });

  [ { card: 'CF-ACT1', at: T(0, 0), rank: -1, fromHalt: 60 },
    { card: 'CF-ACT2', at: T(17, 0), rank: -1, fromHalt: 60 },
    { card: 'CF-ACT3', at: T(26, 0), rank: -1, fromHalt: 60 },
    { card: 'CF-K1', at: T(31, 1), rank: 1, fromHalt: 60 },
    { card: 'CF-B029R', at: T(42, 3), rank: 1, fromHalt: 60 },
    { card: 'CF-K2', at: T(46, 0), rank: 1, fromHalt: 60 },
    { card: 'CF-ACT4', at: T(50, 0), rank: -1, fromHalt: 60 },
    { card: 'CF-B046P', at: T(53, 0), rank: 0, fromHalt: 60 },      // 같은 rank 0 의 B-046 뒤(시간표 순서) · B-046F(rank 1) 앞
    { card: 'CF-LAST', at: T(58, 0), rank: 1, fromHalt: 60 }
  ].forEach(function (t) { D.timeline.push(t); });
  D.timeline.sort(function (a, b) { return a.at - b.at || a.rank - b.rank; });

  /* ---------- 기존 카드에 덧붙이기 (승인 문장 불변) ---------- */
  var C = D.cards;
  function findLine(arr, pred) { for (var i = 0; i < arr.length; i++) if (pred(arr[i])) return i; return -1; }
  function textIs(s) { return function (x) { return x && (x === s || x.text === s); }; }

  // B-018 결의의 밤 → 수첩 (WHY1). 승인 파트(해금 안내 포함)는 그대로, 그 뒤에 덧붙인다.
  function why1(v, lines) { return opt('CF_WHY1', v, '「' + WHY.CF_WHY1[v] + '」', lines); }
  C['B-018'].parts.push({
    kind: 'scene', label: '장면', title: '수첩',
    note: ['새벽이 가까워서야 발렉은 불을 켜고 수첩을 펼쳤다. 오늘 날짜 아래 칸이 비어 있었다.'], dialogue: [],
    choice: { id: 'CF_WHY1', prompt: '발렉은 무엇을 적었는가.', options: [
      why1('CAUSE', [N('발렉은 그 줄 아래에 날짜를 적었다. 넬에서 출고전표에 날짜를 적던 그 손으로.')]),
      why1('PEOPLE', [N('소른의 얼굴과 베크의 술잔, 아무도 들지 않던 젓가락이 떠올랐다. 발렉은 그 줄을 오래 내려다보았다.')]),
      why1('WAVER', [N('적고 나서야 그것이 다짐이 아니라 바람이라는 것을 알았다. 발렉은 그 줄을 지우지 않았다.')])
    ] }
  });

  // B-025 로흐: 발렉 자신의 기억 한 줄(소개자 없음, §268 D2) + 만남 끝의 물음
  var n25 = C['B-025'].parts[0].note, i25 = findLine(n25, textIs('발렉이 경비연대장 로흐 대령을 만났다.'));
  n25.splice(i25, 0, '그날 광장에 경비연대가 서 있었다는 이야기를, 발렉은 항쟁 직후부터 들어 알고 있었다. 넬의 오후를 떠올릴 때면 그 연대의 이름이 함께 따라왔다.');
  C['B-025'].parts.push({
    kind: 'scene', label: '장면', title: '', note: ['일어서려던 로흐가 다시 자리에 앉았다.'],
    dialogue: [S('로흐', '실례가 아니라면 하나 여쭙겠습니다. 각하께서는 그날 어디에 계셨습니까.')],
    choice: { id: 'CF_ROH', prompt: '발렉은 로흐에게 어떻게 답하겠는가.', options: [
      opt('CF_ROH', 'NEL', '「그날 넬에 있었네. 탄약은 내주지 않았지만 차량 마흔 대는 내보냈지.」', [
        N('로흐는 발렉을 한참 바라보았다.'), S('로흐', '그 이야기를 먼저 꺼내신 분은 각하가 처음입니다.'),
        N('두 사람은 한동안 각자의 그날을 이야기했다. 광장과 부두, 총소리와 서명.')]),
      opt('CF_ROH', 'LISTEN', '「내 이야기보다는 자네 이야기를 듣고 싶네.」', [
        S('로흐', '……광장 끝에 학생 하나가 신발 한 짝을 잃고 서 있었습니다. 저는 그 아이가 한쪽 신발만 신은 채 절뚝이며 돌아가는 것을 끝까지 봤습니다.'),
        N('발렉은 끼어들지 않고 끝까지 들었다.')]),
      opt('CF_ROH', 'FORMAL', '「기지에 있었네. 그게 전부일세.」', [
        S('로흐', '그러셨군요.'), N('로흐는 더 묻지 않았다. 찻잔에는 차가 반쯤 남아 있을 뿐이었다.')])
    ] }
  });

  // B-034 브란트: 개인적 묘사 한 줄(§268 D3) + 배웅 길의 물음
  var n34 = C['B-034'].parts[0].note, i34 = findLine(n34, textIs('발렉이 상륙여단장 브란트 준장을 만났다.'));
  n34.splice(i34, 0, '상륙여단장 브란트는 부임 첫날 부대원 명부를 직접 소리 내어 읽었다고 했다. 이름을 하나도 건너뛰지 않았다는 이야기가 군 안에 오래 돌았다.');
  C['B-034'].parts.push({
    kind: 'scene', label: '장면', title: '', note: ['문 앞까지 배웅하던 브란트가 걸음을 멈추었다.'],
    dialogue: [S('브란트', '각하, 하나만 여쭙겠습니다. 지금까지 지신 책임 가운데 가장 무거웠던 것은 무엇이었습니까.')],
    choice: { id: 'CF_BRANDT', prompt: '무엇이라고 답하겠는가.', options: [
      opt('CF_BRANDT', 'NEL', '「넬에서 서명한 출고전표 한 장일세.」', [
        S('브란트', '종이 한 장이라고 하시는군요.'), N('브란트는 그 말을 곱씹듯 고개를 끄덕였다.'),
        S('브란트', '저도 명부를 읽을 때마다 생각합니다. 이름 하나가 종이 한 장이라고.')]),
      opt('CF_BRANDT', 'MEN', '「나를 믿고 군복을 건 젊은 장교들일세.」', [
        S('브란트', '그분들이 각하를 믿은 만큼, 각하께서도 그분들을 믿으셨으면 합니다.'), N('브란트는 더 말하지 않았다.')]),
      opt('CF_BRANDT', 'DEFLECT', '「그건 아직 말할 때가 아닌 것 같네.」', [
        S('브란트', '알겠습니다.'), N('브란트는 경례했다. 대답을 듣지 못한 얼굴이었다.')])
    ] }
  });

  // B-036 엘스: 발렉의 짧은 답장
  C['B-036'].parts.push({
    kind: 'scene', label: '장면', title: '답장', note: ['편지는 단정한 글씨로 쓰여 있었다. 발렉은 마지막 줄을 오래 보았다.'], dialogue: [],
    choice: { id: 'CF_ELS', prompt: '엘스에게 무엇이라고 쓰겠는가.', options: [
      opt('CF_ELS', 'RESPECT', '「자네가 상관을 아끼는 마음은 옳네. 그 마음을 지키게.」', [N('편지는 다섯 줄로 끝났다. 발렉은 마지막 줄에 「건강하게.」라고 덧붙였다.')]),
      opt('CF_ELS', 'SHARE', '「감군의 칼날은 나에게도 올 걸세. 자네 사정을 남의 일로 듣지 않겠네.」', [N('쓰고 나서야 발렉은 그것이 엘스에게 하는 말인지 자기에게 하는 말인지 헷갈렸다.')]),
      opt('CF_ELS', 'NONE', '답장을 쓰지 않는다.', [N('발렉은 엘스의 편지를 서랍에 넣었다.')])
    ] }
  });

  // B-038 소른의 첫마디: 발렉의 답장(WHY2)을 받은 사람의 대답
  var d38 = C['B-038'].parts[0].dialogue, i38 = findLine(d38, function (x) { return x && x.when && x.when.HIF2R === 'SORN_REFUSE'; });
  if (i38 < 0) i38 = d38.length;
  d38.splice(i38, 0,
    { who: '소른', when: { CF_WHY2: 'CAUSE' }, text: '각하께서 보내신 편지는 사무실 벽에 붙여 두고 싶을 정도였는데 베크가 말렸습니다. 손님들 눈에 띈다고요.' },
    { who: '소른', when: { CF_WHY2: 'PEOPLE' }, text: '빚이라고 쓰셨지요. 저희는 그렇게 생각한 적이 한 번도 없습니다, 각하.' },
    { who: '소른', when: { CF_WHY2: 'WAVER' }, text: '그만두라고 쓰셨지요. 그래서 오늘은 오시지 않을 줄 알았습니다.' },
    { narr: '소른은 웃었지만 오래 웃지는 않았다.', when: { CF_WHY2: 'WAVER' } });

  // B-043 엘스와의 재회: 답장의 메아리
  C['B-043'].parts[0].dialogue.push(
    { who: '엘스', when: { CF_ELS: 'RESPECT' }, text: '지난번 답장은 사단장님께 보여 드리지 않았습니다. 그래도 버리지는 못했습니다.' },
    { who: '엘스', when: { CF_ELS: 'SHARE' }, text: '각하께도 칼날이 온다고 쓰셨지요. 그 줄이 오래 남았습니다.' });

  // B-049 로흐와의 찻집: 첫 만남의 메아리 (승인 대사 「…변하지 않을 겁니다.」 뒤)
  var d49 = C['B-049'].parts[0].dialogue, i49 = findLine(d49, function (x) { return x && x.who === '로흐' && /변하지 않을 겁니다\.$/.test(x.text); });
  d49.splice(i49 + 1, 0,
    { who: '로흐', when: { CF_ROH: 'NEL' }, text: '그날 넬 이야기를 해 주셔서 고마웠습니다. 그날을 저 혼자 기억하는 게 아니라는 걸 알았으니까요.' },
    { who: '로흐', when: { CF_ROH: 'LISTEN' }, text: '그 학생 이야기를 끝까지 들어 주신 분은 각하가 처음이었습니다.' });

  // B-050 브란트의 회신(피드): 「종이 한 장」 대답을 들은 판에만 추신 한 줄. 본문 문장 불변
  C['B-050'].feed = C['B-050'].feed.reduce(function (out, f) {
    out.push(Object.assign({}, f, { when: { all: [f.when, { not: { CF_BRANDT: 'NEL' } }] } }));
    out.push(Object.assign({}, f, { when: { all: [f.when, { CF_BRANDT: 'NEL' }] }, text: f.text + ' 추신. 명부를 읽을 때면 각하께서 말씀하신 종이 한 장이 생각납니다.' }));
    return out;
  }, []);

  // B-051 소른의 물음에 대한 대답 (WHY3) — D806 뒤에 덧붙인다(기존 파트·D806 불변)
  C['B-051'].parts.push({
    kind: 'scene', label: '장면', title: '', note: ['이야기가 끝난 뒤에도 소른은 자리에서 일어나지 않았다.'],
    dialogue: [S('소른', '아까 여쭌 것에는 아직 대답을 듣지 못했습니다, 각하.')],
    choice: { id: 'CF_WHY3', prompt: '소른에게 무엇이라고 답하겠는가.', options: [
      opt('CF_WHY3', 'CAUSE', '「그렇네. 군은 바로잡혀야 하네.」', [
        S('소른', '그럼 저도 그렇게 믿겠습니다.'),
        N('돌아오는 길에 발렉은 수첩을 꺼내 적었다. 「그래도 군은 바로잡혀야 한다.」')]),
      opt('CF_WHY3', 'PEOPLE', '「모르겠네. 다만 자네들을 두고 갈 수는 없네.」', [
        S('소른', '저희 때문이라면, 그건 이유가 되지 않습니다, 각하.'),
        N('소른의 목소리가 처음으로 흔들렸다. 그날 밤 발렉은 수첩에 「그들을 두고 갈 수는 없다.」라고 적었다.')]),
      opt('CF_WHY3', 'WAVER', '「이제는 나 자신을 위해서인지도 모르겠네.」', [
        N('소른은 한참 말이 없었다.'),
        S('소른', '그 말씀을 해 주셔서 다행입니다. 각하께서도 듣기 좋은 말만 하시는 분은 아니라서요.'),
        N('그날 밤 발렉은 수첩을 펼쳐 놓고 한참을 앉아 있다가, 한 줄을 적었다. 「나를 위해서였는지도 모른다.」')])
    ] }
  });

  // B-055 마지막 칸 (WHY3 대체) — B-055 승인 카드는 건드리지 않는다(파트 구조 원본 유지 → 이전 저장판의 쪽 번호 불변, §269 R1).
  // B-051 을 실제로 읽지 않은 판에서 60주 0일 B-055(rank 1) 바로 앞(rank 0)에 별도 카드로 연다. 이전 저장판은 저장된 대기열에 이 카드가 없어 열리지 않는다.
  C['CF-B055W'] = {
    id: 'CF-B055W', scene: 'CF_LAST_PAGE', source: ['CORE-FUN-01'], pause: 'AP', status: P, trigger: '60주 0일 (B-055 바로 앞, B-051 을 읽지 않은 판)',
    requires: { not: { read: 'B-051' } }, closeLabel: '이어서',
    parts: [{
      kind: 'scene', label: '장면', title: '마지막 칸',
      note: ['발렉은 수첩을 펼쳤다.',
             { when: { CF_WHY1: VALS }, text: '앞쪽에는 결의의 밤에 적은 줄이 있었다.' },      // §269 ③: 결의의 밤 줄이 실제로 있는 판만
             '맨 뒤 칸은 아직 비어 있었다.'],
      dialogue: [],
      choice: { id: 'CF_WHY3', prompt: '마지막 칸에 무엇을 적겠는가.', options: VALS.map(function (v) {
        return opt('CF_WHY3', v, '「' + WHY.CF_WHY3[v] + '」', [N('발렉은 펜을 내려놓았다. 책상 위에는 예편 통보서가 놓여 있었다.')]);
      }) }
    }]
  };
  D.timeline.push({ card: 'CF-B055W', at: T(60, 0), rank: 0, fromHalt: 60 });
  D.timeline.sort(function (a, b) { return a.at - b.at || a.rank - b.rank; });

  /* ---------- 표시 계층이 읽는 함수 (상태를 바꾸지 않는다) ---------- */
  function first(test, rules) { for (var i = 0; i < (rules || []).length; i++) if (test(rules[i].when)) return rules[i].t; return ''; }
  var PEOPLE_SEEN = {      // 「사람들」에 오르는 시점: 그 인물이 실제로 읽은 장면에 처음 나온 뒤 (발렉 자신은 수첩 줄이 생긴 뒤)
    SORN: { read: 'B-002' }, HALM: { read: 'B-005' }, HAGEL: { read: 'B-003' }, LIDA: { read: 'G5-F1' }, BECK: { read: 'B-017' },
    MAREN: { read: 'B-002' }, ROCH: { read: 'B-025' }, BRANDT: { read: 'B-034' }, ELS: { read: 'B-036' }
  };
  function peopleNow(test) {      // 수첩 「사람들」·인물 카드 「지금」: [{ id, name, text }]
    return PEOPLE_ORDER.map(function (id) {
      if (PEOPLE_SEEN[id] && !test(PEOPLE_SEEN[id])) return null;
      var t = first(test, PEOPLE[id]); if (!t) return null;
      var plus = (PEOPLE_PLUS[id] || []).filter(function (r) { return test(r.when); }).map(function (r) { return r.t; });
      return { id: id, name: PEOPLE_NAME[id], text: [t].concat(plus).join(' ') };
    }).filter(Boolean);
  }
  function why(s, k) { var v = s.tags[k]; return VALS.indexOf(v) >= 0 ? v : null; }
  function endingPeople(test, s) {      // 결말 「사람들」 블록 (결과와 무관, 기억·문서 층만): [{ id, name, text }]
    var out = [], firstK = null, lastK = null;
    ['CF_WHY1', 'CF_WHY2', 'CF_WHY3'].forEach(function (k) { if (why(s, k)) { if (!firstK) firstK = k; lastK = k; } });
    if (firstK) {
      var q = function (k) { return '「' + WHY[k][s.tags[k]] + '」'; };
      var head = firstK === 'CF_WHY1' ? '결의의 밤, 발렉은 수첩에 ' : '발렉은 수첩에 ';
      var t = firstK === lastK ? head + '이렇게 적었다. ' + q(firstK) : head + q(firstK) + '라고 적었다. 마지막으로 적은 줄은 ' + q(lastK) + '였다.';
      if (s.ending === 'NOEXEC') t += ' ' + ({ CAUSE: '그는 그 믿음을 버리지 않았다. 그 믿음 위에 서명하지 않았을 뿐이다.',
        PEOPLE: '그를 믿었던 사람들에게 무엇을 갚았는지, 발렉은 오래 생각했다.', WAVER: '끝까지 흔들렸던 것이 부끄러운 일인지, 발렉은 아직 알지 못했다.' })[s.tags[lastK]];
      out.push({ id: 'VALEK', name: '발렉', text: t });
    }
    var lida = first(test, [
      { when: { CF_HOME1: 'TRUTH' }, t: '리다는 「모르오」라고 답하던 남편의 목소리를 기억했다. 그날 그는 헛기침을 하지 않았다.' },
      { when: { CF_HOME1: 'REASSURE' }, t: '남편은 다 끝난 일이라고 했다. 리다는 그 말보다 먼저 나온 헛기침을 기억했다.' },
      { when: { CF_HOME1: 'SILENT' }, t: '리다의 기억에는 남편에게 던진 물음과 그 뒤의 침묵만이 남았다.' },
      { when: { read: 'G5-F4' }, t: '리다는 위험한 일이냐고 묻던 밤을 기억했다. 돌아온 대답은 옳은 일이라는 말뿐이었다.' }]);
    if (lida) out.push({ id: 'LIDA', name: '리다', text: lida });
    var roch = first(test, [
      { when: { CF_ROH: 'NEL' }, t: '로흐는 넬의 차량 이야기를 먼저 꺼낸 장군을 기억했다.' },
      { when: { CF_ROH: 'LISTEN' }, t: '로흐는 신발 한 짝을 잃은 학생 이야기를 끝까지 들어 준 장군을 기억했다.' },
      { when: { CF_ROH: 'FORMAL' }, t: '로흐는 끝내 발렉과 깊은 이야기를 나누지 못했다.' }]);
    if (roch) out.push({ id: 'ROCH', name: '로흐', text: roch });
    var brandt = first(test, [
      { when: { CF_BRANDT: 'NEL' }, t: '브란트는 가장 무거운 책임이 종이 한 장이었다던 대답을 기억했다.' },
      { when: { CF_BRANDT: 'MEN' }, t: '브란트는 「젊은 장교들일세」라던 대답을 기억했다.' },
      { when: { CF_BRANDT: 'DEFLECT' }, t: '브란트가 던진 물음에는 끝내 대답이 없었다.' }]);
    if (brandt) out.push({ id: 'BRANDT', name: '브란트', text: brandt });
    var els = first(test, [      // 연락이 끊긴 판은 기존 후일담 문장과 겹치므로 쓰지 않는다
      { when: { all: [{ not: { liaison: { ELS: 'SILENT' } } }, { CF_ELS: 'RESPECT' }] }, t: '발렉이 엘스에게 보낸 답장에는 상관을 아끼는 그 마음을 지키라고 쓰여 있었다.' },
      { when: { all: [{ not: { liaison: { ELS: 'SILENT' } } }, { CF_ELS: 'SHARE' }] }, t: '발렉이 엘스에게 쓴 답장에는 「나에게도 올 걸세」라는 줄이 있었다.' },
      { when: { all: [{ not: { liaison: { ELS: 'SILENT' } } }, { CF_ELS: 'NONE' }] }, t: '엘스의 편지에 발렉은 답장을 쓰지 않았다.' }]);
    if (els) out.push({ id: 'ELS', name: '엘스', text: els });
    return out;
  }
  D.corefun = { why: WHY, people: PEOPLE, peopleOrder: PEOPLE_ORDER, peopleName: PEOPLE_NAME, lastVisit: LAST,
                peopleNow: peopleNow, endingPeople: endingPeople,
                tags: ['CF_WHY1', 'CF_WHY2', 'CF_WHY3', 'CF_HOME1', 'CF_ROH', 'CF_BRANDT', 'CF_ELS'] };
})(typeof window !== 'undefined' ? window : globalThis);

/* ================= S01-UQA-28 G3 · 일반 인물 서사 (추모 · 개인 가치관) =================
 * 승인 문안(글자 그대로 사용): 총괄 원장 HISTORY §322 「F-4 위령제 날 R1」·「F-2 명단 뒤 자기표현 R1」(사용자 확정),
 *                                HISTORY §323 「신규 문학 R3」 6종 N-A2u·N-A2p·N-A2a·N-C1d·N-C1r·N-C1x (사용자 승인).
 * 규칙: 표시·서사 전용. 효과는 TAG(CF_MEM · CF_K2T)뿐 — 결과 판정·Snapshot·RC·공작·결행·예약·종료·저장 형식(STATE_VERSION) 불변.
 *       기존 카드의 문장은 고치지 않는다(CF-K2 뒤에 F-2 한 쪽을 덧붙이기만 한다). 새 카드는 60주 경계(fromHalt 60) 이후 시간표로만 들어간다.
 *       선택 하나 → 후속 장면 하나. 점수·누적·합산 없음. 소극적인 선택도 자기 장면을 받는다.
 *       가족 B(한 줄 답장)와 승인 편지 추신은 보류 안건이므로 이 묶음에서 만들지 않는다. */
(function (G) {
  var D = G.COUP_DATA; if (!D || !D.cards['CF-K2']) return;
  var P = 'SCENARIO_CONTENT';
  function T(w, d) { return w * 7 + d; }
  function S(who, text) { return { who: who, text: text }; }
  function N(text) { return { narr: text }; }
  function opt(key, value, label, dialogue) {      // 「남는 기록」 칸은 쓰지 않는다. 결과 문안이 없는 선택은 결과 쪽을 만들지 않는다
    return { value: value, label: label, hideRecord: true, record: '없음', effects: [{ type: 'TAG', key: key, value: value }],
             parts: dialogue && dialogue.length ? [{ kind: 'scene', label: '그 뒤', title: '', note: [], dialogue: dialogue }] : [] };
  }

  /* 후속 장면이 열리는 조건: 앞 선택 하나 + (그 장면이 기대는 기존 장면을 실제로 읽었을 것) */
  var MEM_UNI = { CF_MEM: 'UNIFORM' }, MEM_PLAIN = { CF_MEM: 'PLAIN' }, MEM_ABS = { CF_MEM: 'ABSENT' };
  var SELF_DUTY = { all: [{ CF_K2T: 'DUTY' }, { read: 'G5-D4' }] };      // 면회 날 어머니의 걱정을 읽은 판
  var SELF_RESP = { all: [{ CF_K2T: 'RESP' }, { read: 'G5-F3' }] };      // 리다가 부인의 인사를 전한 장면을 읽은 판
  var SELF_DOUBT = { CF_K2T: 'DOUBT' };

  var cards = {
    /* 6주 2일 · 위령제 날 (G5-D1 「정비고의 할름」 다음 날) — F-4 확정문 */
    'CF-MEM1': {
      id: 'CF-MEM1', scene: 'CF_MEMORIAL_DAY', source: ['UQA-28-G3'], pause: 'AP', status: P, trigger: '6주 2일 (G5-D1 다음 날, 위령제 당일)',
      requires: { read: 'G5-D1' }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '위령제 날',
        note: ['위령제가 열리는 날이었다. 전날 할름에게 외박을 허가해 준 병사도 그곳에 있을 터였다. 발렉은 아침 신문을 접었다.'],
        dialogue: [],
        choice: {
          id: 'CF_MEM', prompt: '발렉은 어떻게 하겠는가.',
          options: [
            opt('CF_MEM', 'UNIFORM', '제복을 입고 위령제에 참석한다.', [
              N('발렉은 유족들에게 고개를 숙였다. 그중에는 어린 자녀의 손을 잡고 나온 사람도 있었다. 그는 그날 누구도 자신에게 인사를 건네지 않기를 바랐다.')]),
            opt('CF_MEM', 'PLAIN', '사복을 입고 위령제에 참석한다.', [
              N('발렉은 사람들 틈에 섰다. 희생자들의 이름을 부르는 동안 그는 모자를 벗고 있었다.')]),
            opt('CF_MEM', 'ABSENT', '위령제에 참석하지 않는다.', [
              N('발렉은 평소와 같이 출근했다. 오후가 되자 위령제가 끝났다는 소식이 들려왔다.')])
          ]
        }
      }]
    },

    /* 7주 2일 · 위령제 며칠 뒤 — 앞 선택에 따라 세 장면 중 하나(N-A2u · N-A2p · N-A2a) */
    'CF-MEM2': {
      id: 'CF-MEM2', scene: 'CF_MEMORIAL_AFTER', source: ['UQA-28-G3'], pause: 'AP', status: P, trigger: '7주 2일 (위령제 며칠 뒤, 앞 선택에 따라 한 장면)',
      requires: { CF_MEM: ['UNIFORM', 'PLAIN', 'ABSENT'] }, closeLabel: '닫고 시간 재개',
      parts: [
        { when: MEM_UNI, kind: 'scene', label: '장면', title: '유족회의 편지',
          note: ['며칠 뒤 유족회에서 편지가 왔다.',
                 '「위령제에 참석해 주신 데 감사드립니다. 다만 항쟁 당시의 기록을 공개해 달라는 저희의 요구는 달라지지 않았습니다.」',
                 '발렉은 편지를 접어 조사단에 제출했던 서류의 사본과 함께 보관했다.'],
          dialogue: [] },
        { when: MEM_PLAIN, kind: 'scene', label: '장면', title: '부두의 저녁',
          note: ['발렉은 사복 차림으로 부두의 국숫집에 들렀다.',
                 '옆자리 손님들이 위령제 이야기를 나누고 있었다. 희생자의 이름 하나가 귀에 들어왔다. 그날 위령제에서 들었던 이름이었다.',
                 '발렉은 국수를 먹는 동안 말없이 그 이야기를 들었다.'],
          dialogue: [] },
        { when: MEM_ABS, kind: 'scene', label: '장면', title: '귀대 보고',
          note: ['결재함에 외박을 다녀온 병사의 보고서가 들어 있었다.',
                 '발렉은 귀대 일시를 확인하고 서명했다. 할름에게 그 병사에게 조의를 전하라고 했던 일이 떠올랐다.',
                 '발렉은 서류를 덮었다. 위령제에서 무슨 이야기가 오갔는지는 알지 못했다.'],
          dialogue: [] }
      ]
    },

    /* 47주 2일 · 군복 이후의 자기 자신 — F-2 에서 한 생각에 따라 세 장면 중 하나(N-C1d · N-C1r · N-C1x) */
    'CF-SELF': {
      id: 'CF-SELF', scene: 'CF_SELF_AFTER', source: ['UQA-28-G3'], pause: 'AP', status: P, trigger: '47주 2일 (CF-K2 에서 한 생각에 따라 한 장면)',
      requires: { any: [SELF_DUTY, SELF_RESP, SELF_DOUBT] }, closeLabel: '닫고 시간 재개',
      parts: [
        { when: SELF_DUTY, kind: 'scene', label: '장면', title: '다시 찾은 면회소',
          note: [],
          dialogue: [
            N('발렉은 면회소를 다시 찾았다. 그날 만났던 어머니의 걱정이 떠올랐다.'),
            N('가족을 배웅하고 돌아오는 병사에게 먼저 말을 걸었다.'),
            S('발렉', '자네는 제대하고 나면 무슨 일을 하고 싶은가?'),
            S('병사', '아직 생각해 보지 못했습니다.'),
            S('발렉', '그렇겠지. 나도 요즘 그 생각을 자주 하네.')
          ] },
        { when: SELF_RESP, kind: 'scene', label: '장면', title: '안부',
          note: [],
          dialogue: [
            S('발렉', '여보, 넬을 떠날 때 당신에게 인사했다던 그 부인 말이오. 그 뒤로 소식 들은 게 있소?'),
            S('리다', '아직 없어요. 그분은 왜요?'),
            S('발렉', '문득 생각이 났소.')
          ] },
        { when: SELF_DOUBT, kind: 'scene', label: '장면', title: '사복',
          note: ['휴일 아침, 발렉은 사복을 입고 읍내에 나갔다. 시장에서는 누구도 그에게 경례하지 않았다.',
                 '감자를 사서 숙소로 돌아오는 길에 고향 마을의 장날이 떠올랐다.'],
          dialogue: [] }
      ]
    }
  };
  Object.keys(cards).forEach(function (k) { D.cards[k] = cards[k]; });

  /* F-2 선택 직후: 고른 문장을 선택지 문구 그대로 다시 보여 준다(G4 국소 보완). 새 문안 없음 — 같은 문자열을 한 번 더 쓸 뿐이고, 기존 선택 결과 쪽(그 뒤)과 같은 표시 경로를 쓴다 */
  function echoOpt(key, value, label) { return opt(key, value, label, [N(label)]); }
  /* F-2 「명단」 뒤 자기표현 — 확정문. 기존 CF-K2 의 문장은 그대로 두고 뒤에 한 쪽을 덧붙인다 */
  D.cards['CF-K2'].parts.push({
    when: { fired: 'CF-MEM1' },      // 이 서사가 대기열에 들어간 새 판에서만(이전 저장판은 후속 장면이 없으므로 선택을 내놓지 않는다)
    kind: 'scene', label: '장면', title: '',
    note: ['그날 밤, 발렉은 바이스의 질문을 다시 떠올렸다.'], dialogue: [],
    choice: {
      id: 'CF_K2T', prompt: '발렉은 무엇을 생각했는가.',
      options: [
        echoOpt('CF_K2T', 'DUTY', '「아직 군에서 해야 할 일이 남아 있다.」'),
        echoOpt('CF_K2T', 'RESP', '「군복을 벗고 나서도 내가 해 온 일에 대한 책임은 남을 것이다.」'),
        echoOpt('CF_K2T', 'DOUBT', '「군을 떠나기 싫은 마음을 다른 말로 꾸미고 있는 것은 아닐까.」')
      ]
    }
  });

  [ { card: 'CF-MEM1', at: T(6, 2), rank: 1, fromHalt: 60 },
    { card: 'CF-MEM2', at: T(7, 2), rank: 1, fromHalt: 60 },
    { card: 'CF-SELF', at: T(47, 2), rank: 1, fromHalt: 60 }
  ].forEach(function (t) { D.timeline.push(t); });
  D.timeline.sort(function (a, b) { return a.at - b.at || a.rank - b.rank; });

  if (D.corefun && D.corefun.tags) D.corefun.tags.push('CF_MEM', 'CF_K2T');      // 표시 전용 TAG 목록(참고)
})(typeof window !== 'undefined' ? window : globalThis);
