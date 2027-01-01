/* 생성: sound_manifest.py(R0) + sound_build_r1.py(R1) — manifest.json 과 같은 내용(file:// 실행용) */
window.S01_AUDIO_MANIFEST = {
 "id": "S01-SOUND-01",
 "revision": "R2",
 "generated": "2026-12-21T18:10:48+09:00",
 "base": "audio/",
 "settingsKey": "coup_s01_audio_settings_v1",
 "format": {
  "sfx": "MP3 112k CBR mono 44.1k, peak -5 dBFS, TP<=-1 dBTP, pre-roll<=3 ms",
  "amb": "MP3 128k CBR stereo 44.1k, -25 LUFS body, TP<=-3 dBTP, loop body + 3 s tail (baked equal-power fades)",
  "bgm": "MP3 160k CBR stereo 44.1k, -17 LUFS body, TP<=-1 dBTP, loop body + 3 s tail (baked equal-power fades)"
 },
 "rightsSummary": {
  "varco": {
   "source": "VARCO Sound (NC AI) 생성",
   "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
   "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
   "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
   "basis": [
    {
     "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
     "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
     "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
     "checked": "2026-12-21"
    },
    {
     "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
     "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
     "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
     "checked": "2026-12-21"
    },
    {
     "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
     "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
     "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
     "checked": "2026-12-21"
    }
   ],
   "commercial": true,
   "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
   "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
   "attributionRequired": false,
   "attributionText": "",
   "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
   "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
  },
  "external": "없음 — 외부 음원(CC 포함) 0종 채택"
 },
 "credits": {
  "sections": [
   {
    "title": "음향 제작",
    "lines": [
     "효과음·환경음·배경음악 39종은 모두 NC AI의 VARCO Sound로 생성했습니다. 상업적 이용이 가능한 유료 MAX 플랜 라이선스를 썼습니다.",
     "생성한 소리를 자르고, 겹치고, 음량을 맞추고, 반복 구간을 이어 MP3로 바꾸는 작업은 「쿠오바디스」 제작진이 했습니다."
    ],
    "link": "https://sound.varco.ai"
   },
   {
    "title": "생성형 AI 음향 안내",
    "lines": [
     "이 게임의 음향은 생성형 AI로 만들었습니다. 실제 인물의 목소리, 실제 방송, 실제 군가나 민요는 쓰지 않았습니다."
    ]
   },
   {
    "title": "외부 음원",
    "lines": [
     "외부 음원(크리에이티브 커먼즈 등)은 쓰지 않았습니다. 출처 표기 의무가 있는 음원이 없습니다."
    ]
   },
   {
    "title": "표기 의무",
    "lines": [
     "VARCO Sound 이용약관과 요금제 안내에는 출처 표기 의무가 없습니다(2026-12-21 확인). 이 고지는 자발적입니다."
    ]
   }
  ]
 },
 "assets": {
  "UI_CLICK_PAPER": {
   "name": "버튼 누르기·확인",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.7,
   "trigger": "일반 버튼·「확인」·일반 선택지",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_click_paper_1.mp3",
    "sfx/ui_click_paper_2.mp3",
    "sfx/ui_click_paper_3.mp3",
    "sfx/ui_click_paper_4.mp3"
   ],
   "variants": 4,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_click_paper_1.mp3",
     "dur": 0.087,
     "sp": -5.6,
     "tp": -5.1,
     "sha256": "760ef76347461ff82b3631d69fc0af9faca9e854c49dfdf680d8ed5d47795530",
     "bytes": 2193,
     "src": "raw/UI_CLICK_PAPER/B_01_5.wav",
     "src_take": 4,
     "src_range": [
      6.607,
      6.695
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/ui_click_paper_2.mp3",
     "dur": 0.083,
     "sp": -5.3,
     "tp": -5.3,
     "sha256": "72b9bdae94af590300ad3c68db9507d47cd3596cfc45eda1205d793dfc152fb2",
     "bytes": 2193,
     "src": "raw/UI_CLICK_PAPER/V_02_2.wav",
     "src_take": 1,
     "src_range": [
      1.742,
      1.825
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/ui_click_paper_3.mp3",
     "dur": 0.103,
     "sp": -5.6,
     "tp": -5.6,
     "sha256": "b2aa3bcfcae18afaf8767a8a61e22bee2ce2b6ba82eb9212ac1a9e083af50f59",
     "bytes": 2193,
     "src": "raw/UI_CLICK_PAPER/V_02_5.wav",
     "src_take": 3,
     "src_range": [
      5.327,
      5.43
     ],
     "preroll_ms": 0.06
    },
    {
     "file": "sfx/ui_click_paper_4.mp3",
     "dur": 0.108,
     "sp": -4.6,
     "tp": -4.6,
     "sha256": "b8d3ec15aeb9f3570dd23dc78cd2977931e20dc2eff5dfaa95a5f81860c07eec",
     "bytes": 2559,
     "src": "raw/UI_CLICK_PAPER/V_02_1.wav",
     "src_take": 4,
     "src_range": [
      6.607,
      6.715
     ],
     "preroll_ms": 0.15
    }
   ],
   "generation": [
    {
     "local": "raw/UI_CLICK_PAPER/B_01_5.wav",
     "fileId": "8c83a2ab-0b74-4db4-92f0-bf810ffc3b92",
     "tool": "varco_text_to_sound",
     "prompt": "Single short tap of a stiff paper index card pressed onto a wooden desk, one dry papery tick with a soft low wooden knock, very short, close microphone, silent room, no beep, no reverb",
     "varcoPrompt": "Single tap of a stiff paper index card on a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:01:39+0900",
     "rawSha256": "a9cb647f73dfb2fd9e816bfa1075b2207ca933e0e302815e8a8565414828f475"
    },
    {
     "local": "raw/UI_CLICK_PAPER/V_02_2.wav",
     "fileId": "f80b2f09-686c-4edf-929a-09d62d6d10d4",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "8c83a2ab-0b74-4db4-92f0-bf810ffc3b92",
     "taskId": null,
     "generatedAt": "2026-12-21T11:19:02+0900",
     "rawSha256": "23558792fb1a555e9257a615ac4f224676c672b9121d234daa5eaa1638d0ba33"
    },
    {
     "local": "raw/UI_CLICK_PAPER/V_02_5.wav",
     "fileId": "505403ed-32f8-4ce4-b214-9e17bf114c42",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "8c83a2ab-0b74-4db4-92f0-bf810ffc3b92",
     "taskId": null,
     "generatedAt": "2026-12-21T11:19:02+0900",
     "rawSha256": "5e5041bfdf031de439a4bdf4e6ea37778c91dca8d0d703348c63597596d666ef"
    },
    {
     "local": "raw/UI_CLICK_PAPER/V_02_1.wav",
     "fileId": "a9721ed8-c8fe-45e3-a32f-0b0fae10880d",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "8c83a2ab-0b74-4db4-92f0-bf810ffc3b92",
     "taskId": null,
     "generatedAt": "2026-12-21T11:19:02+0900",
     "rawSha256": "c94cfbc2a2af4a385660843414cb9527c257771df9223f025bc3c75134732773"
    }
   ],
   "selectionNote": "기준 B_01_5#4 + Variation(strength 0.5) 3종"
  },
  "UI_CONFIRM_DECISION": {
   "name": "중요 선택·서류 확정",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.8,
   "trigger": "재확인 「이대로」·결행 선언·서명·확인창 확인·시작",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_confirm_decision_1.mp3",
    "sfx/ui_confirm_decision_2.mp3",
    "sfx/ui_confirm_decision_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_confirm_decision_1.mp3",
     "dur": 0.298,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "c0996263bc2b38e9bf26e0ad43d5b64509f27ecec64b936378cf3e8307f594f7",
     "bytes": 5119,
     "src": "raw/UI_CONFIRM_DECISION/A_00_2.wav",
     "src_take": 2,
     "src_range": [
      0.687,
      0.985
     ],
     "preroll_ms": 0.0
    },
    {
     "file": "sfx/ui_confirm_decision_2.mp3",
     "dur": 0.303,
     "sp": -5.4,
     "tp": -5.4,
     "sha256": "6f7a9502cee8c817ea770fe323000e42744f7aefa1018810469aa7b8c1aea545",
     "bytes": 5119,
     "src": "raw/UI_CONFIRM_DECISION/V_02_3.wav",
     "src_take": 2,
     "src_range": [
      0.687,
      0.99
     ],
     "preroll_ms": 0.17
    },
    {
     "file": "sfx/ui_confirm_decision_3.mp3",
     "dur": 0.298,
     "sp": -5.3,
     "tp": -5.2,
     "sha256": "9a19db030a7a76dcaad64001f3edcd18fd83bff41d015d03b50b7e1b48f2021b",
     "bytes": 5119,
     "src": "raw/UI_CONFIRM_DECISION/V_02_1.wav",
     "src_take": 2,
     "src_range": [
      0.687,
      0.985
     ],
     "preroll_ms": 0.0
    }
   ],
   "generation": [
    {
     "local": "raw/UI_CONFIRM_DECISION/A_00_2.wav",
     "fileId": "234b4900-e005-4814-a111-9da79ecc69ca",
     "tool": "varco_text_to_sound",
     "prompt": "Tactile sound of placing a heavy manila paper folder flat and firmly pressing a cardstock sheet on an oak desk, authoritative soft paper thump with a faint crease, dry close-mic studio recording, vintage archival feel",
     "varcoPrompt": "Sound of a heavy folder being placed on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:01:55+0900",
     "rawSha256": "6ae6da1cf60559022fde4dc76f93de1383ccb0c8fbf88d83075e62a9f231ef6f"
    },
    {
     "local": "raw/UI_CONFIRM_DECISION/V_02_3.wav",
     "fileId": "3033ff5b-f8a7-47f3-8340-7491651a6874",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "234b4900-e005-4814-a111-9da79ecc69ca",
     "taskId": null,
     "generatedAt": "2026-12-21T11:18:46+0900",
     "rawSha256": "b56eedddd3efae47a3c4f1b4e5e2d83dec5aa3417f8b4b4f9fffbeddcb5d56fa"
    },
    {
     "local": "raw/UI_CONFIRM_DECISION/V_02_1.wav",
     "fileId": "9254a366-fbac-44fb-8a71-48a1737bfd59",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "234b4900-e005-4814-a111-9da79ecc69ca",
     "taskId": null,
     "generatedAt": "2026-12-21T11:18:46+0900",
     "rawSha256": "e37627b87c6003b6a2d05351e9ccc89327edf0a126885f9e50514e6813f97507"
    }
   ],
   "selectionNote": "기준 A_00_2#2 + VARCO Variation(strength 0.6) 2종"
  },
  "UI_CANCEL_PAPER": {
   "name": "뒤로·닫기·취소",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.6,
   "trigger": "오버레이 닫기·되돌아가기·취소·Esc 닫힘",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_cancel_paper_1.mp3",
    "sfx/ui_cancel_paper_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_cancel_paper_1.mp3",
     "dur": 0.298,
     "sp": -5.5,
     "tp": -5.4,
     "sha256": "86f0730d2492f39056e25bc56743eec2fd0af6f1901822a02520d4ca327116e6",
     "bytes": 5119,
     "src": "raw/UI_CANCEL_PAPER/C_02_5.wav",
     "src_take": 2,
     "src_range": [
      1.657,
      1.955
     ],
     "preroll_ms": 0.06
    },
    {
     "file": "sfx/ui_cancel_paper_2.mp3",
     "dur": 0.308,
     "sp": -5.0,
     "tp": -4.7,
     "sha256": "035ee591670398f5ed5d37cfd0b4e18ea8c4e7ec451dc587b4a26b91893e0e46",
     "bytes": 5119,
     "src": "raw/UI_CANCEL_PAPER/V_04_2.wav",
     "src_take": 1,
     "src_range": [
      1.637,
      1.945
     ],
     "preroll_ms": 0.29
    }
   ],
   "generation": [
    {
     "local": "raw/UI_CANCEL_PAPER/C_02_5.wav",
     "fileId": "575f553f-bdc8-4879-a782-356dc6853128",
     "tool": "varco_text_to_sound",
     "prompt": "A single sheet of heavy paper briefly slid backwards a few centimeters on a wooden desk, one soft short papery swish lasting a quarter second, dry close microphone, silent room, no reverb",
     "varcoPrompt": "Soft sound of heavy paper sliding on a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:13:24+0900",
     "rawSha256": "3ec0d6c06fc2e86372ee14ff856acfb377a6caabd377161038cf1e425993fceb"
    },
    {
     "local": "raw/UI_CANCEL_PAPER/V_04_2.wav",
     "fileId": "4ba48364-8eea-479e-99ae-ed966a02af39",
     "tool": "varco_variation",
     "prompt": null,
     "varcoPrompt": null,
     "sourceFileId": "575f553f-bdc8-4879-a782-356dc6853128",
     "taskId": null,
     "generatedAt": "2026-12-21T11:18:54+0900",
     "rawSha256": "030afcd85bfc5e0d17866f166ef9d20867b552737a5e7bdbfff5d92dfd4e5629"
    }
   ],
   "selectionNote": "기준 C_02_5#2 + Variation 1종"
  },
  "UI_TAB_SWITCH": {
   "name": "색인 탭·패널 전환",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.65,
   "trigger": "세력기반/정치환경/조직역량 패널 접기·펴기, 음향 기본값 복원",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_tab_switch_1.mp3",
    "sfx/ui_tab_switch_2.mp3",
    "sfx/ui_tab_switch_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_tab_switch_1.mp3",
     "dur": 0.181,
     "sp": -4.7,
     "tp": -4.4,
     "sha256": "77653b9412f57c34ddadad31f7c71979e71efd646486480519d7ed6ba8b82805",
     "bytes": 3290,
     "src": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "src_take": 1,
     "src_range": [
      1.837,
      2.02
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/ui_tab_switch_2.mp3",
     "dur": 0.188,
     "sp": -4.9,
     "tp": -4.3,
     "sha256": "b14fdab7bf3f8d70f7268e937027028d92ff3f774fb7559ab3483591e69c567c",
     "bytes": 3656,
     "src": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "src_take": 2,
     "src_range": [
      3.437,
      3.625
     ],
     "preroll_ms": 0.02
    },
    {
     "file": "sfx/ui_tab_switch_3.mp3",
     "dur": 0.188,
     "sp": -4.9,
     "tp": -4.5,
     "sha256": "f49a4b535673ef626389baaa8cff8ba80af28cd71216b7a2fcac937587793c31",
     "bytes": 3656,
     "src": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "src_take": 5,
     "src_range": [
      8.677,
      8.865
     ],
     "preroll_ms": 2.94
    }
   ],
   "generation": [
    {
     "local": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "fileId": "c0907b51-7c6f-4018-9b14-1da7b32b9762",
     "tool": "varco_text_to_sound",
     "prompt": "Crisp quick flick of a stiff manila file folder divider tab, dry papery snap and subtle card edge brush, close-mic foley, clean short tail, neutral office environment",
     "varcoPrompt": "Crisp snap of a manila folder tab",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:02:58+0900",
     "rawSha256": "ba4eaaa1c57287c28e51b423381e725b718f4c2bdcfc4f2fd1ab0a6baf39141c"
    },
    {
     "local": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "fileId": "c0907b51-7c6f-4018-9b14-1da7b32b9762",
     "tool": "varco_text_to_sound",
     "prompt": "Crisp quick flick of a stiff manila file folder divider tab, dry papery snap and subtle card edge brush, close-mic foley, clean short tail, neutral office environment",
     "varcoPrompt": "Crisp snap of a manila folder tab",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:02:58+0900",
     "rawSha256": "ba4eaaa1c57287c28e51b423381e725b718f4c2bdcfc4f2fd1ab0a6baf39141c"
    },
    {
     "local": "raw/UI_TAB_SWITCH/A_00_1.wav",
     "fileId": "c0907b51-7c6f-4018-9b14-1da7b32b9762",
     "tool": "varco_text_to_sound",
     "prompt": "Crisp quick flick of a stiff manila file folder divider tab, dry papery snap and subtle card edge brush, close-mic foley, clean short tail, neutral office environment",
     "varcoPrompt": "Crisp snap of a manila folder tab",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:02:58+0900",
     "rawSha256": "ba4eaaa1c57287c28e51b423381e725b718f4c2bdcfc4f2fd1ab0a6baf39141c"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "UI_NOTEBOOK_OPEN": {
   "name": "수첩 열기",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.7,
   "trigger": "수첩·사람들 details 열림",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_notebook_open_1.mp3",
    "sfx/ui_notebook_open_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_notebook_open_1.mp3",
     "dur": 0.459,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "4ec1ea8e19ba20a21d0f32b0cfaf991b7a7b1d5539eb093049b2a7b949649502",
     "bytes": 7313,
     "src": "raw/UI_NOTEBOOK_OPEN/A_00_3.wav",
     "src_take": 1,
     "src_range": [
      1.497,
      1.965
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/ui_notebook_open_2.mp3",
     "dur": 0.55,
     "sp": -5.0,
     "tp": -4.4,
     "sha256": "7b873649e6fd40a8619779fa42aa315205c79684b44d25ea27e1e651ee1d3a36",
     "bytes": 8776,
     "src": "raw/UI_NOTEBOOK_OPEN/A_00_3.wav",
     "src_take": 2,
     "src_range": [
      2.122,
      2.68
     ],
     "preroll_ms": 0.0
    }
   ],
   "generation": [
    {
     "local": "raw/UI_NOTEBOOK_OPEN/A_00_3.wav",
     "fileId": "cbc182b9-157a-4c04-ba44-43c08e73f7d3",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle foley of slipping a thin elastic band off a cloth-bound pocket notebook and softly opening its stiff linen cover, light dry paper whisper, intimate close-mic recording",
     "varcoPrompt": "Sound of an elastic band being slipped off a notebook",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:03:36+0900",
     "rawSha256": "7710100ea88e3b90f04dce6ef9d56a290a7f52da0ba60ab4bfa41555f7a28004"
    },
    {
     "local": "raw/UI_NOTEBOOK_OPEN/A_00_3.wav",
     "fileId": "cbc182b9-157a-4c04-ba44-43c08e73f7d3",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle foley of slipping a thin elastic band off a cloth-bound pocket notebook and softly opening its stiff linen cover, light dry paper whisper, intimate close-mic recording",
     "varcoPrompt": "Sound of an elastic band being slipped off a notebook",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:03:36+0900",
     "rawSha256": "7710100ea88e3b90f04dce6ef9d56a290a7f52da0ba60ab4bfa41555f7a28004"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "UI_NOTEBOOK_CLOSE": {
   "name": "수첩 닫기",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.65,
   "trigger": "수첩·사람들 details 닫힘",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_notebook_close_1.mp3",
    "sfx/ui_notebook_close_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_notebook_close_1.mp3",
     "dur": 0.333,
     "sp": -5.4,
     "tp": -5.4,
     "sha256": "519dcafdfe68c44d8a2d11f695988c2847080805adba2a7f3942892a44cd5e62",
     "bytes": 5485,
     "src": "raw/UI_NOTEBOOK_CLOSE/C_02_5.wav",
     "src_take": 1,
     "src_range": [
      0.327,
      0.66
     ],
     "preroll_ms": 0.02
    },
    {
     "file": "sfx/ui_notebook_close_2.mp3",
     "dur": 0.183,
     "sp": -5.6,
     "tp": -5.6,
     "sha256": "d0a067cfe929bf53c63dbacc2f123ec36c38f3d8ffc942ffdd3205b8f03dfc28",
     "bytes": 3656,
     "src": "raw/UI_NOTEBOOK_CLOSE/C_02_5.wav",
     "src_take": 0,
     "src_range": [
      0.067,
      0.25
     ],
     "preroll_ms": 0.15
    }
   ],
   "generation": [
    {
     "local": "raw/UI_NOTEBOOK_CLOSE/C_02_5.wav",
     "fileId": "6d137dda-7b84-4e98-9875-52306dc2c94e",
     "tool": "varco_text_to_sound",
     "prompt": "A small hardcover notebook with a cloth cover gently closed with one hand, a single soft padded clap, warm and short, quiet room",
     "varcoPrompt": "Soft clap of a cloth-covered notebook closing",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:25+0900",
     "rawSha256": "d8fc0e05058d08a7a709feeeaba2bdf3e4f39295bf3c948ed59e11dce7673b62"
    },
    {
     "local": "raw/UI_NOTEBOOK_CLOSE/C_02_5.wav",
     "fileId": "6d137dda-7b84-4e98-9875-52306dc2c94e",
     "tool": "varco_text_to_sound",
     "prompt": "A small hardcover notebook with a cloth cover gently closed with one hand, a single soft padded clap, warm and short, quiet room",
     "varcoPrompt": "Soft clap of a cloth-covered notebook closing",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:25+0900",
     "rawSha256": "d8fc0e05058d08a7a709feeeaba2bdf3e4f39295bf3c948ed59e11dce7673b62"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "UI_CLIP_SNAP": {
   "name": "금속 집게·클립",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.55,
   "trigger": "일시정지 버튼",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_clip_snap_1.mp3",
    "sfx/ui_clip_snap_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_clip_snap_1.mp3",
     "dur": 0.124,
     "sp": -5.1,
     "tp": -5.0,
     "sha256": "d2e7c59e9e90d60ef5a49bed68f0dc168b9b6e1ea009333adb2865dc84324ad6",
     "bytes": 2559,
     "src": "raw/UI_CLIP_SNAP/A_00_4.wav",
     "src_take": 6,
     "src_range": [
      3.122,
      3.25
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/ui_clip_snap_2.mp3",
     "dur": 0.193,
     "sp": -5.3,
     "tp": -5.0,
     "sha256": "87cedbd375aba2b24bc7201b10f4cc8574ed81a04bfecd56589733b2bb3eced4",
     "bytes": 3656,
     "src": "raw/UI_CLIP_SNAP/A_00_4.wav",
     "src_take": 11,
     "src_range": [
      8.637,
      8.83
     ],
     "preroll_ms": 0.04
    }
   ],
   "generation": [
    {
     "local": "raw/UI_CLIP_SNAP/A_00_4.wav",
     "fileId": "f693ab44-e683-4803-9413-d23ea925db9b",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle small steel paperclip and clipboard spring softly clicking against thick cardstock paper, restrained vintage metallic-paper foley, not harsh or loud, dry close-mic",
     "varcoPrompt": "Soft click of a steel paperclip against cardstock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:04:35+0900",
     "rawSha256": "74e0ae464c09f564820463772245d3892a9695d37eb96f694e4c0190b70acc96"
    },
    {
     "local": "raw/UI_CLIP_SNAP/A_00_4.wav",
     "fileId": "f693ab44-e683-4803-9413-d23ea925db9b",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle small steel paperclip and clipboard spring softly clicking against thick cardstock paper, restrained vintage metallic-paper foley, not harsh or loud, dry close-mic",
     "varcoPrompt": "Soft click of a steel paperclip against cardstock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:04:35+0900",
     "rawSha256": "74e0ae464c09f564820463772245d3892a9695d37eb96f694e4c0190b70acc96"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "UI_TOGGLE_TICK": {
   "name": "설정 켜기·끄기",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.55,
   "trigger": "배속 단추·음향 토글",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/ui_toggle_tick_1.mp3",
    "sfx/ui_toggle_tick_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/ui_toggle_tick_1.mp3",
     "dur": 0.078,
     "sp": -5.1,
     "tp": -3.3,
     "sha256": "3371b764a167aa9cfd4a3bce8f5e1989b3f4f6d034bdc6425398b2030a7f3ae5",
     "bytes": 1828,
     "src": "raw/UI_TOGGLE_TICK/A_00_3.wav",
     "src_take": 0,
     "src_range": [
      0.067,
      0.145
     ],
     "preroll_ms": 0.85
    },
    {
     "file": "sfx/ui_toggle_tick_2.mp3",
     "dur": 0.073,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "42f299d2e3c39fb36454978ac7fa79e646315247fa30b43a5ab30a35746e81b1",
     "bytes": 1828,
     "src": "raw/UI_TOGGLE_TICK/A_00_3.wav",
     "src_take": 2,
     "src_range": [
      2.417,
      2.49
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/UI_TOGGLE_TICK/A_00_3.wav",
     "fileId": "b64d6f70-cf85-4187-9292-4eb9fd0f342b",
     "tool": "varco_text_to_sound",
     "prompt": "Very light delicate flick of a tiny cardstock tab or muted vintage mechanical ledger click wrapped in soft paper texture, quiet, clean, short",
     "varcoPrompt": "Light click of a cardstock tab",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:04+0900",
     "rawSha256": "45ec9ebd2140291592c90a87b3470142a2f770f2532ba970b484fee0911dcc0c"
    },
    {
     "local": "raw/UI_TOGGLE_TICK/A_00_3.wav",
     "fileId": "b64d6f70-cf85-4187-9292-4eb9fd0f342b",
     "tool": "varco_text_to_sound",
     "prompt": "Very light delicate flick of a tiny cardstock tab or muted vintage mechanical ledger click wrapped in soft paper texture, quiet, clean, short",
     "varcoPrompt": "Light click of a cardstock tab",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:04+0900",
     "rawSha256": "45ec9ebd2140291592c90a87b3470142a2f770f2532ba970b484fee0911dcc0c"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_PAGE_TURN": {
   "name": "서류 넘김",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.65,
   "trigger": "다음 쪽·새 카드·인물 카드·프롤로그",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_page_turn_1.mp3",
    "sfx/doc_page_turn_2.mp3",
    "sfx/doc_page_turn_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_page_turn_1.mp3",
     "dur": 0.543,
     "sp": -5.1,
     "tp": -4.6,
     "sha256": "9727eae23d93b5d57432ad553a26492d9576bb9cf1c0b31ad7effaa230e39c9b",
     "bytes": 8410,
     "src": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "src_take": 6,
     "src_range": [
      4.077,
      4.62
     ],
     "preroll_ms": 0.81
    },
    {
     "file": "sfx/doc_page_turn_2.mp3",
     "dur": 0.377,
     "sp": -5.0,
     "tp": -4.8,
     "sha256": "21f05a05e89976ec218bfcfe79ad96a955f519b0ea684588d20bd143e993d05c",
     "bytes": 6216,
     "src": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "src_take": 7,
     "src_range": [
      4.237,
      4.615
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/doc_page_turn_3.mp3",
     "dur": 0.298,
     "sp": -5.6,
     "tp": -5.5,
     "sha256": "a891eb45e385e7e950de4dc76f579a437d9cdcfe7bb3efa7dacb12fea581aa3e",
     "bytes": 5119,
     "src": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "src_take": 0,
     "src_range": [
      0.062,
      0.36
     ],
     "preroll_ms": 1.1
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_NEWS_OPEN": {
   "name": "신문 펼침",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.7,
   "trigger": "신문 쪽(part.kind news)·피드 신문",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_news_open_1.mp3",
    "sfx/doc_news_open_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_news_open_1.mp3",
     "dur": 0.511,
     "sp": -5.2,
     "tp": -4.6,
     "sha256": "8b090cebc26f602e389b492dd9084add6d5b2225266af934af8e09555b5197a5",
     "bytes": 8045,
     "src": "raw/DOC_NEWS_OPEN/A_00_2.wav",
     "src_take": 0,
     "src_range": [
      0.062,
      0.575
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/doc_news_open_2.mp3",
     "dur": 0.733,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "872bb851ce0d1b136c568323f9fe7d62683d61ac13a9c70c8ae3316c2e3efefc",
     "bytes": 11336,
     "src": "raw/DOC_NEWS_OPEN/A_00_2.wav",
     "src_take": 1,
     "src_range": [
      0.687,
      1.42
     ],
     "preroll_ms": 0.02
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_NEWS_OPEN/A_00_2.wav",
     "fileId": "44f281bb-488c-4f76-a2b2-68d5c9fd98db",
     "tool": "varco_text_to_sound",
     "prompt": "Realistic unfolding of a vintage 1960s newsprint broadsheet newspaper, coarse dry paper crinkle and wide light rustle, restrained volume, close-mic foley",
     "varcoPrompt": "Sound of a vintage newspaper unfolding",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:06:05+0900",
     "rawSha256": "76e16d15bfdb61dc98cad8e56e658573eee70ddc1caa20c3976d228fa4439629"
    },
    {
     "local": "raw/DOC_NEWS_OPEN/A_00_2.wav",
     "fileId": "44f281bb-488c-4f76-a2b2-68d5c9fd98db",
     "tool": "varco_text_to_sound",
     "prompt": "Realistic unfolding of a vintage 1960s newsprint broadsheet newspaper, coarse dry paper crinkle and wide light rustle, restrained volume, close-mic foley",
     "varcoPrompt": "Sound of a vintage newspaper unfolding",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:06:05+0900",
     "rawSha256": "76e16d15bfdb61dc98cad8e56e658573eee70ddc1caa20c3976d228fa4439629"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_LETTER_OPEN": {
   "name": "편지·사신 개봉",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.65,
   "trigger": "편지 쪽(part.kind letter)·엘스 대령의 편지(B-036)·피드 편지",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_letter_open_1.mp3",
    "sfx/doc_letter_open_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_letter_open_1.mp3",
     "dur": 0.75,
     "sp": -5.4,
     "tp": -5.3,
     "sha256": "8bf4e5998afa1df4c3cb06bdf360280a5b0ac41a357de2f34901a72cd24845a5",
     "bytes": 11336,
     "src": "raw/DOC_LETTER_OPEN/B_01_4.wav",
     "src_take": 2,
     "src_range": [
      2.302,
      3.065
     ],
     "preroll_ms": 0.6
    },
    {
     "file": "sfx/doc_letter_open_2.mp3",
     "dur": 0.75,
     "sp": -5.3,
     "tp": -5.2,
     "sha256": "2849c5ae9a6f2787c0e2680872cfe78a3cc8fdab53af0d481f759e03563acce5",
     "bytes": 11336,
     "src": "raw/DOC_LETTER_OPEN/B_01_4.wav",
     "src_take": 0,
     "src_range": [
      0.027,
      0.855
     ],
     "preroll_ms": 0.75
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_LETTER_OPEN/B_01_4.wav",
     "fileId": "dd7b84f5-a206-412f-96a3-6d921645fa61",
     "tool": "varco_text_to_sound",
     "prompt": "Sliding a folded letter out of a paper envelope and unfolding it, soft paper rustle, intimate and quiet, close microphone",
     "varcoPrompt": "Sound of a folded letter sliding out of an envelope",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:06:50+0900",
     "rawSha256": "35ba0489f7590fd2aacf18a13da3d976a9860674c611fbbcb2f40a06c8605a9e"
    },
    {
     "local": "raw/DOC_LETTER_OPEN/B_01_4.wav",
     "fileId": "dd7b84f5-a206-412f-96a3-6d921645fa61",
     "tool": "varco_text_to_sound",
     "prompt": "Sliding a folded letter out of a paper envelope and unfolding it, soft paper rustle, intimate and quiet, close microphone",
     "varcoPrompt": "Sound of a folded letter sliding out of an envelope",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:06:50+0900",
     "rawSha256": "35ba0489f7590fd2aacf18a13da3d976a9860674c611fbbcb2f40a06c8605a9e"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_STAMP_THUD": {
   "name": "검수란 도장 찍기",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.78,
   "trigger": "직인이 찍히는 순간(B-009 · B-027 인사 명령, B-054 예편 통보)",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_stamp_thud_1.mp3",
    "sfx/doc_stamp_thud_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": true,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_stamp_thud_1.mp3",
     "dur": 0.268,
     "sp": -5.4,
     "tp": -5.4,
     "sha256": "2f9ebbd7fba8a735728b9f1c10a43af70bb9c0161ea10066f2c7dac6ac935dbe",
     "bytes": 4753,
     "src": "raw/DOC_STAMP_THUD/C_02_4.wav",
     "src_take": 1,
     "src_range": [
      1.282,
      1.55
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/doc_stamp_thud_2.mp3",
     "dur": 0.143,
     "sp": -5.6,
     "tp": -5.5,
     "sha256": "a11514df4d14454909891cf7206b41dd1ef5de5d8e61eb99d7be339eb3381a7d",
     "bytes": 2925,
     "src": "raw/DOC_STAMP_THUD/C_02_4.wav",
     "src_take": 0,
     "src_range": [
      0.062,
      0.205
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_STAMP_THUD/C_02_4.wav",
     "fileId": "82c4121a-3dd7-40b3-be11-b5f990057a3b",
     "tool": "varco_text_to_sound",
     "prompt": "Single heavy rubber stamp pressed hard onto a stack of paper on a solid wooden desk, deep muffled thump with a tiny paper crackle, one hit only, dry, no reverb",
     "varcoPrompt": "Single heavy rubber stamp pressed onto paper",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:13:55+0900",
     "rawSha256": "f1861cecf185767fbbf03e081ecf4faa17b8573723a9fbbfb48a7b27d7523bfa"
    },
    {
     "local": "raw/DOC_STAMP_THUD/C_02_4.wav",
     "fileId": "82c4121a-3dd7-40b3-be11-b5f990057a3b",
     "tool": "varco_text_to_sound",
     "prompt": "Single heavy rubber stamp pressed hard onto a stack of paper on a solid wooden desk, deep muffled thump with a tiny paper crackle, one hit only, dry, no reverb",
     "varcoPrompt": "Single heavy rubber stamp pressed onto paper",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:13:55+0900",
     "rawSha256": "f1861cecf185767fbbf03e081ecf4faa17b8573723a9fbbfb48a7b27d7523bfa"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_TELEGRAM_IN": {
   "name": "전보 수신·타전",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.68,
   "trigger": "피드 전보 열람(B-004)",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_telegram_in_1.mp3",
    "sfx/doc_telegram_in_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": true,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_telegram_in_1.mp3",
     "dur": 0.631,
     "sp": -5.0,
     "tp": -4.8,
     "sha256": "ed520dcfe13a5da4bdb710367878d03bfe58ea7efcf1540e06cdf29f823c8a18",
     "bytes": 9873,
     "src": "raw/DOC_TELEGRAM_IN/A_00_3.wav",
     "src_take": 1,
     "src_range": [
      1.622,
      2.255
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/doc_telegram_in_2.mp3",
     "dur": 0.421,
     "sp": -5.3,
     "tp": -5.2,
     "sha256": "a67c13ec557b9fb3b8d26c1d071d13b119af825a729886af712643abf34893ef",
     "bytes": 6948,
     "src": "raw/DOC_TELEGRAM_IN/A_00_3.wav",
     "src_take": 0,
     "src_range": [
      0.052,
      0.475
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_TELEGRAM_IN/A_00_3.wav",
     "fileId": "6801b7b3-b1c1-42f9-963c-4b7bdbd5b5f7",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle short burst of a vintage 1960s teleprinter / manual typewriter clacking a brief line onto thin paper strip, ending with a soft paper tear, muted and realistic, not too bright",
     "varcoPrompt": "Short clack of a vintage typewriter on paper",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:07:34+0900",
     "rawSha256": "3475913140e82bca4f6422e7d0bd034f743326bd53eee12521a9c597772a0bbb"
    },
    {
     "local": "raw/DOC_TELEGRAM_IN/A_00_3.wav",
     "fileId": "6801b7b3-b1c1-42f9-963c-4b7bdbd5b5f7",
     "tool": "varco_text_to_sound",
     "prompt": "Subtle short burst of a vintage 1960s teleprinter / manual typewriter clacking a brief line onto thin paper strip, ending with a soft paper tear, muted and realistic, not too bright",
     "varcoPrompt": "Short clack of a vintage typewriter on paper",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:07:34+0900",
     "rawSha256": "3475913140e82bca4f6422e7d0bd034f743326bd53eee12521a9c597772a0bbb"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "DOC_DOSSIER_CLOSE": {
   "name": "서류철 닫기",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.72,
   "trigger": "Game Over·비결행 결말 진입·막 전환 · 결과 화면(X-02) 진입",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/doc_dossier_close_1.mp3"
   ],
   "variants": 1,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/doc_dossier_close_1.mp3",
     "dur": 0.478,
     "sp": -5.4,
     "tp": -5.3,
     "sha256": "437e94ae28ea54de82f422da2476ec13950c28bdcc913013fa6e5cf01768517e",
     "bytes": 7679,
     "src": "raw/DOC_DOSSIER_CLOSE/B_01_5.wav",
     "src_take": 1,
     "src_range": [
      0.447,
      0.925
     ],
     "preroll_ms": 0.0
    }
   ],
   "generation": [
    {
     "local": "raw/DOC_DOSSIER_CLOSE/B_01_5.wav",
     "fileId": "12521466-90d8-4676-8245-020fc495ff02",
     "tool": "varco_text_to_sound",
     "prompt": "Closing a thick cardboard file folder full of papers on a wooden desk, one soft heavy flap, quiet room, close microphone",
     "varcoPrompt": "Sound of a thick cardboard folder closing",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:08:19+0900",
     "rawSha256": "2b781e534403e132d54f7c0537d829d724ddd61727fdeedcafd9fa850c90dab2"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "EVT_PHONE_RING": {
   "name": "구형 전화벨",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.62,
   "trigger": "전화·통화 장면, X-01 「합류」 보고",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/evt_phone_ring_1.mp3",
    "sfx/evt_phone_ring_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": true,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/evt_phone_ring_1.mp3",
     "dur": 1.415,
     "sp": -4.5,
     "tp": -4.4,
     "sha256": "fe3f094adfe9bb2fdb05596323400179b4fbf6b10b6162462f8c499e200f49e0",
     "bytes": 20845,
     "src": "raw/EVT_PHONE_RING/A_00_1.wav",
     "src_take": 0,
     "src_range": [
      0.732,
      2.15
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/evt_phone_ring_2.mp3",
     "dur": 1.467,
     "sp": -5.6,
     "tp": -5.6,
     "sha256": "8766c5cc7a445b1ff4d54c3ef77573b020fdbfb2ee5f196a8a3ca2747288bc31",
     "bytes": 21576,
     "src": "raw/EVT_PHONE_RING/A_00_1.wav",
     "src_take": 1,
     "src_range": [
      2.812,
      4.28
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/EVT_PHONE_RING/A_00_1.wav",
     "fileId": "74d8cd14-d7c8-4528-9c2d-2c650ae7be39",
     "tool": "varco_text_to_sound",
     "prompt": "Distant-to-medium vintage 1960s rotary bakelite telephone ringing once with a warm muted metallic double bell, echoing slightly in a quiet wooden government office at night, realistic and tense",
     "varcoPrompt": "Single ring of a vintage 1960s rotary telephone",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:08:34+0900",
     "rawSha256": "880778f2d911f1cecf93b5c222a7e7acb74a416579c66f5ade7e3900aa169643"
    },
    {
     "local": "raw/EVT_PHONE_RING/A_00_1.wav",
     "fileId": "74d8cd14-d7c8-4528-9c2d-2c650ae7be39",
     "tool": "varco_text_to_sound",
     "prompt": "Distant-to-medium vintage 1960s rotary bakelite telephone ringing once with a warm muted metallic double bell, echoing slightly in a quiet wooden government office at night, realistic and tense",
     "varcoPrompt": "Single ring of a vintage 1960s rotary telephone",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:08:34+0900",
     "rawSha256": "880778f2d911f1cecf93b5c222a7e7acb74a416579c66f5ade7e3900aa169643"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "EVT_PHONE_PICKUP": {
   "name": "수화기 들기·내려놓기",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.6,
   "trigger": "전화 장면에서 다음 쪽으로 넘길 때",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/evt_phone_pickup_1.mp3",
    "sfx/evt_phone_pickup_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/evt_phone_pickup_1.mp3",
     "dur": 0.443,
     "sp": -5.0,
     "tp": -5.0,
     "sha256": "9408ba961d23e77cfa92aeab84f47014ccb20e1991b65cbe519893584ffb629e",
     "bytes": 6948,
     "src": "raw/EVT_PHONE_PICKUP/A_00_2.wav",
     "src_take": 2,
     "src_range": [
      5.277,
      5.72
     ],
     "preroll_ms": 0.19
    },
    {
     "file": "sfx/evt_phone_pickup_2.mp3",
     "dur": 0.512,
     "sp": -4.8,
     "tp": -4.8,
     "sha256": "c38b6b166de2799fbd7b570ec5a809a08419376c1640b615caac022bf9487093",
     "bytes": 8045,
     "src": "raw/EVT_PHONE_PICKUP/A_00_2.wav",
     "src_take": 1,
     "src_range": [
      2.477,
      2.99
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/EVT_PHONE_PICKUP/A_00_2.wav",
     "fileId": "d2ca0876-d718-4985-bad4-30e146330ee0",
     "tool": "varco_text_to_sound",
     "prompt": "Heavy vintage black bakelite rotary telephone handset lifted gently from cradle, quiet mechanical click and faint hollow plastic clunk, dry close-mic foley",
     "varcoPrompt": "Gentle lift of a vintage bakelite telephone handset",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:09:09+0900",
     "rawSha256": "ecffe6dac0faa5f2d06c7e8900d5a56d52a3b94ef056775f2120046b26aec6cd"
    },
    {
     "local": "raw/EVT_PHONE_PICKUP/A_00_2.wav",
     "fileId": "d2ca0876-d718-4985-bad4-30e146330ee0",
     "tool": "varco_text_to_sound",
     "prompt": "Heavy vintage black bakelite rotary telephone handset lifted gently from cradle, quiet mechanical click and faint hollow plastic clunk, dry close-mic foley",
     "varcoPrompt": "Gentle lift of a vintage bakelite telephone handset",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:09:09+0900",
     "rawSha256": "ecffe6dac0faa5f2d06c7e8900d5a56d52a3b94ef056775f2120046b26aec6cd"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "EVT_RADIO_STATIC": {
   "name": "라디오 주파수·정적 잡음",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.45,
   "trigger": "X-01 「라디오」 보고",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/evt_radio_static_1.mp3"
   ],
   "variants": 1,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/evt_radio_static_1.mp3",
     "dur": 2.6,
     "sp": -5.3,
     "tp": -5.3,
     "sha256": "5be1a3acd556388950ab954ef0377821172d44b56fcd8e405035ec2b8e3292fc",
     "bytes": 37302,
     "src": "raw/EVT_RADIO_STATIC/A_00_2.wav",
     "src_take": 0,
     "src_range": [
      0.077,
      2.96
     ],
     "preroll_ms": 0.19
    }
   ],
   "generation": [
    {
     "local": "raw/EVT_RADIO_STATIC/A_00_2.wav",
     "fileId": "9d3f9623-b07f-4a22-8585-98605a6d05f4",
     "tool": "varco_text_to_sound",
     "prompt": "Vintage 1960s vacuum tube AM radio tuning through faint low static hiss and distant soft crackle before settling into hushed silence, subtle and understated, no speech",
     "varcoPrompt": "Tuning a vintage AM radio with low static and faint crackle",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:09:39+0900",
     "rawSha256": "80eb86c98e374c698c5d6a52ef7a3b8db0cf0d58ba08cd3efb27a02b3b783ec1"
    }
   ],
   "selectionNote": "다이얼 돌리는 잡음 변화가 있는 후보(1순위 B_01_1#1은 고른 히스라 기각)"
  },
  "EVT_CLOCK_CHIME_SOFT": {
   "name": "벽시계 울림",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.5,
   "trigger": "결행 밤(X-01) 진입",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/evt_clock_chime_soft_1.mp3"
   ],
   "variants": 1,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/evt_clock_chime_soft_1.mp3",
     "dur": 3.553,
     "sp": -5.6,
     "tp": -5.5,
     "sha256": "8922acd612d06a2dbddcc203f19ea144bcac5c066da08c1e3371b003aa072a5a",
     "bytes": 50833,
     "src": "raw/EVT_CLOCK_CHIME_SOFT/B_01_3.wav",
     "src_take": 0,
     "src_range": [
      0.327,
      3.88
     ],
     "preroll_ms": 0.23
    }
   ],
   "generation": [
    {
     "local": "raw/EVT_CLOCK_CHIME_SOFT/B_01_3.wav",
     "fileId": "209e7bfc-776d-4afc-80ba-66e44e80e555",
     "tool": "varco_text_to_sound",
     "prompt": "One deep soft chime of an old pendulum wall clock, single strike with a long warm decay, quiet room",
     "varcoPrompt": "Single deep chime of an old wall clock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:10:26+0900",
     "rawSha256": "c899a30a8603dc31b4dbfe362320f60c051db9df7314e8c1907f09b26da04490"
    }
   ],
   "selectionNote": "조화음 감쇠가 뚜렷한 단일 타종(분석 1순위 A_00_2#0은 똑딱 소리라 기각)"
  },
  "EVT_WEEK_ADVANCE": {
   "name": "한 주가 넘어갈 때",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.58,
   "trigger": "주 바뀜(15초에 최대 1회)",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/evt_week_advance_1.mp3",
    "sfx/evt_week_advance_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/evt_week_advance_1.mp3",
     "dur": 0.299,
     "sp": -5.6,
     "tp": -5.6,
     "sha256": "f840655a8bc55f58fa765da17e92d33a12d555c0739a5a275a6b93bcd08e8683",
     "bytes": 5119,
     "src": "raw/EVT_WEEK_ADVANCE/A_00_5.wav",
     "src_take": 0,
     "src_range": [
      0.082,
      0.39
     ],
     "preroll_ms": 3.0
    },
    {
     "file": "sfx/evt_week_advance_2.mp3",
     "dur": 0.323,
     "sp": -5.5,
     "tp": -5.4,
     "sha256": "832830300b1ff5169ba8123e51d9d704769bbc7f72974c9d69cd5cf49a428b7f",
     "bytes": 5485,
     "src": "raw/EVT_WEEK_ADVANCE/A_00_5.wav",
     "src_take": 4,
     "src_range": [
      6.257,
      6.58
     ],
     "preroll_ms": 3.0
    }
   ],
   "generation": [
    {
     "local": "raw/EVT_WEEK_ADVANCE/A_00_5.wav",
     "fileId": "00542dd7-c379-4a3d-917a-e260a29c220a",
     "tool": "varco_text_to_sound",
     "prompt": "Soft combo of flipping a thick desk calendar leaf followed by a subtle muted wooden mechanical tick, understated vintage bureaucracy rhythm, dry close-mic",
     "varcoPrompt": "Soft flipping of a thick desk calendar leaf",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:10:41+0900",
     "rawSha256": "624e3733972e9f1a3930bd6c8d4125b3c87025751e6d1f8af3f618229aa2d2b7"
    },
    {
     "local": "raw/EVT_WEEK_ADVANCE/A_00_5.wav",
     "fileId": "00542dd7-c379-4a3d-917a-e260a29c220a",
     "tool": "varco_text_to_sound",
     "prompt": "Soft combo of flipping a thick desk calendar leaf followed by a subtle muted wooden mechanical tick, understated vintage bureaucracy rhythm, dry close-mic",
     "varcoPrompt": "Soft flipping of a thick desk calendar leaf",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:10:41+0900",
     "rawSha256": "624e3733972e9f1a3930bd6c8d4125b3c87025751e6d1f8af3f618229aa2d2b7"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "AMB_OFFICE_NIGHT": {
   "name": "계엄사무소 야간 실내음",
   "category": "amb",
   "channel": "amb",
   "gain": 0.35,
   "trigger": "준비기·후반 긴장 배경층",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "amb/amb_office_night.mp3",
   "loopEnd": 50.76,
   "xfade": 3.0,
   "dur": 53.76,
   "loudness": {
    "body_lufs": -24.9,
    "body_tp": -11.4,
    "file_lufs": -25.7,
    "tp": -12.0
   },
   "sha256": "b2ebde2590e4110a60b847d4fa6cd72a1f4359dc58566666d918e082a200b88c",
   "bytes": 860994,
   "src_range": [
    0.0,
    53.76
   ],
   "generation": [
    {
     "local": "raw/AMB_OFFICE_NIGHT/C_02_4.wav",
     "fileId": "382044f4-a62f-4f79-af8d-fd29342faf1a",
     "tool": "varco_text_to_sound",
     "prompt": "Calm steady indoor room tone of an old stone government building at night, very low air hum, faint distant traffic rumble, even level, no voices, no sudden sounds",
     "varcoPrompt": "Calm indoor room tone in an old stone building at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:58+0900",
     "rawSha256": "7e1367fb1a47701efa8db8fa2d35154afaf09b648a5d0de64e0ebb974b995da2"
    },
    {
     "local": "raw/AMB_OFFICE_NIGHT/C_02_5.wav",
     "fileId": "eefcb062-d073-48b4-9adf-6269dc239ab7",
     "tool": "varco_text_to_sound",
     "prompt": "Calm steady indoor room tone of an old stone government building at night, very low air hum, faint distant traffic rumble, even level, no voices, no sudden sounds",
     "varcoPrompt": "Calm indoor room tone in an old stone building at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:58+0900",
     "rawSha256": "0b07051e3f914bc166675d98efafebeea5ba3a387d1164e55afa7550cceb97e9"
    },
    {
     "local": "raw/AMB_OFFICE_NIGHT/C_02_1.wav",
     "fileId": "f2e8502b-0b32-4ddb-9448-2b3c2b52b1c0",
     "tool": "varco_text_to_sound",
     "prompt": "Calm steady indoor room tone of an old stone government building at night, very low air hum, faint distant traffic rumble, even level, no voices, no sudden sounds",
     "varcoPrompt": "Calm indoor room tone in an old stone building at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:58+0900",
     "rawSha256": "5f07c77a8a19ddec1a8f64c8cbcb26b4c76af8121c01aaa7f12a585c03b7acee"
    },
    {
     "local": "raw/AMB_OFFICE_NIGHT/C_02_2.wav",
     "fileId": "15a7a2e6-0bb7-4555-9152-430b7fac7794",
     "tool": "varco_text_to_sound",
     "prompt": "Calm steady indoor room tone of an old stone government building at night, very low air hum, faint distant traffic rumble, even level, no voices, no sudden sounds",
     "varcoPrompt": "Calm indoor room tone in an old stone building at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:58+0900",
     "rawSha256": "3f9ef197647c0d4ef2ea5aedab34e1dfcc6b420a8cc576196c964f593e9a4bbd"
    },
    {
     "local": "raw/AMB_OFFICE_NIGHT/C_02_3.wav",
     "fileId": "19fab5f0-e7f9-4d6c-8670-15e11c216daf",
     "tool": "varco_text_to_sound",
     "prompt": "Calm steady indoor room tone of an old stone government building at night, very low air hum, faint distant traffic rumble, even level, no voices, no sudden sounds",
     "varcoPrompt": "Calm indoor room tone in an old stone building at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:58+0900",
     "rawSha256": "1c7a3227aaacdde0d02fa91fbaae1ded11d7155f38d5f2ee7cd82e4694d837e3"
    },
    {
     "local": "raw/AMB_OFFICE_NIGHT/B_01_5.wav",
     "fileId": "994b2f3a-f385-4b93-a257-e6725bb0ecf3",
     "tool": "varco_text_to_sound",
     "prompt": "Very quiet empty office at night, constant soft room tone, faint low hum of a distant city, a radiator ticking softly now and then, no voices, no music, steady and even",
     "varcoPrompt": "Quiet office ambiance at night with a soft room tone",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:14:41+0900",
     "rawSha256": "627b43614d6503c72f83c2f0149a1ba2a09634d2cf89bde59521ac18c25df6f2"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "AMB_HARBOR_RAIN": {
   "name": "넬 부두 밤비·안개",
   "category": "amb",
   "channel": "amb",
   "gain": 0.38,
   "trigger": "FU-EC02 「부두의 장부」",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "amb/amb_harbor_rain.mp3",
   "loopEnd": 47.58,
   "xfade": 3.0,
   "dur": 50.58,
   "loudness": {
    "body_lufs": -24.9,
    "body_tp": -9.6,
    "file_lufs": -25.6,
    "tp": -10.1
   },
   "sha256": "4bdba282bca2ed14fd87b6df014b9442b7ab5cde654b24143fe7197582be9e76",
   "bytes": 810421,
   "src_range": [
    0.0,
    50.58
   ],
   "generation": [
    {
     "local": "raw/AMB_HARBOR_RAIN/A_00_1.wav",
     "fileId": "69944177-f464-416c-93be-e727a8034d69",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of light muted night rain tapping softly against an office window with very distant quiet harbor water lapping and faint low foggy wind, somber and atmospheric, no thunder, no loud splashes",
     "varcoPrompt": "Light rain tapping softly on an office window at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:30+0900",
     "rawSha256": "704cab2f89436e4b02b073fb49920b612ee6374f5d465d490b1bb7230949e809"
    },
    {
     "local": "raw/AMB_HARBOR_RAIN/A_00_3.wav",
     "fileId": "bd3ef347-d0d4-43e6-a4d8-6b6baea75505",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of light muted night rain tapping softly against an office window with very distant quiet harbor water lapping and faint low foggy wind, somber and atmospheric, no thunder, no loud splashes",
     "varcoPrompt": "Light rain tapping softly on an office window at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:30+0900",
     "rawSha256": "cbc8b9f51f53cfc358040a2e21b36c03abeec472d3253db9c70b8a79552fcf8f"
    },
    {
     "local": "raw/AMB_HARBOR_RAIN/A_00_4.wav",
     "fileId": "df558e8f-d5f0-4395-b87f-80b97c148fd7",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of light muted night rain tapping softly against an office window with very distant quiet harbor water lapping and faint low foggy wind, somber and atmospheric, no thunder, no loud splashes",
     "varcoPrompt": "Light rain tapping softly on an office window at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:30+0900",
     "rawSha256": "e2afba9ebe6b5690bdb192e2477e45f6e82b0ad3e6b5fad61a3acc182c6a6a51"
    },
    {
     "local": "raw/AMB_HARBOR_RAIN/C_02_2.wav",
     "fileId": "34ece128-054f-41d0-81cd-0c67b30fab6b",
     "tool": "varco_text_to_sound",
     "prompt": "Soft continuous drizzle on a harbor at night heard through a closed window, gentle water lapping far away, light foggy wind, steady and calm, no thunder, no boats horns",
     "varcoPrompt": "Soft drizzle on a harbor at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:30+0900",
     "rawSha256": "8ef813e7152a5d00dcc65c9b9b18070bfdcc77c610e46ebd8693feb895cd60dd"
    },
    {
     "local": "raw/AMB_HARBOR_RAIN/C_02_4.wav",
     "fileId": "00fde7d6-578e-4120-833e-9b031602542e",
     "tool": "varco_text_to_sound",
     "prompt": "Soft continuous drizzle on a harbor at night heard through a closed window, gentle water lapping far away, light foggy wind, steady and calm, no thunder, no boats horns",
     "varcoPrompt": "Soft drizzle on a harbor at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:30+0900",
     "rawSha256": "e48b5a0ec8fa3d841c88ce0b6804482805026ebf0ecb415dfee4b536339759eb"
    },
    {
     "local": "raw/AMB_HARBOR_RAIN/A_00_2.wav",
     "fileId": "43290023-c100-40b3-9cad-e1ecfc34a2f0",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of light muted night rain tapping softly against an office window with very distant quiet harbor water lapping and faint low foggy wind, somber and atmospheric, no thunder, no loud splashes",
     "varcoPrompt": "Light rain tapping softly on an office window at night",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:30+0900",
     "rawSha256": "c8bae45de9d030b43e2d37cc375e4a4968a41406df32e18e05933241f45b4b8f"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "AMB_EXECUTION_NIGHT": {
   "name": "결행 밤의 정적·긴장",
   "category": "amb",
   "channel": "amb",
   "gain": 0.4,
   "trigger": "결행 선언·X-00·X-01",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "amb/amb_execution_night.mp3",
   "loopEnd": 50.04,
   "xfade": 3.0,
   "dur": 53.04,
   "loudness": {
    "body_lufs": -24.9,
    "body_tp": -5.6,
    "file_lufs": -25.7,
    "tp": -6.2
   },
   "sha256": "405c2b949d0409ede4a6c3505feb60e1fbe734f5284f17a015332865c38a134d",
   "bytes": 849710,
   "src_range": [
    0.0,
    53.04
   ],
   "generation": [
    {
     "local": "raw/AMB_EXECUTION_NIGHT/A_00_5.wav",
     "fileId": "93422f51-eb73-4201-badb-3d5c20461fdc",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of tense midnight urban silence heard from inside a dim office, very faint low distant electrical hum, subtle muffled radio receiver hush, slight cold wind draft against glass, brooding realism, no sirens, no gunfire",
     "varcoPrompt": "Tense urban silence at midnight in an office",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:46+0900",
     "rawSha256": "e54d02bd459201dd5ec3e6db20ce03deab3b2c45282548ae1376a27f4f63557f"
    },
    {
     "local": "raw/AMB_EXECUTION_NIGHT/B_01_4.wav",
     "fileId": "49a436df-1237-4b9d-b12b-912c2f7a8eb9",
     "tool": "varco_text_to_sound",
     "prompt": "Tense quiet night inside a dim office, steady low electrical hum, faint muffled radio static hush in the background, light cold wind against a window, even level, no voices, no sirens",
     "varcoPrompt": "Tense quiet night in an office with a low electrical hum",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:46+0900",
     "rawSha256": "746605e66706561bdd6cb089161bc631607334672b3e4540645b77ce8142040d"
    },
    {
     "local": "raw/AMB_EXECUTION_NIGHT/A_00_2.wav",
     "fileId": "9560bee6-ab92-4dfa-8864-4e18b6a41262",
     "tool": "varco_text_to_sound",
     "prompt": "Seamless loop of tense midnight urban silence heard from inside a dim office, very faint low distant electrical hum, subtle muffled radio receiver hush, slight cold wind draft against glass, brooding realism, no sirens, no gunfire",
     "varcoPrompt": "Tense urban silence at midnight in an office",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:11:46+0900",
     "rawSha256": "a6b5f582b463b2a5b33b314c7bde48c77f7b7f5d7901d799f524e508da5078d5"
    },
    {
     "local": "raw/AMB_EXECUTION_NIGHT/B_01_2.wav",
     "fileId": "11e71162-f169-4481-b4ec-d28040e26de8",
     "tool": "varco_text_to_sound",
     "prompt": "Tense quiet night inside a dim office, steady low electrical hum, faint muffled radio static hush in the background, light cold wind against a window, even level, no voices, no sirens",
     "varcoPrompt": "Tense quiet night in an office with a low electrical hum",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:46+0900",
     "rawSha256": "57eef73527993faacc94b0e5a28778d339979d359167ec6975819387511b6582"
    },
    {
     "local": "raw/AMB_EXECUTION_NIGHT/B_01_1.wav",
     "fileId": "1e65d2dd-757e-4f5e-9d58-8c21aea10793",
     "tool": "varco_text_to_sound",
     "prompt": "Tense quiet night inside a dim office, steady low electrical hum, faint muffled radio static hush in the background, light cold wind against a window, even level, no voices, no sirens",
     "varcoPrompt": "Tense quiet night in an office with a low electrical hum",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:46+0900",
     "rawSha256": "d136bf0ea0842c863be5d3beb15f79456895ca1c12d71a7797bcc4780b14f184"
    },
    {
     "local": "raw/AMB_EXECUTION_NIGHT/B_01_3.wav",
     "fileId": "8b77a811-c3cd-4116-821c-22e5c20bcbd8",
     "tool": "varco_text_to_sound",
     "prompt": "Tense quiet night inside a dim office, steady low electrical hum, faint muffled radio static hush in the background, light cold wind against a window, even level, no voices, no sirens",
     "varcoPrompt": "Tense quiet night in an office with a low electrical hum",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:15:46+0900",
     "rawSha256": "ea5b9c4404c8fb611895b1c947d66eb7a36c9b46af1848bae7b1a52c0fb44a16"
    }
   ],
   "selectionNote": "자동 선별(객관 지표 상위·같은 녹음 우선)"
  },
  "BGM_01_TITLE": {
   "name": "벨마르의 밤 (Night Over Belmar)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.55,
   "trigger": "타이틀·프롤로그",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_01_title.mp3",
   "loopEnd": 86.0,
   "xfade": 3.0,
   "dur": 89.0,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -3.5,
    "file_lufs": -17.5,
    "tp": -3.8
   },
   "sha256": "128932e54b3cd8a12781bdb846716f8201dcd7fe953397da86bcab5f7e4839ed",
   "bytes": 1781551,
   "src_range": [
    75.5,
    164.5
   ],
   "generation": [
    {
     "local": "raw/BGM_01_TITLE/C_55d386f9_1.mp3",
     "fileId": "cda2c4c0-6466-5de7-8dcd-c533f17336b0",
     "tool": "varco_music_generate",
     "prompt": "Slow cold night theme for a fictional 1960s Central European republic: a lone felt upright piano with sparse low chords and a two-note sighing motif, a sustained cello pedal underneath, long silences, distant and dignified, no percussion, no brass, no synth. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 66 BPM, D minor.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "55d386f9-f551-4620-8ed5-ced2f712415e",
     "generatedAt": "2026-12-21T11:12:11+0900",
     "rawSha256": "2b9cdd64acb15e78b70255b8264a20311c89685cc85dca82071ef35abad3cc8b"
    }
   ],
   "selectionNote": "기준곡. A_2(루프거리 48.1)는 본체 안 긴 정적 구간(기복 7.0 dB)이 있어 제외, 앙상블 팔레트 문장을 넣은 C_1(51.4, 기복 3.8 dB·급고조 1.7 dB) 채택"
  },
  "BGM_02_PREPARATION_DAY": {
   "name": "회색 책상 (The Grey Desk)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.5,
   "trigger": "준비기",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_02_preparation_day.mp3",
   "loopEnd": 90.0,
   "xfade": 3.0,
   "dur": 93.0,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -2.6,
    "file_lufs": -17.5,
    "tp": -2.9
   },
   "sha256": "e4d6aa079af7d2d0a8cbde01b98636aea2ad0fc0cdd3a97f80234c948e46e6cc",
   "bytes": 1861485,
   "src_range": [
    100.3,
    193.3
   ],
   "generation": [
    {
     "local": "raw/BGM_02_PREPARATION_DAY/B_45077297_1.mp3",
     "fileId": "cecdd1b7-0cc6-5065-bb74-93320bdcca62",
     "tool": "varco_music_generate",
     "prompt": "Seamless loop minimalist Eastern European chamber soundtrack, restrained low strings (viola and cello) with delicate soft pizzicato ticking rhythm, sparse thoughtful upright piano and occasional warm somber bassoon phrase, bureaucratic stillness and quiet calculation, understated dynamic range ideal for reading long text, no percussion, no heroic melody. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 74 BPM, E minor.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "45077297-4b7a-4d36-81d5-367400ee706e",
     "generatedAt": "2026-12-21T11:12:17+0900",
     "rawSha256": "9cc6bbb752ce33f1e0f142da045d2d2e3699b1c2dc3110fa86650c3be35b1f9d"
    }
   ],
   "selectionNote": "후보 6곡 중 선택: 루프 교차거리 48.4 · 기준(BGM_01) 음색거리 0.029 · 본체 기복 3.5 dB · 급고조 3.0 dB · 밝기 592 Hz (sound_bgm_eval.py 점수 최저)"
  },
  "BGM_03_TENSION_ESCALATION": {
   "name": "서류 아래의 그림자 (Shadows Under Paper)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.52,
   "trigger": "50주 이후·정권 대응 발생·결행 가능",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_03_tension_escalation.mp3",
   "loopEnd": 96.6,
   "xfade": 3.0,
   "dur": 99.6,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -3.6,
    "file_lufs": -17.4,
    "tp": -4.0
   },
   "sha256": "351f558c8c06b4e8e9de764a26b77e09d924c3bd94d82f3db51709eefc4b1015",
   "bytes": 1993142,
   "src_range": [
    43.0,
    142.6
   ],
   "generation": [
    {
     "local": "raw/BGM_03_TENSION_ESCALATION/C_e5592ca2_2.mp3",
     "fileId": "6d2acb54-2c4b-5b1e-a53e-9ca0f4993e12",
     "tool": "varco_music_generate",
     "prompt": "Suspicious, watchful chamber underscore: repeating muted cello ostinato, low contrabass swells, a dry clarinet bending into dissonance, very soft muffled timpani heartbeat far away, restrained and paranoid, steady level, no action drums, no synth, no brass. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 82 BPM, C minor.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "e5592ca2-268c-4f8b-845d-76d58dbdb4e2",
     "generatedAt": "2026-12-21T11:12:29+0900",
     "rawSha256": "f718b032070fceaaf34ad131ccdc267d05951e31bbc2875d6ad0aebc50661046"
    }
   ],
   "selectionNote": "후보 6곡 중 선택: 루프 교차거리 51.5 · 기준(BGM_01) 음색거리 0.021 · 본체 기복 3.7 dB · 급고조 2.7 dB · 밝기 507 Hz (sound_bgm_eval.py 점수 최저)"
  },
  "BGM_04_EXECUTION_EVE": {
   "name": "새벽을 기다리는 전화 (Telephone Before Dawn)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.56,
   "trigger": "결행 선언·X-00·X-01",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_04_execution_eve.mp3",
   "loopEnd": 88.0,
   "xfade": 3.0,
   "dur": 91.0,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -3.4,
    "file_lufs": -17.5,
    "tp": -3.9
   },
   "sha256": "8d917d2efc73de6b372a35e9e1425c49c2c90ba2dff8997a0e2eb3dcaa16b408",
   "bytes": 1821257,
   "src_range": [
    49.5,
    140.5
   ],
   "generation": [
    {
     "local": "raw/BGM_04_EXECUTION_EVE/B_688df2a2_2.mp3",
     "fileId": "1124ee9c-c223-5b02-a7cc-930f48ec7dfe",
     "tool": "varco_music_generate",
     "prompt": "Seamless loop suspenseful nocturnal chamber score, steady quiet heartbeat-like low double bass pulse, taut delicate high string harmonics, faint rhythmic clockwork tick texture, restrained dark piano notes echoing in cold silence, urgent report-room tension before dawn without loud explosions or action drums. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 88 BPM, F minor.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "688df2a2-10da-43b1-b2cd-0d43051c95be",
     "generatedAt": "2026-12-21T11:12:35+0900",
     "rawSha256": "04b1bed060b64bcf9a1b6fdd3782c5934ca6c1e6b99c8f4a813d8585d539e550"
    }
   ],
   "selectionNote": "후보 6곡 중 선택: 루프 교차거리 55.1 · 기준(BGM_01) 음색거리 0.020 · 본체 기복 5.0 dB · 급고조 2.0 dB · 밝기 445 Hz (sound_bgm_eval.py 점수 최저)"
  },
  "BGM_05_ENDING_SUCCESS": {
   "name": "강 건너의 새벽 (Dawn Across the River)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.55,
   "trigger": "결과 X-02(성공·부분)",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_05_ending_success.mp3",
   "loopEnd": 87.5,
   "xfade": 3.0,
   "dur": 90.5,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -3.8,
    "file_lufs": -17.5,
    "tp": -4.2
   },
   "sha256": "fc022777e81bb2fa2f67922e315252b74d7aec93bcde70672695af5033ecdf31",
   "bytes": 1811330,
   "src_range": [
    86.4,
    176.9
   ],
   "generation": [
    {
     "local": "raw/BGM_05_ENDING_SUCCESS/B_13d3237d_1.mp3",
     "fileId": "62fac5d3-0068-5a1f-b4ba-b6994480a6e8",
     "tool": "varco_music_generate",
     "prompt": "Somber reflective Eastern European orchestral chamber ending theme, slow lyrical solo cello over muted warm viola chords and restrained upright piano, bittersweet cold-dawn atmosphere, ambiguous historic resolution without triumph or victory fanfare, quiet fading resonance. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 68 BPM, A minor to A Dorian.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "13d3237d-f2a7-4a05-8465-ba70e6183e30",
     "generatedAt": "2026-12-21T11:12:43+0900",
     "rawSha256": "13ffeadcf768ce3bf17cd24bfe690320ad22672fc5fbd8d281b016ba15c7dfc1"
    }
   ],
   "selectionNote": "후보 6곡 중 선택: 루프 교차거리 65.4 · 기준(BGM_01) 음색거리 0.016 · 본체 기복 2.8 dB · 급고조 1.2 dB · 밝기 533 Hz (sound_bgm_eval.py 점수 최저)"
  },
  "BGM_06_ENDING_FAILURE": {
   "name": "닫힌 서류철 (Closed Dossier)",
   "category": "bgm",
   "channel": "bgm",
   "gain": 0.52,
   "trigger": "실패 결과·Game Over·비결행",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": true,
   "mono": false,
   "loop": true,
   "file": "bgm/bgm_06_ending_failure.mp3",
   "loopEnd": 63.8,
   "xfade": 3.0,
   "dur": 66.8,
   "loudness": {
    "body_lufs": -17.0,
    "body_tp": -2.8,
    "file_lufs": -17.5,
    "tp": -3.1
   },
   "sha256": "d53486b8b9f7bffa58a33217a05c55e86cb5a8358f83c87cfc44da11ca525a15",
   "bytes": 1337469,
   "src_range": [
    62.1,
    128.9
   ],
   "generation": [
    {
     "local": "raw/BGM_06_ENDING_FAILURE/C_c7bd74c9_1.mp3",
     "fileId": "1ab767a7-04d5-5e17-9350-b4113fbdbda1",
     "tool": "varco_music_generate",
     "prompt": "Closed file, empty office: a sparse upright piano slowly descending over a fading bowed contrabass drone, long pauses, resigned and quiet, unfinished history, minimal reverb, no drums, no strings swell, no synth. Ensemble kept consistent: felt upright piano, solo cello, viola, contrabass, bassoon, clarinet, a faint bayan accordion breath only as texture; intimate small wooden room recording with slight analog warmth. Instrumental only. 58 BPM, D minor.",
     "varcoPrompt": null,
     "sourceFileId": null,
     "taskId": "c7bd74c9-efe1-43a3-8622-5be18b7a3f3e",
     "generatedAt": "2026-12-21T11:12:54+0900",
     "rawSha256": "03ebc5c0b0aab38ab13578f5a46a8692147a0abdf4ae7705c3767ac0cb395259"
    }
   ],
   "selectionNote": "후보 6곡 중 선택: B_1(루프거리 71.2)과 점수 근소 차 — 실패 결말에 맞는 가장 어둡고 성긴 저음역(밝기 360 Hz·고역 0.3%%)·기준곡 음색거리 최소(0.014)인 C_1 채택, 루프거리 83.2 는 3초 교차로 흡수"
  },
  "PHOTO_DEAL": {
   "name": "사진 꺼내 놓기",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.85,
   "trigger": "삽화 사진이 책상 위에 내려놓일 때",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/photo_deal_1.mp3",
    "sfx/photo_deal_2.mp3",
    "sfx/photo_deal_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/photo_deal_1.mp3",
     "dur": 0.898,
     "sp": -4.5,
     "tp": -4.5,
     "sha256": "6be9f226df72920b68651d56c04196b1eb3e13e58cda59f5422f961abeab322f",
     "bytes": 13574,
     "src": "raw/PHOTO_DEAL/A_00_5.wav",
     "src_range": [
      4.712,
      5.61
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/photo_deal_2.mp3",
     "dur": 0.838,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "165d8ddb4407fe619df50b11f423c62248650834c9e551eb4b0078fa39619e4d",
     "bytes": 12843,
     "src": "raw/PHOTO_DEAL/A_00_4.wav",
     "src_range": [
      0.057,
      0.895
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/photo_deal_3.mp3",
     "dur": 0.673,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "1572c428e709e6f5b0ab9c3930830c21e40b7f0eeb86fd9a71e397a8088e69c9",
     "bytes": 10283,
     "src": "raw/PHOTO_DEAL/A_00_5.wav",
     "src_range": [
      0.827,
      1.5
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/PHOTO_DEAL/A_00_5.wav",
     "fileId": "02512fd8-6ce5-410e-b426-71f52848cbb2",
     "tool": "varco_text_to_sound",
     "prompt": "A glossy photograph print being laid down onto a wooden desk: a soft paper slide, then a gentle flat tap of landing, dry, close microphone, no reverb, no music",
     "varcoPrompt": "Soft sliding sound of a photograph on a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:05+0900",
     "rawSha256": "2b70440718e9998afc72b7cfcac4bea505f9deec855a6956227ae1b54b4bbf60"
    },
    {
     "local": "r1/raw/PHOTO_DEAL/A_00_4.wav",
     "fileId": "934293c8-cb6f-4fd0-a3ad-a798fd7a16f9",
     "tool": "varco_text_to_sound",
     "prompt": "A glossy photograph print being laid down onto a wooden desk: a soft paper slide, then a gentle flat tap of landing, dry, close microphone, no reverb, no music",
     "varcoPrompt": "Soft sliding sound of a photograph on a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:05+0900",
     "rawSha256": "ade4daa9d960bbfcd791cf92266d969e5ea867cebf6af101f782424f92104bc8"
    },
    {
     "local": "r1/raw/PHOTO_DEAL/A_00_5.wav",
     "fileId": "02512fd8-6ce5-410e-b426-71f52848cbb2",
     "tool": "varco_text_to_sound",
     "prompt": "A glossy photograph print being laid down onto a wooden desk: a soft paper slide, then a gentle flat tap of landing, dry, close microphone, no reverb, no music",
     "varcoPrompt": "Soft sliding sound of a photograph on a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:05+0900",
     "rawSha256": "2b70440718e9998afc72b7cfcac4bea505f9deec855a6956227ae1b54b4bbf60"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "PHOTO_STOW": {
   "name": "사진 거두기(눌러서 계속)",
   "category": "ui",
   "channel": "sfx",
   "gain": 1.0,
   "trigger": "사진을 눌러 거두는 순간 — 선명하게(BGM 잠시 낮춤)",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/photo_stow_1.mp3",
    "sfx/photo_stow_2.mp3",
    "sfx/photo_stow_3.mp3",
    "sfx/photo_stow_4.mp3"
   ],
   "variants": 4,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": true,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/photo_stow_1.mp3",
     "dur": 0.358,
     "sp": -2.1,
     "tp": -2.1,
     "sha256": "5021732c7d9b2115c431396f924250657afe6550da980b6e9b47098dd3a0e853",
     "bytes": 5894,
     "src": "raw/PHOTO_STOW/A_00_1.wav",
     "src_range": [
      4.687,
      5.045
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/photo_stow_2.mp3",
     "dur": 0.518,
     "sp": -2.5,
     "tp": -2.5,
     "sha256": "2890e320f73cefcd7b96333e941112f0f0a8790908f97b8da2942df9627e8653",
     "bytes": 8089,
     "src": "raw/PHOTO_STOW/A_00_2.wav",
     "src_range": [
      1.432,
      1.95
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/photo_stow_3.mp3",
     "dur": 0.488,
     "sp": -2.4,
     "tp": -2.4,
     "sha256": "838552530342facb2d7b9d7f5c4c2531eac6e7ca992eb3c903cac81c539f7cf4",
     "bytes": 7723,
     "src": "raw/PHOTO_STOW/A_00_3.wav",
     "src_range": [
      0.012,
      0.5
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/photo_stow_4.mp3",
     "dur": 0.398,
     "sp": -2.2,
     "tp": -2.2,
     "sha256": "626870a4d96b00d6d7ac04dc816c70af80217236be95ad21f722f85e51b70cff",
     "bytes": 6626,
     "src": "raw/PHOTO_STOW/A_00_4.wav",
     "src_range": [
      0.617,
      1.015
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/PHOTO_STOW/A_00_1.wav",
     "fileId": "d08102cb-c27b-4175-b31e-b28d08f31b01",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "2e8c6a960c7b9497abc166932bac8447d6233069b911b18df8b77a614f965ba3"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_2.wav",
     "fileId": "7f740425-ff51-4891-aa46-b83a1d6ea699",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "961b4010f2a62d6395746ea1eaa0156e5a9326713e32e00ed497c610394aa322"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_3.wav",
     "fileId": "7e990715-9a98-4c59-ba5a-508931086594",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "92afb966f1aec28c3efe034fb7848e08d3b3b2c7306a95cdf6a6773c29b261f2"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_4.wav",
     "fileId": "7bf0927d-da08-442c-87a3-18af5a7c9e15",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "3ca3e3f288a272c6592731995cf22caa3b5364ecefebe3817b3b96732b842e62"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "DLG_NEXT": {
   "name": "대화 다음 말",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.55,
   "trigger": "인물 대화에서 클릭해 다음 말로 넘어갈 때",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/dlg_next_1.mp3",
    "sfx/dlg_next_2.mp3",
    "sfx/dlg_next_3.mp3",
    "sfx/dlg_next_4.mp3"
   ],
   "variants": 4,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/dlg_next_1.mp3",
     "dur": 0.088,
     "sp": -6.5,
     "tp": -6.5,
     "sha256": "d0e022b5ba66f0da7d77dd875ed3e1b1c1f3470d70ec87ccdc7282a374e15b97",
     "bytes": 2237,
     "src": "raw/DLG_NEXT/A_00_2.wav",
     "src_range": [
      3.207,
      3.295
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_next_2.mp3",
     "dur": 0.158,
     "sp": -6.4,
     "tp": -6.4,
     "sha256": "2010fbdacd92dad00c8acf419e3d28c0ae53b3dfbf153e65d27ba4b2d7573c9a",
     "bytes": 3334,
     "src": "raw/DLG_NEXT/A_00_4.wav",
     "src_range": [
      4.797,
      4.955
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_next_3.mp3",
     "dur": 0.083,
     "sp": -6.3,
     "tp": -6.3,
     "sha256": "93fd0188d0d4f9619b348dedddecca17df2026463596705a5a1a3baeb1911f99",
     "bytes": 2237,
     "src": "raw/DLG_NEXT/A_00_1.wav",
     "src_range": [
      6.797,
      6.88
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_next_4.mp3",
     "dur": 0.123,
     "sp": -6.4,
     "tp": -6.4,
     "sha256": "9dd9d5f785896e560056aa44585f1121e4a8c2b25f969a7be66ee99551a52c25",
     "bytes": 2603,
     "src": "raw/DLG_NEXT/B_01_5.wav",
     "src_range": [
      1.427,
      1.55
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/DLG_NEXT/A_00_2.wav",
     "fileId": "e895bf62-a710-4c28-b458-d7c82851d446",
     "tool": "varco_text_to_sound",
     "prompt": "A very short soft tick of a thumb flicking the edge of a small paper note card, a single quiet dry tick, close microphone, no reverb, no music",
     "varcoPrompt": "Soft tick of a thumb flicking a paper note card",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:10+0900",
     "rawSha256": "9e0b2b375a54cace0379e4a9fe36cc3db013a7f1bc2e2d9bddfccd7a2084ba05"
    },
    {
     "local": "r1/raw/DLG_NEXT/A_00_4.wav",
     "fileId": "0e2fd099-5393-4cb4-82ae-4ccee1edac25",
     "tool": "varco_text_to_sound",
     "prompt": "A very short soft tick of a thumb flicking the edge of a small paper note card, a single quiet dry tick, close microphone, no reverb, no music",
     "varcoPrompt": "Soft tick of a thumb flicking a paper note card",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:10+0900",
     "rawSha256": "1a6e78917f8a686984c646f3a372ee7ae681f7471b3b5657eafe3aa36f485d81"
    },
    {
     "local": "r1/raw/DLG_NEXT/A_00_1.wav",
     "fileId": "592158b1-53bc-468b-87b1-896aaae98daa",
     "tool": "varco_text_to_sound",
     "prompt": "A very short soft tick of a thumb flicking the edge of a small paper note card, a single quiet dry tick, close microphone, no reverb, no music",
     "varcoPrompt": "Soft tick of a thumb flicking a paper note card",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:10+0900",
     "rawSha256": "bda3060de0c05fb0913bfd01aad87f9fad82edceeb6c3871151c1e6c23a76ca8"
    },
    {
     "local": "r1/raw/DLG_NEXT/B_01_5.wav",
     "fileId": "4f889876-655b-48c9-8c45-3df0eadfc56e",
     "tool": "varco_text_to_sound",
     "prompt": "A quiet single tap of a fingernail on a thick paper card lying on wood, subtle, very short, dry, no reverb",
     "varcoPrompt": "Single tap of a fingernail on thick paper",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:26+0900",
     "rawSha256": "534b6266f78e2a354a2a5f1c134bc8dcb0164051a2fc5c410cd8525d788b4f84"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "DLG_SPK": {
   "name": "대화 화자 바뀜",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.6,
   "trigger": "다음 말의 화자가 바뀔 때",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/dlg_spk_1.mp3",
    "sfx/dlg_spk_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/dlg_spk_1.mp3",
     "dur": 0.488,
     "sp": -5.3,
     "tp": -5.3,
     "sha256": "e84bc1ce4816e5e07ff2996bfc9dc3fa4bfe838dce798974400d0d1175f5e79d",
     "bytes": 7723,
     "src": "raw/DLG_SPK/A_00_4.wav",
     "src_range": [
      3.422,
      3.91
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_spk_2.mp3",
     "dur": 0.798,
     "sp": -5.4,
     "tp": -5.4,
     "sha256": "e46710731072aeafa62db23bc0a9acf7080eac48305946e1078ea9f612d11169",
     "bytes": 12112,
     "src": "raw/DLG_SPK/A_00_2.wav",
     "src_range": [
      0.427,
      1.225
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/DLG_SPK/A_00_4.wav",
     "fileId": "9cb16d62-7706-4afa-8acd-7a020db1fc28",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "e68e93b2786bfc7286441fbea65c95e3872e43a7ef1453df1af166fe1d7f59aa"
    },
    {
     "local": "r1/raw/DLG_SPK/A_00_2.wav",
     "fileId": "323a9bbc-3f64-4c9d-9935-b9b8c8b7c568",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "16c4f0f6f08015612fb6e1eb2af62761fd2978ce1274e03fa8bed7260134f786"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "DLG_ALL": {
   "name": "대화 모두 펼치기",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.65,
   "trigger": "「대화 모두 펼치기」",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/dlg_all_1.mp3",
    "sfx/dlg_all_2.mp3",
    "sfx/dlg_all_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/dlg_all_1.mp3",
     "dur": 0.403,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "1cfc8a80ff6c8763f0ef4f68a551296cae85ca47bd025ccd1d203329c9958134",
     "bytes": 6626,
     "src": "raw/DLG_ALL/A_00_2.wav",
     "src_range": [
      2.267,
      2.67
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_all_2.mp3",
     "dur": 0.298,
     "sp": -5.7,
     "tp": -5.7,
     "sha256": "b9cf602e38c4eedd5f0c0a1ca50815a665a4a6f4e99963bbec2a8f765532faf5",
     "bytes": 5163,
     "src": "raw/DLG_ALL/A_00_2.wav",
     "src_range": [
      3.152,
      3.45
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/dlg_all_3.mp3",
     "dur": 0.388,
     "sp": -5.7,
     "tp": -5.7,
     "sha256": "98f82890382126f64b0b725a2fcca9b32ab059b1da91c27dccb82e2332220768",
     "bytes": 6260,
     "src": "raw/DLG_ALL/A_00_2.wav",
     "src_range": [
      1.372,
      1.76
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/DLG_ALL/A_00_2.wav",
     "fileId": "b4ab566a-3ef6-4dbe-872d-9e25c360f59a",
     "tool": "varco_text_to_sound",
     "prompt": "A quick riffle of pages fanned with a thumb, a short paper flutter of half a second, dry, close microphone, no music",
     "varcoPrompt": "Quick riffle of pages fanned with a thumb",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:57+0900",
     "rawSha256": "c91b9ecbff120ff590dad572bd956717499e72db543e51c1678b5882d9b3ca2b"
    },
    {
     "local": "r1/raw/DLG_ALL/A_00_2.wav",
     "fileId": "b4ab566a-3ef6-4dbe-872d-9e25c360f59a",
     "tool": "varco_text_to_sound",
     "prompt": "A quick riffle of pages fanned with a thumb, a short paper flutter of half a second, dry, close microphone, no music",
     "varcoPrompt": "Quick riffle of pages fanned with a thumb",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:57+0900",
     "rawSha256": "c91b9ecbff120ff590dad572bd956717499e72db543e51c1678b5882d9b3ca2b"
    },
    {
     "local": "r1/raw/DLG_ALL/A_00_2.wav",
     "fileId": "b4ab566a-3ef6-4dbe-872d-9e25c360f59a",
     "tool": "varco_text_to_sound",
     "prompt": "A quick riffle of pages fanned with a thumb, a short paper flutter of half a second, dry, close microphone, no music",
     "varcoPrompt": "Quick riffle of pages fanned with a thumb",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:57+0900",
     "rawSha256": "c91b9ecbff120ff590dad572bd956717499e72db543e51c1678b5882d9b3ca2b"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "CLOCK_TICK": {
   "name": "시계 째깍",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.34,
   "trigger": "시간이 흐르는 동안 1초 간격(째)",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/clock_tick_1.mp3",
    "sfx/clock_tick_2.mp3",
    "sfx/clock_tick_3.mp3",
    "sfx/clock_tick_4.mp3",
    "sfx/clock_tick_5.mp3"
   ],
   "variants": 5,
   "pitchJitter": 0.01,
   "gainJitterDb": 0.5,
   "cooldownMs": 200,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/clock_tick_1.mp3",
     "dur": 0.12,
     "sp": -7.1,
     "tp": -7.1,
     "sha256": "b18724ea273aba0e44cefdc9f70645f44547c77493beea3179cdedb64965631a",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/C_02_2.wav",
     "src_range": [
      3.46,
      3.58
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tick_2.mp3",
     "dur": 0.12,
     "sp": -6.4,
     "tp": -6.4,
     "sha256": "9bad20af8434fb0a4b712400525f489d7b776ac6a61454d4ae94352ad53cd5c5",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/C_02_2.wav",
     "src_range": [
      4.23,
      4.35
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tick_3.mp3",
     "dur": 0.12,
     "sp": -6.1,
     "tp": -6.1,
     "sha256": "42b4b0984fb14c9eeccb27300b4875c4425b506ba94ff75d8b02e69a7165201e",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/C_02_2.wav",
     "src_range": [
      6.23,
      6.35
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tick_4.mp3",
     "dur": 0.12,
     "sp": -7.0,
     "tp": -7.0,
     "sha256": "2e58d5c55617f48e88348664bf6dd55b53f08ae72d12b1d5d141e6008c7bfb31",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/A_00_5.wav",
     "src_range": [
      4.78,
      4.9
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tick_5.mp3",
     "dur": 0.12,
     "sp": -6.2,
     "tp": -6.2,
     "sha256": "9a12d673df181eec1fe8b5d1db3bc775c79e7862650de113f4cb681a0bffe7f8",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/B_01_1.wav",
     "src_range": [
      2.76,
      2.88
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/CLOCK_TICK/C_02_2.wav",
     "fileId": "4c74bd95-7999-417a-a0ad-0d583205966b",
     "tool": "varco_text_to_sound",
     "prompt": "A pocket watch ticking steadily, quiet fine mechanical ticks, close microphone, no music",
     "varcoPrompt": "Steady ticking of a pocket watch",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:46+0900",
     "rawSha256": "f9f24d7cfb05bd87a2dd43c6e422e2a5629432c06cb3a9da5750c62c6749a733"
    },
    {
     "local": "r1/raw/CLOCK_TICK/C_02_2.wav",
     "fileId": "4c74bd95-7999-417a-a0ad-0d583205966b",
     "tool": "varco_text_to_sound",
     "prompt": "A pocket watch ticking steadily, quiet fine mechanical ticks, close microphone, no music",
     "varcoPrompt": "Steady ticking of a pocket watch",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:46+0900",
     "rawSha256": "f9f24d7cfb05bd87a2dd43c6e422e2a5629432c06cb3a9da5750c62c6749a733"
    },
    {
     "local": "r1/raw/CLOCK_TICK/C_02_2.wav",
     "fileId": "4c74bd95-7999-417a-a0ad-0d583205966b",
     "tool": "varco_text_to_sound",
     "prompt": "A pocket watch ticking steadily, quiet fine mechanical ticks, close microphone, no music",
     "varcoPrompt": "Steady ticking of a pocket watch",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:46+0900",
     "rawSha256": "f9f24d7cfb05bd87a2dd43c6e422e2a5629432c06cb3a9da5750c62c6749a733"
    },
    {
     "local": "r1/raw/CLOCK_TICK/A_00_5.wav",
     "fileId": "f51e93af-20f0-4671-93bf-efee07637f6a",
     "tool": "varco_text_to_sound",
     "prompt": "A single tick of a mechanical wall clock, dry crisp wooden-cased click, very short, close microphone, no room reverb, no music",
     "varcoPrompt": "Single tick of a mechanical wall clock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:12+0900",
     "rawSha256": "b45df366ea91592cca8ccc56fe0545f479121022858894bcb9e1a1ce5675f4a6"
    },
    {
     "local": "r1/raw/CLOCK_TICK/B_01_1.wav",
     "fileId": "27d2113d-eed9-42c5-86ab-0cf97704f40f",
     "tool": "varco_text_to_sound",
     "prompt": "Slow steady ticking of an old mechanical wall clock, tick tock tick tock, eight seconds, dry, close microphone, quiet room, no music",
     "varcoPrompt": "Slow ticking of an old mechanical clock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:28+0900",
     "rawSha256": "88f16be4714908a435b3b24dd53ca80c2a8494362b23e94b42cd3b41a29e9c76"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "CLOCK_TOCK": {
   "name": "시계 딱",
   "category": "evt",
   "channel": "sfx",
   "gain": 0.32,
   "trigger": "시간이 흐르는 동안 1초 간격(깍)",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/clock_tock_1.mp3",
    "sfx/clock_tock_2.mp3",
    "sfx/clock_tock_3.mp3",
    "sfx/clock_tock_4.mp3"
   ],
   "variants": 4,
   "pitchJitter": 0.01,
   "gainJitterDb": 0.5,
   "cooldownMs": 200,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/clock_tock_1.mp3",
     "dur": 0.12,
     "sp": -5.7,
     "tp": -5.7,
     "sha256": "afa0d12063ca6dd70fb80c599a6c23c40b6f6213021a9341fd4e3468fc383a5e",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/C_02_2.wav",
     "src_range": [
      7.89,
      8.01
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tock_2.mp3",
     "dur": 0.12,
     "sp": -6.5,
     "tp": -6.5,
     "sha256": "d44cb79ce50c9a871272eb8d4d07b2336ef4fe4a308dbbe039cb1e9e3c4956e4",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/C_02_2.wav",
     "src_range": [
      8.53,
      8.65
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tock_3.mp3",
     "dur": 0.12,
     "sp": -6.5,
     "tp": -6.5,
     "sha256": "d20bbd6809b8c26a0814d34777df4869e2e8d4959ee90b7db6721dbada36c7e9",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/B_01_4.wav",
     "src_range": [
      0.38,
      0.5
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/clock_tock_4.mp3",
     "dur": 0.12,
     "sp": -6.9,
     "tp": -6.9,
     "sha256": "0ab3cf86f29b3b1d9a993a88c3bfb806c81b32b5e308fb55265bb57db50e68c2",
     "bytes": 2603,
     "src": "raw/CLOCK_TICK/A_00_5.wav",
     "src_range": [
      7.25,
      7.37
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/CLOCK_TICK/C_02_2.wav",
     "fileId": "4c74bd95-7999-417a-a0ad-0d583205966b",
     "tool": "varco_text_to_sound",
     "prompt": "A pocket watch ticking steadily, quiet fine mechanical ticks, close microphone, no music",
     "varcoPrompt": "Steady ticking of a pocket watch",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:46+0900",
     "rawSha256": "f9f24d7cfb05bd87a2dd43c6e422e2a5629432c06cb3a9da5750c62c6749a733"
    },
    {
     "local": "r1/raw/CLOCK_TICK/C_02_2.wav",
     "fileId": "4c74bd95-7999-417a-a0ad-0d583205966b",
     "tool": "varco_text_to_sound",
     "prompt": "A pocket watch ticking steadily, quiet fine mechanical ticks, close microphone, no music",
     "varcoPrompt": "Steady ticking of a pocket watch",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:46+0900",
     "rawSha256": "f9f24d7cfb05bd87a2dd43c6e422e2a5629432c06cb3a9da5750c62c6749a733"
    },
    {
     "local": "r1/raw/CLOCK_TICK/B_01_4.wav",
     "fileId": "e8222553-e254-42df-bf7b-425fc9d99a0e",
     "tool": "varco_text_to_sound",
     "prompt": "Slow steady ticking of an old mechanical wall clock, tick tock tick tock, eight seconds, dry, close microphone, quiet room, no music",
     "varcoPrompt": "Slow ticking of an old mechanical clock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:28+0900",
     "rawSha256": "dc69cfc6812cedea72b8054b4ddb3b263d2cca713cb498d3e22f675eb2e4937a"
    },
    {
     "local": "r1/raw/CLOCK_TICK/A_00_5.wav",
     "fileId": "f51e93af-20f0-4671-93bf-efee07637f6a",
     "tool": "varco_text_to_sound",
     "prompt": "A single tick of a mechanical wall clock, dry crisp wooden-cased click, very short, close microphone, no room reverb, no music",
     "varcoPrompt": "Single tick of a mechanical wall clock",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:05:12+0900",
     "rawSha256": "b45df366ea91592cca8ccc56fe0545f479121022858894bcb9e1a1ce5675f4a6"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "CHOICE_GOOD": {
   "name": "선택지 암시 — 밝은 쪽",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.5,
   "trigger": "좋은 쪽으로 읽히는 선택지를 누를 때(따뜻한 두 음)",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/choice_good_1.mp3",
    "sfx/choice_good_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/choice_good_1.mp3",
     "dur": 1.29,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "0204d944437cd406e0106404f0104674ba9a4dae7833c1d55db8fbf5d80561cc",
     "bytes": 19060,
     "src": "raw/CHOICE_GOOD/A_00_1.wav",
     "src_range": [
      0.06,
      1.35
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/choice_good_2.mp3",
     "dur": 1.15,
     "sp": -5.5,
     "tp": -5.5,
     "sha256": "31f485607d54dc2c593417f7e187c442898366f326f9673805ac7e719ff834dc",
     "bytes": 17232,
     "src": "raw/CHOICE_GOOD/A_00_5.wav",
     "src_range": [
      0.0,
      1.15
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/CHOICE_GOOD/A_00_1.wav",
     "fileId": "ee34b53d-849e-434c-8971-7604431d2456",
     "tool": "varco_text_to_sound",
     "prompt": "A single soft warm upright piano note rising to a consonant fifth, gentle and hopeful, short, quiet, felt hammer, no long reverb tail",
     "varcoPrompt": "A single soft piano note rising to a fifth",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:06:01+0900",
     "rawSha256": "9798f8e84385cb4ccd81f604d8d3b210786dc6558a1109ae23330d699831def9"
    },
    {
     "local": "r1/raw/CHOICE_GOOD/A_00_5.wav",
     "fileId": "fa0bb6dd-8ae6-4e4d-80f0-2c4af78a505d",
     "tool": "varco_text_to_sound",
     "prompt": "A single soft warm upright piano note rising to a consonant fifth, gentle and hopeful, short, quiet, felt hammer, no long reverb tail",
     "varcoPrompt": "A single soft piano note rising to a fifth",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:06:01+0900",
     "rawSha256": "f22507b75ece82b88107fda3f536140c3404011fc0c15300adb91174c425c3b6"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "CHOICE_BAD": {
   "name": "선택지 암시 — 어두운 쪽",
   "category": "ui",
   "channel": "sfx",
   "gain": 0.6,
   "trigger": "위험·불길로 읽히는 선택지를 누를 때(낮고 둔한 두 음)",
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/choice_bad_1.mp3",
    "sfx/choice_bad_2.mp3",
    "sfx/choice_bad_3.mp3"
   ],
   "variants": 3,
   "pitchJitter": 0.02,
   "gainJitterDb": 0.8,
   "cooldownMs": 40,
   "duck": false,
   "duckHold": 450,
   "files": [
    {
     "file": "sfx/choice_bad_1.mp3",
     "dur": 1.31,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "a1a5245a26227bb1a674ce1f567ad600e4494208f65bd6f634799407801e1ae5",
     "bytes": 19426,
     "src": "raw/CHOICE_BAD/C_02_1.wav",
     "src_range": [
      0.03,
      1.34
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/choice_bad_2.mp3",
     "dur": 1.31,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "d94a3cdf091f63afeaf42c6fc691d2bfd5971ba49084f6dff4a761582eb4d14b",
     "bytes": 19426,
     "src": "raw/CHOICE_BAD/C_02_2.wav",
     "src_range": [
      0.03,
      1.34
     ],
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/choice_bad_3.mp3",
     "dur": 1.31,
     "sp": -4.4,
     "tp": -4.4,
     "sha256": "c1f40d2b614b1ac943b0a32281f8b9e0a6f71ebd59a650578caf5117326a77c2",
     "bytes": 19426,
     "src": "raw/CHOICE_BAD/E_04_1.wav",
     "src_range": [
      0.06,
      1.37
     ],
     "preroll_ms": 2.0
    }
   ],
   "generation": [
    {
     "local": "r1/raw/CHOICE_BAD/C_02_1.wav",
     "fileId": "579e292c-1021-4a8c-b248-55c19cbdee34",
     "tool": "varco_text_to_sound",
     "prompt": "Two short descending dull notes on a muted upright piano in the middle register, a minor second dissonance, dark and ominous but quiet, no sub bass",
     "varcoPrompt": "Two descending dull notes on a muted piano",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:08:30+0900",
     "rawSha256": "277ba89c82b01d8333a068a9322ee235e66a8e3dd7982cddd8988e55d49afab8"
    },
    {
     "local": "r1/raw/CHOICE_BAD/C_02_2.wav",
     "fileId": "71c9fb62-4562-4e2e-8b3f-be7f8f28294c",
     "tool": "varco_text_to_sound",
     "prompt": "Two short descending dull notes on a muted upright piano in the middle register, a minor second dissonance, dark and ominous but quiet, no sub bass",
     "varcoPrompt": "Two descending dull notes on a muted piano",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:08:30+0900",
     "rawSha256": "ca8cb3bed0d2e34270db40fc6800e6d463a5cf86bb0a155fd210d867dd6cb3da"
    },
    {
     "local": "r1/raw/CHOICE_BAD/E_04_1.wav",
     "fileId": "81c8b20b-023f-44e8-b647-73686306b5a3",
     "tool": "varco_text_to_sound",
     "prompt": "A dull wooden knock followed by a faint descending two-note groan of a bass clarinet in the mid-low register, ominous, short, quiet",
     "varcoPrompt": "Dull knock on a wooden surface",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:09:00+0900",
     "rawSha256": "befd9b36140ca3fe4dd8de7efaae15a86569204338d6240a94ed80759641a8bf"
    }
   ],
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "selectionNote": "S01-SOUND-USER-QA-01 R1 — 객관 지표(분할·스펙트럼)로 후보를 줄이고 사람이 시트를 보고 고름. 청취 검수 전",
   "addedIn": "R1"
  },
  "SIGN_PEN_WRITE": {
   "name": "결행 명령서에 서명하기",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.5,
   "trigger": "결행 명령서 서명(X-00 3/3) — 필기 1.9초와 같은 시간표",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/sign_pen_write_1.mp3",
    "sfx/sign_pen_write_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0,
   "gainJitterDb": 0.5,
   "cooldownMs": 400,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/sign_pen_write_1.mp3",
     "dur": 2.462,
     "sp": -5.2,
     "tp": -5.2,
     "sha256": "2aab0a778888a7f8336c84ab071c3161ae90cc4c73103e9e469907fa95cd9695",
     "bytes": 35493,
     "src": "재가공: photo_stow_1.mp3, photo_stow_2.mp3, photo_stow_3.mp3, photo_stow_4.mp3, dlg_spk_1.mp3, dlg_spk_2.mp3, doc_page_turn_1.mp3, doc_page_turn_2.mp3, doc_page_turn_3.mp3",
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/sign_pen_write_2.mp3",
     "dur": 2.462,
     "sp": -4.2,
     "tp": -4.2,
     "sha256": "a0b0c63e6c87acff2bd7f21fbb7e7221a9c5cc4afb2cb5c5aad46fabf220e64a",
     "bytes": 35493,
     "src": "재가공: photo_stow_1.mp3, photo_stow_2.mp3, photo_stow_3.mp3, photo_stow_4.mp3, dlg_spk_1.mp3, dlg_spk_2.mp3, doc_page_turn_1.mp3, doc_page_turn_2.mp3, doc_page_turn_3.mp3",
     "preroll_ms": 2.0
    }
   ],
   "derivedFrom": [
    "PHOTO_STOW",
    "DLG_SPK",
    "DOC_PAGE_TURN"
   ],
   "generation": [
    {
     "local": "r1/raw/PHOTO_STOW/A_00_1.wav",
     "fileId": "d08102cb-c27b-4175-b31e-b28d08f31b01",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "2e8c6a960c7b9497abc166932bac8447d6233069b911b18df8b77a614f965ba3"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_2.wav",
     "fileId": "7f740425-ff51-4891-aa46-b83a1d6ea699",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "961b4010f2a62d6395746ea1eaa0156e5a9326713e32e00ed497c610394aa322"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_3.wav",
     "fileId": "7e990715-9a98-4c59-ba5a-508931086594",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "92afb966f1aec28c3efe034fb7848e08d3b3b2c7306a95cdf6a6773c29b261f2"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_4.wav",
     "fileId": "7bf0927d-da08-442c-87a3-18af5a7c9e15",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "3ca3e3f288a272c6592731995cf22caa3b5364ecefebe3817b3b96732b842e62"
    },
    {
     "local": "r1/raw/DLG_SPK/A_00_4.wav",
     "fileId": "9cb16d62-7706-4afa-8acd-7a020db1fc28",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "e68e93b2786bfc7286441fbea65c95e3872e43a7ef1453df1af166fe1d7f59aa"
    },
    {
     "local": "r1/raw/DLG_SPK/A_00_2.wav",
     "fileId": "323a9bbc-3f64-4c9d-9935-b9b8c8b7c568",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "16c4f0f6f08015612fb6e1eb2af62761fd2978ce1274e03fa8bed7260134f786"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    }
   ],
   "selectionNote": "S01-SIGNATURE-IMPACT-01 R1 — 새로 생성하지 않고 이미 채택한 VARCO 음원을 재가공. 청취 검수 전",
   "addedIn": "R2"
  },
  "SIGN_PEN_SHORT": {
   "name": "서류에 이름 적기",
   "category": "doc",
   "channel": "sfx",
   "gain": 0.36,
   "trigger": "이름이 서류에 남는 선택(B-005 보증서 · B-017 천거서/서약서 · HIF5-02 연수 동의서) — 필기 1.0초와 같은 시간표",
   "rights": {
    "source": "VARCO Sound (NC AI) 생성",
    "provider": "주식회사 엔씨에이아이(NC AI) — https://sound.varco.ai",
    "plan": "MAX (유료) — varco_account 조회: Tier MAX / Paid user: yes (2026-12-21)",
    "basisShort": "유료 플랜 상업적 이용 가능(요금제 권리표) · 이용약관 라이선스 조항",
    "basis": [
     {
      "doc": "VARCO 요금제 — Sound 플랜 비교표 「권리 · 라이선스」",
      "url": "https://www.varco.ai/home/ko/pricing?service=SOUND",
      "quote": "라이선스: Free 상업적 이용 불가 / Lite·Standard·Max 상업적 이용 가능",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI Terms of Use (Updated 2026.04.22) — License to Use the Services",
      "url": "https://terms.varco.ai/Terms-of-Use-2b90435c2d75805db85ec940a235c933",
      "quote": "Your license rights may be different if you have purchased a different license as set forth on the Pricing page",
      "checked": "2026-12-21"
     },
     {
      "doc": "NC AI 서비스 이용약관(한국어, 참고 번역) · 대한민국 특별약관(2025.12.05 시행)",
      "url": "https://terms.varco.ai/2b90435c2d7580279d4bd9b9dcd573ac",
      "quote": "요금표 또는 유효한 구매 주문에서 정하는 바에 따라 별도의 라이선스를 구매했다면 라이선스 권리가 다를 수 있습니다",
      "checked": "2026-12-21"
     }
    ],
    "commercial": true,
    "editing": "허용으로 판단 — 약관·요금제에 자르기·정규화·루프·포맷 변환 금지 조항 없음(서비스 자체가 Variation·Looping 제공). 금지 사항: 출력값으로 경쟁 AI 모델 개발·학습, 법령·제3자 권리 침해.",
    "redistribution": "게임에 포함한 배포 — 유료 플랜 상업적 이용 범위. 원본 음원 단독 재판매·소재집 배포는 이번 범위 밖(검토하지 않음).",
    "attributionRequired": false,
    "attributionText": "",
    "aiLabel": "약관: 출력값은 법적으로 필요할 경우 AI 생성물로 표시될 수 있음 → 크레딧에 생성형 AI 음향임을 자발 표기",
    "caveat": "약관 기본 라이선스 문구(개인적·비상업적, 출력값 내부 업무 목적)는 요금제 표의 유료 플랜 라이선스로 대체된다는 해석에 근거한다. 결제·플랜 이력 보존 권장. 서면 확인이 필요하면 support-ncai@ncsoft.com 문의(미실시)."
   },
   "stream": false,
   "mono": true,
   "takes": [
    "sfx/sign_pen_short_1.mp3",
    "sfx/sign_pen_short_2.mp3"
   ],
   "variants": 2,
   "pitchJitter": 0,
   "gainJitterDb": 0.5,
   "cooldownMs": 400,
   "duck": false,
   "duckHold": 600,
   "files": [
    {
     "file": "sfx/sign_pen_short_1.mp3",
     "dur": 1.062,
     "sp": -4.8,
     "tp": -4.8,
     "sha256": "0639b56f10391f5a210f8aa712ba26babe04800bb18611fa2ae14f9959a020a7",
     "bytes": 15745,
     "src": "재가공: photo_stow_1.mp3, photo_stow_2.mp3, photo_stow_3.mp3, photo_stow_4.mp3, dlg_spk_1.mp3, dlg_spk_2.mp3, doc_page_turn_1.mp3, doc_page_turn_2.mp3, doc_page_turn_3.mp3",
     "preroll_ms": 2.0
    },
    {
     "file": "sfx/sign_pen_short_2.mp3",
     "dur": 1.062,
     "sp": -4.2,
     "tp": -4.2,
     "sha256": "6140d97b5ad9d3ab7bf635efb903cb1acffe232250c4c763bd86bc9bd52be757",
     "bytes": 15745,
     "src": "재가공: photo_stow_1.mp3, photo_stow_2.mp3, photo_stow_3.mp3, photo_stow_4.mp3, dlg_spk_1.mp3, dlg_spk_2.mp3, doc_page_turn_1.mp3, doc_page_turn_2.mp3, doc_page_turn_3.mp3",
     "preroll_ms": 2.0
    }
   ],
   "derivedFrom": [
    "PHOTO_STOW",
    "DLG_SPK",
    "DOC_PAGE_TURN"
   ],
   "generation": [
    {
     "local": "r1/raw/PHOTO_STOW/A_00_1.wav",
     "fileId": "d08102cb-c27b-4175-b31e-b28d08f31b01",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "2e8c6a960c7b9497abc166932bac8447d6233069b911b18df8b77a614f965ba3"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_2.wav",
     "fileId": "7f740425-ff51-4891-aa46-b83a1d6ea699",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "961b4010f2a62d6395746ea1eaa0156e5a9326713e32e00ed497c610394aa322"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_3.wav",
     "fileId": "7e990715-9a98-4c59-ba5a-508931086594",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "92afb966f1aec28c3efe034fb7848e08d3b3b2c7306a95cdf6a6773c29b261f2"
    },
    {
     "local": "r1/raw/PHOTO_STOW/A_00_4.wav",
     "fileId": "7bf0927d-da08-442c-87a3-18af5a7c9e15",
     "tool": "varco_text_to_sound",
     "prompt": "A photograph print quickly swept off a wooden desk and tucked away: a clear fast paper swish ending in a crisp flick, distinct and punchy, close microphone, dry, no music",
     "varcoPrompt": "Quick swish of paper being swept off a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:03:38+0900",
     "rawSha256": "3ca3e3f288a272c6592731995cf22caa3b5364ecefebe3817b3b96732b842e62"
    },
    {
     "local": "r1/raw/DLG_SPK/A_00_4.wav",
     "fileId": "9cb16d62-7706-4afa-8acd-7a020db1fc28",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "e68e93b2786bfc7286441fbea65c95e3872e43a7ef1453df1af166fe1d7f59aa"
    },
    {
     "local": "r1/raw/DLG_SPK/A_00_2.wav",
     "fileId": "323a9bbc-3f64-4c9d-9935-b9b8c8b7c568",
     "tool": "varco_text_to_sound",
     "prompt": "A small paper note card slid a short way across a wooden desk and set down, gentle slide with a soft tap, quiet, dry, close microphone",
     "varcoPrompt": "Soft sliding of a paper note across a wooden desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T18:04:42+0900",
     "rawSha256": "16c4f0f6f08015612fb6e1eb2af62761fd2978ce1274e03fa8bed7260134f786"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    },
    {
     "local": "raw/DOC_PAGE_TURN/B_01_4.wav",
     "fileId": "da5187cd-801a-48b8-a0b1-1aa23fe4d6ae",
     "tool": "varco_text_to_sound",
     "prompt": "One page of a thick paper document being turned over on a desk, soft papery whoosh and settle, close microphone, quiet room, no reverb",
     "varcoPrompt": "Turning a thick paper document on a desk",
     "sourceFileId": null,
     "taskId": null,
     "generatedAt": "2026-12-21T11:05:51+0900",
     "rawSha256": "2b5c4bcaede86388436f41820f6a10df26666b8dc24dda17f669aad4e426cac5"
    }
   ],
   "selectionNote": "S01-SIGNATURE-IMPACT-01 R1 — 새로 생성하지 않고 이미 채택한 VARCO 음원을 재가공. 청취 검수 전",
   "addedIn": "R2"
  }
 }
};
