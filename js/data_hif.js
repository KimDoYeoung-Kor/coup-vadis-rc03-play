/* 쿠를 하자! S01 — G6-C 역사 IF 콘텐츠(HIF-1~5). data_g5.js 뒤, engine.js 앞에 읽는다.
 * 원고 근거: References/Coup_S01_Historical_IF_Design.md (R1+F1+F2, 사용자 최종 승인).
 * 규칙: 수치·RC·판정·기관 대응·Snapshot 효과 없음. 효과는 TAG·PLAYER_INFO·SYS_SCHEDULE 뿐이다.
 *       시작 카드(HIF1-01·HIF2-01·HIF3-01·HIF5-01)만 시간표(fromHalt 60)에 들어가고, 후속 카드는 선행 카드 효과로만 예약된다
 *       → 후속 카드의 fired 는 곧 실제 발생이다(F2-2). 후일담 문장(hifAfter)은 표시 전용이며 엔진 _hifPick 이 고른다. */
(function (G) {
  var D = G.COUP_DATA; if (!D) return;
  function T(w, d) { return w * 7 + d; }
  var P = 'SCENARIO_CONTENT';

  /* ---------- 공통 조건 ---------- */
  var R = { any: [{ all: [{ HIF1: 'BARN' }, { fired: 'HIF1-R' }] }, { all: [{ HIF1: 'HAGEL' }, { fired: 'HIF1-02' }] }] };    // 건의서 접수 성립 (F2-1)
  var noR = { not: R };
  var C_A = { all: [{ C4: 'C' }, { HIF1: ['BARN', 'HAGEL'] }] };
  var C_B = { all: [{ not: { C4: 'C' } }, { HIF1: ['BARN', 'HAGEL'] }] };
  var C_C = { all: [{ C4: 'C' }, { HIF1: 'KEEP' }] };
  var BD = { fired: 'HIF2-BD' };
  var ACC = { any: [{ HIF5: 'ACCEPT' }, { HIF5L: 'ACCEPT_LATE' }] };
  var M = { fired: 'HIF3-M' };
  var H_ = { any: [{ op: 'PE1' }, { all: [{ HIF3: 'SILENT' }, M] }] };       // B-045 불허 문안 조건 (B-045H)

  var cards = {
    /* ================= HIF-1 서면 건의 ================= */
    'HIF1-01': {
      id: 'HIF1-01', scene: 'HIF1_PETITION', source: ['HIF-1'], pause: 'AP', status: P, trigger: '21주 0일 (필요: C3 ∈ {A, B})',
      requires: { C3: ['A', 'B'] }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '건의서',
        note: [
          '[장소 : 작전참모부장실]',
          '마렌 차관의 회신문 사본이 아직 책상 위에 놓여 있었다.',
          '「이 건의는 총장을 경유한 서면 건의로 내십시오. 제가 직접 검토하고 서면으로 답하겠습니다.」',
          { when: { C4: 'C' }, text: '문 앞에서 할름에게 한 약속이 떠올랐다. 지키지 않으면 그 말은 그날 밤의 위로로만 남을 것이다.' },
          { when: { not: { C4: 'C' } }, text: '그날 밤 레스토랑에서 이 회신문의 답을 기다려 보자고 한 사람은 할름이었다.' },
          '발렉은 빈 종이를 꺼냈다. 첫 줄을 쓰는 데 한 시간이 걸렸다.',
          '「장성 정원 심사의 기준을 공개하여 주실 것.」',
          '「연판장 사건으로 견책받은 장교들의 인사 기록에서 그 사실을 분리하여 주실 것.」',
          '「감군 대상 부대의 장교와 부사관에게 전역 후의 생계 대책을 먼저 알려 주실 것.」',
          '세 줄이었다. 젊은 장교들이 그날 밤 쏟아 낸 말에 비하면 너무 짧았다. 그러나 서류로 낼 수 있는 말은 그것뿐이었다.'
        ],
        dialogue: [],
        choice: {
          id: 'HIF1', prompt: '건의서를 어떻게 할 것인가.',
          info: { known: ['마렌은 서면 건의에는 서면으로 답하겠다고 했다.', '바른 총장은 정부에 무엇을 약속받았는지 말하지 않았다.'], unknown: ['건의서가 차관의 책상까지 가는지', '장교들이 이 건의서를 어떻게 받아들일지'] },
          options: [
            { value: 'BARN', label: '[바른 총장을 경유해 제출한다]', record: '건의서 제출본 한 부 (차관실에 제출한 것)',
              effects: [{ type: 'TAG', key: 'HIF1', value: 'BARN' },
                { type: 'SYS_SCHEDULE', card: 'HIF1-R', at: [25, 0], rank: 0 }, { type: 'SYS_SCHEDULE', card: 'HIF1-N', at: [30, 0], rank: 0 },
                { type: 'PLAYER_INFO', known: ['총장을 경유해 서면 건의서를 냈다.'], unknown: ['차관이 답할지는 알 수 없다.'] },
                { type: 'PLAYER_INFO', known: ['할름에게는 아직 알리지 않았다.'], unknown: [], when: { C4: 'C' } }],
              parts: [
                { kind: 'scene', label: '그 뒤', title: '총장 결재', note: [], dialogue: [
                  { narr: '바른은 건의서를 끝까지 읽고 결재란 옆에 작게 「차관실 송부」라고 적었다.' },
                  { who: '바른', text: '세 줄이군. 자네답네.' },
                  { narr: '할름에게 알리는 일은 미루기로 했다. 결과가 나오기도 전에 알리면, 그것도 또 하나의 약속이 될 것 같았다.', when: { C4: 'C' } }] }] },
            { value: 'HAGEL', label: '[하겔 차장에게 먼저 보이고, 차관에게 직접 전해 달라고 부탁한다]', record: '건의서 한 부 (하겔이 차관에게 전하기로 한 것) · 하겔은 이 일을 기억 할 것이다.',
              enableWhen: { op: 'SB_HAGEL' }, reason: '이 부탁을 할 만큼 하겔과 가깝지 않다.',
              effects: [{ type: 'TAG', key: 'HIF1', value: 'HAGEL' },
                { type: 'SYS_SCHEDULE', card: 'HIF1-02', at: [21, 4], rank: 1 }, { type: 'SYS_SCHEDULE', card: 'HIF1-N', at: [30, 0], rank: 0 },
                { type: 'PLAYER_INFO', known: ['하겔 차장이 건의서를 마렌 차관에게 직접 전하기로 했다.'], unknown: ['하겔이 이 일을 누구에게 더 말할지는 알 수 없다.'] },
                { type: 'PLAYER_INFO', known: ['할름에게는 아직 알리지 않았다.'], unknown: [], when: { C4: 'C' } }],
              parts: [
                { kind: 'scene', label: '그 뒤', title: '참모차장실', note: [], dialogue: [
                  { who: '하겔', text: '이걸 왜 내게 먼저 보여 주나.' },
                  { who: '발렉', text: '차장님이 읽으셨다는 사실이 이 종이를 조금 무겁게 해 줄 것 같았습니다.' },
                  { who: '하겔', text: '(잠시) 무거운 종이는 쉽게 버려지지 않지. 그 대신 오래 남네. 알고 있나?' },
                  { who: '발렉', text: '알고 있습니다.' },
                  { narr: '하겔은 건의서를 봉투에 넣었다.' },
                  { narr: '할름에게 알리는 일은 미루기로 했다. 결과가 나오기도 전에 알리면, 그것도 또 하나의 약속이 될 것 같았다.', when: { C4: 'C' } }] }] },
            { value: 'KEEP', label: '[서랍에 넣어 둔다]', record: '없음',
              effects: [{ type: 'TAG', key: 'HIF1', value: 'KEEP' },
                { type: 'PLAYER_INFO', known: ['할름에게 한 약속을 아직 지키지 못했다.'], unknown: [], when: { C4: 'C' } },
                { type: 'PLAYER_INFO', known: ['건의서를 썼으나 내지 않았다.'], unknown: [], when: { not: { C4: 'C' } } }],
              parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 종이를 접어 서랍에 넣었다. 서랍에는 넬에서 가져온 편지들이 먼저 들어 있었다.'] }] }
          ]
        }
      }],
      effects: []
    },

    'HIF1-02': {
      id: 'HIF1-02', scene: 'HIF1_UNDERSECRETARY', source: ['HIF-1'], pause: 'AP', status: P, trigger: '21주 4일 (HIF1 = 하겔 경유, 건의서 접수)',
      closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '차관실',
        note: ['[장소 : 국방부 청사 4층 차관실]', '차관실 책상에는 서류가 높이 쌓여 있었지만 모서리가 하나도 어긋나 있지 않았다.'],
        dialogue: [
          { who: '마렌', text: '넬 이후 처음 뵙습니다, 발렉 장군.' },
          { who: '발렉', text: '그때는 조사단장이셨지요.' },
          { who: '마렌', text: '장군은 그때 탄약 봉인 기록과 차량 출고전표를 한꺼번에 내셨습니다. 자기에게 불리한 서류를 먼저 내는 사람은 드뭅니다. 그래서 기억합니다.' },
          { narr: '마렌은 건의서를 펼쳤다. 세 줄 옆에는 이미 연필 글씨가 있었다.' },
          { who: '마렌', text: '첫째 줄은 국방위에 넘기겠습니다. 장성 정원 심사 기준은 두어 달 안에 공청회에서 공개될 겁니다. 셋째 줄은 제 권한 밖이지만 재무부에 보내겠습니다.' },
          { who: '발렉', text: '둘째 줄은요?' },
          { who: '마렌', text: '견책 기록 말씀이군요. (잠시) 그건 군법의 일입니다. 제가 손을 대면 정부가 군의 징계를 뒤집었다는 말이 나옵니다. 지금 그 말은 누구에게도 도움이 되지 않습니다.' },
          { who: '발렉', text: '그 장교들은 정부가 아무것도 하지 않는다고 생각합니다.' },
          { who: '마렌', text: '압니다. 그래서 장군께 묻고 싶은 것이 있습니다.' },
          { narr: '마렌은 연필을 내려놓았다.' },
          { who: '마렌', text: '회신문을 받은 장교들이 다른 길을 찾고 있다는 이야기를 들었습니다. 장군은 그들을 아십니까?' }
        ],
        choice: {
          id: 'HIF1M', prompt: '마렌의 물음에 어떻게 답할 것인가.',
          info: null,
          options: [
            { value: 'VOICE', label: '[그들의 불만을 대신 전한다] "그들이 바라는 것은 서류가 아니라 답입니다."', record: '마렌 한 사람의 기억 (기관 기록 아님)',
              effects: [{ type: 'TAG', key: 'HIF1M', value: 'VOICE' }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '마렌의 답', note: [], dialogue: [
                { who: '마렌', text: '답이라. 서면으로 묻는 사람에게는 서면으로 답할 수 있습니다. 다른 방식으로 묻는 사람에게는 정부도 다른 방식으로 답하게 됩니다. 그 말을 전해 주시겠습니까?' },
                { who: '발렉', text: '전하겠습니다.' },
                { who: '마렌', text: '장군이 그 말을 전하는 쪽에 서 계시기를 바랍니다.' }] }] },
            { value: 'DENY', label: '[모른다고 답한다] "젊은 장교들의 이야기는 저도 신문으로 읽습니다."', record: '마렌 한 사람의 기억 (기관 기록 아님)',
              effects: [{ type: 'TAG', key: 'HIF1M', value: 'DENY' }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '마렌의 답', note: ['마렌은 발렉을 잠시 바라보았다.'], dialogue: [
                { who: '마렌', text: '그렇군요. 그럼 이 세 줄은 장군 한 분의 건의로 읽겠습니다.' }] }] }
          ]
        }
      }],
      effects: []
    },

    'HIF1-R': {
      id: 'HIF1-R', scene: 'HIF1_REPLY', source: ['HIF-1'], pause: 'FD', status: P, trigger: '25주 0일 (HIF1 = 바른 경유, 건의서 접수)',
      feed: [{ kind: '내부보고', title: '차관 서면 회신',
        text: '발렉 소장 귀하. 총장을 경유한 귀관의 건의서를 받았습니다. 첫째 항은 국방위원회에 회부하였습니다. 장성 정원 심사의 기준은 다음 달 공청회에서 공개될 것입니다. 둘째 항은 군법의 영역이므로 정부가 관여하지 않습니다. 셋째 항은 재무부에 이첩하였습니다. 앞으로도 정식 서면 답변 절차를 준수하십시오. 국방부 정무차관 유스트 마렌' }],
      effects: [{ type: 'PLAYER_INFO', known: ['마렌 차관이 건의서에 서면으로 회신했다.'], unknown: [] }]
    },
    'HIF1-N': {
      id: 'HIF1-N', scene: 'HIF1_HEARING', source: ['HIF-1'], pause: 'FD', status: P, trigger: '30주 0일 (HIF1 = 바른·하겔 경유)',
      feed: [{ kind: '신문', title: '국방위, 장성 정원 심사 기준 공청회 … 선거 관여 여부·근무 평정 반영',
        text: '【카스텐】 의회 국방위원회가 장성 정원 심사 기준을 놓고 공청회를 열었다. 국방부는 지난 선거 관여 여부와 근무 평정을 기준으로 삼겠다고 밝혔다. 장성 정원 조항을 감군 최종안에 넣을지는 여전히 정해지지 않았다.' }],
      effects: []
    },

    /* ================= HIF-2 국토건설의 자리 ================= */
    'HIF2-01': {
      id: 'HIF2-01', scene: 'HIF2_NOMINATION', source: ['HIF-2'], pause: 'AP', status: P, trigger: '45주 2일 (필요: HIF1 ∈ {바른, 하겔}, B-029·B-033 발생)',
      requires: { all: [{ HIF1: ['BARN', 'HAGEL'] }, { fired: ['B-029', 'B-033'] }] }, closeLabel: '닫고 시간 재개',
      parts: [
        { kind: 'letter', label: '편지', title: '차관실의 편지',
          lines: ['장군께.', '국토건설사업 넬 지구 현장에 감독 자리가 몇 생겼습니다. 차관께서는 예편한 장교 가운데 현장을 맡을 만한 사람을 장군께서 천거해 주시기를 바랍니다.', '현장은 넬 부두 복구 공사입니다. 일꾼 가운데에는 항쟁 때 가족을 잃은 부두 노동자들도 있습니다.', '천거는 한 사람만 받습니다.'],
          sign: '차관 비서관 올림.' },
        { kind: 'scene', label: '장면', title: '천거', note: ['발렉은 편지를 두 번 읽었다. 넬 부두. 열한 명. 소른과 베크의 얼굴이 차례로 떠올랐다.'], dialogue: [],
          choice: {
            id: 'HIF2', prompt: '넬 현장에 누구를 천거할 것인가.',
            info: { known: ['소른과 베크는 군법회의로 예편되었다.', '소른은 넬에서 자랐다. 지금은 수도에서 무역업을 한다.'], unknown: ['천거받은 사람이 이 자리를 어떻게 받아들일지'] },
            options: [
              { value: 'BECK', label: '[베크를 천거한다]', record: '천거 서신 한 장 (차관실 앞으로 낸 것)',
                effects: [{ type: 'TAG', key: 'HIF2', value: 'BECK' }, { type: 'SYS_SCHEDULE', card: 'HIF2-L', at: [47, 0], rank: 1 }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 천거 서신에 베크의 이름을 적었다.'] }] },
              { value: 'SORN', label: '[소른을 천거한다]', record: '천거 서신 한 장 (차관실 앞으로 낸 것)',
                effects: [{ type: 'TAG', key: 'HIF2', value: 'SORN' }, { type: 'SYS_SCHEDULE', card: 'HIF2-L', at: [47, 0], rank: 1 }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 천거 서신에 소른의 이름을 적었다.'] }] },
              { value: 'NONE', label: '[천거하지 않는다]', record: '없음',
                effects: [{ type: 'TAG', key: 'HIF2', value: 'NONE' }, { type: 'SYS_SCHEDULE', card: 'HIF2-F', at: [47, 1], rank: 1 }],
                parts: [{ kind: 'feedback', label: '그 뒤', lines: ['발렉은 편지를 서랍에 넣었다. 천거는 한 사람만 받는다고 했다.'] }] }
            ]
          } }
      ],
      effects: []
    },
    /* 응답 편지: 이 카드가 발생해야 HIF2R 이 정해진다 (F2-2). 수락·거절은 C5(베크)·C2(소른)로만 결정 */
    'HIF2-L': {
      id: 'HIF2-L', scene: 'HIF2_REPLY', source: ['HIF-2'], pause: 'AP', status: P, trigger: '47주 0일 (HIF2 ∈ {베크, 소른})', closeLabel: '닫고 시간 재개',
      parts: [
        { when: { HIF2R: 'BECK_ACCEPT' }, kind: 'letter', label: '편지', title: '베크의 편지',
          lines: ['각하께.', '차관실에서 통지서를 받았습니다. 넬 부두 복구 현장이라고요.', '처음에는 거절할 생각이었습니다. 각하께서 마련해 주신 자리에 서는 것이 내키지 않았습니다. 그런데 넬이라는 말에 마음이 걸렸습니다. 그 열한 명의 도시 아닙니까.', '삼 주 뒤에 내려가겠습니다. 그 전에 소른의 사무실에는 한 번 들르겠습니다.', '군복은 아니어도 무엇인가를 입고 일하게 되었으니, 아침마다 옷장 앞에 서 있는 일은 줄겠지요.'], sign: '베크 올림.' },
        { when: { HIF2R: 'BECK_REFUSE' }, kind: 'letter', label: '편지', title: '베크의 편지',
          lines: ['각하께.', '차관실에서 통지서를 받았습니다. 각하께서 천거하셨다고요.', '감사한 일입니다. 그러나 사양하겠습니다.', '권고문에서 면담 건을 빼라고 하셨던 날, 저는 각하께서 저희와 다른 곳에 서 계시다고 생각했습니다. 그 생각이 아직 바뀌지 않았습니다. 각하께서 마련해 주신 자리에 서면 그 생각이 틀렸다고 인정하는 것 같아 싫습니다.', '옹졸하다고 하셔도 할 말이 없습니다.'], sign: '베크 올림.' },
        { when: { HIF2R: 'SORN_ACCEPT' }, kind: 'letter', label: '편지', title: '소른의 편지',
          lines: ['각하께.', '차관실에서 통지서를 받았습니다. 각하의 이름이 적혀 있었습니다.', '각하께서 저를 두 번 꺼내 주시려 한다는 것을 압니다. 한 번은 방첩대에서, 이번에는 이 사무실에서.', '고향 부두라 거절하기가 더 어려웠습니다. 넬 현장의 자리는 받겠습니다. 다만 부임은 석 달 뒤로 미뤄 달라고 차관실에 청했습니다. 그 전에 이 사무실에서 끝내야 할 일이 있습니다.', '각하께서 그 일을 아시는 것처럼, 저도 각하께서 왜 이 편지를 보내셨는지 압니다.'], sign: '소른 올림.' },
        { when: { HIF2R: 'SORN_REFUSE' }, kind: 'letter', label: '편지', title: '소른의 편지',
          lines: ['각하께.', '차관실에서 통지서를 받았습니다. 각하께서 제 이름을 어디엔가 적어 주신 것은 처음인 것 같습니다.', '감사합니다. 그러나 사양하겠습니다.', '저는 이미 다른 사람들과 약속한 일이 있습니다. 그 약속을 두고 넬로 내려갈 수는 없습니다.', '그날 방첩대에서 나왔을 때 각하의 전화를 기다렸습니다. 이번 편지가 그 전화를 대신하는 것이라면, 조금 늦었습니다.'], sign: '소른 올림.' }
      ],
      effects: [
        { type: 'TAG', key: 'HIF2R', value: 'BECK_ACCEPT', when: { all: [{ HIF2: 'BECK' }, { C5: 'A' }] } },
        { type: 'TAG', key: 'HIF2R', value: 'BECK_REFUSE', when: { all: [{ HIF2: 'BECK' }, { C5: 'B' }] } },
        { type: 'TAG', key: 'HIF2R', value: 'SORN_ACCEPT', when: { all: [{ HIF2: 'SORN' }, { C2: 'A' }] } },
        { type: 'TAG', key: 'HIF2R', value: 'SORN_REFUSE', when: { all: [{ HIF2: 'SORN' }, { C2: 'B' }] } },
        { type: 'SYS_SCHEDULE', card: 'HIF2-BD', at: [50, 0], rank: 0, when: { HIF2R: 'BECK_ACCEPT' } },
        { type: 'SYS_SCHEDULE', card: 'HIF2-F', at: [47, 1], rank: 1, when: { HIF2R: ['BECK_REFUSE', 'SORN_REFUSE'] } },
        { type: 'PLAYER_INFO', known: ['베크가 넬 현장 감독 자리를 받았다.'], unknown: [], dates: [{ text: '베크의 넬 현장 부임: 항쟁 후 50주 0일', day: T(50, 0) }], when: { HIF2R: 'BECK_ACCEPT' } },
        { type: 'PLAYER_INFO', known: ['베크가 넬 자리를 거절했다.'], unknown: [], when: { HIF2R: 'BECK_REFUSE' } },
        { type: 'PLAYER_INFO', known: ['소른이 넬 현장 자리를 받았다. 부임은 석 달 뒤로 잡혔다.'], unknown: [], when: { HIF2R: 'SORN_ACCEPT' } },
        { type: 'PLAYER_INFO', known: ['소른이 넬 자리를 거절했다.'], unknown: [], when: { HIF2R: 'SORN_REFUSE' } }
      ]
    },
    'HIF2-F': {
      id: 'HIF2-F', scene: 'HIF2_FILLED', source: ['HIF-2'], pause: 'FD', status: P, trigger: '47주 1일 (HIF2 = 천거 안 함 또는 거절)',
      feed: [{ kind: '내부보고', title: '넬 현장 감독 자리', text: '차관실은 넬 현장 감독 자리를 다른 사람으로 채웠다.' }],
      effects: []
    },
    'HIF2-BD': {
      id: 'HIF2-BD', scene: 'HIF2_BECK_ARRIVES', source: ['HIF-2'], pause: 'FD', status: P, trigger: '50주 0일 (HIF2R = 베크 수락)',
      feed: [{ kind: '내부보고', title: '베크의 부임', text: '베크가 오늘 아침 넬로 내려갔다고 소른이 전해 왔다.' }],
      effects: [{ type: 'SYS_SCHEDULE', card: 'HIF2-BL', at: [52, 2], rank: 1 }]
    },
    'HIF2-BL': {
      id: 'HIF2-BL', scene: 'HIF2_BECK_LETTER', source: ['HIF-2'], pause: 'FD', status: P, trigger: '52주 2일 (HIF2-BD 발생)',
      feed: [
        { kind: '편지', title: '베크의 편지', when: { read: 'B-038' },
          text: '각하께. 넬에 내려왔습니다. 부두 복구 현장에서 감독으로 일하게 되었습니다. 이제 아침마다 군복 대신 감독 완장을 찹니다. 일꾼 중에는 제가 군인이었다는 사실을 알고 한동안 말을 걸지 않은 사람도 있었습니다. 사흘째 되는 날 그가 먼저 물었습니다. 그날 넬에서 군은 무엇을 했느냐고. 저는 아는 대로 답했습니다. 탄약은 나가지 않았고 차량은 나갔다고. 그는 고개를 끄덕이고 다시 삽을 들었습니다. 소른의 사무실에서 들은 이야기를 저는 넬까지 가져왔습니다. 여기서는 아무에게도 꺼내지 않겠습니다. 베크 올림.' },
        { kind: '편지', title: '베크의 편지', when: { not: { read: 'B-038' } },
          text: '각하께. 넬에 내려왔습니다. 부두 복구 현장의 감독 완장을 받았습니다. 완장은 군복보다 가볍지만, 아침에 찾을 것이 생겼습니다. 일꾼 가운데 한 사람이 제가 군인이었다는 것을 알고 한동안 말을 걸지 않았습니다. 사흘째 되는 날 그가 먼저 물었습니다. 그날 넬에서 군은 무엇을 했느냐고. 저는 아는 대로 답했습니다. 탄약은 나가지 않았고 차량은 나갔다고. 그는 고개를 끄덕이고 다시 삽을 들었습니다. 베크 올림.' }
      ],
      effects: []
    },

    /* ================= HIF-3 차관의 전화 ================= */
    'HIF3-01': {
      id: 'HIF3-01', scene: 'HIF3_PHONE', source: ['HIF-3'], pause: 'AP', status: P, trigger: '52주 3일 밤 (필요: HIF1 = 하겔 경유 또는 HIF2 ∈ {베크, 소른}, B-044 발생)',
      requires: { all: [{ any: [{ HIF1: 'HAGEL' }, { HIF2: ['BECK', 'SORN'] }] }, { fired: 'B-044' }] }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '밤의 전화',
        note: ['관사 전화가 울린 것은 밤 열한 시가 넘어서였다. 교환수는 국방부라고만 했다.'],
        dialogue: [
          { who: '마렌', text: '늦은 시간에 죄송합니다, 장군.' },
          { who: '발렉', text: '차관께서 직접 거실 줄은 몰랐습니다.' },
          { who: '마렌', text: '비서를 거치면 기록이 남으니까요. (잠시) 얼마 전 총리께서 하겔 총장을 접견하셨습니다. 총리께서는 총장의 답을 믿고 싶어 하십니다.' },
          { who: '발렉', text: '차관께서는요?' },
          { who: '마렌', text: '저는 믿기 전에 확인하는 사람입니다. 넬에서도 그랬습니다.' },
          { who: '마렌', when: { HIF1M: 'VOICE' }, text: '제 사무실에서 장군은 그들이 바라는 것이 답이라고 하셨습니다. 저는 그 뒤로 답을 하려고 했습니다. 충분하지 않았다는 것도 압니다.' },
          { who: '마렌', when: { HIF1M: 'DENY' }, text: '그때 장군은 젊은 장교들을 신문으로만 안다고 하셨지요. 그 뒤로 신문에 장군의 옛 부하들 이름이 여러 번 났습니다.' },
          { who: '마렌', when: { all: [{ HIF2: ['BECK', 'SORN'] }, { not: { HIF1: 'HAGEL' } }] }, text: '넬 현장에 천거해 주신 편지로 장군을 다시 떠올렸습니다.' },
          { who: '마렌', text: '장군, 하나만 묻겠습니다. 정가에 도는 이야기가 사실이 아니라고 말씀해 주실 수 있습니까?' },
          { narr: '수화기 너머로 숨을 고르는 소리가 들렸다.' }
        ],
        choice: {
          id: 'HIF3', prompt: '마렌의 물음에 어떻게 답할 것인가.',
          info: { known: ['총리는 하겔의 답을 믿고 싶어 한다.', '이 통화는 비서를 거치지 않았다.'], unknown: ['마렌이 이 통화 뒤에 무엇을 할지'] },
          options: [
            { value: 'DENY', label: '[사실이 아니라고 답한다] "걱정하실 일은 없습니다."', record: '마렌 한 사람의 기억',
              effects: [{ type: 'TAG', key: 'HIF3', value: 'DENY' },
                { type: 'PLAYER_INFO', known: ['마렌에게 걱정할 일은 없다고 답했다. 마렌은 그 말을 믿겠다고 했다.'], unknown: [] }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '마렌의 답', note: [], dialogue: [
                { who: '마렌', text: '(한참 뒤) 알겠습니다. 그 말을 믿겠습니다. 장군, 저는 이 통화를 적어 두지 않겠습니다. 적어 두지 않은 말은 나중에 고칠 수도 없습니다.' },
                { narr: '전화가 끊겼다. 발렉은 수화기를 한동안 내려놓지 못했다.' }] }] },
            { value: 'SILENT', label: '[답하지 않는다]', record: '당신 명의의 기록 없음',
              effects: [{ type: 'TAG', key: 'HIF3', value: 'SILENT' },
                { type: 'SYS_SCHEDULE', card: 'HIF3-M', at: [52, 4], rank: 0 }, { type: 'SYS_SCHEDULE', card: 'HIF3-P', at: [52, 5], rank: 1 },
                { type: 'PLAYER_INFO', known: ['마렌의 물음에 답하지 않았다.'], unknown: [] }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '마렌의 답', note: [], dialogue: [
                { who: '마렌', text: '……장군. 대답이 없는 것도 대답이라고, 넬에서 조사를 할 때 배웠습니다. 늦은 시간에 실례했습니다.' }] }] },
            { value: 'NEL', label: '[넬의 기록으로 답한다] "차관께서는 넬에서 제 기록을 받으셨습니다. 그 기록이 지금 제 대답입니다."', record: '마렌 한 사람의 기억',
              effects: [{ type: 'TAG', key: 'HIF3', value: 'NEL' },
                { type: 'SYS_SCHEDULE', card: 'HIF3-M', at: [53, 3], rank: 0 }, { type: 'SYS_SCHEDULE', card: 'HIF3-P', at: [53, 3], rank: 1 },
                { type: 'PLAYER_INFO', known: ['마렌은 일주일을 기다리겠다고 했다.'], unknown: [], dates: [{ text: '마렌이 기다리겠다고 한 일주일: 항쟁 후 53주 3일', day: T(53, 3) }] }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '마렌의 답', note: [], dialogue: [
                { who: '마렌', text: '그 기록에는 장군이 무엇을 했는지가 적혀 있었습니다. 이번에는 무엇을 하려는지가 적혀 있지 않군요.' },
                { who: '발렉', text: '압니다.' },
                { who: '마렌', text: '일주일 기다리겠습니다. 그동안 장군 이름으로 된 서류가 한 장이라도 제게 오기를 바랍니다. 그 뒤에는 제 일을 하겠습니다.' }] }] }
          ]
        }
      }],
      effects: []
    },
    /* 마렌 메모: 문서(총리 보유, 내용 비공개). 표시·기록·판정 효과 없음 — fired 만 남는다. B-053 조건 RC 에 넣지 않는다 */
    'HIF3-M': {
      id: 'HIF3-M', scene: 'HIF3_MEMO', source: ['HIF-3'], pause: 'FD', status: P, trigger: '52주 4일(침묵) / 53주 3일(넬의 기록) — 비표시 사건 (HIF3 ∈ {침묵, 넬의 기록})',
      feed: [], effects: []
    },
    'HIF3-P': {
      id: 'HIF3-P', scene: 'HIF3_REPORT', source: ['HIF-3'], pause: 'FD', status: P, trigger: '52주 5일(침묵) / 53주 3일(넬의 기록) — HIF3-M 직후',
      feed: [{ kind: '동정', title: '마렌 국방부 정무차관, 총리에게 단독 보고', text: '【카스텐】 마렌 국방부 정무차관이 세베린 총리에게 단독으로 보고했다. 총리실은 보고 내용을 밝히지 않았다.' }],
      effects: []
    },
    'HIF4-F': {
      id: 'HIF4-F', scene: 'HIF4_RALLY_END', source: ['HIF-4'], pause: 'FD', status: P, trigger: '55주 1일 (B-045 불허 문안이 표시된 판)',
      feed: [{ kind: '신문', title: '불허 집회 이틀 만에 마무리 … 내무부 "주최자 소환 방침"',
        text: '【카스텐】 시청 앞에서 열린 통일 문제 토론 집회가 이틀 만에 마무리됐다. 큰 충돌은 없었다. 내무부는 불허 집회 주최자들을 소환하겠다고 밝혔고, 학생연합은 "통일 논의는 계속된다"고 맞섰다.' }],
      effects: []
    },

    /* ================= HIF-5 총장의 제안 ================= */
    'HIF5-01': {
      id: 'HIF5-01', scene: 'HIF5_RESIDENCE', source: ['HIF-5'], pause: 'AP', status: P, trigger: '50주 3일 (필요: 하겔과의 사적 관계 공작 완료, C6 ∈ {경고, 암시})',
      requires: { all: [{ op: 'SB_HAGEL' }, { C6: ['B', 'C'] }] }, closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '총장 관저',
        note: ['[장소 : 육군참모총장 관저]', '남부야전군 부사령관은 사흘의 휴가를 내고 수도로 올라왔다. 하겔이 사적인 저녁 식사에 초대한 것이었다.', '하겔의 관저는 생각보다 작았다. 식탁에는 두 사람 몫의 저녁이 차려져 있었다.'],
        dialogue: [
          { who: '하겔', text: '자네와 마지막으로 밥을 먹은 게 벌써 오래 전이었지.' },
          { who: '발렉', text: '그때는 차장님이 사셨습니다.' },
          { who: '하겔', text: '오늘도 내가 사는 셈이네. (잠시) 장성 정원 조항이 곧 통과될 걸세. 명단이 따라 나올 테고, 자네 이름이 거기 있을 거야.' },
          { narr: '발렉은 수저를 내려놓았다.' },
          { who: '하겔', text: '연방 참모대학에 일 년짜리 연수 자리가 있네. 끝나면 대사관 무관으로 갈 수 있어. 예편 대신 갈 수 있는 길은 그것 하나야.' },
          { who: '발렉', text: '저를 수도에서 멀리 보내시려는 겁니까.' },
          { who: '하겔', text: '자네를 군에 남게 하려는 걸세. 둘이 같은 말로 들린다면, 그건 자네 탓이 아니라 요즘 군의 탓이고.' },
          { who: '하겔', when: { HIF1: 'HAGEL' }, text: '자네가 세 줄짜리 건의서를 들고 왔던 날, 나는 그걸 차관에게 전했지. 그때 자네는 절차를 믿는 사람이었어.' },
          { who: '하겔', when: { C6: 'C' }, text: '지난번 자네가 한 말은 듣지 않은 것으로 하겠네. 나는 그날 아무 대답도 하지 않았어. 앞으로도 하지 않을 걸세.' },
          { who: '하겔', when: { C6: 'B' }, text: '자네가 지난번에 한 걱정은 나도 하고 있네. 그래서 자네만은 그 걱정 밖에 두고 싶은 걸세.' }
        ],
        choice: {
          id: 'HIF5', prompt: '하겔의 제안에 어떻게 답할 것인가.',
          info: { known: ['장성 정원 조항이 통과되면 예편 명단이 나올 것이라고 하겔은 말한다.', '하겔은 방첩대를 지휘한다.'], unknown: ['연수 발령이 실제로 날지'] },
          options: [
            { value: 'ACCEPT', label: '[받아들인다] "연수 서류에 서명하겠습니다."', record: '연수 동의서 (인사처)',
              effects: [{ type: 'TAG', key: 'HIF5', value: 'ACCEPT' }, { type: 'SYS_SCHEDULE', card: 'HIF5-03', at: [57, 1], rank: 1 },
                { type: 'PLAYER_INFO', known: ['연수 서류에 서명하겠다고 답했다.'], unknown: ['연수 발령이 실제로 날지'] }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: ['하겔은 처음으로 웃었다.'], dialogue: [{ who: '하겔', text: '잘 생각했네. 어서 들게.' }] }] },
            { value: 'DEFER', label: '[답을 미룬다] "생각할 시간을 주십시오."', record: '없음',
              effects: [{ type: 'TAG', key: 'HIF5', value: 'DEFER' }, { type: 'SYS_SCHEDULE', card: 'HIF5-02', at: [53, 3], rank: 1 }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: [], dialogue: [{ who: '하겔', text: '젊을 때부터 자네는 대답이 느렸지. 그래도 늦은 적은 없었네.' }] }] },
            { value: 'REFUSE', label: '[거절한다] "군에 남는 길이 그것뿐이라면, 저는 다른 방식으로 남겠습니다."', record: '없음',
              effects: [{ type: 'TAG', key: 'HIF5', value: 'REFUSE' }, { type: 'SYS_SCHEDULE', card: 'HIF5-RL', at: [51, 2], rank: 1 }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '하겔의 반응', note: ['하겔은 한동안 말이 없었다.'], dialogue: [{ who: '하겔', text: '그럼 나도 내 일을 하겠네. 서운해하지 말게.' }] }] }
          ]
        }
      }],
      effects: []
    },
    'HIF5-RL': {
      id: 'HIF5-RL', scene: 'HIF5_LETTER', source: ['HIF-5'], pause: 'FD', status: P, trigger: '51주 2일 (HIF5 = 거절)',
      feed: [{ kind: '편지', title: '하겔의 편지', text: '발렉에게. 관저에서 한 이야기는 없던 일로 하겠네. 자네를 탓하려는 것은 아니야. 자네가 다른 방식으로 남겠다고 했으니, 나도 내 방식으로 남겠다는 것뿐이네. 앞으로는 총장과 부사령관으로만 보세. 하겔.' }],
      effects: [{ type: 'PLAYER_INFO', known: ['하겔이 관저에서의 제안을 거두었다. 앞으로는 총장과 부사령관으로만 보자고 했다.'], unknown: [] }]
    },
    'HIF5-02': {
      id: 'HIF5-02', scene: 'HIF5_ADJUTANT', source: ['HIF-5'], pause: 'AP', status: P, trigger: '53주 3일 (HIF5 = 답을 미룸)', closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '부관의 봉투',
        note: ['[장소 : 남부야전군 사령부]', '총장 부관이 남부야전군 사령부까지 직접 내려왔다. 봉투에는 연수 동의서와 하겔의 쪽지가 들어 있었다. 「이번 주 안에 답하게. 하겔」'],
        dialogue: [
          { who: '부관', text: '총장께서는 답을 직접 받아 오라고 하셨습니다.' },
          { who: '부관', when: { all: [{ fired: 'B-045' }, { rc: 'RC06S' }] }, text: '요즘 신문 때문에 총장께서 잠을 잘 못 주무십니다.' }
        ],
        choice: {
          id: 'HIF5L', prompt: '봉투를 어떻게 할 것인가.', info: null,
          options: [
            { value: 'ACCEPT_LATE', label: '[서명한다]', record: '연수 동의서 (인사처) — 서명일은 기념일 이후',
              effects: [{ type: 'TAG', key: 'HIF5L', value: 'ACCEPT_LATE' }, { type: 'SYS_SCHEDULE', card: 'HIF5-03', at: [57, 1], rank: 1 }],
              parts: [{ kind: 'scene', label: '그 뒤', title: '부관의 경례', sign: { doc: '연수 동의서' }, note: ['부관은 봉투를 받아 들고 경례했다. 문을 나서기 전에 그가 한 번 돌아보았다.'], dialogue: [{ who: '부관', text: '총장께서 기다리셨습니다.' }] }] },
            { value: 'REFUSE_LATE', label: '[돌려보낸다]', record: '없음 (미서명 양식은 하겔에게 돌아간다)',
              effects: [{ type: 'TAG', key: 'HIF5L', value: 'REFUSE_LATE' }],
              parts: [{ kind: 'feedback', label: '그 뒤', sign: { doc: '연수 동의서', blank: true }, lines: ['부관은 빈손으로 돌아가지 않았다. 서명하지 않은 동의서를 다시 봉투에 넣어 들고 갔다. 찢으라는 말은 듣지 못했다고 했다.'] }] }
          ]
        }
      }],
      effects: []
    },
    'HIF5-03': {
      id: 'HIF5-03', scene: 'HIF5_LIST', source: ['HIF-5'], pause: 'AP', status: P, trigger: '57주 1일 (HIF5 = 받아들임, 또는 HIF5L = 늦은 서명)', closeLabel: '닫고 시간 재개',
      parts: [{
        kind: 'scene', label: '장면', title: '연수 명단',
        note: ['총장 부관실을 거쳐 하겔의 전화가 연결되었다.'],
        dialogue: [
          { who: '하겔', text: '연수 명단이 나왔네. 자네 이름이 없어.' },
          { who: '발렉', text: '……그렇습니까.' },
          { who: '하겔', text: '감군 때문에 정원 역시 조정됐네. 내가 막지 못했어.' },
          { who: '하겔', when: { HIF5L: 'ACCEPT_LATE' }, text: '늦게라도 서명해 줘서 고마웠네. 그래서 더 할 말이 없군.' },
          { who: '발렉', text: '총장님 탓이 아닙니다.' },
          { who: '하겔', text: '내 탓이 아니라는 말이 요즘은 제일 듣기 싫군. (잠시) 자네 동의서는 인사처 철에 그대로 있을 걸세. 나는 그걸 꺼내지 않겠네.' }
        ]
      }],
      effects: [{ type: 'PLAYER_INFO', known: ['연수 명단에 내 이름은 없었다.'], unknown: [] }]
    }
  };

  var timeline = [
    { card: 'HIF1-01', at: T(21, 0), rank: 1, fromHalt: 60 },
    { card: 'HIF2-01', at: T(45, 2), rank: 1, fromHalt: 60 },
    { card: 'HIF5-01', at: T(50, 3), rank: 1, fromHalt: 60 },
    { card: 'HIF3-01', at: T(52, 3), rank: 1, fromHalt: 60 }
  ];

  /* ---------- 후일담 문장 (표시 전용, F2) ----------
   * 결과 키: SEIZE(FX-SEIZE) · DUAL(FX-DUAL) · FAIL(FX-FAIL) · NOEXEC.
   * slot: W · P · N1 · N2 · N3. rank: 슬롯 안 우선순위(작을수록 먼저). when: 후보 성립 조건. text: [{ when?, text }] — 성립한 문장만 한 칸 띄어 잇는다.
   * 문장 성립은 모두 발생 이력(TAG·fired)으로 정한다. 즉각반격 잔존·권력공백 열은 두지 않는다(정식 결과 승인 뒤 작성). */
  function L(text, when) { return when ? { when: when, text: text } : { text: text }; }
  function Lbr(x, br) { if (br) x.para = true; return x; }      // 문단 표시: 이 문장은 새 문단으로 시작한다 (H4-R2-LIT-SCREEN-INTEGRATION-01 §901 채택, 문장·조건 불변)
  var A1 = L('할름은 그 건의서가 차관실에 접수되었다는 사실을 끝내 알지 못했다.', R);
  /* C04: C4=C 회고(「발렉은 문 앞에서 할름에게 했던 약속을 떠올렸다.」, engine _buildAfterword)가 같은 문단에 앞서 표시될 때만 「그 약속대로」. 회고가 없으면 독립 원문(A2B) */
  var A2 = L('발렉은 그 약속대로 건의서를 냈다. 그것이 차관의 손에 닿았는지는 알지 못했다.', { all: [{ C4: 'C' }, noR] });
  var A2B = L('발렉은 문 앞에서 한 약속대로 건의서를 냈다. 그것이 차관의 손에 닿았는지는 알지 못했다.', { all: [{ not: { C4: 'C' } }, noR] });
  var B1 = L('발렉이 낸 건의서는 차관실 서류철에 접수 순서대로 꽂혀 있을 뿐이었다.', R);
  var B2 = L('발렉이 낸 건의서가 차관에게 닿았는지는 끝내 알 수 없었다.', noR);
  var KEEPLINE = '문 앞에서 한 약속은 서랍 속 종이 한 장으로 남았다. 할름은 그것이 쓰였다는 것조차 알지 못했다.';       // C03 독립 원문 (C4=C 회고가 앞서 표시되지 않는 조립)
  var KEEPLINE_AFTER = '그 약속은 서랍 속 종이 한 장으로 남았다. 할름은 그것이 쓰였다는 것조차 알지 못했다.';       // C03 C4=C 회고가 앞서 표시될 때
  var QUOTE = "소른은 이미 다른 사람들과 약속한 일이 있다며 편지로 넬 현장의 감독 자리를 사양했다.";
  var HF = { fired: 'HIF2-F' };
  var RL = { fired: 'HIF5-RL' };
  var P3 = { fired: 'HIF5-03' };
  var HIF3_ANY = { HIF3: ['DENY', 'SILENT', 'NEL'] };

  function h2(map) {       // HIF2R 별 문장 묶음 → text 배열
    var out = [];
    out.push(L(map.BAFTER, { all: [{ HIF2R: 'BECK_ACCEPT' }, BD] }));
    out.push(L(map.BBEFORE, { all: [{ HIF2R: 'BECK_ACCEPT' }, { not: BD }] }));
    out.push(L(map.BREFUSE, { HIF2R: 'BECK_REFUSE' }));
    if (map.BREFUSE2) out.push(L(map.BREFUSE2, { all: [{ HIF2R: 'BECK_REFUSE' }, HF] }));
    out.push(L(map.SACCEPT, { HIF2R: 'SORN_ACCEPT' }));
    if (map.SREFUSE_PRE) out.push(L(map.SREFUSE_PRE, { all: [{ HIF2R: 'SORN_REFUSE' }, HF] }));     // 자리가 다른 사람에게 돌아갔다는 사실은 fired HIF2-F 일 때만
    out.push(L(map.SREFUSE, { HIF2R: 'SORN_REFUSE' }));
    return out.filter(function (x) { return x.text; });
  }
  function h3(m) {
    return [L(m.DENY, { HIF3: 'DENY' }), L(m.SM, { all: [{ HIF3: 'SILENT' }, M] }), L(m.SN, { all: [{ HIF3: 'SILENT' }, { not: M }] }),
            L(m.NM, { all: [{ HIF3: 'NEL' }, M] }), L(m.NN, { all: [{ HIF3: 'NEL' }, { not: M }] })].filter(function (x) { return x.text; });
  }
  function h5(m) {
    return [L(m.ACC, ACC), L(m.ACCL, { HIF5L: 'ACCEPT_LATE' }), L(m.ACC3, { all: [ACC, P3] }),
            Lbr(L(m.REF_RL, { all: [{ HIF5: 'REFUSE' }, RL] }), m.BR), L(m.REF_NO, { all: [{ HIF5: 'REFUSE' }, { not: RL }] }),
            L(m.REFL, { HIF5L: 'REFUSE_LATE' }), L(m.DEF, { all: [{ HIF5: 'DEFER' }, { not: { HIF5L: ['ACCEPT_LATE', 'REFUSE_LATE'] } }] })].filter(function (x) { return x.text; });
  }
  var KEEPC = [L(KEEPLINE_AFTER, { C4: 'C' }), L(KEEPLINE, { not: { C4: 'C' } })];

  var hifAfter = {
    SEIZE: [
      { slot: 'W', rank: 1, id: 'H4', when: { HIF4: 'DENIED' }, text: [L('내무부의 불허 결정은 철회되지 않았다. 학생연합의 집회 예고도 철회되지 않았다.')] },
      { slot: 'W', rank: 2, id: 'H3', when: HIF3_ANY, text: h3({ DENY: '마렌은 그날 밤 전화로 들은 대답을 어디에도 적지 않았다.', SM: '총리의 책상 위에는 마렌이 쓴 한 장짜리 알려지지 않은 메모가 놓여 있었다.', SN: '마렌은 그날 밤 발렉이 침묵했다는 사실을 아직 아무에게도 말하지 않았다.', NM: '마렌은 약속대로 일주일을 기다린 뒤에야 메모를 썼다.', NN: '마렌이 기다리겠다고 한 일주일은 아직 지나지 않았다.' }) },
      { slot: 'W', rank: 3, id: 'H1b', when: C_B, text: [B1, B2] },
      { slot: 'P', rank: 1, id: 'H1a', when: C_A, text: [A1, L('헌정이 멈춘 주에 그 건의서는 차관실 서류철 안에 있었다.', R), A2, A2B] },
      { slot: 'P', rank: 1, id: 'H1c', when: C_C, text: KEEPC },
      { slot: 'P', rank: 2, id: 'H2', text: h2({ BAFTER: '넬은 그가 군복 대신 완장을 고른 도시였다.', BBEFORE: '베크는 넬로 떠날 날을 기다리며 수도에 머물고 있었다. 짐은 이미 싸 두었다.', BREFUSE: '베크는 넬 현장의 감독 자리를 사양했다. 편지에는 자신과 발렉의 뜻이 여전히 다르다고 적혀 있었다.', SACCEPT: '소른이 넬 부두의 감독으로 일하기로 한 날은 아직 멀었다.', SREFUSE: QUOTE + ' 그 약속이 무엇인지는 발렉이 알고 있었다.' }) },
      { slot: 'P', rank: 3, id: 'H5', text: h5({ BR: true, ACC: '인사처에는 발렉이 서명한 연수 동의서가 보관되어 있었다.', ACCL: '발렉이 동의서에 서명한 것은 혁명 1주년 기념일이 지난 뒤였다.', ACC3: '하겔은 그 동의서를 꺼내지 않았다.', REF_RL: "하겔은 편지의 끝에 '앞으로는 총장과 부사령관으로만 봤으면 좋겠군.'이라고 썼다.", REF_NO: "하겔은 관저에서 '그럼 나도 내 일을 하겠네. 서운해하지 말게.'라고 했다.", REFL: '하겔의 서랍에는 발렉이 서명하지 않은 연수 동의서가 남아 있었다. 하겔은 그 동의서를 아직 남겨두고 있었다.', DEF: '발렉은 관저에서 받은 하겔의 제안에 끝내 답하지 않았다.' }) }
    ],
    DUAL: [
      { slot: 'W', rank: 1, id: 'H4', when: { HIF4: 'DENIED' }, text: [L('내무부의 불허 결정은 어느 쪽 정부에서도 다시 거론되지 않았다.')] },
      { slot: 'W', rank: 2, id: 'H3', when: HIF3_ANY, text: h3({ DENY: '마렌은 그날 밤 전화로 들었던 발렉의 대답을 기자들에게 말하지 않았다.', SM: '발렉은 그날 밤 전화로 아무 대답도 하지 않았고, 마렌은 이튿날 메모를 썼다. 이 내용은 기자들에게 알려지지 않은 일이다.', SN: '마렌은 그날 밤 발렉이 대답하지 않았다는 사실을 기자들에게 밝히지 않았다.', NM: '그날 밤 발렉은 넬에서 제출한 기록이 자신의 대답이라고 했다. 마렌은 기자들 앞에서 이에 관련된 답변을 거부했다.', NN: '그날 밤 발렉은 넬의 기록이 자신의 대답이라고 했다. 마렌은 그 말을 기자들 앞에서 옮기지 않았다.' }) },
      { slot: 'W', rank: 3, id: 'H1b', when: C_B, text: [L('공청회 속기록에는 장성 정원 심사 기준이 남아 있었다. 그 기준의 공개를 처음 요청한 건의서에는 발렉의 이름이 적혀 있었다.', { fired: 'HIF1-N' }), L(B1.text, { all: [{ not: { fired: 'HIF1-N' } }, R] }), L(B2.text, { all: [{ not: { fired: 'HIF1-N' } }, noR] })] },
      { slot: 'P', rank: 1, id: 'H1a', when: C_A, text: [A1, L('두 쪽 모두 정당성을 말했지만 어느 쪽도 그 세 줄을 인용하지 않았다.', R), A2, A2B] },
      { slot: 'P', rank: 1, id: 'H1c', when: C_C, text: KEEPC },
      { slot: 'P', rank: 2, id: 'H2', text: h2({ BAFTER: '베크는 이미 넬 부두 복구 현장에 감독으로 부임한 뒤였다.', BBEFORE: '베크는 차관실에서 부임 통지서를 받았지만, 그 주에는 아직 수도에 머물고 있었다. 넬 부두 복구 현장에 부임하기 전이었다.', BREFUSE: "베크는 넬 부두 복구 현장의 감독 자리를 사양하며 편지에 '옹졸하다고 하셔도 할 말이 없습니다'라고 썼다.", BREFUSE2: '차관실은 이미 넬 부두 복구 현장의 감독 자리를 다른 사람에게 맡긴 뒤였다.', SACCEPT: '소른이 넬 부두 복구 현장에 부임할 날은 아직 오지 않았다.', SREFUSE: QUOTE + ' 소른이 그 약속을 지켰는지는 알 수 없었다.' }) },
      { slot: 'P', rank: 3, id: 'H5', text: h5({ ACC: '하겔은 어느 쪽 회의에도 그 동의서를 가져가지 않았다.', REF_RL: "하겔은 관저에서 발렉의 거절을 듣고 '서운해하지 말게'라고 했다.", REF_NO: "하겔은 관저에서 발렉의 거절을 듣고 '서운해하지 말게'라고 했다.", REFL: '돌려받은 동의서는 하겔의 서랍에 있었다. 어느 쪽 정부도 그것을 묻지 않았다.', DEF: '관저에서의 질문에 발렉은 끝내 답하지 않았다.' }) }
    ],
    FAIL: [
      { slot: 'W', rank: 1, id: 'H4', when: { HIF4: 'DENIED' }, text: [L('집회를 불허한 내무부는 정변 시도 이후에도 그 결정을 거두지 않았다.')] },
      { slot: 'W', rank: 2, id: 'H3', when: HIF3_ANY, text: h3({ DENY: '마렌은 그날 밤 전화로 들은 발렉의 대답을 어디에도 남기지 않았다.', SM: '총리의 서류 속에는 마렌이 쓴 메모가 남아 있었지만 사건을 다룬 다른 기록에는 그 내용이 실리지 않았다.', SN: '마렌은 그날 밤의 침묵을 아직 아무에게도 옮기지 않았다.', NM: '넬 진상조사단의 기록은 국방부 서고에 그대로 남아 있었다.', NN: '넬 조사단의 기록은 국방부 서고에 그대로 있었다.' }) },
      { slot: 'W', rank: 3, id: 'H1b', when: C_B, text: [L('건의서에 적힌 날짜는 결의의 밤 닷새 뒤였다.', R), B2] },
      { slot: 'P', rank: 1, id: 'H1a', when: C_A, text: [A1, L('발렉이 제출한 건의서는 차관실 서류철에 남아 있었지만, 사건을 다룬 어느 기록에도 그 내용은 인용되지 않았다.', R), A2, A2B] },
      { slot: 'P', rank: 1, id: 'H1c', when: C_C, text: KEEPC },
      { slot: 'P', rank: 2, id: 'H2', text: h2({ BAFTER: '넬 부두 복구 현장의 감독이 된 베크는 그 주에도 출근부에 자기 이름을 적었다.', BBEFORE: '이미 짐을 싸 두었던건만, 베크가 넬에 부임하기로 한 날은 아직 오지 않았다. ', BREFUSE: '베크의 서랍에는 차관실에서 받은 통지서가 그대로 남아 있었다.', SACCEPT: '소른이 넬 부두 복구 현장에 부임하기로 한 날은 아직 오지 않았다.', SREFUSE: '발렉의 서랍에는 소른이 감독 자리를 사양하며 보낸 편지가 그대로 남아 있었다.' }) },
      { slot: 'P', rank: 3, id: 'H5', text: h5({ ACC: '발렉이 서명한 연수 동의서는 인사처 서류철에 남아 있었다.', ACCL: '서명일은 기념일 이후였다.', REF_RL: '하겔은 관저에서 나눈 이야기를 없던 일로 하겠다는 편지를 보냈다.', REF_NO: '하겔이 관저에서 발렉에게 했던 말은 어느 서류에도 기록되지 않았다.', REFL: '발렉이 서명하지 않은 연수 동의서는 하겔의 서랍에 남아 있었다.', DEF: '관저에서의 질문에 발렉은 끝내 답하지 않았다.' }) }
    ],
    NOEXEC: [
      { slot: 'N1', rank: 1, id: 'H5', text: [L('연수 명단에 발렉의 이름은 없었다.', { all: [ACC, P3] })] },
      { slot: 'N2', rank: 1, id: 'H2', text: h2({ BAFTER: '넬 부두 현장에는 감독 완장을 찬 베크가 있었다.', BBEFORE: '베크가 넬에 부임하기로 한 날은 아직 오지 않았다.', BREFUSE: '베크는 넬 부두의 감독 자리를 사양했다. 발렉이 마련해 준 자리를 받아들이고 싶지 않다고 편지에 적었다.', SACCEPT: '소른이 넬 부두의 감독으로 부임할 날은 아직 오지 않았다.', SREFUSE_PRE: '넬 부두의 감독 자리는 다른 사람에게 돌아갔다.', SREFUSE: '소른은 수도에서 하던 무역업을 계속했다.' }) },
      { slot: 'N2', rank: 2, id: 'H1a', when: C_A, text: [L('건의서는 약속대로 올라갔지만, 발렉은 그 사실을 할름에게 알리지 못했다.', R), L('발렉은 약속대로 건의서를 냈지만, 그 일을 할름에게 알리지 못했다.', noR)] },
      { slot: 'N2', rank: 2, id: 'H1c', when: C_C, text: [L('예편으로 떠날 채비를 하던 날, 서랍 속 건의서가 나왔다. 발렉은 그것을 그대로 짐 맨 아래에 넣었을 뿐이었다.')] },
      { slot: 'N2', rank: 3, id: 'H3', text: [L('발렉이 군복을 벗은 뒤에도 마렌은 그날 밤 나눈 통화를 기록으로 남기지 않았다.', { HIF3: 'DENY' })] },
      { slot: 'N2', rank: 4, id: 'H4', when: { HIF4: 'DENIED' }, text: [L('학생들은 불허된 집회를 열어 광장에서 이틀을 보냈다. 군은 움직이지 않았다.', { fired: 'HIF4-F' })] },
      { slot: 'N3', rank: 1, id: 'H3', text: [L('마렌의 메모는 총리실 서류철에만 남았다. ', { all: [{ HIF3: ['SILENT', 'NEL'] }, M] })] },
      { slot: 'N3', rank: 2, id: 'H5', text: [L('발렉의 짐에는 하겔의 편지가 든 서류철도 있었다.', { all: [{ HIF5: 'REFUSE' }, RL] }),
                                               L('관저에서의 질문에 발렉은 끝내 답하지 않았다.', { all: [{ HIF5: 'DEFER' }, { not: { HIF5L: ['ACCEPT_LATE', 'REFUSE_LATE'] } }] })] },
      { slot: 'N3', rank: 3, id: 'H1b', when: C_B, text: [L('발렉이 제출했던 건의서는 차관실 서류철에 남았다.', R)] }
    ]
  };

  Object.keys(cards).forEach(function (k) { D.cards[k] = cards[k]; });
  timeline.forEach(function (t) { D.timeline.push(t); });
  D.timeline.sort(function (a, b) { return a.at - b.at || a.rank - b.rank; });
  D.hifAfter = hifAfter;
  /* G2: 승인된 정식 후일담 5종 + 공통 맺음 (상세기획 §15.2 승인 전문). 정식 결과 식별자(CoupResult.RESULTS 키)로만 찾는다.
   * 표시 자료일 뿐이다 — 결과를 만들거나 고르지 않고, 시연 후일담(hifAfter·engine _buildAfterword)을 대체하지 않으며, 다른 결과 원고로 폴백하지 않는다. */
  D.officialAfterword = {
    texts: {
      SEIZURE: '구정권을 무너뜨린 것은 시민들이었다. 이제 국가의 앞날을 결정하는 것은 군인들이었다. 발렉은 자신이 바라던 변화를 추진할 자리에 올랐다. 그러나 그 자리에 올랐다는 사실만으로 나라가 달라진 것은 아니었다.',
      SEIZURE_COUNTERSTRIKE_REMAINS: '그날 군이 세운 새 권력은 국가의 이름으로 움직이기 시작했고, 정변은 정권이 되었다. 그러나 새 정권으로 바뀐 날에도 갈등은 끝나지 않았다.',
      DUAL_POWER: '수도에는 이제 두 권력이 존재하게 되었다. 정부가 물러나지 않았던 것이다. 마렌 차관은 기자들 앞에서 물었다. “넬에서 자신의 기록을 직접 제출했던 사람이 어째서 이번에는 국민에게 자신의 행동을 설명하지 않는 것인가?”',
      POWER_VACUUM: '정부는 초라하게 남았다. 발렉의 서명도 함께 남아있을 뿐이었다. 그러나 어느 쪽도 국가를 움직이지 못했다. 시민들이 항쟁으로 무너뜨린 것은 낡은 정권이었을 뿐, 결국 군을 바꾸겠다던 발렉의 서명은 그 빈자리를 채우지 못했던 것이다.',
      SEIZURE_FAILED: '정변은 실패했고 정부는 무너지지 않았다. 군을 바꾸겠다던 발렉의 말은 이제 그가 설명하고 책임져야 할 과거가 되었을 뿐이었다. 정변의 실패는 남았지만 아직도 군과 정부 사이의 갈등은 남았다.'
    },
    common: '그날 발렉은 자신의 이름을 남겼다. 역사는 그 서명의 의미를 어떻게 기억하게 될까?'
  };
  D.hifCond = { B045H: H_ };            // B-045 불허 문안 조건 (data.js 의 B-045 가 같은 식을 쓴다 — 시험이 일치를 확인)
})(typeof window !== 'undefined' ? window : globalThis);
