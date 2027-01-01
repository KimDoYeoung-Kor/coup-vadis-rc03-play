# 글꼴 고지 — 시나리오 3 「여섯 시간의 서명」

모두 SIL Open Font License 1.1이다. 원본은 Google Fonts 공식 저장소(github.com/google/fonts, `ofl/`)에서 받았다.

| 게임 글꼴 파일 | 쓰는 곳 | 원본 | 저작권 | 예약 이름 | 전문 |
|---|---|---|---|---|---|
| S03Text-Regular·Bold | 지문·대사·신문 본문 | Gowun Batang | Copyright 2021 The Gowun Batang Project Authors (https://github.com/yangheeryu/Gowun-Batang) | 없음 | OFL_gowunbatang.txt |
| S03Screen-Regular·Medium·Bold | 제목·선택·화면 글자·숫자 | IBM Plex Sans KR | Copyright © 2017 IBM Corp. / Copyright 2018 IBM Corp. All rights reserved. | Plex | OFL_ibmplexsanskr.txt |

- 바꾼 것(Modified Version): 게임에 쓰는 글자와 완성형 한글 2,350자만 남기고, WOFF2로 바꾸고, 힌팅을 빼고, 글꼴 이름을 바꿨다. 글자 모양은 그대로다. 예약 이름은 쓰지 않는다.
- 조건: 게임에 묶어 유료로 배포할 수 있다. 글꼴만 따로 팔 수 없다. 배포할 때 이 파일과 `OFL_*.txt`를 함께 둔다.
- 화면 크레딧은 의무가 아니지만 S03 시작 화면의 「서체 출처·권리」에 적었다.
- 만드는 도구: `tools/s03_font_build.py`
- 노박의 서명은 글꼴이 아니다. `tools/s03_sign_data.py`에 적은 펜 획으로 직접 그렸다.
- 화면의 아이콘과 도시 그림도 직접 그렸다(`js/s03/skin.js`, `tools/s03_city_build.py`). 외부 아이콘·그림은 쓰지 않았다.

원본 SHA256

```
466c593e7147412e748af4856d5ad14709b5a860bdf62b9c2546f2c5874e9849 *gowunbatang/GowunBatang-Regular.ttf
dbfcaa646e5831e7478524924f02906f550285a5050699b4e38c9950b3ec4b94 *gowunbatang/GowunBatang-Bold.ttf
53750379270312368cf7641901f43a98dd892e3d9d5798cf25cdc245c85c71c0 *ibmplexsanskr/IBMPlexSansKR-Regular.ttf
4a7130f56ce50bf10f9d383f624e50bad2c80bebc63e51f4269ece2c7d919166 *ibmplexsanskr/IBMPlexSansKR-Medium.ttf
9d82a8be5330f6d7b53121262867b402baca672eb69b852928f06d185d357f7d *ibmplexsanskr/IBMPlexSansKR-Bold.ttf
```
