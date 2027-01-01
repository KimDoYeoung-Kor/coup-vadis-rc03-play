# 글꼴 고지 — 시나리오 2 「새벽의 서명」

모두 SIL Open Font License 1.1이다. 원본은 Google Fonts 공식 저장소(github.com/google/fonts, `ofl/`)에서 2026-12-23에 받았다.

| 게임 글꼴 파일 | 쓰는 곳 | 원본 | 저작권 | 예약 이름 | 전문 |
|---|---|---|---|---|---|
| S02Title-ExtraBold | 제목·인물 이름 | Gothic A1 Black | (C) Copyright HanYang I&C Co.,Ltd. All rights reserved. | 없음 | OFL_gothica1.txt |
| S02Headline-Regular | 신문 제목·게임 이름 | Black Han Sans | Copyright 2015 The Black Han Sans Project Authors (https://github.com/zesstype/Black-Han-Sans) | 없음 | OFL_blackhansans.txt |
| S02Book-Regular | 지문 글꼴을 못 읽을 때의 대체 | Song Myung | Copyright 2018 The Song Myung Project Authors | 없음 | OFL_songmyung.txt |
| S02Office-Regular·Medium·Bold | 대사·선택·화면 글자 | IBM Plex Sans KR | Copyright © 2017 IBM Corp. / Copyright 2018 IBM Corp. All rights reserved. | Plex | OFL_ibmplexsanskr.txt |
| S02Typewriter-Regular·Bold | 보고·명령서·날짜 | Nanum Gothic Coding | Copyright © 2009, 2010 NHN Corporation. Font designed by Sandoll Communications Inc. | Nanum 외 | OFL_nanumgothiccoding.txt |
| S02Note-Regular | 수첩 | Gowun Dodum | Copyright 2021 The Gowun Dodum Project Authors (https://github.com/yangheeryu/Gowun-Dodum) | 없음 | OFL_gowundodum.txt |
| S02Letter-Regular | 옛 편지 글씨(지금은 쓰지 않음) | Nanum Brush Script | Copyright © 2010 NHN Corporation. Font designed by Sandoll Communications Inc. | Nanum 외 | OFL_nanumbrushscript.txt |
| S02QGothic-Regular·Bold | 지문·후일담 | Nanum Gothic | Copyright © 2011 NHN Corporation. Font designed by Sandoll Communications Inc. | Nanum 외 | OFL_nanumgothic.txt |
| S02QBatang-Regular·Bold | 신문 본문 | Gowun Batang | Copyright 2021 The Gowun Batang Project Authors (https://github.com/yangheeryu/Gowun-Batang) | 없음 | OFL_gowunbatang.txt |
| S02QMelody-Regular | 편지 | Hi Melody | Copyright (c) YoonDesign Inc. All Rights Reserved. | 전문 참고 | OFL_himelody.txt |

- 바꾼 것(Modified Version): 게임에 쓰는 글자와 완성형 한글 2,350자만 남기고, WOFF2로 바꾸고, 글꼴 이름을 바꿨다. 글자 모양은 그대로다. 예약 이름은 쓰지 않는다.
- 조건: 게임에 묶어 유료로 배포할 수 있다. 글꼴만 따로 팔 수 없다. 배포할 때 이 파일과 `OFL_*.txt`를 함께 둔다.
- 화면 크레딧은 의무가 아니지만 S02 음향 창의 「음원·서체 출처·권리」에 적었다.
- 근거: https://openfontlicense.org/open-font-license-official-text/ (조건 1~5), https://openfontlicense.org/ofl-faq/ (1.4, 1.20, 2.2, 2.6, 3.1)
- 만드는 도구: `tools/s02_font_build.py`
- 하르트의 서명은 글꼴이 아니다. `tools/s02_sign_data.py`에 적은 펜 획으로 직접 그렸다.

원본 SHA256

```
6398ff5c6923c74cb453390892dcb982ec0a6c43b35da8590a8f32702d8c079d *gothica1/GothicA1-Black.ttf
31960809284026681774a8e52dc19ebcad26cf69b0ad9d560f288296fbb52739 *blackhansans/BlackHanSans-Regular.ttf
7f90ab20250911560212cc5819c7b205f9c6644bb96b65095d89fcae096bbf58 *songmyung/SongMyung-Regular.ttf
53750379270312368cf7641901f43a98dd892e3d9d5798cf25cdc245c85c71c0 *ibmplexsanskr/IBMPlexSansKR-Regular.ttf
4a7130f56ce50bf10f9d383f624e50bad2c80bebc63e51f4269ece2c7d919166 *ibmplexsanskr/IBMPlexSansKR-Medium.ttf
9d82a8be5330f6d7b53121262867b402baca672eb69b852928f06d185d357f7d *ibmplexsanskr/IBMPlexSansKR-Bold.ttf
a3939976d382ec93c640c834380e56432523b38cce42e0f49514031f0236f026 *nanumgothiccoding/NanumGothicCoding-Regular.ttf
ac50d9e1a0ab656514ae0a514cb05b843127124ec755b6048d6a5c07a201d8f3 *nanumgothiccoding/NanumGothicCoding-Bold.ttf
a6e457933227483a11758fd0947bc74422a106d46f0bf057fdaa5af94a30067d *gowundodum/GowunDodum-Regular.ttf
27ceaf578c96f594cdf07fe0181b251790acbb746a164e45c1f6473f89911a31 *nanumbrushscript/NanumBrushScript-Regular.ttf
76f45ef4a6bcff344c837c95a7dcc26e017e38b5846d5ae0cdcb5b86be2e2d31 *nanumgothic/NanumGothic-Regular.ttf
f96298f9fb18e364d2370f4c3ce948ac67a2b61af992d7234bc15c42b033c674 *nanumgothic/NanumGothic-Bold.ttf
466c593e7147412e748af4856d5ad14709b5a860bdf62b9c2546f2c5874e9849 *gowunbatang/GowunBatang-Regular.ttf
dbfcaa646e5831e7478524924f02906f550285a5050699b4e38c9950b3ec4b94 *gowunbatang/GowunBatang-Bold.ttf
360d2c0a880918aa48328d1d9219f5390788d09a1c9353e12b471de018673ae6 *himelody/HiMelody-Regular.ttf
```
