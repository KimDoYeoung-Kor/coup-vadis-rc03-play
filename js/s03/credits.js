/* 쿠를 하자! S03 — 여섯 시간의 서명 · 크레딧 메타데이터 */
(function (G) {
  G.COUP_S03_CREDITS = {
    title: '쿠오바디스 — 여섯 시간의 서명',
    subtitle: '벨마르 공화국 3부작 · Scenario 03',
    notice: '본 작품은 실제 역사적 사실과 직접적인 관계가 없는 창작물로, 등장인물과 사건 및 배경은 허구로 구성하고 각색하였습니다.',
    fonts: {      // 시작 화면의 「서체 출처·권리」 창(js/s03/skin.js). 고지 원문: art/fonts/s03/FONT_NOTICE_S03.md
      title: '서체 출처·권리',
      lines: [
        '아래 서체는 모두 SIL Open Font License 1.1에 따라 썼습니다. 게임에 쓰는 글자만 남기고 파일 이름을 바꾸었습니다.',
        '본문과 지문: Gowun Batang — Copyright 2021 The Gowun Batang Project Authors',
        '제목과 화면 글자: IBM Plex Sans KR — Copyright 2017, 2018 IBM Corp.',
        '빅토르 노박의 서명은 이 게임을 위해 새로 그렸습니다.',
        '저작권 고지와 라이선스 전문은 게임 폴더의 art/fonts/s03 에 있습니다. https://openfontlicense.org'
      ]
    }
  };
  // 소리 창이 켜지는 판에서는 같은 고지를 「음원 출처·권리」 창에도 싣는다
  var M = G.S01_AUDIO_MANIFEST;
  if (M && M.credits) M.credits.sections.push({ title: '서체', lines: G.COUP_S03_CREDITS.fonts.lines.slice() });
})(typeof window !== 'undefined' ? window : globalThis);
