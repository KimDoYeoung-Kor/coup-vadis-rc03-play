/* 쿠를 하자! S01 — 시연용 설정 한 곳 모음.
 * 아래 모든 값은 PROTOTYPE_ONLY 이며 정본 LOCK 이 아니다. (R2 §4 L1-2, R1 4.9)
 * 시간 배율·배속·Influence·경계는 여기서만 바꾼다. */
(function (G) {
  G.COUP_CONFIG = {
    STATUS: 'PROTOTYPE_ONLY',
    STAGE_LABEL: '현재 개발 단계: Layer 5-B / 시연용',
    WEEK_MS: 12000,            // 기준 1주 = 12초 (1× 기준)
    DAYS_PER_WEEK: 7,
    SPEEDS: [1, 2, 4],
    DEFAULT_SPEED: 1,
    MAX_FRAME_MS: 1000,        // UI 틱 1회가 반영할 최대 실시간(탭 휴면 후 급점프 방지). 엔진 자체는 임의 dt 를 누락 없이 처리
    HALT_WEEK: 60,             // 게임이 멈추는 경계 주 (Layer 5-B = 60주 0일, 시간 상한 OWNER_OPEN-R7). 이전 Layer 회귀 시험은 24 로 바꿔 돌린다. 경계에서 진행 중이던 공작은 큐에 남는다
    L2_BOUNDARY_WEEK: 24,      // (참고용) Layer 2 완료 경계
    /* Influence (R1 4.9, 원천 OWNER_OPEN-R23). 증가 경로는 income / opportunityUse 둘뿐 (F6) */
    INFLUENCE: {
      start: 4,
      incomeEveryWeeks: 2,     // 2주마다
      incomeAmount: 1,         // +1
      incomeUntilWeek: 60,     // 새 경계(HALT_WEEK)까지 쌓인다 (Layer 3-B). 실제 마지막 수입은 min(incomeUntilWeek, HALT_WEEK)
      opportunityUse: { 'B-015': 2, 'B-016': 2, 'B-022': 2, 'B-035': 2 }   // 각 1회 +2
    }
  };

  /* 이행 P2: 엔진이 이름으로 알고 있던 S01 의 카드·초기 배치·표기. 엔진은 이 값만 읽는다 */
  G.COUP_FLOW = {
    leakGameOver: 'DE-1',                                              // 결행 전에 말이 새면 끝나는 자리. null 이면 계속한다
    startCard: 'B-001', declareCard: 'X-00', reportCard: 'X-01', resultCard: 'X-02',
    handoff: { reserved: 'X-HANDOFF-R', cap: 'X-HANDOFF-C', declare: 'X-HANDOFF-D' },
    noReviewPrefix: 'X-',                                              // 이 머리글자의 카드는 재열람하지 않는다
    declareTags: ['X00_CONFIRM', 'NAME_TAG', 'X00_SIGN'], nameTag: 'NAME_TAG', defaultName: 'VALEK',
    checkpoints: { 'B-019': 1, 'B-040': 1, 'B-045': 1, 'B-046': 1, 'B-051': 1 },
    deadEndReturn: { 'DE-1': ['B-045', 'X-00'], 'DE-2': ['B-019'], 'GO-B': ['B-046'], 'DE-4': ['B-051', 'B-046'], 'DE-5': ['B-040'] },
    deploy: { location: 'NEL', commandForm: 'NONE', travelRestriction: 'NONE', contactsInCapital: 0, liaison: { ELS: 'NONE' } },
    panels: ['sb', 'pe', 'oc'],
    timeLabel: function (t) { return '항쟁 후 ' + t.week + '주 ' + t.day + '일'; },
    sectionCategory: { '당면 위협': 'threat', '다가오는 문제': 'schedule', '기억할 사실': 'record' },
    cloakedBy: 'S1',                                                    // 이 공작이 끝난 뒤 시작한 공작은 관측되지 않는다
    observeField: { CAPITAL_HQ: 'hq', SOUTH_FIELD_ARMY: 'south' },      // 근무지별로 볼 관측 칸
    watcher: 'CIC'                                                      // 이 기관이 쥔 기록의 수를 갈림길에 넘긴다
  };

  /* 이행 P4: 화면이 직접 알고 있던 S01 의 이름·문구. 삽화 표는 js/illust.js, 소리 표는 audio/s01_audio_hooks.js 가 여기에 붙인다 */
  G.COUP_PRESENTATION = {
    protagonist: { name: '아론 발렉', speaker: '발렉', relationTitle: '발렉과의 관계' },
    sign: { choice: 'X00_SIGN', value: 'SIGN', ledgerAfter: /빈 결재란이 보였다\.$/ },              // 서명하는 선택 · 결재란 여섯 칸을 그릴 문장
    characters: function () { return G.CoupCharacters; }, gameOver: function () { return G.CoupGameOver; },
    lastEndingKey: 'coup-s01-last-ending-v1',
    noexecTitle: '군복을 벗다',
    ageLine: function (v) { return '항쟁 당시 ' + v.age + '세 · 출신: ' + v.origin; },
    declareSource: {
      record: { FREE: '결행 버튼', RESERVED: '예약일(D-806)', RESCHEDULED: '재지정한 날(B-052)', CAP: '60주 최종 선택(B-055)' },
      status: { FREE: '결행 버튼', RESERVED: '예약일', RESCHEDULED: '다시 잡은 날', CAP: '60주 마지막 선택' }
    },
    signName: { VALEK: '발렉', COUNCIL: '군사평의회', HAGEL: '총장 하겔 (동의는 확인되지 않았다)' },
    /* 패널은 종류로 그린다: relations 관계 · environment 환경 · organization 조직 */
    panels: [{ id: 'sb', kind: 'relations' }, { id: 'pe', kind: 'environment' }, { id: 'oc', kind: 'organization' }],
    relationTitles: { actors: '여덟 세력과의 관계', persons: '기타 인물 (직접적인 지원 세력과 구분된다.)', internal: '내부 조직', foot: '관계를 쌓아 두었다고 해서, 그 사람이 반드시 뜻대로 움직여 주는 것은 아니다.' },
    environmentTitle: '정치환경', organizationTitle: '조직 능력',
    contactHint: { locked: '결의하기 전에는 젊은 장교 인맥과 하겔과의 관계만 다룰 수 있다.', unlocked: '로흐·브란트·엘스와의 접촉은 한 번에 하나씩만 진행할 수 있다.' },
    /* 「결행 전 형편」(js/readiness.js) */
    readiness: {
      skip: { SB_ELS_RE: 'SB_ELS' },                                // 세지 않는 공작 → 이어 주는 공작. 엘스 재접촉은 새 갈래가 아니라 끊긴 연락 잇기
      liaisonOf: { SB_ELS: 'ELS' },                                 // 끝낸 뒤에도 연락이 끊길 수 있는 공작
      fixedDates: [{ text: '혁명 1주년', day: 51 * 7 }],            // B-041 「혁명 1주년」 = 51주 0일 (온 나라가 아는 날)
      dates: [{ match: /결행 선언 예약/, name: '예약한 날' }, { match: /다시 잡은/, name: '다음 결행 결정' }, { match: /조직이 잡은/, name: '예정일' }, { match: /시청 앞 집회/, name: '시청 앞 집회' }, { match: /1주년/, name: '1주년' }],
      lines: [
        '아직 손에 쥔 것이 없다.',
        '손에 쥔 것이 많지 않다.',
        '손을 써 둔 일도 있고, 아직 손대지 못한 일도 있다.',
        '할 수 있는 대부분 일에 손을 써 두었다.',
        '할 수 있는 모든 일에 손을 써 두었다.'
      ]
    },
    /* 결말 「수첩의 마지막 장」. t 선택, sn 선언 기록, when 선언한 때 */
    lastPage: function (t, sn, when) {
      var out = [];
      var home = t.X01_HOME === 'LIDA' ? '그 아래에는 「아침, 리다와 통화.」라는 짧은 메모가 있다.' : t.X01_HOME === 'EDA' ? '그 사이에 에다에게 쓰다 만 편지 한 장이 끼워져 있다.' : '';
      if (t.X01_NOTE === 'DATE') out.push((sn ? '「' + when + ' 밤.」' : '날짜 한 줄.') + (home ? '' : ' 그 아래 칸은 비어 있다.'));
      else if (t.X01_NOTE === 'SAFE') out.push('「오늘 밤 누구도 다치지 않기를.」');
      else if (t.X01_NOTE === 'OWN') out.push('「이 서명의 책임은 내가 진다.」');
      if (home) out.push(home);
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
