/* 쿠를 하자! S02 — 인물·용어 카드. 표시 전용. 인터페이스는 js/characters.js 와 같다.
 * 직책·관계·기록은 그 장면을 읽고 닫은 뒤에만 보인다(req: 카드 ID, 또는 { tag: [태그, 값] }). */
(function (G) {
  var C = {
    HART: { name: '루카스 하르트', match: '루카스 하르트|하르트', background: '전방에서 소대장으로 전쟁을 겪었고, 남의 말을 듣는 자리에서 별을 달았다. 질문에는 질문으로 답하고, 읽은 종이는 두 번 접는다.',
      titles: [{ rank: '육군 소장', post: '보안사령관' }, { rank: '육군 소장', post: '보안사령관 겸 합동수사본부장', req: ['C-205'] }] },
    KELLER: { name: '프란츠 켈러', match: '프란츠 켈러|켈러', background: '하르트의 사관학교 동기. 전방의 사단을 맡고 있다. 어려운 말은 한 박자 늦게 대답한다.', titles: [{ rank: '육군 소장', post: '전방 사단장' }],
      relation: [{ text: '사진 속에서 혼자 눈을 감고 있는 사람.', req: ['C-106'] }] },
    KROLL: { name: '디터 크롤', match: '디터 크롤|크롤', background: '하르트의 일을 맡아 하는 사람. 문서를 뒤집어서 내민다.', titles: [{ rank: '육군 대령', post: '보안사' }], relation: [{ text: '하르트가 시키지 않은 일도 미리 해 둔다.', req: ['C-305'] }] },
    HANNA: { name: '한나', match: '한나', background: '하르트의 아내. 묻고 나서 하던 일을 계속한다.', titles: [{ rank: '', post: '' }] },
    LINDEN: { name: '요제프 린덴', match: '요제프 린덴|린덴', background: '상대가 말을 마칠 때까지 기다리는 사람. 군은 막사에 있어야 한다고 믿는다.', titles: [{ rank: '육군 대장', post: '육군참모총장' }, { rank: '육군 대장', post: '육군참모총장 겸 계엄사령관', req: ['C-205'] }],
      relation: [{ text: '하르트의 상관. 원수가 숨진 밤 가까운 곳에 있었다.', req: ['C-206'] }] },
    KOBAL: { name: '마르틴 코발', match: '마르틴 코발|코발', background: '의자에 앉지 않는 장군. 명령은 명령으로 통해야 한다고 믿는다.', titles: [{ rank: '육군 소장', post: '수도경비사령관' }], relation: [{ text: '자기 장교들이 누구와 저녁을 먹는지 알고 있다.', req: ['C-313'] }] },
    BELCHER: { name: '파울 벨처', match: '파울 벨처|벨처', background: '부하를 성 없이 이름으로 부르는 장군.', titles: [{ rank: '육군 소장', post: '특전사령관' }] },
    LOREN: { name: '미카 로렌', match: '미카 로렌|로렌', background: '벨처의 부관. 어디에서나 문 쪽에 선다.', titles: [{ rank: '육군 소령', post: '특전사령관 부관' }], relation: [{ text: '생도 때 하르트에게 배웠다.', req: ['C-215'] }] },
    PELLNER: { name: '아우구스트 펠너', match: '아우구스트 펠너|펠너', background: '날짜와 시각을 손수 적는 사람. 자기 이름이 남의 일에 쓰이는 것을 싫어한다.', titles: [{ rank: '', post: '총리' }, { rank: '', post: '총리, 대통령의 일을 대신함', req: ['C-204'] }, { rank: '', post: '대통령', req: ['C-310'] }] },
    MANZ: { name: '테오 만츠', match: '테오 만츠|만츠', background: '어려운 질문 앞에서 자리를 뜨는 사람. 아무도 다치지 않는 길이 있다고 믿는다.', titles: [{ rank: '', post: '국방장관' }] },
    BINDT: { name: '오스카 빈트', match: '오스카 빈트|빈트', background: '전쟁 이야기를 피가 없는 대목에서 끝내는 장군.', titles: [{ rank: '육군 중장', post: '육군참모차장' }] },
    NINA: { name: '니나 오스트', speaker: '니나', match: '니나 오스트|니나', background: '잡지 편집자. 지워진 자리의 글자 수를 센다. 열여덟 해 전에는 학생연합 의장이었다.', titles: [{ rank: '', post: '잡지 편집자' }] },
    EMIL: { name: '에밀', match: '에밀', background: '제대하면 기차를 타고 바다를 보러 가려는 병장. 누나에게 편지를 쓴다.', titles: [{ rank: '병장', post: '국방부 초병' }] }
  };
  var R = {
    VELMAR: { kind: 'country', name: '벨마르', match: '벨마르', summary: ['공화국. 한 사람이 열여덟 해 동안 다스리고 있다.'] },
    KARSTEN: { kind: 'place', name: '카스텐', match: '카스텐', summary: ['벨마르의 수도. 큰 강이 가운데로 흐르고, 다리를 막으면 도시가 둘로 나뉜다.'] },
    FEDERATION: { kind: 'country', name: '연방', match: '연방(?![가-힣])|연방(?=의|은|는|이|가|을|를|과|와|도|에|으로|측)', summary: ['벨마르를 돕는 큰 나라. 군대도 보내 두었다.'] },
    BOANSA: { kind: 'term', name: '보안사', match: '보안사(?!령)', summary: ['군 안의 말을 듣고 적는 부대. 하르트가 맡고 있다.'] },
    CLASS: { kind: 'term', name: '명부', match: '명부', summary: ['금고 안쪽에 두 번 접혀 있는 종이. 켈러도 하르트도 그것을 이름으로 부르지 않는다.'] }
  };
  var LABEL = { person: '인물', country: '국가', place: '지명', term: '용어' };
  var ORDER = Object.keys(C), RORDER = Object.keys(R);
  ORDER.forEach(function (id) { C[id].id = id; C[id].portrait = null; });
  RORDER.forEach(function (id) { R[id].id = id; });
  function pat(o) { return function (id) { return { id: id, re: new RegExp('(?<![가-힣A-Za-z])(?:' + o[id].match + ')', 'g') }; }; }
  var P = ORDER.map(pat(C)), PR = RORDER.map(pat(R));
  function findMatches(text, withRefs) {
    var all = [], out = [], pos = 0;
    P.concat(withRefs ? PR : []).forEach(function (p) { var m; p.re.lastIndex = 0; while ((m = p.re.exec(text)) !== null) all.push({ start: m.index, end: m.index + m[0].length, id: p.id }); });
    all.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    all.forEach(function (m) { if (m.start >= pos) { out.push(m); pos = m.end; } });
    return out;
  }
  function cardShown(s, id) { return !!(s.read && s.read[id] === true); }
  function ok(s, req) { return (req || []).every(function (r) { return typeof r === 'string' ? cardShown(s, r) : r.tag ? s.tags[r.tag[0]] === r.tag[1] : false; }); }
  function texts(list, s) { return (list || []).filter(function (x) { return ok(s, x.req); }).map(function (x) { return x.text; }); }
  function cardView(id, s) {
    var c = C[id]; if (!c) return null;
    var t = c.titles.filter(function (x) { return ok(s, x.req); }), cur = t[t.length - 1] || c.titles[0], line = function (x) { return [x.rank, x.post].filter(Boolean).join(' · '); };
    return { id: id, name: c.name, rankPost: line(cur), meta: '', background: c.background, intro: '', relation: texts(c.relation, s), portrait: c.portrait || null,
      records: t.slice(0, -1).map(line).filter(Boolean).map(function (p) { return '이전 직책: ' + p; }).concat(texts(c.records, s)) };
  }
  G.CoupS02Characters = { refs: R, refOrder: RORDER, characters: C, order: ORDER, findMatches: findMatches, cardView: cardView, cardShown: cardShown,
    kindOf: function (id) { return C[id] ? 'person' : R[id] ? R[id].kind : null; }, kindLabel: function (k) { return LABEL[k]; },
    refView: function (id) { var r = R[id]; return r ? { id: id, kind: r.kind, kindLabel: LABEL[r.kind], name: r.name, summary: r.summary.slice(), records: [] } : null; } };
})(typeof window !== 'undefined' ? window : globalThis);
