/* 쿠를 하자! S03 — 여섯 시간의 서명 · 인물 사전 (S01/S02 중복 0건, GENERAL F08 준수). */
(function (G) {
  var LIST = [
    { id: 'NOVAK', name: '빅토르 노박', speaker: '노박', role: '벨마르 대통령', note: '검사 출신. 헌법의 비상조항으로 의회와의 교착을 단번에 풀려 한다.' },
    { id: 'KOVAC', name: '마렉 코바치', speaker: '코바치', role: '국방장관', note: '대통령과 같은 학교를 나온 최측근. 서류 가방에서 대통령의 구상을 실행에 옮길 문건을 꺼낸다.' },
    { id: 'BROZ', name: '다비드 브로즈', speaker: '브로즈', role: '군 정보보안사령관', note: '명단을 안주머니에 넣는 정보 책임자.' },
    { id: 'JANSEN', name: '토마시 얀센', speaker: '얀센', role: '특전사령관', note: '부하들이 시민과 충돌하지 않기를 바라는 현장 지휘관.' },
    { id: 'GAL', name: '페트르 갈', speaker: '갈', role: '수도경비사령관', note: '지시가 모호할수록 수첩에 시각부터 적는다. 법이 허용하는 선을 가늠하는 중이다.' },
    { id: 'HRUBY', name: '밀란 흐루비', speaker: '흐루비', role: '의회 의장', note: '안경을 고쳐 쓰며 헌법 절차대로 본회의를 열려는 의회 수장.' },
    { id: 'CLARA', name: '클라라 노박', speaker: '클라라', role: '대통령의 아내', note: '관저의 뉴스 화면을 끝까지 지켜보면서도 표정이 흔들리지 않는다. 위기가 깊어질수록 물러서기보다 밀어붙이는 쪽을 택한다.' },
    { id: 'YANA', name: '야나 베버', speaker: '야나', role: '온라인 방송 기자', note: '생중계가 끊길까 봐 현장에 도착하면 스마트폰 배터리부터 확인한다.' },
    { id: 'LUKAS', name: '루카시', speaker: '루카시', role: '특전사 신임 중위', note: '어머니에게 보내는 짧은 문자에 자신이 본 현장을 담는다.' }
  ];
  var byId = {}, bySpeaker = {};
  LIST.forEach(function (c) { byId[c.id] = c; bySpeaker[c.speaker] = c; });
  G.CoupS03Characters = {
    characters: byId,
    findMatches: function (text) {
      var matches = [];
      LIST.forEach(function (c) {
        var re = new RegExp('(?<![가-힣A-Za-z])(?:' + c.name + '|' + c.speaker + (c.speaker === '갈' ? '(?=(?: 장군| 사령관|[은이가의,\\.])|$)' : '') + ')', 'g'), m;
        while ((m = re.exec(text))) matches.push({ start: m.index, end: re.lastIndex, id: c.id });
      });
      var end = 0;
      return matches.sort(function (a, b) { return a.start - b.start || b.end - a.end; }).filter(function (m) {
        if (m.start < end) return false;
        end = m.end;
        return true;
      });
    },
    kindOf: function (id) { return byId[id] ? 'person' : null; },
    kindLabel: function () { return '인물'; },
    cardView: function (id, s) {
      var c = byId[id];
      var role = c && s && s.tags && s.tags.K_PERSONNEL === 'CAREER' && (id === 'KOVAC' || id === 'BROZ') ? '관저 참모' : c && c.role;
      return c ? { id: id, name: c.name, rankPost: role, background: c.note, portrait: c.portrait, meta: '', relation: [], records: [] } : null;
    },
    list: function () { return LIST.slice(); },
    get: function (id) { return byId[id] || bySpeaker[id] || null; },
    bySpeaker: function (name) { return bySpeaker[name] || null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
