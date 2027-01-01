/* 쿠를 하자! S02 — 크레딧에 서체를 더하고 글꼴을 미리 읽는다(표시 전용, s02.html 만 읽는다). 고지 원문: art/fonts/s02/FONT_NOTICE_S02.md */
(function (G) {
  var M = G.S01_AUDIO_MANIFEST, C = M && M.credits; if (!C) return;
  C.sections.push({
    title: '서체',
    lines: [
      '아래 서체는 모두 SIL Open Font License 1.1에 따라 썼습니다. 게임에 쓰는 글자만 남기고 파일 이름을 바꾸었습니다.',
      '제목: Gothic A1 — (C) Copyright HanYang I&C Co., Ltd.',
      '신문 제목: Black Han Sans — Copyright 2015 The Black Han Sans Project Authors',
      '지문: Nanum Gothic — Copyright 2011 NHN Corporation. Sandoll Communications Inc. 디자인',
      '신문 본문: Gowun Batang — Copyright 2021 The Gowun Batang Project Authors',
      '예비 명조: Song Myung — Copyright 2018 The Song Myung Project Authors',
      '대사와 화면 글자: IBM Plex Sans KR — Copyright 2017, 2018 IBM Corp.',
      '보고서와 명령서: Nanum Gothic Coding — Copyright 2009, 2010 NHN Corporation. Sandoll Communications Inc. 디자인',
      '수첩: Gowun Dodum — Copyright 2021 The Gowun Dodum Project Authors',
      '편지: Hi Melody — Copyright YoonDesign Inc.',
      '루카스 하르트의 서명은 이 게임을 위해 새로 그렸습니다.',
      '저작권 고지와 라이선스 전문은 게임 폴더의 art/fonts/s02 에 있습니다.'
    ],
    link: 'https://openfontlicense.org'
  });
  var NAME = '음원·서체 출처·권리', D = G.document; if (!D) return;
  function rename() { [].forEach.call(D.querySelectorAll('.s01snd-foot .s01snd-link, .s01snd-credits .s01snd-title'), function (e) { if (/^음원 출처/.test(e.textContent)) e.textContent = NAME; }); }
  if (D.fonts && D.fonts.load) ['400 1em "S02Q Melody"', '400 1em "S02Q Batang"', '400 1em "S02 Note"', '400 1em "S02 Typewriter"', '700 1em "S02 Typewriter"', '400 1em "S02Q Gothic"'].forEach(function (f) { D.fonts.load(f, '가'); });      // 처음 펼칠 때 글씨가 바뀌어 보이지 않게 미리 읽는다
  D.addEventListener('DOMContentLoaded', rename);
  D.addEventListener('click', function () { setTimeout(rename, 0); }, true);
})(window);
