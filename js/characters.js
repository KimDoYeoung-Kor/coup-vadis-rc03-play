/* 쿠를 하자! S01 — 인물 카드 프로필 (G3). 승인 원고 C-11·C-12 기준.
 * 표시 전용 데이터: 기존 persons(공작 효과 계산용)·판정 데이터와 분리되어 있고, 게임 상태를 읽기만 한다 (수정하지 않는다).
 * 공개 시점: 직책·관계·기록은 `req`(모두 충족) 로 게이트한다 — 실제로 플레이어에게 공개된 뒤에만 보인다.
 *   req 토큰: 'B-012'         → 그 사건이 공개 완료 (AP 사건은 닫힌 뒤, 피드 사건은 피드에 오른 뒤)
 *             { nb: '문장' }   → 수첩에 그 문장이 올라온 뒤 (분기별 공개)
 *             { tag: ['C2', 'A'] } → 해당 선택을 한 뒤 (경험한 분기)
 * 포트레잇: portrait 가 없으면 카드는 빈 사진 틀 없이 글만 쓴다. 이미지 경로를 등록하면 좌측 3:4 초상화 배치가 켜진다 (이미지 제작은 범위 밖). */
(function (G) {
  /* titles: 시간순. 조건을 만족한 마지막 항목이 현재 직책, 앞선 항목은 지난 보직으로 기록에 남는다 */
  var CHARACTERS = {
    VALEK: { id: 'VALEK', name: '아론 발렉', age: 46, origin: '벨마르 남부 농촌', portrait: null,
      match: '아론 발렉',
      background: '농촌의 평범한 가정에서 성장한 직업군인. 군의 명예와 기강을 중시한다.',
      titles: [{ rank: '육군 소장', post: '넬 군수기지사령관 겸 지구 계엄사무소장' }, { rank: '육군 소장', post: '본부 작전참모부장', req: ['B-013'] }, { rank: '육군 소장', post: '남부야전군 부사령관', req: ['B-027'] }],
      relation: [], records: [
        { text: '소작농 집 막내로 자랐다. 사범학교를 나와 삼 년 동안 교단에 섰다가 군복을 골랐다.', req: ['R2-L01'] },      // S01-HX-INTEGRATED-01 Q1
        { text: '시골 학교 시절 첫 월급으로 산, 바다 건너 옛 황제의 전기를 지금도 갖고 있다.', req: ['R2-P01'] }] },
    SORN: { id: 'SORN', name: '일리야 소른', age: 34, origin: '넬', portrait: null,
      match: '일리야 소른|소른',
      background: '항구도시의 서민 가정에서 성장했다. 정보참모부 중령, 동기회 간사. 자신의 의견을 솔직히 밝힌다.',
      intro: '소른 중령은 발렉이 신뢰하는 후배 장교였다. 상관에게 듣기 좋은 이야기만 전하는 사람은 아니었지만, 발렉은 오히려 그런 점에서 그를 높이 평가하고 있었다.',      // H13-R2 QA01: 승인 원고 「인물 소개 부록 / 소른」 — B-002 사신 본문에서 옮김(본문에는 없다)
      titles: [{ rank: '중령', post: '정보참모부' }, { rank: '전직 중령(예편)', post: '', req: ['B-029'] }],
      relation: [{ text: '발렉의 옛 부하. 자신의 의견을 솔직히 밝힌다.' }],      // H13 QA01 (HISTORY §627 사용자 승인 문안)
      records: [
        { text: '연판장을 준비했다는 이유로 영관 장교 여덟 명과 함께 방첩대에 연행되었다.', req: ['B-005'] },
        { text: '조사를 마치고 견책 처분을 받은 뒤 풀려났다.', req: ['B-006'] },
        { text: '열한 명의 장교와 함께 국방부 장관에게 면담을 신청했으나 접수되지 않았다.', req: ['B-017'] },
        { text: '예편되었다. 수도에서 무역업에 종사할 예정이다.', req: ['B-029'] }] },
    HALM: { id: 'HALM', name: '페터 할름', age: 29, origin: '서부 지방', portrait: null,
      match: '페터 할름|할름',
      background: '교사 집안에서 성장했다. 성실하며 소신을 중시한다.',
      titles: [{ rank: '대위', post: '넬 수송대 중대장' }, { rank: '대위', post: '본부 수송과', req: ['B-013'] }, { rank: '대위', post: '지방 수송 부대(전출)', req: ['B-023', { tag: ['C4', 'B'] }] }],
      relation: [{ text: '발렉의 옛 부하.' }, { text: '발렉이 인사 계통에 그의 전출을 요청했다.', req: [{ tag: ['C4', 'B'] }] }, { text: '발렉이 정식 절차를 통한 군 개혁 건의를 그에게 약속했다.', req: [{ tag: ['C4', 'C'] }] }],
      records: [
        { text: '연판장 서명자 명단에 이름이 올라 있다.', req: ['B-005'] },
        { text: '짧은 인사 편지를 보내왔다.', req: ['B-006', { tag: ['C2', 'B'] }] },
        { text: '군의 정치 개입에 반대하며 모임을 떠났다.', req: [{ nb: '할름은 군의 정치 개입에 반대하며 모임을 떠났다.' }] },
        { text: '방첩대의 조사를 받았다.', req: [{ nb: '할름 대위가 방첩대의 조사를 받았다.' }] },
        { text: '방첩대에서 두 번째 조사를 받았다.', req: [{ nb: '할름은 방첩대에서 두 번째 조사를 받았다.' }] }] },
    BECK: { id: 'BECK', name: '베크', age: 36, origin: '북부 공업지역', portrait: null,
      match: '베크',
      background: '포병 출신이며 소른의 동기다. 군 생활에 자부심이 강하다.',
      titles: [{ rank: '중령', post: '정보참모부 차석' }, { rank: '전직 중령(예편)', post: '', req: ['B-029'] }],
      relation: [],
      records: [
        { text: '장교들의 앞날에 대한 불만과 불안을 털어놓았다.', req: ['B-017'] },
        { text: '예편되었다.', req: ['B-029'] }] },
    HAGEL: { id: 'HAGEL', name: '콘라트 하겔', age: 55, origin: '카스텐', portrait: null,
      match: '콘라트 하겔|하겔',
      background: '오랜 군 경력을 지닌 장군. 군의 질서와 통합을 중시한다.',
      titles: [{ rank: '대장', post: '육군참모차장' }, { rank: '대장', post: '육군참모총장', req: ['B-029'] }],
      relation: [{ text: '발렉의 능력을 높이 평가해 온 선배.' }],
      records: [
        { text: '지휘관 회의에서 총장의 퇴진을 공개적으로 요구하는 것은 개인적인 건의와 다른 문제라고 충고했다.', req: ['B-003'] },
        { text: '발렉이 신원보증서에 서명한 뒤 그와 통화했다.', req: ['B-005', { tag: ['C2', 'A'] }] },
        { text: '신임 육군참모총장으로 임명되었다.', req: ['B-029'] },
        { text: '총장으로서 발렉을 면담했다.', req: ['B-031'] },
        { text: '세베린 총리의 접견을 받았다.', req: ['B-044'] }] },
    MAREN: { id: 'MAREN', name: '유스트 마렌', age: 49, origin: '카스텐', portrait: null,
      match: '유스트 마렌|마렌',
      background: '법률 업무 경험을 가진 공직자. 법과 절차를 중시한다.',
      titles: [{ rank: '', post: '넬 진상조사단장' }, { rank: '', post: '국방부 정무차관', req: ['B-012'] }],
      relation: [{ text: '발렉이 계엄 관련 기록을 제출하는 과정에서 알게 된 인물.' }],
      records: [
        { text: '발렉이 탄약 봉인 기록과 차량 출고전표를 제출했다.', req: ['B-002'] },
        { text: '소른 외 열 명의 면담 신청을 접수하지 않겠다고 회신했다.', req: ['B-017'] }] },
    ROCH: { id: 'ROCH', name: '데미안 로흐', age: 41, origin: '중부 지방', portrait: null,
      match: '데미안 로흐|로흐',
      background: '지방에서 성장한 직업군인. 부하에 대한 책임을 중시한다.',
      titles: [{ rank: '대령', post: '수도경비사 경비연대장' }],
      relation: [],
      records: [
        { text: '시민을 대상으로 한 군의 무력 사용에 반대한다.', req: [{ nb: '로흐 대령은 시민을 대상으로 한 군의 무력 사용에 반대한다.' }] },
        { text: '자신의 동의가 무조건적인 지지를 의미하지 않는다고 밝혔다.', req: [{ nb: '로흐는 자신의 동의가 무조건적인 지지를 의미하지 않는다고 밝혔다.' }] }] },
    BRANDT: { id: 'BRANDT', name: '브란트', age: 44, origin: '남부 해안지역', portrait: null,
      match: '브란트',
      background: '일선 부대에서 근무한 장교. 부대의 명예와 장병에 대한 책임을 중시한다.',
      titles: [{ rank: '준장', post: '상륙여단장' }],
      relation: [],
      records: [
        { text: '발렉을 믿고 따르겠다고 했다.', req: [{ nb: '브란트 준장은 발렉을 믿고 따르겠다고 했다.' }] },
        { text: '부하와 시민이 희생되지 않도록 해 달라고 당부했다.', req: [{ nb: '브란트 준장은 부하와 시민이 희생되지 않게 해 달라고 당부했다.' }] },
        { text: '지도자의 책임을 중요하게 여긴다.', req: [{ nb: '브란트 준장은 지도자의 책임을 중요하게 여긴다.' }] },
        { text: '무고한 시민의 희생에 반대한다.', req: [{ nb: '브란트 준장은 무고한 시민의 희생에 반대한다.' }] },
        { text: '부하들의 신뢰를 잃는 것을 우려하고 있다.', req: [{ nb: '브란트 준장은 부하들의 신뢰를 잃는 것을 우려하고 있다.' }] },
        { text: '해병이 감군안 첫 줄에 있다고 했다.', req: ['R2-Q6'] },      // S01-HX-INTEGRATED-01 Q7
        { text: '조건을 다시 말했다. 책임은 발렉이 지고, 시민에게는 총을 겨누지 않는다.', req: ['R2-Q7C'] }] },
    LEHMANN: { id: 'LEHMANN', name: '오토 레만', age: null, origin: '', meta: '', portrait: null,      // S01-HX-INTEGRATED-01 Q7: 예편 해병 장성(역사의 예비역 해병 장성 연결선을 바탕으로 한 창작 인물)
      match: '오토 레만|레만(?=은|이|의|을|를|에게|도|과|와|만|$|[^가-힣])',
      background: '해병 장성으로 있다가 군복을 벗었다. 브란트가 대대장이던 시절의 상관이다.',
      titles: [{ rank: '예편 해병 소장', post: '' }],
      relation: [{ text: '브란트의 옛 상관.' }],
      records: [{ text: '발렉을 찾아와 브란트를 만나 보라고 권했다.', req: ['R2-Q7'] }] },
    ELS: { id: 'ELS', name: '엘스', age: 40, origin: '북부 지방', portrait: null,
      match: '엘스',
      background: '야전 및 참모 보직 경험이 있다.',
      titles: [{ rank: '대령', post: '예비사단 참모장' }],
      relation: [],
      records: [
        { text: '앞에 나서지는 않은채, 필요한 소식을 전해 주겠다고 했다.', req: [{ nb: '엘스 대령은 앞에 나서지는 않되, 필요한 소식은 전해 주겠다고 했다.' }] },
        { text: '아직 명확한 입장을 밝히지 않았다.', req: [{ nb: '엘스 대령은 아직 명확한 입장을 밝히지 않았다.' }] },
        { text: '정부의 감군 정책에 강한 불만을 품고 있다.', req: [{ nb: '엘스 대령은 정부의 감군 정책에 강한 불만을 품고 있다.' }] },
        { text: '사단장에 대한 신의를 중요하게 여긴다.', req: [{ nb: '엘스 대령은 사단장에 대한 신의를 중요하게 여긴다.' }] },
        { text: '당분간 연락을 원하지 않는다는 뜻을 밝혔다.', req: [{ nb: '엘스 대령은 당분간 연락을 원하지 않는다는 뜻을 밝혔다.' }] },
        { text: '다시 연락이 이루어졌다.', req: [{ nb: '엘스 대령과 다시 연락이 이루어졌다.' }] },
        { text: '상관과 부하들에 대한 책임 때문에 깊이 고민하고 있다.', req: [{ nb: '엘스는 상관과 부하들에 대한 책임 때문에 깊이 고민하고 있다.' }] }] },
    WEISS: { id: 'WEISS', name: '바이스', age: 53, origin: '서부 지방', portrait: null,
      match: '바이스',
      background: '오랜 군 경력의 지휘관.',
      titles: [{ rank: '중장', post: '남부야전군 사령관' }],
      relation: [{ text: '발렉의 새 상관.', req: ['B-027'] }],
      records: [] },
    KRAN: { id: 'KRAN', name: '크란', age: 59, origin: '수도 카스텐', portrait: null,
      match: '크란',
      background: '',
      titles: [{ rank: '대장', post: '항쟁 당시 육군참모총장' }, { rank: '대장', post: '전 육군참모총장(퇴역)', req: ['B-015'] }],
      relation: [],
      records: [
        { text: '사의를 밝혔다. 총장의 직무는 당분간 오텐 대장이 대리한다.', req: ['B-007'] },
        { text: '이미 퇴역했다.', req: ['B-015'] }] },
    OTEN: { id: 'OTEN', name: '오텐', age: 56, origin: '서부 지방', portrait: null,
      match: '오텐',
      background: '',
      titles: [{ rank: '육군 대장', post: '' }, { rank: '육군 대장', post: '육군참모총장 직무대리', req: ['B-007'] }, { rank: '육군 대장', post: '합참의장', req: ['B-014'] }],
      relation: [],
      records: [
        { text: '크란 총장이 사의를 밝힌 뒤 총장 직무를 대리하게 되었다.', req: ['B-007'] },
        { text: '장교 16명이 그의 사퇴를 요구하는 권고문에 서명했다.', req: ['B-020'] }] },
    BARN: { id: 'BARN', name: '바른', age: 52, origin: '중부 지방', portrait: null,
      match: '바른(?=\\s*(?:총장|대장|장군|사령관|의장)|이|은|의|을|를|에게|과|와|도|만)',
      background: '',
      titles: [{ rank: '육군 대장', post: '' }, { rank: '육군 대장', post: '육군참모총장', req: ['B-013'] }, { rank: '육군 대장', post: '전 육군참모총장(경질)', req: ['B-029'] }],
      relation: [],
      records: [{ text: '총장에서 경질되었다.', req: ['B-029'] }] },
    KAS: { id: 'KAS', name: '카스', age: 49, origin: '북부 지방', portrait: null,
      match: '카스(?!텐)',
      background: '',
      titles: [{ rank: '중장', post: '수도경비사령관' }],
      relation: [], records: [] },
    DREGER: { id: 'DREGER', name: '드레거', age: 47, origin: '카스텐', portrait: null,
      match: '드레거',
      background: '',
      titles: [{ rank: '', post: '방첩대장' }],        // 계급 미확정 — 임의로 부여하지 않는다
      relation: [], records: [] },
    SEVERIN: { id: 'SEVERIN', name: '세베린', age: 57, origin: '남부 지방', portrait: null,
      match: '세베린',
      background: '',
      titles: [{ rank: '', post: '정치인' }, { rank: '', post: '총리', req: ['B-012'] }],
      relation: [],
      records: [{ text: '내각을 출범시켰다.', req: ['B-012'] }] },
    NOERN: { id: 'NOERN', name: '뇌른', age: 68, origin: '카스텐', portrait: null,
      match: '뇌른',
      background: '',
      titles: [{ rank: '', post: '정치인' }, { rank: '', post: '대통령', req: ['B-011'] }],
      relation: [],
      records: [{ text: '의회에서 대통령으로 선출되었다.', req: ['B-011'] }] },
    HOLT: { id: 'HOLT', name: '홀트', age: 63, origin: '연방', portrait: null,
      match: '홀트',
      background: '',
      titles: [{ rank: '퇴역 대장', post: '연방 고문단' }],
      relation: [],
      records: [{ text: '장교단을 대규모로 정리하면 군의 전력이 약해진다고 공개적으로 밝혔다.', req: ['B-014'] }] },
    PAL: { id: 'PAL', name: '그레고르 팔', age: 42, origin: '넬', portrait: null,
      match: '그레고르 팔|팔 위원장',
      background: '',
      titles: [{ rank: '', post: '부두노조 위원장' }],
      relation: [], records: [] },
    OST: { id: 'OST', name: '니나 오스트', age: 23, origin: '중부 지방', portrait: null,
      match: '니나 오스트|오스트(?= 의장)',
      background: '',
      titles: [{ rank: '', post: '전국학생연합 의장' }],
      relation: [], records: [] },
    /* M4-FB-002·003: 발렉의 가족 인물 링크. 설정은 개발 원장 §16 에서 사용자 승인 완료(리다=아내·군인의 아내로 20년 이상, 에다=딸·수도의 대학생 19세 전후).
     * 나이·출신이 승인되지 않은 항목은 만들지 않는다: meta 는 카드 한 줄(항쟁 당시 나이·출신)을 대신하며 빈 문자열이면 그 줄을 숨긴다.
     * 관계·배경은 첫 등장 장면(G5-F1)에서 이미 공개되는 사실이라 공개 게이트(req)를 두지 않는다. */
    LIDA: { id: 'LIDA', name: '리다', age: null, origin: '', meta: '', portrait: null,
      match: '리다(?![가-힣])|리다(?=는|가|의|를|을|도|에게|한테|와|과|야|만|랑)',
      background: '군인의 아내로 스무 해 넘게 살았다.',
      titles: [{ rank: '', post: '' }],
      relation: [{ text: '발렉의 아내.' }], records: [] },
    EDA: { id: 'EDA', name: '에다', age: null, origin: '', meta: '항쟁 당시 19세 전후', portrait: null,
      match: '에다(?![가-힣])|에다(?=는|가|의|를|을|도|에게|한테|와|과|야|만|랑)',
      background: '수도의 대학생. 외지에서 근무하는 아버지와 편지와 전화로 연락한다.',
      titles: [{ rank: '', post: '' }],
      relation: [{ text: '발렉의 딸.' }], records: [] }
  };
  /* ---------- FB-011: 발렉과의 관계 보강. 승인 원고·공개된 사건에서 확인되는 관계만 쓴다.
   * 근거가 없는 인물은 「개인적인 친분이 확인되지 않았다」로만 설명하고, 미확정 친분·과거 만남은 만들지 않는다. 사건 근거가 있는 줄은 req 로 공개 뒤에만 보인다. ---------- */
  var NOTIE = { text: '발렉과 이전부터 이어 온 개인적인 친분은 확인되지 않았다.' };
  var REL_EXTRA = {
    VALEK: [{ text: '이 이야기의 주인공이다.' }],
    BECK: [{ text: '소른의 동기.' }, NOTIE, { text: '소른과 함께 합참의장 사퇴 권고문 초안을 가지고 발렉을 찾아왔다.', req: ['B-020'] }],
    ROCH: [NOTIE, { text: '발렉이 직접 만나 이야기를 나누었다.', req: ['B-025'] }],
    BRANDT: [NOTIE, { text: '발렉이 직접 만나 이야기를 나누었다.', req: ['B-034'] }],
    ELS: [NOTIE, { text: '발렉의 접촉에 편지로 회신했다.', req: ['B-036'] }],
    WEISS: [NOTIE],
    KRAN: [{ text: '항쟁 당시 발렉이 속한 육군의 참모총장.' }, NOTIE],
    OTEN: [NOTIE, { text: '소른과 베크가 가져온 권고문 초안은 그의 사퇴를 요구하는 내용이었다.', req: ['B-020'] }],
    BARN: [NOTIE, { text: '총장으로서 발렉을 본부 작전참모부장 자리로 불렀다.', req: ['B-013'] }],
    KAS: [NOTIE],
    DREGER: [NOTIE],
    SEVERIN: [NOTIE, { text: '취임 연설에서 정군과 감군을 미루지 않겠다고 밝힌 총리.', req: ['B-012'] }],
    NOERN: [NOTIE],
    HOLT: [NOTIE],
    PAL: [NOTIE],
    OST: [NOTIE]
  };
  Object.keys(REL_EXTRA).forEach(function (id) { CHARACTERS[id].relation = (CHARACTERS[id].relation || []).concat(REL_EXTRA[id]); });
  var ORDER = Object.keys(CHARACTERS);

  /* ---------- FB-012·FB-014: 국가·지명·전문용어 카드. 인물 카드와 같은 모달·같은 공개 게이트(req)를 쓴다.
   * 고유 ID(언어 독립)와 표시 문자열(ko)을 분리한다. 승인 자료에서 확인된 사실만 쓰며, 신규 지리·역사 설정은 만들지 않는다.
   * kind: country | place | term. facts 는 req 를 만족한 뒤에만 보인다. */
  var KIND_LABEL = { ko: { person: '인물', country: '국가', place: '지명', term: '용어' } };
  var REFS = {
    COUNTRY_BELMAR: { id: 'COUNTRY_BELMAR', kind: 'country', ko: {
      name: '벨마르 공화국', match: '벨마르(?: 공화국)?',
      summary: ['이 이야기의 무대가 되는 나라. 부정선거에 맞선 시민의 항쟁으로 구정권이 무너졌다.'],
      facts: [{ text: '개헌으로 정부 형태가 의원내각제로 바뀌었다. 대통령은 의회가 선출하고, 행정은 총리가 맡는다.', req: ['B-008'] }] } },
    PLACE_KASTEN: { id: 'PLACE_KASTEN', kind: 'place', ko: {
      name: '카스텐', match: '카스텐',
      summary: ['벨마르 공화국의 수도.'],
      facts: [] } },
    PLACE_NEL: { id: 'PLACE_NEL', kind: 'place', ko: {
      name: '넬', match: '넬(?![가-힣])|넬(?=에|의|은|는|이|가|을|를|과|와|도|로|만|까지|부터)',
      summary: ['항구도시. 이야기 초반 발렉이 군수기지사령관으로 근무하는 곳이다.', '계엄 기간 경찰의 발포로 시민 열한 명이 목숨을 잃었고, 항쟁이 끝난 뒤에도 희생자들을 향한 애도가 이어지고 있다.'],
      facts: [] } },
    COUNTRY_FEDERATION: { id: 'COUNTRY_FEDERATION', kind: 'country', ko: {
      name: '연방', match: '연방(?![가-힣])|연방(?=의|은|는|이|가|을|를|과|와|도|에|으로|측)',
      summary: ['벨마르 공화국의 외국 후원국.'],
      facts: [{ text: '연방 고문단의 홀트 퇴역 대장이 장교단을 대규모로 정리하면 군의 전력이 약해진다고 공개적으로 밝혔다.', req: ['B-014'] },
              { text: '정부가 감군 계획을 연방과 군부의 반대에 따라 축소하기로 했다는 보도가 나왔다.', req: ['B-033'] }] } },
    TERM_JEONGGUN: { id: 'TERM_JEONGGUN', kind: 'term', ko: {
      name: '정군', match: '정군',
      summary: ['군의 기강을 바로잡고 부적절한 인사와 정치 개입 문제를 정리하는 군 개혁.'],
      facts: [{ text: '세베린 총리가 내각 출범 때 정군과 감군을 미루지 않겠다고 밝혔다.', req: ['B-012'] }] } },
    TERM_GAMGUN: { id: 'TERM_GAMGUN', kind: 'term', ko: {
      name: '감군', match: '감군',
      summary: ['군의 병력과 편제 규모를 축소하는 정책.'],
      facts: [{ text: '국방부가 병력을 크게 줄이는 감군안을 검토하고 있다고 보도되었다.', req: ['B-016'] },
              { text: '정부가 감군 규모를 축소했다.', req: ['B-033'] }] } }
  };
  var REF_ORDER = Object.keys(REFS), LOCALE = 'ko';

  /* ---------- 이름 인식: 성명·약칭을 같은 인물 ID 로 연결. 일반 단어·부분 문자열은 연결하지 않는다 ---------- */
  var PATTERNS = ORDER.map(function (id) { return { id: id, re: new RegExp('(?<![가-힣A-Za-z])(?:' + CHARACTERS[id].match + ')', 'g') }; });
  var REF_PATTERNS = REF_ORDER.map(function (id) { return { id: id, re: new RegExp('(?<![가-힣A-Za-z])(?:' + REFS[id][LOCALE].match + ')', 'g') }; });
  /* 겹치는 일치(성명 vs 약칭)는 더 긴 쪽을 쓴다. 반환: [{ start, end, id }] (겹치지 않음, 시작순) */
  function findMatches(text, withRefs) {
    var all = [];
    PATTERNS.concat(withRefs ? REF_PATTERNS : []).forEach(function (p) {
      p.re.lastIndex = 0; var m;
      while ((m = p.re.exec(text)) !== null) { if (m[0].length === 0) { p.re.lastIndex++; continue; } all.push({ start: m.index, end: m.index + m[0].length, id: p.id }); }
    });
    all.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    var out = [], pos = 0;
    all.forEach(function (m) { if (m.start >= pos) { out.push(m); pos = m.end; } });
    return out;
  }

  /* ---------- 공개 여부 (읽기 전용) ---------- */
  function cardShown(s, id) {
    if (s.read && s.read[id] === true) return true;                            // 정지(AP) 사건: 읽고 닫은 뒤 (같은 사건의 아직 읽지 않은 쪽은 선공개하지 않는다)
    var c = G.COUP_DATA && G.COUP_DATA.cards[id], fd = c ? c.pause === 'FD' : true;
    return fd && (s.feed || []).some(function (f) { return f.card === id; });     // 피드 사건: 피드에 오른 뒤
  }
  function reqOk(s, req) {
    return (req || []).every(function (r) {
      if (typeof r === 'string') return cardShown(s, r);
      if (r.nb) return ((s.notebook && s.notebook.log) || []).some(function (e) { return e.text === r.nb; });
      if (r.tag) return s.tags && s.tags[r.tag[0]] === r.tag[1];
      return false;
    });
  }

  /* ---------- 카드 내용: 지금까지 공개된 것만. s = engine.s ---------- */
  function cardView(id, s) {
    var c = CHARACTERS[id]; if (!c) return null;
    var titles = c.titles.filter(function (t) { return reqOk(s, t.req); });
    var cur = titles[titles.length - 1] || c.titles[0];
    var past = titles.slice(0, -1).map(function (t) { return [t.rank, t.post].filter(Boolean).join(' · '); });
    var relation = (c.relation || []).filter(function (r) { return reqOk(s, r.req); }).map(function (r) { return r.text; });
    var records = (c.records || []).filter(function (r) { return reqOk(s, r.req); }).map(function (r) { return r.text; });
    records = past.map(function (p) { return '이전 직책: ' + p; }).concat(records);      // 과거 보직은 기록으로 남긴다
    var rankPost = [cur.rank, cur.post].filter(Boolean).join(' · ');
    return { id: id, name: c.name, rankPost: rankPost, age: c.age, origin: c.origin, meta: c.meta == null ? null : c.meta, background: c.background || '', intro: c.intro || '', relation: relation, records: records, portrait: c.portrait || null };
  }

  /* 국가·지명·용어 카드 내용: 지금까지 공개된 것만 */
  function refView(id, s) {
    var r = REFS[id]; if (!r) return null;
    var t = r[LOCALE];
    return { id: id, kind: r.kind, kindLabel: KIND_LABEL[LOCALE][r.kind], name: t.name, summary: t.summary.slice(),
             records: (t.facts || []).filter(function (f) { return reqOk(s, f.req); }).map(function (f) { return f.text; }) };
  }
  function kindOf(id) { return CHARACTERS[id] ? 'person' : REFS[id] ? REFS[id].kind : null; }

  G.CoupCharacters = { refs: REFS, refOrder: REF_ORDER, refView: refView, kindOf: kindOf, kindLabel: function (k) { return KIND_LABEL[LOCALE][k]; }, characters: CHARACTERS, order: ORDER, findMatches: findMatches, cardView: cardView, cardShown: cardShown };
})(typeof window !== 'undefined' ? window : globalThis);
