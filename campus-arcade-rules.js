/* Indoor arcade: pure game rules. No DOM, frame loop or save access. */
(function(root){
"use strict";
const G=[
 ["hoops","sports","N3","🏀","스컴 자유투","Sports Complex free throws","막대가 골든존에 들어오면 슛! 7번 중 4골.","Shoot in the golden zone. Score 4 of 7.", "timing",16,4],
 ["shuttle","sports","N3","🏸","셔틀콕 리턴","Shuttlecock return","셔틀콕이 나타난 칸을 빠르게 눌러 10번 중 7번 반환.","Tap the shuttle's lane quickly. Return 7 of 10.", "reaction",16,4],
 ["memory","library","E9","🔐","기억 암호","Memory cipher","기호 순서를 보고 기억해 3단계 암호를 재현.","Watch and repeat the symbol sequence for 3 rounds.", "sequence",16,4],
 ["shelf","library","E9","📚","서가 정렬","Shelf sorting","섞인 책의 연도를 오래된 순서대로 3번 정렬.","Sort books by year, oldest first, for 3 rounds.", "sort",14,3],
 ["orders","kaimaru","N11","🍱","학식 주문왕","Cafeteria order rush","잠깐 나타난 주문의 재료 3개를 골라 4건 완성.","Remember the three ingredients and fill 4 orders.", "order",16,4],
 ["tray","kaimaru","N11","🍙","식판 캐치","Tray catch","식판을 좌우로 움직여 음식 그림을 받아라. 거위 칸은 피하기.","Move the tray to catch food icons. Avoid the goose lane.", "catch",16,4],
 ["maze","student-center","W2","🍕","거위 피자 미로","Goose pizza maze","화살표로 피자를 움직여 7×7 미로 탈출.","Use arrows to move the pizza through a 7×7 maze.", "maze",18,5],
 ["coffee","student-center","W2","☕","황금 커피 추출","Golden coffee extraction","추출 게이지의 좁은 황금 구간을 7회 중 4회 맞히기.","Hit the narrow extraction zone 4 times in 7 attempts.", "timing",14,3],
 ["papers","admin","E14","📋","문서 폭풍","Paperwork storm","모의 서류 10개를 행사, 학업, 생활로 분류. 8개 이상 성공.","Sort 10 mock documents into events, academics or life. Get 8 right.", "classify",12,3],
 ["pairs","dasom","W4-3","🧦","양말 짝맞추기","Sock matching","12장 카드에서 6쌍을 찾기. 14회 안에 완료.","Find 6 pairs among 12 cards within 14 attempts.", "pairs",16,4],
 ["flags","international-center","W2-1","🌏","세계축제 문양 기억","World festival symbols","서로 다른 문양 순서를 3단계 기억.","Remember the symbol order across 3 rounds.", "sequence",16,4],
 ["lights","museum","E9","✨","별빛 회로","Starlight circuit","한 칸을 누르면 그 칸과 상하좌우가 반전. 모든 별을 끄기.","Tap a tile to toggle it and its neighbors. Turn all stars off.", "lights",18,5],
 ["slide","museum","E9","🧩","과학 모자이크","Science mosaic","빈 칸 옆 조각을 옮겨 1~8을 순서대로 정렬.","Slide adjacent tiles into the gap to arrange 1 through 8.", "slide",18,5],
 ["curling","sports","N3","🥌","넙죽 컬링","Neopjuki curling","방향과 힘을 맞춰 바람 속 표적에 5번 중 3번 착지.","Aim and choose power; land on the target 3 of 5 times.","curling",16,4],
 ["nonogram","library","E9","🎨","사라진 도서관 픽셀","Library pixel mystery","행과 열의 숫자 단서를 읽어 5×5 그림을 복원.","Restore a 5×5 picture using row and column clues.","nonogram",18,5],
 ["matchfood","kaimaru","N11","🍜","학식 3매치","Lunch match-three","인접한 음식 둘을 교환해 3개 이상 맞추고 15개 제거.","Swap adjacent food to match three or more and remove 15.","match3",16,4],
 ["scale","student-center","W2","⚖️","서맛골 황금 레시피","West cafeteria golden recipe","추를 조합해 목표 무게를 4번 맞추기.","Combine weights to hit 4 target masses.","scale",14,3],
 ["schedule","admin","E14","📅","시간표 테트리스","Timetable challenge","겹치지 않는 3개 일정을 골라 회의실 예약을 완료.","Pick three non-overlapping bookings.","schedule",14,3],
 ["sudoku","dasom","W4-3","🧺","세탁실 4×4 스도쿠","Laundry sudoku","각 행·열·2×2 칸에 1~4가 한 번씩 등장하도록 채우기.","Fill each row, column and 2×2 box with 1–4.","sudoku",18,5],
 ["hanoi","museum","E9","🗼","하노이 연구탑","Hanoi research tower","작은 원판 위에 큰 원판을 올리지 않고 네 원판을 오른쪽으로.","Move four discs to the right without placing larger on smaller.","hanoi",18,5],
 ["laser","museum","E9","🔦","광학실 레이저 미로","Optics laser maze","거울을 회전시켜 빛을 검출기에 도달시키기.","Rotate mirrors to guide light to the detector.","laser",18,5],
 ["robotpush","outdoor:E4","E4","🤖","KI 로봇 물류 챌린지","KI robot cargo challenge","로봇으로 상자를 밀어 두 목표 칸에 놓기.","Push two crates onto target cells.","sokoban",18,5],
 ["dock","outdoor:E13","E13","🛰️","우리별 궤도 도킹","KITSAT orbital docking","추력으로 속도와 위치를 조절해 정거장에 정지 상태로 도착.","Use thrust to reach the station at zero velocity.","dock",18,5],
 ["glider","outdoor:N7-2","N7-2","🛩️","항공우주 바람 터널","Aerospace wind tunnel","횡풍을 읽고 조종해 8개 관문 중 6개 통과.","Read crosswinds and steer through 6 of 8 gates.","glider",16,4],
 ["codebot","outdoor:E3","E3","⌨️","CS101 코드 로봇","CS101 code robot","방향 명령을 큐에 넣고 실행해 벽을 피해 목표에 도달.","Queue moves and run them to reach the goal without walls.","code",18,5],
 ["network","outdoor:N1","N1","🌐","IT융합 패킷 레이스","IT convergence packet race","링크 비용을 읽고 예산 내에서 서버까지 패킷 전송.","Route a packet to the server within the cost budget.","network",16,4],
 ["rhythm","outdoor:N13-1","N13-1","🎸","신학관 동아리 리듬 배틀","Student hall rhythm battle","다가오는 4개 레인 노트를 타이밍에 맞춰 12개 중 8개 연주.","Hit 8 of 12 notes in time across four lanes.","rhythm",18,5],
 ["wafer","outdoor:E19","E19","🔬","나노 웨이퍼 결함 탐지","Nano wafer defect hunt","숫자 단서를 이용해 5×5 웨이퍼의 안전한 칸 18개 열기.","Use number clues to open 18 safe cells on a 5×5 wafer.","mines",18,5],
 ["designfit","outdoor:N25","N25","🪑","산디동 전시 타일","Design exhibition tiles","서로 다른 모양 조각을 회전해 4×4 전시판을 빈틈없이 채우기.","Rotate and fit pieces to fill the 4×4 exhibit board.","fit",18,5]
].map(([id,room,site,icon,ko,en,hko,hen,type,first,repeat])=>({id,room,site,icon,title:[ko,en],hint:[hko,hen],type,first,repeat}));
// Source-checked club directory. Fair entries are explicitly fictional booth locations, never claimed rooms.
const CLUBS=[
 {
  "id": "haje",
  "name": [
   "하제",
   "HAJE"
  ],
  "site": "N12",
  "room": [
   "2106호 (북측 매점 건물)",
   "Room 2106 (north shop building)"
  ],
  "precision": "room",
  "source": "https://haje.org/about/",
  "activity": [
   "게임 제작·게임잼",
   "Game development and game jams"
  ],
  "games": [
   {
    "id": "club-haje-1",
    "type": "code",
    "title": [
     "48시간 게임잼: 길 잃은 캐릭터",
     "48-hour game jam: Lost character"
    ],
    "hint": [
     "방향 명령을 큐에 넣고 실행해 벽을 피해 목표에 도착.",
     "Queue moves and run them to reach the goal without walls."
    ],
    "icon": "⌨️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-haje-2",
    "type": "club-snake",
    "title": [
     "넙죽이 게임잼: 픽셀 먹기",
     "Neopjuki game jam: Pixel eater"
    ],
    "hint": [
     "방향키로 움직여 픽셀 6개를 수집. 벽과 몸을 피하기.",
     "Steer with arrows to collect six pixels; avoid walls and your body."
    ],
    "icon": "🎮",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "mr",
  "name": [
   "MR 미스터",
   "MR Microrobot Research"
  ],
  "site": "N13",
  "room": [
   "3102호",
   "Room 3102"
  ],
  "precision": "room",
  "source": "https://mr.kaist.ac.kr/contact",
  "activity": [
   "로봇 제작·교육·전시",
   "Robot building, education and exhibits"
  ],
  "games": [
   {
    "id": "club-mr-1",
    "type": "sokoban",
    "title": [
     "거위봇의 창고 탈출",
     "Goosebot warehouse rescue"
    ],
    "hint": [
     "로봇으로 두 상자를 목표 칸에 밀기.",
     "Push both crates onto their target cells."
    ],
    "icon": "🤖",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-mr-2",
    "type": "club-balance",
    "title": [
     "PID 탁상 로봇",
     "PID tabletop robot"
    ],
    "hint": [
     "교란을 보고 왼쪽·오른쪽 보정. 중심 구간을 8회 유지.",
     "Counter drift with left/right corrections; keep the value centered for eight rounds."
    ],
    "icon": "🎚️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "puple",
  "name": [
   "KAIST Puple",
   "KAIST Puple"
  ],
  "site": "N11",
  "room": [
   "2105호",
   "Room 2105"
  ],
  "precision": "room",
  "source": "https://kaistpuple.com/main/",
  "activity": [
   "미궁·방탈출·논리 퍼즐",
   "Escape rooms and logic puzzles"
  ],
  "games": [
   {
    "id": "club-puple-1",
    "type": "club-cipher",
    "title": [
     "사라진 넙죽이 금고",
     "The missing mascot safe"
    ],
    "hint": [
     "서로 다른 숫자 3개를 입력. 정확한 자리와 포함 숫자 수를 단서로 8회 내 해독.",
     "Guess three distinct digits. Use exact-position and present-digit clues to decode within eight attempts."
    ],
    "icon": "🔐",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-puple-2",
    "type": "nonogram",
    "title": [
     "퍼플의 픽셀 미궁",
     "Puple pixel labyrinth"
    ],
    "hint": [
     "행과 열 단서로 5×5 그림 복원.",
     "Restore a 5×5 picture from row and column clues."
    ],
    "icon": "🎨",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "navigators",
  "name": [
   "네비게이토",
   "Navigators"
  ],
  "site": "N13",
  "room": [
   "3118호",
   "Room 3118"
  ],
  "precision": "room",
  "source": "https://navi.kaist.ac.kr/",
  "activity": [
   "신앙 멘토링·공부·스포츠 교제",
   "Faith mentoring, study and sports fellowship"
  ],
  "games": [
   {
    "id": "club-navigators-1",
    "type": "club-goal",
    "title": [
     "친선 축구의 마지막 슛",
     "Fellowship football final shot"
    ],
    "hint": [
     "골키퍼가 이동할 레인을 예측해 7번 중 4골 성공.",
     "Predict the keeper lane and score four of seven shots."
    ],
    "icon": "⚽",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-navigators-2",
    "type": "schedule",
    "title": [
     "스터디와 교제의 하루",
     "A day of study and fellowship"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "📅",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "happy-circuit",
  "name": [
   "행복회로",
   "Happy Circuit"
  ],
  "site": "N26",
  "room": [
   "지하 1층 B4호",
   "Basement B1, room B4"
  ],
  "precision": "room",
  "source": "https://ee.kaist.ac.kr/club/%EC%A0%84%EC%9E%90%EA%B3%BC%EB%B0%B4%EB%93%9C-%ED%96%89%EB%B3%B5%ED%9A%8C%EB%A1%9C/",
  "activity": [
   "전기전자공학부 밴드",
   "Electrical engineering band"
  ],
  "games": [
   {
    "id": "club-happy-circuit-1",
    "type": "rhythm",
    "title": [
     "회로가 울리는 첫 공연",
     "The circuit band's first show"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-happy-circuit-2",
    "type": "club-mix",
    "title": [
     "사운드체크: 잡음 없는 앙코르",
     "Soundcheck: Clean encore"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎛️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "ee-news",
  "name": [
   "EE NEWSLETTER",
   "EE NEWSLETTER"
  ],
  "site": "E3-4",
  "room": [
   "1421호",
   "Room 1421"
  ],
  "precision": "room",
  "source": "https://ee.kaist.ac.kr/club/ee-newsletter/",
  "activity": [
   "전자과 소식지·인터뷰·취재",
   "EE newsletter, interviews and reporting"
  ],
  "games": [
   {
    "id": "club-ee-news-1",
    "type": "club-editor",
    "title": [
     "사라진 뉴스레터 마감 원고",
     "The missing newsletter draft"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "📝",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-ee-news-2",
    "type": "club-spot",
    "title": [
     "사진 한 장의 팩트체크",
     "Fact-check one photo"
    ],
    "hint": [
     "왼쪽 기준 그림과 오른쪽 그림을 비교해 달라진 4칸 찾기.",
     "Compare reference and candidate images and find four changed tiles."
    ],
    "icon": "🔍",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "sparcs",
  "name": [
   "SPARCS",
   "SPARCS"
  ],
  "site": "N10",
  "room": [
   "1층 단체실 (호수 미공개)",
   "1F group room (number unpublished)"
  ],
  "precision": "floor",
  "source": "https://sparcs.org/contact/",
  "activity": [
   "학내 서비스·개발·운영",
   "Campus software services and operations"
  ],
  "games": [
   {
    "id": "club-sparcs-1",
    "type": "network",
    "title": [
     "OTL 가상 서버 복구",
     "OTL mock server recovery"
    ],
    "hint": [
     "링크 비용을 읽고 8 이하의 비용으로 목적지 도달.",
     "Reach the destination with link cost at most 8."
    ],
    "icon": "🌐",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-sparcs-2",
    "type": "club-debug",
    "title": [
     "ARA 가상 배포 회로",
     "ARA mock deployment switches"
    ],
    "hint": [
     "스위치 하나가 자기 자신과 양옆에 영향을 준다. 목표 이진 패턴 맞추기.",
     "Each switch toggles itself and neighbors. Match the target bit pattern."
    ],
    "icon": "🔧",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "gink",
  "name": [
   "G-inK",
   "G-inK"
  ],
  "site": "N13-1",
  "room": [
   "203호",
   "Room 203"
  ],
  "precision": "room",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "환경자치·가드닝·분리수거",
   "Environmental initiatives, gardening and recycling"
  ],
  "games": [
   {
    "id": "club-gink-1",
    "type": "club-sorteco",
    "title": [
     "에코 페스티벌 분리배출",
     "Eco festival recycling"
    ],
    "hint": [
     "가상 물품을 종이, 플라스틱, 일반 쓰레기로 분류해 8개 이상 성공.",
     "Sort virtual items into paper, plastic and general waste; get eight right."
    ],
    "icon": "♻️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-gink-2",
    "type": "club-balance",
    "title": [
     "캠퍼스 가상 정원 물 관리",
     "Campus garden water balance"
    ],
    "hint": [
     "교란을 보고 왼쪽·오른쪽 보정. 중심 구간을 8회 유지.",
     "Counter drift with left/right corrections; keep the value centered for eight rounds."
    ],
    "icon": "🎚️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "kisa",
  "name": [
   "KISA",
   "KISA"
  ],
  "site": "W2",
  "room": [
   "204호",
   "Room 204"
  ],
  "precision": "room",
  "source": "https://io.kaist.ac.kr/menu/io.do?mguid=94CD2D0A-21E5-E511-940C-2C44FD7DF8B9",
  "activity": [
   "국제학생 지원·문화행사",
   "International student support and cultural events"
  ],
  "games": [
   {
    "id": "club-kisa-1",
    "type": "order",
    "title": [
     "세계 음식 축제의 식판",
     "International food festival trays"
    ],
    "hint": [
     "잠깐 나타난 재료 3개를 기억해 주문 4건 완성.",
     "Remember three ingredients and complete four orders."
    ],
    "icon": "🍱",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-kisa-2",
    "type": "schedule",
    "title": [
     "국제 학생 오리엔테이션",
     "International student orientation"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "📅",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "iso",
  "name": [
   "ISO",
   "ISO"
  ],
  "site": "N13",
  "room": [
   "3104호",
   "Room 3104"
  ],
  "precision": "room",
  "source": "https://io.kaist.ac.kr/menu/io.do?mguid=94CD2D0A-21E5-E511-940C-2C44FD7DF8B9",
  "activity": [
   "국제학생 교류·여행",
   "International exchange and trips"
  ],
  "games": [
   {
    "id": "club-iso-1",
    "type": "network",
    "title": [
     "국제 교류 여행 루트",
     "International exchange trip route"
    ],
    "hint": [
     "링크 비용을 읽고 8 이하의 비용으로 목적지 도달.",
     "Reach the destination with link cost at most 8."
    ],
    "icon": "🌐",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-iso-2",
    "type": "club-spot",
    "title": [
     "여행 사진의 엽서 차이",
     "Travel postcard differences"
    ],
    "hint": [
     "왼쪽 기준 그림과 오른쪽 그림을 비교해 달라진 4칸 찾기.",
     "Compare reference and candidate images and find four changed tiles."
    ],
    "icon": "🔍",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "icists",
  "name": [
   "ICISTS",
   "ICISTS"
  ],
  "site": "N13-1",
  "room": [
   "202호 (학생 위키 기록)",
   "Room 202 (student wiki record)"
  ],
  "precision": "reported",
  "source": "https://student.kaist.ac.kr/wiki/%EC%9E%A5%EC%98%81%EC%8B%A0%ED%95%99%EC%83%9D%ED%9A%8C%EA%B4%80",
  "activity": [
   "학술행사 기획",
   "Academic event planning"
  ],
  "games": [
   {
    "id": "club-icists-1",
    "type": "schedule",
    "title": [
     "국제 학술행사의 세 세션",
     "Three conference sessions"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "📅",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-icists-2",
    "type": "club-editor",
    "title": [
     "학술행사 D-day 체크리스트",
     "Conference D-day checklist"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "📝",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "ee-futsal",
  "name": [
   "전자깡패",
   "EE futsal club"
  ],
  "site": "E3-4",
  "room": [
   "동아리방 건물만 공개",
   "Building only published"
  ],
  "precision": "building",
  "source": "https://ee.kaist.ac.kr/undergraduate-life-04/",
  "activity": [
   "풋살·팀워크",
   "Futsal and teamwork"
  ],
  "games": [
   {
    "id": "club-ee-futsal-1",
    "type": "club-goal",
    "title": [
     "전자과 풋살 챔피언십",
     "EE futsal championship"
    ],
    "hint": [
     "골키퍼가 이동할 레인을 예측해 7번 중 4골 성공.",
     "Predict the keeper lane and score four of seven shots."
    ],
    "icon": "⚽",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-ee-futsal-2",
    "type": "club-balance",
    "title": [
     "드리블 중심 잡기",
     "Dribble balance"
    ],
    "hint": [
     "교란을 보고 왼쪽·오른쪽 보정. 중심 구간을 8회 유지.",
     "Counter drift with left/right corrections; keep the value centered for eight rounds."
    ],
    "icon": "🎚️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "run",
  "name": [
   "RUN",
   "RUN"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "알고리즘 문제해결",
   "Algorithmic problem solving"
  ],
  "games": [
   {
    "id": "club-run-1",
    "type": "network",
    "title": [
     "최단경로 결승",
     "Shortest-path final"
    ],
    "hint": [
     "링크 비용을 읽고 8 이하의 비용으로 목적지 도달.",
     "Reach the destination with link cost at most 8."
    ],
    "icon": "🌐",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-run-2",
    "type": "club-cipher",
    "title": [
     "반례 생성기",
     "Counterexample generator"
    ],
    "hint": [
     "서로 다른 숫자 3개를 입력. 정확한 자리와 포함 숫자 수를 단서로 8회 내 해독.",
     "Guess three distinct digits. Use exact-position and present-digit clues to decode within eight attempts."
    ],
    "icon": "🔐",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "gon",
  "name": [
   "GoN",
   "GoN"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "정보보안·해킹",
   "Information security and hacking"
  ],
  "games": [
   {
    "id": "club-gon-1",
    "type": "club-debug",
    "title": [
     "가상 테스트 서버 복구",
     "Mock test-server recovery"
    ],
    "hint": [
     "스위치 하나가 자기 자신과 양옆에 영향을 준다. 목표 이진 패턴 맞추기.",
     "Each switch toggles itself and neighbors. Match the target bit pattern."
    ],
    "icon": "🔧",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-gon-2",
    "type": "club-cipher",
    "title": [
     "CTF 장난감 금고",
     "CTF toy safe"
    ],
    "hint": [
     "서로 다른 숫자 3개를 입력. 정확한 자리와 포함 숫자 수를 단서로 8회 내 해독.",
     "Guess three distinct digits. Use exact-position and present-digit clues to decode within eight attempts."
    ],
    "icon": "🔐",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "include",
  "name": [
   "Include",
   "Include"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "인공지능 학술",
   "AI studies"
  ],
  "games": [
   {
    "id": "club-include-1",
    "type": "club-spot",
    "title": [
     "가상 데이터셋 오류 탐지",
     "Mock dataset anomaly hunt"
    ],
    "hint": [
     "왼쪽 기준 그림과 오른쪽 그림을 비교해 달라진 4칸 찾기.",
     "Compare reference and candidate images and find four changed tiles."
    ],
    "icon": "🔍",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-include-2",
    "type": "club-debug",
    "title": [
     "분류기 상태판",
     "Classifier state board"
    ],
    "hint": [
     "스위치 하나가 자기 자신과 양옆에 영향을 준다. 목표 이진 패턴 맞추기.",
     "Each switch toggles itself and neighbors. Match the target bit pattern."
    ],
    "icon": "🔧",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "nups",
  "name": [
   "NUPS",
   "NUPS"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "천문·물리·화학·생명·공학",
   "Natural science and engineering"
  ],
  "games": [
   {
    "id": "club-nups-1",
    "type": "laser",
    "title": [
     "광학 실험의 경로",
     "Optics experiment path"
    ],
    "hint": [
     "거울을 돌려 검출기에 빛을 보내기.",
     "Rotate mirrors to guide light to the detector."
    ],
    "icon": "🔦",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-nups-2",
    "type": "scale",
    "title": [
     "질량 보존 실험",
     "Mass conservation experiment"
    ],
    "hint": [
     "추를 조합해 목표 질량 4회 달성.",
     "Combine weights to hit four target masses."
    ],
    "icon": "⚖️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "vlab",
  "name": [
   "Vlab",
   "Vlab"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "인공지능·과학퀴즈",
   "AI and science quizzes"
  ],
  "games": [
   {
    "id": "club-vlab-1",
    "type": "club-debug",
    "title": [
     "사이언스 워 상태 추론",
     "Science War state inference"
    ],
    "hint": [
     "스위치 하나가 자기 자신과 양옆에 영향을 준다. 목표 이진 패턴 맞추기.",
     "Each switch toggles itself and neighbors. Match the target bit pattern."
    ],
    "icon": "🔧",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-vlab-2",
    "type": "nonogram",
    "title": [
     "과학퀴즈 픽셀 단서",
     "Science quiz pixel clues"
    ],
    "hint": [
     "행과 열 단서로 5×5 그림 복원.",
     "Restore a 5×5 picture from row and column clues."
    ],
    "icon": "🎨",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "boardom",
  "name": [
   "보르덤",
   "Boardom"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "TRPG·롤플레잉",
   "Tabletop role-playing"
  ],
  "games": [
   {
    "id": "club-boardom-1",
    "type": "maze",
    "title": [
     "거위 왕국 던전",
     "Goose kingdom dungeon"
    ],
    "hint": [
     "화살표로 7×7 미로 탈출.",
     "Use arrows to escape the 7×7 maze."
    ],
    "icon": "🗺️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-boardom-2",
    "type": "club-cipher",
    "title": [
     "용의 세 숫자 수수께끼",
     "The dragon's three-digit riddle"
    ],
    "hint": [
     "서로 다른 숫자 3개를 입력. 정확한 자리와 포함 숫자 수를 단서로 8회 내 해독.",
     "Guess three distinct digits. Use exact-position and present-digit clues to decode within eight attempts."
    ],
    "icon": "🔐",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "pannoleum",
  "name": [
   "판놀음",
   "Pannoleum"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "보드게임",
   "Board games"
  ],
  "games": [
   {
    "id": "club-pannoleum-1",
    "type": "club-tictac",
    "title": [
     "넙죽이 삼목 대전",
     "Neopjuki tic-tac-toe"
    ],
    "hint": [
     "가상 상대와 3판 삼목 대결, 2판 이상 승리 또는 무승부.",
     "Play three tic-tac-toe rounds; win or draw at least twice."
    ],
    "icon": "⭕",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-pannoleum-2",
    "type": "hanoi",
    "title": [
     "원판 전략 챌린지",
     "Disc strategy challenge"
    ],
    "hint": [
     "네 원판을 오른쪽 기둥에 옮기기.",
     "Move four discs to the right peg."
    ],
    "icon": "🗼",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "kaimusic",
  "name": [
   "카이뮤직",
   "KaiMusic"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "리듬게임",
   "Rhythm games"
  ],
  "games": [
   {
    "id": "club-kaimusic-1",
    "type": "rhythm",
    "title": [
     "4레인 아케이드 오디션",
     "Four-lane arcade audition"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-kaimusic-2",
    "type": "sequence",
    "title": [
     "비트 패턴 기억",
     "Beat pattern memory"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "🎼",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "kaldi",
  "name": [
   "칼디",
   "Kaldi"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "커피·바리스타",
   "Coffee and barista culture"
  ],
  "games": [
   {
    "id": "club-kaldi-1",
    "type": "scale",
    "title": [
     "원두 계량 대회",
     "Bean weighing contest"
    ],
    "hint": [
     "추를 조합해 목표 질량 4회 달성.",
     "Combine weights to hit four target masses."
    ],
    "icon": "⚖️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-kaldi-2",
    "type": "club-mix",
    "title": [
     "카페 레시피 믹서",
     "Café recipe mixer"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎛️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "kaiciel",
  "name": [
   "카이시엘",
   "Kaiciel"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "제과제빵",
   "Baking"
  ],
  "games": [
   {
    "id": "club-kaiciel-1",
    "type": "scale",
    "title": [
     "쿠키 반죽의 황금 비율",
     "Golden cookie dough ratio"
    ],
    "hint": [
     "추를 조합해 목표 질량 4회 달성.",
     "Combine weights to hit four target masses."
    ],
    "icon": "⚖️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-kaiciel-2",
    "type": "order",
    "title": [
     "마카롱 주문 폭주",
     "Macaron order rush"
    ],
    "hint": [
     "잠깐 나타난 재료 3개를 기억해 주문 4건 완성.",
     "Remember three ingredients and complete four orders."
    ],
    "icon": "🍱",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "cooking",
  "name": [
   "궁극의 맛",
   "Ultimate Taste"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "요리",
   "Cooking"
  ],
  "games": [
   {
    "id": "club-cooking-1",
    "type": "order",
    "title": [
     "동아리 셰프의 주문 러시",
     "Club chef order rush"
    ],
    "hint": [
     "잠깐 나타난 재료 3개를 기억해 주문 4건 완성.",
     "Remember three ingredients and complete four orders."
    ],
    "icon": "🍱",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-cooking-2",
    "type": "match3",
    "title": [
     "요리 재료 콤보",
     "Ingredient combo"
    ],
    "hint": [
     "인접한 두 타일을 교환해 15개 제거.",
     "Swap adjacent tiles and clear fifteen."
    ],
    "icon": "🍜",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "lunatic",
  "name": [
   "Lunatic",
   "Lunatic"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "스트릿댄스",
   "Street dance"
  ],
  "games": [
   {
    "id": "club-lunatic-1",
    "type": "rhythm",
    "title": [
     "스트릿댄스 카운트 배틀",
     "Street-dance count battle"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-lunatic-2",
    "type": "sequence",
    "title": [
     "안무 복원 챌린지",
     "Choreography reconstruction"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "🎼",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "infinite",
  "name": [
   "인피니트",
   "Infinite"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "메탈·얼터너티브 메탈",
   "Metal and alternative metal"
  ],
  "games": [
   {
    "id": "club-infinite-1",
    "type": "rhythm",
    "title": [
     "메탈 리프 챌린지",
     "Metal riff challenge"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-infinite-2",
    "type": "club-mix",
    "title": [
     "기타와 베이스 밸런스",
     "Guitar and bass balance"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎛️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "twilight",
  "name": [
   "동틀무렵",
   "Twilight"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "모던록 밴드",
   "Modern rock band"
  ],
  "games": [
   {
    "id": "club-twilight-1",
    "type": "rhythm",
    "title": [
     "새벽 모던록 앙코르",
     "Dawn rock encore"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-twilight-2",
    "type": "club-mix",
    "title": [
     "리허설 믹싱 데스크",
     "Rehearsal mixing desk"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎛️",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "piast",
  "name": [
   "PIAST",
   "PIAST"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "피아노 연주",
   "Piano performance"
  ],
  "games": [
   {
    "id": "club-piast-1",
    "type": "sequence",
    "title": [
     "기억 속 건반",
     "Keys from memory"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "🎼",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-piast-2",
    "type": "rhythm",
    "title": [
     "넙죽이 피아노 리듬",
     "Neopjuki piano rhythm"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "stars",
  "name": [
   "별바라기",
   "Stargazing club"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "천체 관측",
   "Astronomical observing"
  ],
  "games": [
   {
    "id": "club-stars-1",
    "type": "nonogram",
    "title": [
     "별자리 픽셀 지도",
     "Constellation pixel map"
    ],
    "hint": [
     "행과 열 단서로 5×5 그림 복원.",
     "Restore a 5×5 picture from row and column clues."
    ],
    "icon": "🎨",
    "first": 18,
    "repeat": 4
   },
   {
    "id": "club-stars-2",
    "type": "dock",
    "title": [
     "별빛 정거장 접근",
     "Starlight station approach"
    ],
    "hint": [
     "추력 조절로 정지 상태 도킹.",
     "Control thrust to dock at zero velocity."
    ],
    "icon": "🛰️",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "photo",
  "name": [
   "빛따라",
   "Bittara"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "사진",
   "Photography"
  ],
  "games": [
   {
    "id": "club-photo-1",
    "type": "club-spot",
    "title": [
     "두 장의 캠퍼스 사진",
     "Two campus pictures"
    ],
    "hint": [
     "왼쪽 기준 그림과 오른쪽 그림을 비교해 달라진 4칸 찾기.",
     "Compare reference and candidate images and find four changed tiles."
    ],
    "icon": "🔍",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-photo-2",
    "type": "nonogram",
    "title": [
     "흑백 사진 복원",
     "Monochrome photo restoration"
    ],
    "hint": [
     "행과 열 단서로 5×5 그림 복원.",
     "Restore a 5×5 picture from row and column clues."
    ],
    "icon": "🎨",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "mindfreak",
  "name": [
   "MindFreak",
   "MindFreak"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "마술·타로",
   "Magic and tarot"
  ],
  "games": [
   {
    "id": "club-mindfreak-1",
    "type": "pairs",
    "title": [
     "사라진 마술 카드",
     "The missing magic cards"
    ],
    "hint": [
     "12장 카드에서 여섯 짝 찾기.",
     "Find six pairs among twelve cards."
    ],
    "icon": "🃏",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-mindfreak-2",
    "type": "club-cipher",
    "title": [
     "마술사의 숫자 상자",
     "The magician's number box"
    ],
    "hint": [
     "서로 다른 숫자 3개를 입력. 정확한 자리와 포함 숫자 수를 단서로 8회 내 해독.",
     "Guess three distinct digits. Use exact-position and present-digit clues to decode within eight attempts."
    ],
    "icon": "🔐",
    "first": 18,
    "repeat": 4
   }
  ]
 },
 {
  "id": "theater",
  "name": [
   "이박터",
   "Ibak-teo"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "연극",
   "Theater"
  ],
  "games": [
   {
    "id": "club-theater-1",
    "type": "club-editor",
    "title": [
     "뒤섞인 연극 큐시트",
     "Scrambled theater cues"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "📝",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-theater-2",
    "type": "sequence",
    "title": [
     "무대 암전 신호",
     "Blackout stage signals"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "🎼",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "lp",
  "name": [
   "LP",
   "LP"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "작곡",
   "Composition"
  ],
  "games": [
   {
    "id": "club-lp-1",
    "type": "club-mix",
    "title": [
     "가상 데모 트랙 믹싱",
     "Demo track mixing"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎛️",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-lp-2",
    "type": "rhythm",
    "title": [
     "새로운 리듬 스케치",
     "New rhythm sketch"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎸",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "elka",
  "name": [
   "ELKA 응원단",
   "ELKA Cheerleading Team"
  ],
  "site": "N13",
  "room": [
   "3122호 (공개 위치)",
   "Room 3122 (published location)"
  ],
  "precision": "room",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "응원·공연",
   "Cheerleading and performance"
  ],
  "games": [
   {
    "id": "club-elka-1",
    "type": "rhythm",
    "title": [
     "응원 박자 맞추기",
     "Cheer rhythm"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🥁",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-elka-2",
    "type": "sequence",
    "title": [
     "응원 동작 순서",
     "Cheer choreography sequence"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "📣",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "orchestra",
  "name": [
   "KAIST 오케스트라",
   "KAIST Orchestra"
  ],
  "site": "W2",
  "room": [
   "2층 (공개 층)",
   "Second floor (published floor)"
  ],
  "precision": "floor",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "관현악 합주",
   "Orchestral ensemble"
  ],
  "games": [
   {
    "id": "club-orchestra-1",
    "type": "club-mix",
    "title": [
     "합주 음량 균형",
     "Ensemble sound balance"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎻",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-orchestra-2",
    "type": "rhythm",
    "title": [
     "합주 박자 맞추기",
     "Ensemble timing"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎼",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "student-council",
  "name": [
   "학부 총학생회",
   "Undergraduate Student Council"
  ],
  "site": "N13-1",
  "room": [
   "301호 (공개 위치)",
   "Room 301 (published location)"
  ],
  "precision": "room",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "학생 자치·학생 의견",
   "Student governance and representation"
  ],
  "games": [
   {
    "id": "club-student-council-1",
    "type": "schedule",
    "title": [
     "회의 일정 정리",
     "Meeting schedule"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "🗓",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-student-council-2",
    "type": "club-editor",
    "title": [
     "가상 학생회 공지 교정",
     "Student council bulletin editing"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "📝",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "sangsang",
  "name": [
   "행사준비위원회 상상효과",
   "Sangsang Effect Event Committee"
  ],
  "site": "N12",
  "room": [
   "2층 (공개 층)",
   "Second floor (published floor)"
  ],
  "precision": "floor",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "학교 행사 기획",
   "Campus event planning"
  ],
  "games": [
   {
    "id": "club-sangsang-1",
    "type": "schedule",
    "title": [
     "공연 행사 시간표",
     "Festival timetable"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "🎪",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-sangsang-2",
    "type": "sokoban",
    "title": [
     "행사 장비 배치",
     "Event equipment placement"
    ],
    "hint": [
     "로봇으로 두 상자를 목표 칸에 밀기.",
     "Push both crates onto their target cells."
    ],
    "icon": "📦",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "student-welfare",
  "name": [
   "학생복지위원회",
   "Student Welfare Committee"
  ],
  "site": "N12",
  "room": [
   "2층 (공개 층)",
   "Second floor (published floor)"
  ],
  "precision": "floor",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "학생 복지·지원",
   "Student welfare and support"
  ],
  "games": [
   {
    "id": "club-student-welfare-1",
    "type": "order",
    "title": [
     "가상 복지 물품 주문",
     "Welfare supply orders"
    ],
    "hint": [
     "잠깐 나타난 재료 3개를 기억해 주문 4건 완성.",
     "Remember three ingredients and complete four orders."
    ],
    "icon": "📋",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-student-welfare-2",
    "type": "scale",
    "title": [
     "지원 물품 무게 맞추기",
     "Support supplies weighing"
    ],
    "hint": [
     "추를 조합해 목표 질량 4회 달성.",
     "Combine weights to hit four target masses."
    ],
    "icon": "⚖",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "student-culture-space",
  "name": [
   "학생문화공간위원회",
   "Student Cultural Space Committee"
  ],
  "site": "N13-1",
  "room": [
   "309호 (공개 위치)",
   "Room 309 (published location)"
  ],
  "precision": "room",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053401.html",
  "activity": [
   "학생 문화공간 관리",
   "Student cultural space management"
  ],
  "games": [
   {
    "id": "club-student-culture-space-1",
    "type": "schedule",
    "title": [
     "공간 예약 조정",
     "Space booking coordination"
    ],
    "hint": [
     "겹치지 않는 세 일정을 고르기.",
     "Pick three non-overlapping bookings."
    ],
    "icon": "🏠",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-student-culture-space-2",
    "type": "club-spot",
    "title": [
     "공간 점검 기록",
     "Space inspection record"
    ],
    "hint": [
     "왼쪽 기준 그림과 오른쪽 그림을 비교해 달라진 4칸 찾기.",
     "Compare reference and candidate images and find four changed tiles."
    ],
    "icon": "🔍",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "math-circle",
  "name": [
   "수학문제연구회",
   "Mathematical Problem Solving Club"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "수학 문제 풀이",
   "Mathematical problem solving"
  ],
  "games": [
   {
    "id": "club-math-circle-1",
    "type": "hanoi",
    "title": [
     "최소 이동 탑",
     "Minimum-move tower"
    ],
    "hint": [
     "네 원판을 오른쪽 기둥에 옮기기.",
     "Move four discs to the right peg."
    ],
    "icon": "🔢",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-math-circle-2",
    "type": "nonogram",
    "title": [
     "논리 격자 복원",
     "Logic grid reconstruction"
    ],
    "hint": [
     "행과 열 단서로 5×5 그림 복원.",
     "Restore a 5×5 picture from row and column clues."
    ],
    "icon": "🧩",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "khartes",
  "name": [
   "Khartes",
   "Khartes"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "트레이딩 카드 게임",
   "Trading card games"
  ],
  "games": [
   {
    "id": "club-khartes-1",
    "type": "pairs",
    "title": [
     "카드 기억 대결",
     "Card memory match"
    ],
    "hint": [
     "12장 카드에서 여섯 짝 찾기.",
     "Find six pairs among twelve cards."
    ],
    "icon": "🃏",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-khartes-2",
    "type": "club-tictac",
    "title": [
     "가상 카드 전술 격자",
     "Toy card tactics grid"
    ],
    "hint": [
     "가상 상대와 3판 삼목 대결, 2판 이상 승리 또는 무승부.",
     "Play three tic-tac-toe rounds; win or draw at least twice."
    ],
    "icon": "♟",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "ewb",
  "name": [
   "EWB-KAIST",
   "EWB-KAIST"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "적정기술·공학 봉사",
   "Appropriate technology and engineering service"
  ],
  "games": [
   {
    "id": "club-ewb-1",
    "type": "network",
    "title": [
     "가상 지역 연결망",
     "Toy community network"
    ],
    "hint": [
     "링크 비용을 읽고 8 이하의 비용으로 목적지 도달.",
     "Reach the destination with link cost at most 8."
    ],
    "icon": "🌐",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-ewb-2",
    "type": "scale",
    "title": [
     "가상 보급품 배분",
     "Supply allocation"
    ],
    "hint": [
     "추를 조합해 목표 질량 4회 달성.",
     "Combine weights to hit four target masses."
    ],
    "icon": "⚖",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "eunmak",
  "name": [
   "은막",
   "Eunmak"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "영화 제작·감상",
   "Film production and appreciation"
  ],
  "games": [
   {
    "id": "club-eunmak-1",
    "type": "club-editor",
    "title": [
     "가상 영화 자막 편집",
     "Film caption editing"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "🎬",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-eunmak-2",
    "type": "club-mix",
    "title": [
     "장면 음향 믹싱",
     "Scene sound mixing"
    ],
    "hint": [
     "네 채널을 ± 버튼으로 조절해 목표 값과 일치시키기.",
     "Adjust four channels with plus/minus controls to match target levels."
    ],
    "icon": "🎚",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "comfort-bike",
  "name": [
   "위로자전거",
   "Wiro Bicycle"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "자전거 수리·재사용",
   "Bicycle repair and reuse"
  ],
  "games": [
   {
    "id": "club-comfort-bike-1",
    "type": "club-sorteco",
    "title": [
     "재사용 부품 분류",
     "Reusable parts sorting"
    ],
    "hint": [
     "가상 물품을 종이, 플라스틱, 일반 쓰레기로 분류해 8개 이상 성공.",
     "Sort virtual items into paper, plastic and general waste; get eight right."
    ],
    "icon": "♻",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-comfort-bike-2",
    "type": "club-balance",
    "title": [
     "가상 자전거 균형",
     "Toy bicycle balance"
    ],
    "hint": [
     "교란을 보고 왼쪽·오른쪽 보정. 중심 구간을 8회 유지.",
     "Counter drift with left/right corrections; keep the value centered for eight rounds."
    ],
    "icon": "🚲",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "jilju",
  "name": [
   "질주",
   "Jilju"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "모터스포츠",
   "Motorsports"
  ],
  "games": [
   {
    "id": "club-jilju-1",
    "type": "dock",
    "title": [
     "가상 차량 정밀 정차",
     "Toy vehicle precision stop"
    ],
    "hint": [
     "추력 조절로 정지 상태 도킹.",
     "Control thrust to dock at zero velocity."
    ],
    "icon": "🏁",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-jilju-2",
    "type": "maze",
    "title": [
     "주행 경로 탐색",
     "Driving route navigation"
    ],
    "hint": [
     "화살표로 7×7 미로 탈출.",
     "Use arrows to escape the 7×7 maze."
    ],
    "icon": "🛞",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "chorus",
  "name": [
   "KAIST CHORUS",
   "KAIST CHORUS"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "합창",
   "Choral singing"
  ],
  "games": [
   {
    "id": "club-chorus-1",
    "type": "rhythm",
    "title": [
     "합창 박자 리허설",
     "Choral timing rehearsal"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎵",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-chorus-2",
    "type": "sequence",
    "title": [
     "합창 음형 기억",
     "Choral motif memory"
    ],
    "hint": [
     "기호 순서를 기억해 3단계 재현.",
     "Repeat symbol sequences for three rounds."
    ],
    "icon": "🎶",
    "first": 16,
    "repeat": 4
   }
  ]
 },
 {
  "id": "number",
  "name": [
   "Number",
   "Number"
  ],
  "site": "N13-1",
  "room": [
   "동연 303호 안내 거점 (실제 동방 미확인)",
   "Clubs Union room 303 information hub (club room unverified)"
  ],
  "precision": "fair",
  "source": "https://www.kaist.ac.kr/kr/html/campus/053402.html",
  "activity": [
   "뮤지컬",
   "Musical theater"
  ],
  "games": [
   {
    "id": "club-number-1",
    "type": "club-editor",
    "title": [
     "무대 대본 순서 확인",
     "Stage script editing"
    ],
    "hint": [
     "단서를 읽고 서로 다른 다섯 제작 단계를 올바른 순서로 선택.",
     "Read workflow clues and select five stages in the correct order."
    ],
    "icon": "🎭",
    "first": 16,
    "repeat": 4
   },
   {
    "id": "club-number-2",
    "type": "rhythm",
    "title": [
     "뮤지컬 박자 연습",
     "Musical rhythm rehearsal"
    ],
    "hint": [
     "4레인 노트 12개 중 8개를 타이밍에 맞춰 입력.",
     "Hit 8 of 12 notes in time on four lanes."
    ],
    "icon": "🎤",
    "first": 16,
    "repeat": 4
   }
  ]
 }
];
for(const c of CLUBS)for(const g of c.games)G.push({...g,club:c.id,room:"outdoor:"+c.site,site:c.site});
for(const c of CLUBS)c.checked="2026-12-04";
const CLUB_BY=new Map(CLUBS.map(c=>[c.id,c]));
// Public lab directory; no personal names or contact details. Hub records are NOT lab addresses.
const LABS=[
 {
  "id": "ae-fdcl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "비행 역학 및 제어 연구실",
   "Flight Dynamics and Control Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "2312",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/88",
  "field": [
   "비행체 유도·제어",
   "Flight guidance and control"
  ],
  "game": {
   "id": "lab-ae-fdcl",
   "type": "dock",
   "title": [
    "달 착륙선의 마지막 정지",
    "The lander's final stop"
   ],
   "hint": [
    "추력으로 위치와 속도를 조정해 목표에서 정지.",
    "Adjust thrust to reach the target at zero velocity."
   ],
   "icon": "🛰️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-spl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "우주선원형개발연구실",
   "Spacecraft Prototyping Laboratory"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "4309",
  "precision": "listed",
  "source": "https://spacecraft.kaist.ac.kr/contact",
  "field": [
   "우주선 프로토타이핑",
   "Spacecraft prototyping"
  ],
  "game": {
   "id": "lab-ae-spl",
   "type": "fit",
   "title": [
    "초소형 위성의 마지막 빈칸",
    "The nanosatellite's last empty slot"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-smcl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "우주비행 임무 및 제어 연구실",
   "Spaceflight Mission and Control Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "4306",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13329",
  "field": [
   "궤도 임무·랑데부",
   "Orbital missions and rendezvous"
  ],
  "game": {
   "id": "lab-ae-smcl",
   "type": "dock",
   "title": [
    "달 궤도에서 잃어버린 탐사선",
    "Lost probe in lunar orbit"
   ],
   "hint": [
    "추력으로 위치와 속도를 조정해 목표에서 정지.",
    "Adjust thrust to reach the target at zero velocity."
   ],
   "icon": "🛰️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-cmodel",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "연소 모델링 연구실",
   "Combustion Modeling Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "4304",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/12439",
  "field": [
   "연소 수치해석·열유동",
   "Combustion modeling and thermal flow"
  ],
  "game": {
   "id": "lab-ae-cmodel",
   "type": "lab-heat",
   "title": [
    "가상 열해석의 사라진 온도장",
    "Missing thermal field"
   ],
   "hint": [
    "경계값과 각 칸의 평균 조건을 이용해 3개 빈칸의 값을 맞추기.",
    "Use boundary values and neighbor averages to restore three missing cells."
   ],
   "icon": "🌡️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-hypersonic",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "극초음속 연구실",
   "Hypersonics Lab"
  ],
  "officialSite": "N7-5",
  "site": "N7-5",
  "room": "304",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/76",
  "field": [
   "고속 공기열역학",
   "High-speed aerothermodynamics"
  ],
  "game": {
   "id": "lab-ae-hypersonic",
   "type": "lab-signal",
   "title": [
    "재진입 가상 센서의 잡음",
    "Noisy reentry sensor"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-rocket",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "로켓 연구실",
   "Rocket Lab"
  ],
  "officialSite": "W10",
  "site": "W10",
  "room": "",
  "precision": "building",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13964",
  "field": [
   "우주 추진·임무 분석",
   "Space propulsion and mission analysis"
  ],
  "game": {
   "id": "lab-ae-rocket",
   "type": "dock",
   "title": [
    "우주 정거장에 소포 보내기",
    "Deliver a parcel to a space station"
   ],
   "hint": [
    "추력으로 위치와 속도를 조정해 목표에서 정지.",
    "Adjust thrust to reach the target at zero velocity."
   ],
   "icon": "🛰️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-kngpdl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "비평형 기체 플라즈마 연구실",
   "Non-equilibrium Gas and Plasma Dynamics Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "",
  "precision": "building",
  "source": "https://kngpdl.kaist.ac.kr/contact",
  "field": [
   "비평형 기체·플라즈마 물리",
   "Non-equilibrium gas and plasma physics"
  ],
  "game": {
   "id": "lab-ae-kngpdl",
   "type": "lab-signal",
   "title": [
    "흔들리는 가상 플라즈마 센서",
    "Oscillating mock plasma sensor"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-cddl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "연소 불안정 및 레이저진단 연구실",
   "Combustion Dynamics and Diagnostics"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "2304",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/84",
  "field": [
   "연소 진단·광학 계측",
   "Combustion diagnostics and optics"
  ],
  "game": {
   "id": "lab-ae-cddl",
   "type": "laser",
   "title": [
    "가상 광학 진단 경로",
    "Virtual optical diagnostic path"
   ],
   "hint": [
    "거울을 회전해 검출기에 빛을 전달.",
    "Rotate mirrors to guide light to a detector."
   ],
   "icon": "🔦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-sepl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "우주 전기추진 및 이온빔 응용 연구실",
   "Space Electric Propulsion and Ion beam Application Lab"
  ],
  "officialSite": "W10",
  "site": "W10",
  "room": "",
  "precision": "building",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13608",
  "field": [
   "우주 전기추진·플라즈마 물리",
   "Space electric propulsion and plasma physics"
  ],
  "game": {
   "id": "lab-ae-sepl",
   "type": "dock",
   "title": [
    "가상 저추력 궤도 택시",
    "Virtual low-thrust orbital taxi"
   ],
   "hint": [
    "추력으로 위치와 속도를 조정해 목표에서 정지.",
    "Adjust thrust to reach the target at zero velocity."
   ],
   "icon": "🛰️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-sai",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "전략적 항공우주문제 연구실",
   "Strategic Aerospace Initiative"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3306",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/90",
  "field": [
   "항공우주 시스템 최적화",
   "Aerospace system optimization"
  ],
  "game": {
   "id": "lab-ae-sai",
   "type": "lab-assign",
   "title": [
    "위성 관측 임무 배정",
    "Satellite observation assignment"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-cadol",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "전산공기역학 및 최적설계 연구실",
   "Computational Aerodynamics and Design Optimization"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3308",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/75",
  "field": [
   "전산유체역학·최적설계",
   "Computational fluid dynamics and design optimization"
  ],
  "game": {
   "id": "lab-ae-cadol",
   "type": "glider",
   "title": [
    "날개 설계의 횡풍 챌린지",
    "Crosswind wing-design challenge"
   ],
   "hint": [
    "횡풍을 고려해 8개 관문 중 6개 통과.",
    "Use crosswind information to clear six of eight gates."
   ],
   "icon": "🛩️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-lics",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "정보 및 시스템 제어 연구실",
   "Laboratory for Information and Control Systems"
  ],
  "officialSite": "N7-5",
  "site": "N7-5",
  "room": "302",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/89",
  "field": [
   "다중 에이전트 제어·임무 계획",
   "Multi-agent control and mission planning"
  ],
  "game": {
   "id": "lab-ae-lics",
   "type": "lab-assign",
   "title": [
    "거위 드론 세 대의 배송 작전",
    "Three-goose-drone delivery"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-aim",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "차세대 항공모빌리티 연구실",
   "Aerial Innovation Mobility Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3307",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/77",
  "field": [
   "항공 모빌리티·유동",
   "Aerial mobility and flows"
  ],
  "game": {
   "id": "lab-ae-aim",
   "type": "glider",
   "title": [
    "하늘 셔틀의 바람 지도",
    "Sky shuttle wind map"
   ],
   "hint": [
    "횡풍을 고려해 8개 관문 중 6개 통과.",
    "Use crosswind information to clear six of eight gates."
   ],
   "icon": "🛩️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-apel",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "첨단 추진 및 에너지 연구실",
   "Advanced Propulsion and Energy Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3309",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13963",
  "field": [
   "추진·에너지 시스템 해석",
   "Propulsion and energy system analysis"
  ],
  "game": {
   "id": "lab-ae-apel",
   "type": "lab-heat",
   "title": [
    "열해석 데이터 복구",
    "Thermal-analysis data recovery"
   ],
   "hint": [
    "경계값과 각 칸의 평균 조건을 이용해 3개 빈칸의 값을 맞추기.",
    "Use boundary values and neighbor averages to restore three missing cells."
   ],
   "icon": "🌡️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-lamp",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "첨단소재 및 공정 연구실",
   "Laboratory for Advanced Materials and Processes"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3302",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13379",
  "field": [
   "복합재료·제조공정",
   "Composites and manufacturing processes"
  ],
  "game": {
   "id": "lab-ae-lamp",
   "type": "fit",
   "title": [
    "복합재 패널 전시 퍼즐",
    "Composite panel exhibit puzzle"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-mai",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "측정 로봇 및 진단 AI 연구실",
   "Measurement Robotics and Diagnostic AI Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3334",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/81",
  "field": [
   "로봇 계측·구조 진단",
   "Robotic measurement and structural diagnosis"
  ],
  "game": {
   "id": "lab-ae-mai",
   "type": "club-spot",
   "title": [
    "우주 구조물 검사 기록",
    "Space structure inspection"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-arml",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "항공우주 로보틱스 및 메커니즘 연구실",
   "Aerospace Robotics and Mechanisms Laboratory"
  ],
  "officialSite": "N7-5",
  "site": "N7-5",
  "room": "102",
  "precision": "lab",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/12230",
  "field": [
   "가변형 메커니즘·소프트 로봇",
   "Morphing mechanisms and soft robotics"
  ],
  "game": {
   "id": "lab-ae-arml",
   "type": "fit",
   "title": [
    "접혀 있던 우주 구조 펼치기",
    "Unfold a virtual space structure"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-ascl",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "항공우주시스템 및 제어 연구실",
   "Aerospace Systems and Control Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "3303",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/86",
  "field": [
   "무인 비행·위성 항법 제어",
   "Flight and satellite control"
  ],
  "game": {
   "id": "lab-ae-ascl",
   "type": "club-balance",
   "title": [
    "위성 자세 안정화",
    "Satellite attitude stabilization"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-acai",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "항공우주통신 및 응용지능 연구실",
   "Aerospace Communications and Applied Intelligence Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "4308",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/92",
  "field": [
   "위성통신·영상 지능",
   "Satellite communications and visual intelligence"
  ],
  "game": {
   "id": "lab-ae-acai",
   "type": "network",
   "title": [
    "끊어진 위성 인터넷",
    "Broken satellite internet"
   ],
   "hint": [
    "비용 예산 내에서 패킷을 목표까지 전송.",
    "Route a packet to the goal within the cost budget."
   ],
   "icon": "🌐",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-star",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "우주테스트 및 탑재체 센서 연구실",
   "Space Testing And payload sensoR Lab"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "1307-2",
  "precision": "office",
  "source": "https://ae.kaist.ac.kr/boards/view/board_lab/13625",
  "field": [
   "우주 센서·광학 관측",
   "Space sensors and optical observation"
  ],
  "game": {
   "id": "lab-ae-star",
   "type": "lab-signal",
   "title": [
    "별빛을 숨긴 센서 오류",
    "Sensor error hiding starlight"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-gnss",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "위성항법시스템 연구실",
   "Global Navigation Satellite Systems"
  ],
  "officialSite": "N7-2",
  "site": "N7-2",
  "room": "",
  "precision": "hub",
  "source": "https://ae.kaist.ac.kr/boards/lists/board_lab",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "위성 항법",
   "Satellite navigation"
  ],
  "game": {
   "id": "lab-ae-gnss",
   "type": "lab-route",
   "title": [
    "길 잃은 캠퍼스 지도",
    "Lost campus map"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ae-sshw",
  "department": [
   "항공우주공학과",
   "Aerospace Engineering"
  ],
  "name": [
   "우주 구조 및 하드웨어 시스템 연구실",
   "Space Structures and H/W Systems Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "",
  "precision": "lab",
  "source": "https://sshs.kaist.ac.kr/sub/contact.html",
  "field": [
   "우주 구조물·하드웨어",
   "Space structures and hardware"
  ],
  "game": {
   "id": "lab-ae-sshw",
   "type": "fit",
   "title": [
    "가상 태양전지판 조립",
    "Mock solar panel assembly"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://sshs.kaist.ac.kr/",
  "homepageStatus": "read",
  "floor": 7
 },
 {
  "id": "ee-ivl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "IVY Lab & IVL Lab",
   "IVY Lab & IVL Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "414",
  "precision": "listed",
  "source": "https://ee.kaist.ac.kr/research-division-06/",
  "field": [
   "멀티모달 학습·시각 및 언어",
   "Multimodal learning, vision and language"
  ],
  "game": {
   "id": "lab-ee-ivl",
   "type": "lab-fusion",
   "title": [
    "안개 속 넙죽이 탐지",
    "Detect Neopjuki in fog"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-urban",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "미래도시 로봇연구실",
   "Urban Robotics Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "3236",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "자율 로봇·SLAM",
   "Autonomous robots and SLAM"
  ],
  "game": {
   "id": "lab-ee-urban",
   "type": "lab-route",
   "title": [
    "오리연못 지도 재작성",
    "Remap the duck pond"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-control",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "제어연구실",
   "Control Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "서 6206",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "제어·로보틱스·학습",
   "Control, robotics and learning"
  ],
  "game": {
   "id": "lab-ee-control",
   "type": "club-balance",
   "title": [
    "흔들리는 넙죽 플랫폼",
    "Wobbly mascot platform"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-robotics",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "지능형 로봇시스템 연구실",
   "Intelligent Robot Systems Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "3234",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "협동 로봇·물리 상호작용",
   "Collaborative robots and physical interaction"
  ],
  "game": {
   "id": "lab-ee-robotics",
   "type": "sokoban",
   "title": [
    "협동 로봇의 전시품 운반",
    "Collaborative robot exhibit delivery"
   ],
   "hint": [
    "상자 두 개를 목표 칸에 배치.",
    "Push two crates onto their targets."
   ],
   "icon": "📦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-aiml",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "인공지능 및 머신러닝 연구실",
   "Artificial Intelligence and Machine Learning Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "2109",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "딥러닝·영상·음성",
   "Deep learning, vision and speech"
  ],
  "game": {
   "id": "lab-ee-aiml",
   "type": "lab-classify",
   "title": [
    "노이즈 속의 데이터 분류",
    "Classification under noise"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-sound",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Smart Sound Systems Lab",
   "Smart Sound Systems Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "2102",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "음향·진동 제어",
   "Acoustics and vibration control"
  ],
  "game": {
   "id": "lab-ee-sound",
   "type": "lab-signal",
   "title": [
    "사라진 음향 파형",
    "Lost sound waveform"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-speech",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "통계적 음성 및 음향 계산 연구실",
   "Statistical Speech and Sound Computing Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "2111",
  "precision": "listed",
  "source": "https://ee.kaist.ac.kr/research-division-06/",
  "field": [
   "음성인식·음향 검색",
   "Speech recognition and audio retrieval"
  ],
  "game": {
   "id": "lab-ee-speech",
   "type": "lab-signal",
   "title": [
    "캠퍼스 방송의 잡음",
    "Noise in a campus broadcast"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-info",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "정보 시스템 연구실",
   "Information Systems Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "912",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "정보이론·네트워크",
   "Information theory and networks"
  ],
  "game": {
   "id": "lab-ee-info",
   "type": "lab-parity",
   "title": [
    "오류 난 정보 비트",
    "Corrupted information bits"
   ],
   "hint": [
    "짝수 패리티를 만족하도록 잘못된 비트를 복원.",
    "Recover the erroneous bit using even parity clues."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-cocoa",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "부호 및 통신 연구실",
   "Coding and Communications Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "612",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "오류정정부호·통신",
   "Error-correcting codes and communications"
  ],
  "game": {
   "id": "lab-ee-cocoa",
   "type": "lab-parity",
   "title": [
    "통신 채널의 한 비트",
    "One bit in the channel"
   ],
   "hint": [
    "짝수 패리티를 만족하도록 잘못된 비트를 복원.",
    "Recover the erroneous bit using even parity clues."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-ainl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "AI-Native Networking Lab",
   "AI-Native Networking Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "616",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "AI 기반 네트워크",
   "AI-native networking"
  ],
  "game": {
   "id": "lab-ee-ainl",
   "type": "network",
   "title": [
    "연구망 혼잡 우회",
    "Research network detour"
   ],
   "hint": [
    "비용 예산 내에서 패킷을 목표까지 전송.",
    "Route a packet to the goal within the cost budget."
   ],
   "icon": "🌐",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-smartmobile",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Smart and Mobile Systems Lab",
   "Smart and Mobile Systems Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "913",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "모바일 컴퓨팅·IoT",
   "Mobile computing and IoT"
  ],
  "game": {
   "id": "lab-ee-smartmobile",
   "type": "network",
   "title": [
    "스마트 캠퍼스 센서망",
    "Smart campus sensor network"
   ],
   "hint": [
    "비용 예산 내에서 패킷을 목표까지 전송.",
    "Route a packet to the goal within the cost budget."
   ],
   "icon": "🌐",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-camel",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "CAMEL 컴퓨터 아키텍처 및 메모리 시스템 연구실",
   "Computer Architecture and Memory Systems Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "411",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "스토리지·메모리 시스템",
   "Storage and memory systems"
  ],
  "game": {
   "id": "lab-ee-camel",
   "type": "lab-cache",
   "title": [
    "캐시가 부족한 가상 서버",
    "Virtual server cache shortage"
   ],
   "hint": [
    "두 캐시 슬롯을 관리해 10회 접근 중 4회 이상 적중.",
    "Manage two cache slots for at least four hits in ten accesses."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-di",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "데이터 지능 연구실",
   "Data Intelligence Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "516",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "데이터 중심 AI·책임 있는 AI",
   "Data-centric and responsible AI"
  ],
  "game": {
   "id": "lab-ee-di",
   "type": "lab-classify",
   "title": [
    "잘못 붙은 학습 라벨",
    "Mislabeled training samples"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-iids",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "데이터과학을 위한 추론 및 정보 연구실",
   "Inference and Information for Data Science Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "206",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "통계적 추론·정보이론",
   "Statistical inference and information theory"
  ],
  "game": {
   "id": "lab-ee-iids",
   "type": "lab-classify",
   "title": [
    "확률 경계선 복원",
    "Recover the decision boundary"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-acss",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "AUTONOMOUS CONTROL FOR STOCHASTIC SYSTEMS LAB",
   "Autonomous Control for Stochastic Systems Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "2225",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "확률 시스템·자율 제어",
   "Stochastic systems and autonomous control"
  ],
  "game": {
   "id": "lab-ee-acss",
   "type": "club-balance",
   "title": [
    "불확실한 조종 입력",
    "Uncertain control input"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-image",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Intelligent Imaging Systems Lab",
   "Intelligent Imaging Systems Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "3113",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "계산 영상·물리 기반 학습",
   "Computational imaging and physics-guided learning"
  ],
  "game": {
   "id": "lab-ee-image",
   "type": "nonogram",
   "title": [
    "센서 이미지 복원",
    "Sensor image reconstruction"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-visualsignal",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "시각정보처리 연구실",
   "Visual Information Processing Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "413",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "영상 이해·로봇 비전",
   "Image understanding and robot vision"
  ],
  "game": {
   "id": "lab-ee-visualsignal",
   "type": "lab-fusion",
   "title": [
    "가상 로봇의 두 눈",
    "Two eyes of a toy robot"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-power",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "카이스트 전력 전자 연구실",
   "KAIST Power Electronics Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "4101",
  "precision": "listed",
  "source": "https://ee.kaist.ac.kr/research-division-06/",
  "field": [
   "전력 변환·에너지",
   "Power conversion and energy"
  ],
  "game": {
   "id": "lab-ee-power",
   "type": "lab-assign",
   "title": [
    "가상 캠퍼스 전력 배분",
    "Mock campus power allocation"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-nano3d",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "3차원 집적 광, 전자소자 연구실",
   "3D Integrated Optoelectronics Laboratory"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "1225",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "3차원 집적 광전자 소자",
   "3D integrated optoelectronics"
  ],
  "game": {
   "id": "lab-ee-nano3d",
   "type": "fit",
   "title": [
    "칩렛 적층 전시판",
    "Chiplet stack exhibit"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-dsil",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "디바이스-시스템 집적 연구실",
   "Device-to-System Integration Laboratory"
  ],
  "officialSite": "E3-3",
  "site": "E3-3",
  "room": "2304",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "3D 집적·칩렛",
   "3D integration and chiplets"
  ],
  "game": {
   "id": "lab-ee-dsil",
   "type": "fit",
   "title": [
    "칩렛의 빈자리",
    "Missing chiplet slot"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-adnc",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Advanced Display and Nano Convergence Lab",
   "Advanced Display and Nano Convergence Lab"
  ],
  "officialSite": "E3-3",
  "site": "E3-3",
  "room": "2308",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "유연 디스플레이·나노융합",
   "Flexible displays and nano convergence"
  ],
  "game": {
   "id": "lab-ee-adnc",
   "type": "nonogram",
   "title": [
    "접히는 가상 디스플레이",
    "Foldable mock display"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-mems",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "3차원 마이크로-나노 구조체 연구실",
   "3D Micro-Nano Structures Laboratory"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "513",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "MEMS·마이크로 구조체",
   "MEMS and microstructures"
  ],
  "game": {
   "id": "lab-ee-mems",
   "type": "fit",
   "title": [
    "마이크로 구조 모듈",
    "Microstructure modules"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-neuromorph",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "나노 전자 및 신경망 모사 소자 연구실",
   "Nano Electronics and Neuromorphic Devices Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "515",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "나노전자·뉴로모픽 소자",
   "Nanoelectronics and neuromorphic devices"
  ],
  "game": {
   "id": "lab-ee-neuromorph",
   "type": "club-debug",
   "title": [
    "뉴로모픽 스위치 보드",
    "Neuromorphic switch board"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-bioelect",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "바이오 일렉트로닉스 연구실",
   "Bioelectronics Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "516",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "유연 바이오전자·MEMS",
   "Flexible bioelectronics and MEMS"
  ],
  "game": {
   "id": "lab-ee-bioelect",
   "type": "lab-signal",
   "title": [
    "가상 웨어러블 센서 검사",
    "Wearable sensor inspection"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-antonis",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "안토니스 연구실",
   "Antonis Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "S-217",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "나노전자·메모리 소자",
   "Nanoelectronics and memory devices"
  ],
  "game": {
   "id": "lab-ee-antonis",
   "type": "lab-cache",
   "title": [
    "가상 메모리의 두 슬롯",
    "Two-slot memory"
   ],
   "hint": [
    "두 캐시 슬롯을 관리해 10회 접근 중 4회 이상 적중.",
    "Manage two cache slots for at least four hits in ten accesses."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-qdev",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "양자소자연구실",
   "Quantum Materials and Devices Lab"
  ],
  "officialSite": "E4",
  "site": "E4",
  "room": "C413",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "2차원 재료·전자소자",
   "2D materials and electronic devices"
  ],
  "game": {
   "id": "lab-ee-qdev",
   "type": "club-debug",
   "title": [
    "가상 이진 소자 상태",
    "Toy binary device state"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-ade",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "차세대 에너지변환소자 연구실",
   "Advanced Device and Energy Conversion Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "6208",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "태양전지·광전자소자",
   "Solar cells and optoelectronics"
  ],
  "game": {
   "id": "lab-ee-ade",
   "type": "lab-assign",
   "title": [
    "햇빛을 나누는 가상 발전판",
    "Mock solar allocation"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-tera",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "테라바이트 인터커넥션 및 패키지 연구실",
   "Terabyte Interconnection and Package Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "112",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "신호 무결성·패키징",
   "Signal integrity and packaging"
  ],
  "game": {
   "id": "lab-ee-tera",
   "type": "lab-parity",
   "title": [
    "칩 사이 데이터 오류",
    "Chip-to-chip data error"
   ],
   "hint": [
    "짝수 패리티를 만족하도록 잘못된 비트를 복원.",
    "Recover the erroneous bit using even parity clues."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-casys",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "Computer Architecture and Systems Laboratory",
   "Computer Architecture and Systems Laboratory"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4403",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "컴퓨터 구조·AI 시스템",
   "Computer architecture and AI systems"
  ],
  "game": {
   "id": "lab-cs-casys",
   "type": "lab-cache",
   "title": [
    "AI 서버의 메모리 병목",
    "AI server memory bottleneck"
   ],
   "hint": [
    "두 캐시 슬롯을 관리해 10회 접근 중 4회 이상 적중.",
    "Manage two cache slots for at least four hits in ten accesses."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-visualai",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "KAIST Visual AI Group",
   "KAIST Visual AI Group"
  ],
  "officialSite": "E3-5",
  "site": "E3-5",
  "room": "507",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "비주얼 컴퓨팅·AI",
   "Visual computing and AI"
  ],
  "game": {
   "id": "lab-cs-visualai",
   "type": "lab-fusion",
   "title": [
    "가상 장면의 숨은 객체",
    "Hidden object in a virtual scene"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-nmail",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "뉴로-기계 증강지능 연구실",
   "Neuro-Machine Augmented Intelligence Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2433",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "인공지능·인터랙티브 컴퓨팅",
   "AI and interactive computing"
  ],
  "game": {
   "id": "lab-cs-nmail",
   "type": "club-balance",
   "title": [
    "인간-기계 피드백",
    "Human-machine feedback"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-bdi",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "빅데이터 지능 연구실",
   "Big Data Intelligence Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "905",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "데이터 지능·소셜 컴퓨팅",
   "Data intelligence and social computing"
  ],
  "game": {
   "id": "lab-cs-bdi",
   "type": "lab-classify",
   "title": [
    "가상 데이터 스트림",
    "Virtual data stream"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-keai",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "지식공학 및 인공지능 연구실",
   "Knowledge Engineering and AI Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "707",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=68&sn=54",
  "field": [
   "지식공학·자연어 이해",
   "Knowledge engineering and language understanding"
  ],
  "game": {
   "id": "lab-cs-keai",
   "type": "lab-fusion",
   "title": [
    "의도를 찾는 가상 비서",
    "Virtual assistant intent search"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-geometry",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "기하 컴퓨팅 연구실",
   "Geometric Computing Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "3404",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=65&sn=56",
  "field": [
   "계산기하·3D 모델링",
   "Computational geometry and 3D modeling"
  ],
  "game": {
   "id": "lab-cs-geometry",
   "type": "fit",
   "title": [
    "사라진 메시의 조각",
    "Fragments of a missing mesh"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-nsp",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "네트워크 보안 및 프라이버시 연구실",
   "Network Security and Privacy Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "2322",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "네트워크 보안·프라이버시",
   "Network security and privacy"
  ],
  "game": {
   "id": "lab-cs-nsp",
   "type": "lab-parity",
   "title": [
    "가상 무결성 검사",
    "Mock integrity check"
   ],
   "hint": [
    "짝수 패리티를 만족하도록 잘못된 비트를 복원.",
    "Recover the erroneous bit using even parity clues."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-css",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "사이버 보안 시스템 연구실",
   "Cyber Security Systems Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "2315",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "시스템 보안",
   "Systems security"
  ],
  "game": {
   "id": "lab-cs-css",
   "type": "club-debug",
   "title": [
    "가상 방어 상태판",
    "Toy defensive state board"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-webeng",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "웹 공학 및 서비스 컴퓨팅 연구실",
   "Web Engineering and Service Computing Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "505",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "웹·서비스 컴퓨팅",
   "Web and service computing"
  ],
  "game": {
   "id": "lab-cs-webeng",
   "type": "lab-assign",
   "title": [
    "가상 서비스 배치",
    "Virtual service allocation"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-dai",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "Lab of Data & AI-Intensive Systems",
   "Lab of Data and AI-Intensive Systems"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4405",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "데이터베이스·AI 시스템",
   "Databases and AI systems"
  ],
  "game": {
   "id": "lab-cs-dai",
   "type": "lab-cache",
   "title": [
    "데이터베이스 캐시",
    "Database cache"
   ],
   "hint": [
    "두 캐시 슬롯을 관리해 10회 접근 중 4회 이상 적중.",
    "Manage two cache slots for at least four hits in ten accesses."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-softtest",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "소프트웨어 테스팅 및 검증 연구실",
   "Software Testing and Verification Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2434",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "테스팅·검증",
   "Software testing and verification"
  ],
  "game": {
   "id": "lab-cs-softtest",
   "type": "lab-route",
   "title": [
    "경계조건 로봇 테스트",
    "Robot boundary-condition test"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-infolab",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "인포랩",
   "InfoLab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2427",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "데이터베이스·데이터마이닝",
   "Databases and data mining"
  ],
  "game": {
   "id": "lab-cs-infolab",
   "type": "lab-classify",
   "title": [
    "표본 속 이상 데이터",
    "Anomalous sample"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-visualcompute",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "비주얼 컴퓨팅 연구실",
   "Visual Computing Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2403",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/faculty",
  "nameSource": "https://cs.kaist.ac.kr/research/labs",
  "field": [
   "컴퓨터그래픽스·비전",
   "Computer graphics and vision"
  ],
  "game": {
   "id": "lab-cs-visualcompute",
   "type": "nonogram",
   "title": [
    "픽셀 스캔 복구",
    "Pixel scan recovery"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-cvml",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "컴퓨터 비전 및 머신 러닝 랩",
   "Computer Vision and Machine Learning Lab"
  ],
  "officialSite": "E3-5",
  "site": "E3-5",
  "room": "202",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/facultyVisualComputing",
  "field": [
   "비전·기계학습",
   "Vision and machine learning"
  ],
  "game": {
   "id": "lab-cs-cvml",
   "type": "lab-classify",
   "title": [
    "두 특징으로 객체 분류",
    "Object classification by two features"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-mlvision",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "기계학습 및 비전 연구실",
   "Machine Learning and Vision Lab"
  ],
  "officialSite": "E3-5",
  "site": "E3-5",
  "room": "205",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/facultyVisualComputing",
  "field": [
   "인공지능·컴퓨터 비전",
   "AI and computer vision"
  ],
  "game": {
   "id": "lab-cs-mlvision",
   "type": "lab-fusion",
   "title": [
    "두 카메라의 단서",
    "Two-camera clues"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-graphics",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "컴퓨터 그래픽스 및 가시화 연구실",
   "Computer Graphics and Visualization Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2404",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/facultyVisualComputing",
  "field": [
   "그래픽스·의료영상·가시화",
   "Graphics, medical imaging and visualization"
  ],
  "game": {
   "id": "lab-cs-graphics",
   "type": "nonogram",
   "title": [
    "단층 영상 전시 복구",
    "Tomographic image exhibit repair"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-robustrobot",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "강인 지능 및 로보틱스 연구실",
   "Robust Intelligence and Robotics Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2429",
  "precision": "lab",
  "source": "https://rirolab.kaist.ac.kr/",
  "field": [
   "로봇 학습·강인 지능",
   "Robot learning and robust intelligence"
  ],
  "game": {
   "id": "lab-cs-robustrobot",
   "type": "lab-route",
   "title": [
    "실패한 로봇의 재계획",
    "Replan a failed robot"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://rirolab.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "cs-hci",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "인터랙션 연구실",
   "Interaction Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "624",
  "precision": "lab",
  "source": "https://www.kixlab.org/",
  "field": [
   "인터랙티브 컴퓨팅·AI",
   "Interactive computing and AI"
  ],
  "game": {
   "id": "lab-cs-hci",
   "type": "club-spot",
   "title": [
    "사용자 화면의 미세 오류",
    "Interface mismatch hunt"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://www.kixlab.org/",
  "homepageStatus": "read"
 },
 {
  "id": "cs-nlp",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "자연언어처리 및 계산언어학 연구실",
   "Natural Language Processing and Computational Linguistics Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2415",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=65&sn=81",
  "field": [
   "자연어처리·계산언어학",
   "Natural language processing and computational linguistics"
  ],
  "game": {
   "id": "lab-cs-nlp",
   "type": "lab-seq",
   "title": [
    "사라진 문장 토큰",
    "Missing sentence tokens"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://nlpcl.kaist.ac.kr/",
  "homepageStatus": "partial"
 },
 {
  "id": "me-sms",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "Smart Manufacturing Systems Laboratory",
   "Smart Manufacturing Systems Laboratory"
  ],
  "officialSite": "N7-3",
  "site": "N7-3",
  "room": "4205",
  "precision": "office",
  "source": "https://smslab.kaist.ac.kr/contact",
  "field": [
   "Physical AI·디지털트윈",
   "Physical AI and digital twins"
  ],
  "game": {
   "id": "lab-me-sms",
   "type": "lab-assign",
   "title": [
    "스마트 공장 데모 복구",
    "Smart factory demo recovery"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-amse",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "AMSE Lab",
   "AMSE Lab"
  ],
  "officialSite": "N7-3",
  "site": "N7-3",
  "room": "4209",
  "precision": "lab",
  "source": "https://amselab.kaist.ac.kr/contact-us",
  "field": [
   "정밀가공·기능성 표면·3D 프린팅",
   "Precision manufacturing and functional surfaces"
  ],
  "game": {
   "id": "lab-me-amse",
   "type": "fit",
   "title": [
    "가상 적층제조 전시",
    "Virtual additive-manufacturing exhibit"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-atel",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "Advanced Thermal and Energy Transport Laboratory",
   "Advanced Thermal and Energy Transport Laboratory"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "5113",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "열수송·에너지",
   "Heat transport and energy"
  ],
  "game": {
   "id": "lab-me-atel",
   "type": "lab-heat",
   "title": [
    "열전도 해석 격자",
    "Thermal conduction grid"
   ],
   "hint": [
    "경계값과 각 칸의 평균 조건을 이용해 3개 빈칸의 값을 맞추기.",
    "Use boundary values and neighbor averages to restore three missing cells."
   ],
   "icon": "🌡️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-aptf",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "차세대 패키징 및 박막 연구실",
   "Advanced Packaging and Thin Films Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "7103",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "박막·패키징 역학",
   "Thin-film and packaging mechanics"
  ],
  "game": {
   "id": "lab-me-aptf",
   "type": "fit",
   "title": [
    "패키지 층간 모듈",
    "Package layer modules"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-hril",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "휴먼-로봇 인터랙션 연구실",
   "Human-Robot Interaction Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "7120",
  "precision": "lab",
  "source": "https://irobot.kaist.ac.kr/contact.php",
  "field": [
   "소프트 로봇·햅틱",
   "Soft robotics and haptics"
  ],
  "game": {
   "id": "lab-me-hril",
   "type": "club-balance",
   "title": [
    "햅틱 인터페이스 균형",
    "Haptic interface balance"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://irobot.kaist.ac.kr/contact.php",
  "homepageStatus": "read"
 },
 {
  "id": "me-exo",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "웨어러블로봇연구실",
   "Exo-LAB"
  ],
  "officialSite": "N7-3",
  "site": "N7-3",
  "room": "3206",
  "precision": "office",
  "source": "https://robotics.kaist.ac.kr/bbs/board.php?bo_table=sub5_5&page=1&sca=&sfl=&sod=asc&sop=and&sst=wr_datetime&stx=",
  "field": [
   "보행보조·웨어러블 로봇",
   "Wearable robotics and gait assistance"
  ],
  "game": {
   "id": "lab-me-exo",
   "type": "lab-kinematics",
   "title": [
    "보행 보조기의 관절 자세",
    "Assistive joint positioning"
   ],
   "hint": [
    "두 관절을 각각 90도씩 회전해 말단의 목표 위치와 방향을 맞추고 검증하세요.",
    "Rotate both joints in 90-degree steps to match the target end-effector position and direction, then validate."
   ],
   "icon": "🦾",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://robotics.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "me-drl",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "로봇 제어 & 설계 연구실",
   "Dynamic Robot Control and Design Lab"
  ],
  "officialSite": "N9",
  "site": "N9",
  "room": "4150",
  "precision": "lab",
  "source": "https://www.dynamicrobot.kaist.ac.kr/contact-1",
  "field": [
   "동적 로봇·보행 제어",
   "Dynamic robotics and locomotion control"
  ],
  "game": {
   "id": "lab-me-drl",
   "type": "lab-kinematics",
   "title": [
    "가상 로봇의 관절 운동학",
    "Virtual robot joint kinematics"
   ],
   "hint": [
    "두 관절을 각각 90도씩 회전해 말단의 목표 위치와 방향을 맞추고 검증하세요.",
    "Rotate both joints in 90-degree steps to match the target end-effector position and direction, then validate."
   ],
   "icon": "🦾",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://www.dynamicrobot.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "me-fair",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "필드 인공지능 및 로보틱스 연구실",
   "Field AI and Robotics Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "",
  "precision": "hub",
  "source": "https://me.kaist.ac.kr/research/research_010100.html",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "임무계획·로봇 인지",
   "Mission planning and robot perception"
  ],
  "game": {
   "id": "lab-me-fair",
   "type": "lab-assign",
   "title": [
    "재난훈련 가상 로봇팀",
    "Fictional rescue-drill robot team"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-vi",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "시각 지능 연구실",
   "Visual Intelligence Lab"
  ],
  "officialSite": "N7-4",
  "site": "N7-4",
  "room": "5123",
  "precision": "lab",
  "source": "https://vi.kaist.ac.kr/pages/contact/",
  "field": [
   "3D 인지·자율주행",
   "3D perception and autonomous driving"
  ],
  "game": {
   "id": "lab-me-vi",
   "type": "lab-filter",
   "title": [
    "시각 센서 신호 보정",
    "Visual sensor filtering"
   ],
   "hint": [
    "세 계수를 0~4로 조절해 합을 4로 만들고 목표 출력과 일치시킨 뒤 검증하세요.",
    "Adjust three coefficients from 0 to 4, summing to 4, to match the target output, then validate."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://vi.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "me-iai",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "산업 인공지능 연구실",
   "Industrial AI Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "",
  "precision": "hub",
  "source": "https://me.kaist.ac.kr/research/research_010100.html",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "산업 AI·물리 기반 AI",
   "Industrial and physics-informed AI"
  ],
  "game": {
   "id": "lab-me-iai",
   "type": "lab-classify",
   "title": [
    "가상 설비 이상 분류",
    "Virtual equipment anomaly classification"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-nano2d",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Nano and 2D Materials Lab",
   "Nano and 2D Materials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "2305",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "2D 반도체 소재",
   "2D semiconductor materials"
  ],
  "game": {
   "id": "lab-mse-nano2d",
   "type": "mines",
   "title": [
    "가상 박막 결함 지도",
    "Virtual thin-film defect map"
   ],
   "hint": [
    "단서를 이용해 안전한 칸 18개 열기.",
    "Use number clues to reveal eighteen safe tiles."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-fust",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Future Semiconductor Technology Laboratory",
   "Future Semiconductor Technology Laboratory"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "2403",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "반도체 소자·산화물 박막",
   "Semiconductor devices and oxide thin films"
  ],
  "game": {
   "id": "lab-mse-fust",
   "type": "club-debug",
   "title": [
    "박막 소자 상태 전시",
    "Thin-film device state exhibit"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-flex",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "유연 지능형 소재 소자 연구실",
   "Flexible Intelligent Materials and Devices Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "4404",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "산화물 TFT·유연 전자",
   "Oxide TFTs and flexible electronics"
  ],
  "game": {
   "id": "lab-mse-flex",
   "type": "nonogram",
   "title": [
    "유연 디스플레이 픽셀 검사",
    "Flexible display pixel inspection"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-hand",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Human Augmentation Nano Device Lab",
   "Human Augmentation Nano Device Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "4306",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "인체 증강 센서·전자소자",
   "Human augmentation sensors and electronics"
  ],
  "game": {
   "id": "lab-mse-hand",
   "type": "lab-signal",
   "title": [
    "가상 증강 센서의 신호",
    "Augmentation sensor signal"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-nanoemit",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "차세대 광전나노재료 연구실",
   "Next-Generation Optoelectronic Nanomaterials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "1304",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "발광 나노재료·광패터닝",
   "Light-emitting nanomaterials and optical patterning"
  ],
  "game": {
   "id": "lab-mse-nanoemit",
   "type": "nonogram",
   "title": [
    "발광 픽셀 전시",
    "Light-emitting pixel exhibit"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-emerging",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Laboratory of Emerging Electronics",
   "Laboratory of Emerging Electronics"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "5403",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "차세대 전자소재·3D 집적",
   "Emerging electronics and 3D integration"
  ],
  "game": {
   "id": "lab-mse-emerging",
   "type": "fit",
   "title": [
    "차세대 적층 모듈",
    "Next-generation stack modules"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-bim",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Bio-Inspired Extreme Materials Lab",
   "Bio-Inspired Extreme Materials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/lab2026/lab01.html",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "생체모사 소재·메타소재",
   "Bio-inspired materials and metamaterials"
  ],
  "game": {
   "id": "lab-mse-bim",
   "type": "fit",
   "title": [
    "자연이 만든 구조 퍼즐",
    "Nature-inspired structure puzzle"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-caim",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Computation and AI for Materials Lab",
   "Computation and AI for Materials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/lab2026/lab01.html",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "소재 계산·AI",
   "Materials computation and AI"
  ],
  "game": {
   "id": "lab-mse-caim",
   "type": "lab-classify",
   "title": [
    "가상 신소재 후보 탐색",
    "Virtual material candidate search"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-polymer",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "고분자 나노전자 연구실",
   "Polymer Nanoelectronics Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "6101",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "유기반도체·고분자 전자소자",
   "Organic semiconductors and polymer electronics"
  ],
  "game": {
   "id": "lab-cbe-polymer",
   "type": "lab-seq",
   "title": [
    "가상 고분자 패턴",
    "Virtual polymer pattern"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-nano",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "나노재료 및 소자 연구실",
   "Nanomaterials and Devices Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "6105",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "양자점·광촉매",
   "Quantum dots and photocatalysis"
  ],
  "game": {
   "id": "lab-cbe-nano",
   "type": "lab-signal",
   "title": [
    "발광 신호 비교",
    "Luminescence signal comparison"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-ftf",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "기능성 박막 연구실",
   "Functional Thin Film Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "6104",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "기능성 고분자 박막",
   "Functional polymer thin films"
  ],
  "game": {
   "id": "lab-cbe-ftf",
   "type": "mines",
   "title": [
    "박막 균일도 지도",
    "Thin-film uniformity map"
   ],
   "hint": [
    "단서를 이용해 안전한 칸 18개 열기.",
    "Use number clues to reveal eighteen safe tiles."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-semnano",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "반도체 나노기술 연구실",
   "Semiconductor Nanotechnology Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "3101",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "2D 나노전자·박막 공정",
   "2D nanoelectronics and thin-film processes"
  ],
  "game": {
   "id": "lab-cbe-semnano",
   "type": "lab-parity",
   "title": [
    "메모리 셀의 한 비트",
    "A bit in a memory cell"
   ],
   "hint": [
    "짝수 패리티를 만족하도록 잘못된 비트를 복원.",
    "Recover the erroneous bit using even parity clues."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-rna",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "RNA 엔지니어링 연구실",
   "RNA Engineering Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "",
  "precision": "hub",
  "source": "https://starlibrary.org/research/laboratoryList?insttType=kaist&searchType=everything&searchName=&page=1&listType=simple",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "RNA·시스템생물학",
   "RNA and systems biology"
  ],
  "game": {
   "id": "lab-cbe-rna",
   "type": "lab-seq",
   "title": [
    "가상 기호 서열 복원",
    "Toy symbol sequence recovery"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "physics-qmat",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "양자물성이론 연구실",
   "Quantum Materials Theory Lab"
  ],
  "officialSite": "E6-6",
  "site": "E6-6",
  "room": "205",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "전자구조·양자물성",
   "Electronic structure and quantum materials"
  ],
  "game": {
   "id": "lab-physics-qmat",
   "type": "lab-signal",
   "title": [
    "가상 스펙트럼의 기준선",
    "Virtual spectral reference"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "physics-mda",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "다차원 원자 구조 연구실",
   "Multidimensional Atomic Imaging Lab"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "3302",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "원자 구조·전자 토모그래피",
   "Atomic structure and electron tomography"
  ],
  "game": {
   "id": "lab-physics-mda",
   "type": "nonogram",
   "title": [
    "원자 영상의 숨은 모양",
    "Hidden shape in an atomic image"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "physics-qenergy",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "양자 에너지 소자 연구실",
   "Quantum Energy Device Lab"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "5308",
  "precision": "listed",
  "source": "https://semicon.kaist.ac.kr/sub02",
  "field": [
   "양자 에너지 소자 물리",
   "Quantum energy device physics"
  ],
  "game": {
   "id": "lab-physics-qenergy",
   "type": "lab-signal",
   "title": [
    "에너지 신호 패턴",
    "Energy signal patterns"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "physics-spin",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "Spintronics Lab",
   "Spintronics Lab"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "3306",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "field": [
   "스핀트로닉스",
   "Spintronics"
  ],
  "game": {
   "id": "lab-physics-spin",
   "type": "club-debug",
   "title": [
    "스핀 상태 모의 퍼즐",
    "Spin state toy puzzle"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-spec",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "SPEC Lab",
   "SPEC Lab"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "1114, 1115",
  "precision": "office",
  "source": "https://spec.kaist.ac.kr/contact",
  "field": [
   "광촉매·분광학",
   "Photocatalysis and spectroscopy"
  ],
  "game": {
   "id": "lab-chem-spec",
   "type": "lab-signal",
   "title": [
    "빛으로 읽는 가상 반응",
    "Read a toy reaction with light"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-nrl",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "나노촉매연구실 (NRL)",
   "Nanocatalysis Research Laboratory"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "2107-8, 2118",
  "precision": "lab",
  "source": "https://small.kaist.ac.kr/contact",
  "field": [
   "나노촉매",
   "Nanocatalysis"
  ],
  "game": {
   "id": "lab-chem-nrl",
   "type": "lab-classify",
   "title": [
    "나노소재의 특징 비교",
    "Nanomaterial feature comparison"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-nabi",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "NABI Lab",
   "NABI Lab"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "1216",
  "precision": "office",
  "source": "https://nabi.kaist.ac.kr/",
  "field": [
   "생체막 분자 모델링",
   "Biological membrane molecular modeling"
  ],
  "game": {
   "id": "lab-bio-nabi",
   "type": "fit",
   "title": [
    "생체막 모형 조립",
    "Membrane model assembly"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-rna",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "RNA Genomics Laboratory",
   "RNA Genomics Laboratory"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "",
  "precision": "hub",
  "source": "https://bio.kaist.ac.kr/doc/ko/selectDoc.do?bbsSeq=120&docSeq=9777&menuSeq=3344",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "RNA 안정성·번역 조절",
   "RNA stability and translation regulation"
  ],
  "game": {
   "id": "lab-bio-rna",
   "type": "lab-seq",
   "title": [
    "서열 기록의 빈칸",
    "Missing symbol in a sequence"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-epi",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "에피제네틱스 구조생물학 연구실",
   "Epigenetics Structural Biology Lab"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "",
  "precision": "hub",
  "source": "https://bio.kaist.ac.kr/doc/ko/selectDocList.do?bbsSeq=125&menuSeq=3365",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "후성유전·구조생물학",
   "Epigenetics and structural biology"
  ],
  "game": {
   "id": "lab-bio-epi",
   "type": "fit",
   "title": [
    "구조 모형의 조각",
    "Structural model pieces"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-memory",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "기억생물학 연구실",
   "Memory Biology Lab"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "",
  "precision": "hub",
  "source": "https://bio.kaist.ac.kr/doc/ko/selectDocList.do?bbsSeq=125&menuSeq=3365",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "기억의 신경회로",
   "Neural circuits of memory"
  ],
  "game": {
   "id": "lab-bio-memory",
   "type": "sequence",
   "title": [
    "기억 회로의 별자리",
    "Memory circuit constellation"
   ],
   "hint": [
    "기호열 순서를 기억하여 3라운드 성공.",
    "Repeat symbol sequences over three rounds."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-synbio",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "시스템 및 합성생물학 연구실",
   "Systems and Synthetic Biology Lab"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "",
  "precision": "hub",
  "source": "https://www.kaist.ac.kr/news/html/news/?mng_no=26671&mode=V",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "시스템 생물학",
   "Systems biology"
  ],
  "game": {
   "id": "lab-bio-synbio",
   "type": "club-debug",
   "title": [
    "생물학 상태 그래프",
    "Biology state graph"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-ibrain",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "인지신경영상 연구실",
   "Laboratory for Cognitive Neuroscience and Neuroimaging"
  ],
  "officialSite": "E16-1",
  "site": "E16-1",
  "room": "302",
  "precision": "listed",
  "source": "https://ibrain.kaist.ac.kr/contact/",
  "field": [
   "인지신경과학·뇌영상",
   "Cognitive neuroscience and neuroimaging"
  ],
  "game": {
   "id": "lab-bbe-ibrain",
   "type": "nonogram",
   "title": [
    "가상 뇌영상 복원",
    "Toy neuroimage recovery"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-systems",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "시스템생물학 및 바이오영감공학 연구실",
   "Systems Biology and Bio-Inspired Engineering Lab"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "시스템생물학·바이오영감공학",
   "Systems biology and bio-inspired engineering"
  ],
  "game": {
   "id": "lab-bbe-systems",
   "type": "club-debug",
   "title": [
    "가상 세포 상태 보드",
    "Toy cellular state board"
   ],
   "hint": [
    "스위치를 눌러 이웃과 현재 칸을 반전해 목표 패턴 복원.",
    "Toggle switches and their neighbors to match a target pattern."
   ],
   "icon": "🔧",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-omics",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "오믹스 연구실",
   "OMICS Lab"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "오믹스·계산생물학",
   "Omics and computational biology"
  ],
  "game": {
   "id": "lab-bbe-omics",
   "type": "lab-classify",
   "title": [
    "가상 오믹스 데이터 분류",
    "Toy omics classification"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-bioinfo",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "바이오정보시스템 연구실",
   "Bio-Information System Laboratory"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "바이오정보학",
   "Bioinformatics"
  ],
  "game": {
   "id": "lab-bbe-bioinfo",
   "type": "lab-seq",
   "title": [
    "가상 생명정보 기호열",
    "Toy bioinformation sequence"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-neurophys",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "계산 신경 생리학 연구실",
   "Computational Neurophysiology Laboratory"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "계산 신경생리학",
   "Computational neurophysiology"
  ],
  "game": {
   "id": "lab-bbe-neurophys",
   "type": "lab-signal",
   "title": [
    "가상 뉴런 신호",
    "Toy neuron signal"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-mapping",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "신경기술 및 뇌매핑 연구실",
   "Neurotechnology and Brain Mapping Lab"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "뇌매핑·신경기술",
   "Brain mapping and neurotechnology"
  ],
  "game": {
   "id": "lab-bbe-mapping",
   "type": "nonogram",
   "title": [
    "가상 활성 영역 지도",
    "Toy activation map"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-mri",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "자기공명영상 연구실",
   "Magnetic Resonance Imaging Lab"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "자기공명영상",
   "MRI"
  ],
  "game": {
   "id": "lab-bbe-mri",
   "type": "nonogram",
   "title": [
    "사라진 가상 MR 영상",
    "Missing virtual MR image"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-optimage",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "광학 이미징 연구실",
   "Optical Imaging Lab"
  ],
  "officialSite": "E16",
  "site": "E16",
  "room": "",
  "precision": "hub",
  "source": "https://bioeng.kaist.ac.kr/index.php?mid=bio_02_02",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "광학 영상",
   "Optical imaging"
  ],
  "game": {
   "id": "lab-bbe-optimage",
   "type": "laser",
   "title": [
    "가상 광학 영상의 경로",
    "Toy optical imaging path"
   ],
   "hint": [
    "거울을 회전해 검출기에 빛을 전달.",
    "Rotate mirrors to guide light to a detector."
   ],
   "icon": "🔦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "med-singlecell",
  "department": [
   "의과학대학원",
   "Medical Science and Engineering"
  ],
  "name": [
   "단일 세포 유전체 의학 연구실",
   "Single Cell Genomic Medicine Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "hub",
  "source": "https://gsmse.kaist.ac.kr/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "단일세포 유전체·생명정보학",
   "Single-cell genomics and bioinformatics"
  ],
  "game": {
   "id": "lab-med-singlecell",
   "type": "lab-classify",
   "title": [
    "가상 단일세포 표본",
    "Toy single-cell samples"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "med-microimage",
  "department": [
   "의과학대학원",
   "Medical Science and Engineering"
  ],
  "name": [
   "생체내 미세영상화 연구실",
   "Intravital Microscopy Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "hub",
  "source": "https://gsmse.kaist.ac.kr/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "생체 영상화",
   "Bio-imaging"
  ],
  "game": {
   "id": "lab-med-microimage",
   "type": "club-spot",
   "title": [
    "가상 현미경 프레임 비교",
    "Toy microscopy frame comparison"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "med-diseasegen",
  "department": [
   "의과학대학원",
   "Medical Science and Engineering"
  ],
  "name": [
   "질병기능유전체학 연구실",
   "Disease Functional Genomics Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "hub",
  "source": "https://gsmse.kaist.ac.kr/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "기능유전체·세포생물학",
   "Functional genomics and cell biology"
  ],
  "game": {
   "id": "lab-med-diseasegen",
   "type": "lab-seq",
   "title": [
    "가상 유전체 데이터 결측",
    "Missing toy genome data"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "med-neurogen",
  "department": [
   "의과학대학원",
   "Medical Science and Engineering"
  ],
  "name": [
   "신경유전체의학연구실",
   "Neurogenomic Medicine Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "hub",
  "source": "https://gsmse.kaist.ac.kr/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "신경과학·유전체 의학",
   "Neuroscience and genomics"
  ],
  "game": {
   "id": "lab-med-neurogen",
   "type": "lab-classify",
   "title": [
    "모의 연구 표본 특징",
    "Toy research sample features"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "med-spaceprot",
  "department": [
   "의과학대학원",
   "Medical Science and Engineering"
  ],
  "name": [
   "단일세포 공간단백체학 연구실",
   "Single Cell Spatial Proteomics Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "hub",
  "source": "https://gsmse.kaist.ac.kr/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "공간 단백체학",
   "Spatial proteomics"
  ],
  "game": {
   "id": "lab-med-spaceprot",
   "type": "nonogram",
   "title": [
    "공간 특징 지도",
    "Spatial feature map"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-aai",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Applied Artificial Intelligence Lab",
   "Applied Artificial Intelligence Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "4102",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "복잡 시스템 모델링·AI",
   "Complex system modeling and AI"
  ],
  "game": {
   "id": "lab-ise-aai",
   "type": "lab-assign",
   "title": [
    "가상 도시 자원 배정",
    "Virtual city resource assignment"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-fe",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Financial Engineering Lab",
   "Financial Engineering Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "3117",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "금융 최적화",
   "Financial optimization"
  ],
  "game": {
   "id": "lab-ise-fe",
   "type": "lab-assign",
   "title": [
    "가상 포트폴리오 제약 퍼즐",
    "Toy portfolio constraint puzzle"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-hfel",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Human Factors and Ergonomics Lab",
   "Human Factors and Ergonomics Lab"
  ],
  "officialSite": "E2-1",
  "site": "E2-1",
  "room": "4220",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "인간공학·HMI",
   "Human factors and HMI"
  ],
  "game": {
   "id": "lab-ise-hfel",
   "type": "club-spot",
   "title": [
    "작업 화면의 사용성 검사",
    "Work-screen usability test"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-eds",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Engineering Data Science Lab",
   "Engineering Data Science Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "3115",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "통계·품질공학",
   "Statistics and quality engineering"
  ],
  "game": {
   "id": "lab-ise-eds",
   "type": "lab-classify",
   "title": [
    "생산 데이터 품질 검사",
    "Production data quality check"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-mss",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Manufacturing & Service Systems Lab",
   "Manufacturing and Service Systems Lab"
  ],
  "officialSite": "E2-1",
  "site": "E2-1",
  "room": "4207",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "스케줄링·스마트팩토리",
   "Scheduling and smart factories"
  ],
  "game": {
   "id": "lab-ise-mss",
   "type": "lab-assign",
   "title": [
    "창고 로봇 스케줄",
    "Warehouse robot schedule"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-dsail",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Data Science & Artificial Intelligence Lab",
   "Data Science and Artificial Intelligence Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "4104",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "데이터마이닝·멀티모달 AI",
   "Data mining and multimodal AI"
  ],
  "game": {
   "id": "lab-ise-dsail",
   "type": "lab-fusion",
   "title": [
    "멀티모달 데이터 매칭",
    "Multimodal data matching"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-statds",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Statistical Data Science Lab",
   "Statistical Data Science Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "2118",
  "precision": "listed",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "field": [
   "통계적 기계학습",
   "Statistical machine learning"
  ],
  "game": {
   "id": "lab-ise-statds",
   "type": "lab-classify",
   "title": [
    "가상 검증 표본 챌린지",
    "Toy validation sample challenge"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ise-comet",
  "department": [
   "산업및시스템공학과",
   "Industrial and Systems Engineering"
  ],
  "name": [
   "Computational Optimization Methods Lab",
   "Computational Optimization Methods Lab"
  ],
  "officialSite": "E2-2",
  "site": "E2-2",
  "room": "",
  "precision": "hub",
  "source": "https://ise.kaist.ac.kr/laboratories",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "대규모 최적화·물류",
   "Large-scale optimization and logistics"
  ],
  "game": {
   "id": "lab-ise-comet",
   "type": "lab-assign",
   "title": [
    "물류 배정의 최소 비용",
    "Minimum-cost logistics assignment"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "civil-sd",
  "department": [
   "건설및환경공학과",
   "Civil and Environmental Engineering"
  ],
  "name": [
   "구조설계 연구실",
   "Structural Design Laboratory"
  ],
  "officialSite": "W1-2",
  "site": "W1-2",
  "room": "3223",
  "precision": "listed",
  "source": "https://sdlab.kaist.ac.kr/",
  "field": [
   "구조 해석·설계",
   "Structural analysis and design"
  ],
  "game": {
   "id": "lab-civil-sd",
   "type": "fit",
   "title": [
    "가상 교량 모듈 조립",
    "Virtual bridge module assembly"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "civil-scais",
  "department": [
   "건설및환경공학과",
   "Civil and Environmental Engineering"
  ],
  "name": [
   "Structural Control and Intelligent Systems Lab",
   "Structural Control and Intelligent Systems Lab"
  ],
  "officialSite": "W1-2",
  "site": "W1-2",
  "room": "2214",
  "precision": "listed",
  "source": "https://scaislab.kaist.ac.kr/about.html",
  "field": [
   "스마트 구조·진동 제어",
   "Smart structures and vibration control"
  ],
  "game": {
   "id": "lab-civil-scais",
   "type": "club-balance",
   "title": [
    "흔들리는 교량 모형",
    "Swaying bridge model"
   ],
   "hint": [
    "외란을 고려해 중심 영역을 8회 유지.",
    "Counter disturbances and stay centered eight times."
   ],
   "icon": "🎚️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "civil-material",
  "department": [
   "건설및환경공학과",
   "Civil and Environmental Engineering"
  ],
  "name": [
   "건설재료 및 구조해석 연구실",
   "Construction Materials and Structural Analysis Lab"
  ],
  "officialSite": "W1-2",
  "site": "W1-2",
  "room": "",
  "precision": "hub",
  "source": "https://starlibrary.org/research/laboratoryList?insttType=kaist&searchType=everything&searchName=&page=1&listType=simple",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "건설재료·구조해석",
   "Construction materials and structural analysis"
  ],
  "game": {
   "id": "lab-civil-material",
   "type": "lab-classify",
   "title": [
    "가상 재료 표본 비교",
    "Virtual material comparison"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-visual",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "시각도구연구실",
   "Visual Instruments Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "222",
  "precision": "listed",
  "source": "https://visual-instruments.kaist.ac.kr/",
  "field": [
   "시각문화·생성형 디자인 도구",
   "Visual culture and generative design tools"
  ],
  "game": {
   "id": "lab-id-visual",
   "type": "nonogram",
   "title": [
    "알고리즘이 그린 포스터",
    "Algorithm-drawn poster"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-idim",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "ID+IM Design Lab",
   "ID+IM Design Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "211",
  "precision": "lab",
  "source": "https://www.idim.kaist.ac.kr/",
  "field": [
   "제품·산업디자인",
   "Product and industrial design"
  ],
  "game": {
   "id": "lab-id-idim",
   "type": "fit",
   "title": [
    "사용자를 위한 작은 전시",
    "Small exhibit for users"
   ],
   "hint": [
    "모든 조각을 회전·배치해 전시판을 완성.",
    "Rotate and place all pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-cidr",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "Co.design:Inter.action Design Research Lab",
   "Co.design:Inter.action Design Research Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "324",
  "precision": "lab",
  "source": "https://cidr.kaist.ac.kr/",
  "field": [
   "인터랙션·증강 디자인",
   "Interaction and augmented design"
  ],
  "game": {
   "id": "lab-id-cidr",
   "type": "club-spot",
   "title": [
    "인터랙션 프로토타입 검토",
    "Interaction prototype review"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-cixd",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "Creative Interaction Design Lab",
   "Creative Interaction Design Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "219",
  "precision": "lab",
  "source": "https://cixd.kaist.ac.kr/",
  "field": [
   "경험 중심·인간 중심 AI 디자인",
   "Experience-centered and human-centered AI design"
  ],
  "game": {
   "id": "lab-id-cixd",
   "type": "lab-fusion",
   "title": [
    "사용자 의도 찾기",
    "Discover user intent"
   ],
   "hint": [
    "두 관측의 일치 단서를 결합해 6번 중 5번 목표 찾기.",
    "Combine two observations to locate the target in five of six rounds."
   ],
   "icon": "👁️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ct-mac",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Music and Audio Computing Lab",
   "Music and Audio Computing Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "3236",
  "precision": "listed",
  "source": "https://mac.kaist.ac.kr/",
  "field": [
   "음악 AI·오디오 계산",
   "Music AI and audio computing"
  ],
  "game": {
   "id": "lab-ct-mac",
   "type": "rhythm",
   "title": [
    "가상 리듬 생성 실험",
    "Virtual rhythm generation"
   ],
   "hint": [
    "12개 중 8개 노트의 타이밍 맞추기.",
    "Hit eight of twelve notes in time."
   ],
   "icon": "🎵",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://mac.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "ct-heritage",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Digital Heritage Lab",
   "Digital Heritage Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "",
  "precision": "hub",
  "source": "https://ct.kaist.ac.kr/boards/lists/lab_board_en",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "문화유산 디지털화",
   "Digital cultural heritage"
  ],
  "game": {
   "id": "lab-ct-heritage",
   "type": "nonogram",
   "title": [
    "잊힌 문화유산 픽셀",
    "Lost heritage pixels"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ct-avatar",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Lifelike Avatar and Agent Lab",
   "Lifelike Avatar and Agent Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "2333",
  "precision": "office",
  "source": "https://lava.kaist.ac.kr/?page_id=90",
  "field": [
   "가상 캐릭터·에이전트",
   "Virtual characters and agents"
  ],
  "game": {
   "id": "lab-ct-avatar",
   "type": "lab-kinematics",
   "title": [
    "아바타의 말단 자세 조정",
    "Avatar end-effector posing"
   ],
   "hint": [
    "두 관절을 각각 90도씩 회전해 말단의 목표 위치와 방향을 맞추고 검증하세요.",
    "Rotate both joints in 90-degree steps to match the target end-effector position and direction, then validate."
   ],
   "icon": "🦾",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://lava.kaist.ac.kr/",
  "homepageStatus": "partial"
 },
 {
  "id": "ct-visualmedia",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Visual Media Lab",
   "Visual Media Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "",
  "precision": "hub",
  "source": "https://ct.kaist.ac.kr/boards/lists/lab_board_en",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "시각 미디어",
   "Visual media"
  ],
  "game": {
   "id": "lab-ct-visualmedia",
   "type": "club-spot",
   "title": [
    "영상 프레임의 네 가지 오류",
    "Four visual frame errors"
   ],
   "hint": [
    "두 그림에서 달라진 4칸 찾기.",
    "Find four changed tiles between two images."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ct-games",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Games and Life Lab",
   "Games and Life Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "3222",
  "precision": "lab",
  "source": "https://www.gamesandlifelab.com/",
  "field": [
   "게임과 일상",
   "Games and everyday life"
  ],
  "game": {
   "id": "lab-ct-games",
   "type": "club-tictac",
   "title": [
    "게임 UX 테스트",
    "Game UX test"
   ],
   "hint": [
    "삼목 세 판에서 두 번 승리 또는 무승부.",
    "Win or draw at least twice in three tic-tac-toe rounds."
   ],
   "icon": "⭕",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://www.gamesandlifelab.com/",
  "homepageStatus": "read"
 },
 {
  "id": "ct-vr",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Ubiquitous Virtual Reality Lab",
   "Ubiquitous Virtual Reality Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "",
  "precision": "hub",
  "source": "https://ct.kaist.ac.kr/boards/lists/lab_board_en",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "가상현실",
   "Virtual reality"
  ],
  "game": {
   "id": "lab-ct-vr",
   "type": "lab-route",
   "title": [
    "가상 공간 내비게이션",
    "Virtual space navigation"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ct-story",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Digital Humanities and Story Design Lab",
   "Digital Humanities and Story Design Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "",
  "precision": "hub",
  "source": "https://ct.kaist.ac.kr/boards/lists/lab_board_en",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "디지털인문학·스토리 디자인",
   "Digital humanities and story design"
  ],
  "game": {
   "id": "lab-ct-story",
   "type": "lab-seq",
   "title": [
    "가상 기록의 패턴",
    "Pattern in a fictional archive"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🧬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "nqe-nica",
  "department": [
   "원자력및양자공학과",
   "Nuclear and Quantum Engineering"
  ],
  "name": [
   "원자력 계측제어 및 자율운전 연구실",
   "Nuclear Instrumentation Control and Autonomous Operation Lab"
  ],
  "officialSite": "N7-1",
  "site": "N7-1",
  "room": "",
  "precision": "hub",
  "source": "https://nuclear.kaist.ac.kr/research/the_lap.php",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "계측·제어",
   "Instrumentation and control"
  ],
  "game": {
   "id": "lab-nqe-nica",
   "type": "lab-signal",
   "title": [
    "가상 센서 상태 확인",
    "Toy sensor state check"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "nqe-mighty",
  "department": [
   "원자력및양자공학과",
   "Nuclear and Quantum Engineering"
  ],
  "name": [
   "다물리통합 원자력 열수력 연구실",
   "Multiphysics Integrated Nuclear Thermal-Hydraulics Lab"
  ],
  "officialSite": "N7-1",
  "site": "N7-1",
  "room": "",
  "precision": "hub",
  "source": "https://nuclear.kaist.ac.kr/research/the_lap.php",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "열수력·다물리 해석",
   "Thermal hydraulics and multiphysics"
  ],
  "game": {
   "id": "lab-nqe-mighty",
   "type": "lab-heat",
   "title": [
    "교실 열전도 격자",
    "Classroom heat conduction grid"
   ],
   "hint": [
    "경계값과 각 칸의 평균 조건을 이용해 3개 빈칸의 값을 맞추기.",
    "Use boundary values and neighbor averages to restore three missing cells."
   ],
   "icon": "🌡️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "nqe-plasma",
  "department": [
   "원자력및양자공학과",
   "Nuclear and Quantum Engineering"
  ],
  "name": [
   "저온 플라즈마 공학 연구실",
   "Low Temperature Plasma Engineering Lab"
  ],
  "officialSite": "N7-1",
  "site": "N7-1",
  "room": "",
  "precision": "hub",
  "source": "https://nuclear.kaist.ac.kr/research/the_lap.php?category=003",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "저온 플라즈마 물리",
   "Low-temperature plasma physics"
  ],
  "game": {
   "id": "lab-nqe-plasma",
   "type": "lab-signal",
   "title": [
    "가상 플라즈마 관측 패턴",
    "Toy plasma observations"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "nqe-medimage",
  "department": [
   "원자력및양자공학과",
   "Nuclear and Quantum Engineering"
  ],
  "name": [
   "의료영상 및 의학물리 연구실",
   "Medical Imaging and Medical Physics Lab"
  ],
  "officialSite": "N7-1",
  "site": "N7-1",
  "room": "",
  "precision": "hub",
  "source": "https://nuclear.kaist.ac.kr/research/the_lap.php?category=004",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "의료영상·의학물리",
   "Medical imaging and medical physics"
  ],
  "game": {
   "id": "lab-nqe-medimage",
   "type": "nonogram",
   "title": [
    "가상 투영 영상 재구성",
    "Toy projection image reconstruction"
   ],
   "hint": [
    "행과 열의 숫자 단서로 5×5 그림 복원.",
    "Recover a 5×5 image using row and column clues."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "nqe-neutron",
  "department": [
   "원자력및양자공학과",
   "Nuclear and Quantum Engineering"
  ],
  "name": [
   "중성자산란 및 나노스케일 물질 연구실",
   "Neutron Scattering and Nanoscale Materials Lab"
  ],
  "officialSite": "N7-1",
  "site": "N7-1",
  "room": "",
  "precision": "hub",
  "source": "https://nuclear.kaist.ac.kr/research/the_lap.php?category=004",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "산란·나노 물성",
   "Scattering and nanoscale materials"
  ],
  "game": {
   "id": "lab-nqe-neutron",
   "type": "lab-signal",
   "title": [
    "가상 산란 패턴",
    "Toy scattering pattern"
   ],
   "hint": [
    "기준 특징열과 가장 가까운 관측을 6번 중 5번 선택.",
    "Choose the closest observed feature sequence in five of six rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "math-pde",
  "department": [
   "수리과학과",
   "Mathematical Sciences"
  ],
  "name": [
   "편미분방정식 통합 연구실",
   "Integrated Partial Differential Equations Laboratory"
  ],
  "officialSite": "E6-1",
  "site": "E6-1",
  "room": "",
  "precision": "hub",
  "source": "https://mathsci.kaist.ac.kr/home/2024/02/%EC%B4%88%EC%84%B8%EB%8C%80-%ED%98%91%EC%97%85%EC%97%B0%EA%B5%AC%EC%8B%A4-%ED%8E%B8%EB%AF%B8%EB%B6%84%EB%B0%A9%EC%A0%95%EC%8B%9D-%ED%86%B5%ED%95%A9-%EC%97%B0%EA%B5%AC%EC%8B%A4-%EA%B0%9C%EC%86%8C/",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "편미분방정식·수치해석",
   "Partial differential equations and numerical analysis"
  ],
  "game": {
   "id": "lab-math-pde",
   "type": "lab-heat",
   "title": [
    "라플라스 격자의 빈칸",
    "Missing Laplace grid values"
   ],
   "hint": [
    "경계값과 각 칸의 평균 조건을 이용해 3개 빈칸의 값을 맞추기.",
    "Use boundary values and neighbor averages to restore three missing cells."
   ],
   "icon": "🌡️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-bmi",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "뇌기계지능 연구실",
   "Brain and Machine Intelligence Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "",
  "precision": "lab",
  "source": "https://aibrain.kaist.ac.kr/contact",
  "field": [
   "계산신경과학·강화학습",
   "Computational neuroscience and reinforcement learning"
  ],
  "game": {
   "id": "lab-bcs-bmi",
   "type": "lab-route",
   "title": [
    "가상 에이전트의 보상 경로",
    "Toy agent reward route"
   ],
   "hint": [
    "격자 장애물을 피하고 이동 예산 안에 목표에 도달.",
    "Navigate around grid obstacles to reach the goal within a move budget."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://aibrain.kaist.ac.kr/",
  "homepageStatus": "read",
  "floor": 4
 },
 {
  "id": "stp-rd",
  "department": [
   "과학기술정책대학원",
   "Science and Technology Policy"
  ],
  "name": [
   "R&D 정책 연구실",
   "R&D Policy Lab"
  ],
  "officialSite": "N4",
  "site": "N4",
  "room": "",
  "precision": "hub",
  "source": "https://stp.kaist.ac.kr/korean/research_groups",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "연구개발 정책·공적 자원",
   "R&D policy and public resources"
  ],
  "game": {
   "id": "lab-stp-rd",
   "type": "lab-assign",
   "title": [
    "가상 연구지원 배정",
    "Mock research support allocation"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "stp-osi",
  "department": [
   "과학기술정책대학원",
   "Science and Technology Policy"
  ],
  "name": [
   "OSI-Lab (과학과 혁신의 조직 연구실)",
   "Organization of Science and Innovation Lab"
  ],
  "officialSite": "N4",
  "site": "N4",
  "room": "",
  "precision": "hub",
  "source": "https://stp.kaist.ac.kr/korean/research_groups",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "과학조직·지식생산",
   "Science organization and knowledge production"
  ],
  "game": {
   "id": "lab-stp-osi",
   "type": "lab-classify",
   "title": [
    "연구 협력 데이터의 패턴",
    "Research collaboration data pattern"
   ],
   "hint": [
    "공개된 두 특징의 분류 규칙으로 10개 중 8개 분류.",
    "Apply the shown two-feature rule to classify eight of ten samples."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "stp-aging",
  "department": [
   "과학기술정책대학원",
   "Science and Technology Policy"
  ],
  "name": [
   "고령사회 기술복지 정책실험실",
   "Technology and Welfare Policy Lab"
  ],
  "officialSite": "N4",
  "site": "N4",
  "room": "",
  "precision": "hub",
  "source": "https://stp.kaist.ac.kr/korean/research_groups",
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02",
  "field": [
   "기술복지·고령사회",
   "Technology welfare and aging society"
  ],
  "game": {
   "id": "lab-stp-aging",
   "type": "lab-assign",
   "title": [
    "접근 가능한 가상 이동 지원",
    "Accessible virtual mobility allocation"
   ],
   "hint": [
    "비용표를 보고 서로 다른 자원을 세 작업에 최저 총비용으로 배정.",
    "Assign distinct resources to three jobs at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-jdl",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "JDL 적층제조 및 반도체 융합 공정 연구실",
   "Just Do it Lab (JDL)"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "7115",
  "precision": "lab",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://jdl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "적층제조·3D/4D 프린팅·반도체 융합 공정",
   "Additive manufacturing, 3D/4D printing and semiconductor integration"
  ],
  "game": {
   "id": "lab-me-jdl",
   "type": "fit",
   "title": [
    "뒤틀린 프린팅 모형",
    "Warped printed prototype"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-kim",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "KAIST Integrated Metaphotonics 그룹",
   "KAIST Integrated Metaphotonics (KIM) Group"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "3209",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://kimgroup.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "집적 나노포토닉스·메타광학·양자 광학",
   "Integrated nanophotonics, meta-optics and quantum optics"
  ],
  "game": {
   "id": "lab-ee-kim",
   "type": "laser",
   "title": [
    "빛의 미로 회로",
    "Photonic maze circuit"
   ],
   "hint": [
    "거울의 방향을 바꾸어 빛을 검출기로 연결하세요.",
    "Turn mirrors to guide light to the detector."
   ],
   "icon": "🔆",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-lesl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "저차원 전자계 연구실",
   "Low-dimensional Electron Systems Lab"
  ],
  "officialSite": "E3-3",
  "site": "E3-3",
  "room": "2307",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://lesl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "저차원 물질·전자수송·나노소자",
   "Low-dimensional materials, electron transport and nanodevices"
  ],
  "game": {
   "id": "lab-ee-lesl",
   "type": "lab-signal",
   "title": [
    "전자수송 신호 추적",
    "Electron transport trace"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-psrl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "광자 시스템 연구실",
   "Photonics Systems Research Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "4204",
  "precision": "lab",
  "source": "https://psrl.kaist.ac.kr/",
  "homepage": "https://psrl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "광통신·광섬유·광센서",
   "Optical communication, fiber systems and sensing"
  ],
  "game": {
   "id": "lab-ee-psrl",
   "type": "lab-wave",
   "title": [
    "흔들리는 광신호",
    "Wobbly optical signal"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-qdeng",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "양자 소자 공학 연구실",
   "Quantum Device Lab"
  ],
  "officialSite": "E3-3",
  "site": "E3-3",
  "room": "2303-1",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://qdlab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "양자 포토닉스·나노스케일 광소자",
   "Quantum photonics and nanoscale photonic devices"
  ],
  "game": {
   "id": "lab-ee-qdeng",
   "type": "laser",
   "title": [
    "한 줄기 빛의 목적지",
    "A photon's destination"
   ],
   "hint": [
    "거울의 방향을 바꾸어 빛을 검출기로 연결하세요.",
    "Turn mirrors to guide light to the detector."
   ],
   "icon": "🔆",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-qit",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "양자정보이론 연구실",
   "Quantum Information Theory Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "W-3209",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/qitkaist",
  "homepageStatus": "read",
  "field": [
   "양자정보이론·정보처리",
   "Quantum information theory and information processing"
  ],
  "game": {
   "id": "lab-ee-qit",
   "type": "lab-parity",
   "title": [
    "손상된 정보 카드",
    "Damaged information card"
   ],
   "hint": [
    "세 검사 결과로 오류 비트 위치를 찾아 5번 중 3번 성공하세요.",
    "Use the three parity checks to locate the flipped bit in 3 of 5 rounds."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-nanocore",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "원자 규모 소자 시뮬레이션 연구실",
   "Atomic-Scale Device Simulation Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "6209",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://nanocore.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "제일원리 계산·양자수송·나노전자소자",
   "First-principles simulation, quantum transport and nanoelectronics"
  ],
  "game": {
   "id": "lab-ee-nanocore",
   "type": "mines",
   "title": [
    "원자 격자의 빈자리",
    "Vacancies in an atomic grid"
   ],
   "hint": [
    "이웃 숫자를 이용하여 결함을 피하고 안전 칸을 찾으세요.",
    "Use neighboring counts to reveal safe cells."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-ioel",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "집적유기전자소자 연구실",
   "Integrated Organic Electronics Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "서 6202",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://ioel.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "유기전자·유기 디스플레이·웨어러블 광소자",
   "Organic electronics, displays and wearable photonics"
  ],
  "game": {
   "id": "lab-ee-ioel",
   "type": "nonogram",
   "title": [
    "꺼져 버린 유기 픽셀",
    "Dark organic pixels"
   ],
   "hint": [
    "행과 열 숫자 단서에 맞게 픽셀을 켜세요.",
    "Fill pixels to match the row and column clues."
   ],
   "icon": "▦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-hsnl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "초고속 나노소자 연구실",
   "High-Speed Nanodevice Laboratory"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "동 1223-1",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://hsnl.kaist.ac.kr/",
  "homepageStatus": "unavailable",
  "field": [
   "테라헤르츠 소자·광전자 집적회로",
   "Terahertz devices and optoelectronic ICs"
  ],
  "game": {
   "id": "lab-ee-hsnl",
   "type": "lab-wave",
   "title": [
    "고주파 간섭 정리",
    "High-frequency interference"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-cast",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "CAST Hardware Innovation Lab",
   "CAST Hardware Innovation Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "4202",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://castlab.kaist.ac.kr/",
  "homepageStatus": "partial",
  "field": [
   "VLSI·컴퓨터 구조·FPGA·하드웨어 소프트웨어 공동설계",
   "VLSI, computer architecture, FPGA and co-design"
  ],
  "game": {
   "id": "lab-ee-cast",
   "type": "lab-logic",
   "title": [
    "FPGA 논리 회로 복구",
    "FPGA logic recovery"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-epic",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "EPIC Lab",
   "KAIST EPIC Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "5201",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/epiclab",
  "homepageStatus": "read",
  "field": [
   "디지털 신호처리·SoC·알고리즘 하드웨어 공동설계",
   "Digital signal processing, SoCs and algorithm-hardware co-design"
  ],
  "game": {
   "id": "lab-ee-epic",
   "type": "lab-logic",
   "title": [
    "연산기의 마지막 테스트",
    "Last ALU test"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-seed",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "스마트 에너지 효율 설계 연구실",
   "Smart Energy-Efficient Design Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "4201",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://seed.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "초저전력 회로·IoT 시스템",
   "Low-power circuits and IoT systems"
  ],
  "game": {
   "id": "lab-ee-seed",
   "type": "lab-energy",
   "title": [
    "센서의 마지막 배터리",
    "The sensor's last battery"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-dtlab",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "마이크로 컴퓨팅 연구실",
   "Design Technology Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "204",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://dtlab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "VLSI 설계 기술·저전력·논리 합성",
   "VLSI design technology, low power and logic synthesis"
  ],
  "game": {
   "id": "lab-ee-dtlab",
   "type": "lab-logic",
   "title": [
    "합성된 회로의 진리표",
    "Synthesized circuit truth table"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bbe-beee",
  "department": [
   "바이오및뇌공학과",
   "Bio and Brain Engineering"
  ],
  "name": [
   "바이오 전자시스템 연구실",
   "Biomedical Energy-Efficient Electronics Lab"
  ],
  "officialSite": "E16-1",
  "site": "E16-1",
  "room": "508",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://beee.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "바이오메디컬 집적회로·저전력 신경 및 신체 센서",
   "Biomedical ICs and low-power neural/body sensors"
  ],
  "game": {
   "id": "lab-bbe-beee",
   "type": "lab-signal",
   "title": [
    "웨어러블 센서의 가상 기록",
    "Wearable sensor toy traces"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-icsl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "집적 컴퓨터 시스템 연구실",
   "Integrated Computer Systems Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "316",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://ics.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "디지털 VLSI·집적시스템·회로 설계 자동화",
   "Digital VLSI, integrated systems and design automation"
  ],
  "game": {
   "id": "lab-ee-icsl",
   "type": "lab-logic",
   "title": [
    "칩 테스트 벡터",
    "Chip test vectors"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-impact",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "집적 회로 및 마이크로 시스템 연구실",
   "Integrated Circuits and Microsystems Lab"
  ],
  "officialSite": "E19",
  "site": "E19",
  "room": "317",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://impact.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "센서 집적회로·무선 회로·마이크로시스템",
   "Sensor ICs, wireless circuits and microsystems"
  ],
  "game": {
   "id": "lab-ee-impact",
   "type": "lab-energy",
   "title": [
    "작은 칩의 큰 임무",
    "Big mission for a tiny chip"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-msicl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "혼성신호 집적회로 연구실",
   "Mixed-Signal Integrated Circuit Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "동 4225",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/msicl/home",
  "homepageStatus": "read",
  "field": [
   "아날로그 디지털 변환·혼성신호 회로",
   "Analog-to-digital conversion and mixed-signal circuits"
  ],
  "game": {
   "id": "lab-ee-msicl",
   "type": "lab-quantize",
   "title": [
    "아날로그 신호를 숫자로",
    "From analog signal to numbers"
   ],
   "hint": [
    "0~7 코드 중 입력 전압을 가장 가까운 단계로 반올림한 코드를 8번 중 6번 고르세요.",
    "Round the input voltage to the nearest code from 0 to 7 in 6 of 8 rounds."
   ],
   "icon": "📶",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-icdesign",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "회로설계 연구실",
   "IC Design Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "4223",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://www.icdesignlab.net/",
  "homepageStatus": "read",
  "field": [
   "아날로그·전력관리·디스플레이 회로",
   "Analog, power-management and display circuits"
  ],
  "game": {
   "id": "lab-ee-icdesign",
   "type": "lab-quantize",
   "title": [
    "디스플레이 전압 선택",
    "Display voltage selection"
   ],
   "hint": [
    "0~7 코드 중 입력 전압을 가장 가까운 단계로 반올림한 코드를 8번 중 6번 고르세요.",
    "Round the input voltage to the nearest code from 0 to 7 in 6 of 8 rounds."
   ],
   "icon": "📶",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-hacking",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Hacking Lab",
   "Hacking Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "812",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://kaist-hacking.github.io/",
  "homepageStatus": "read",
  "field": [
   "시스템 보안·프로그램 분석",
   "Systems security and program analysis"
  ],
  "game": {
   "id": "lab-ee-hacking",
   "type": "club-debug",
   "title": [
    "가상 프로그램 검증",
    "Toy program verification"
   ],
   "hint": [
    "스위치를 눌러 현재 및 인접 상태를 바꾸어 목표 패턴을 만드세요.",
    "Toggle switches and their neighbors to match the target."
   ],
   "icon": "🧰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-integratedpower",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "Integrated Power Lab",
   "Integrated Power Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "5224",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://ipc.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "전력전자·전력변환 집적회로",
   "Power electronics and integrated power conversion"
  ],
  "game": {
   "id": "lab-ee-integratedpower",
   "type": "lab-energy",
   "title": [
    "작은 전력망의 배분",
    "Tiny power-grid allocation"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-wit",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "웨어러블 및 인터랙티브 기술 연구실",
   "Wearable and Interactive Technology Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "208",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://wit.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "웨어러블 인터페이스·HCI·증강현실",
   "Wearable interfaces, HCI and augmented reality"
  ],
  "game": {
   "id": "lab-ee-wit",
   "type": "lab-register",
   "title": [
    "어긋난 AR 마커",
    "Misaligned AR marker"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-neurocomp",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "뇌 계측 및 컴퓨팅 연구실",
   "Neural Instrumentation and Computing Lab"
  ],
  "officialSite": "N24",
  "site": "N24",
  "room": "4103-1",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://nica.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "뇌 계측·신호처리·신경 컴퓨팅",
   "Neural instrumentation, signal processing and computing"
  ],
  "game": {
   "id": "lab-ee-neurocomp",
   "type": "lab-wave",
   "title": [
    "겹쳐진 가상 센서 신호",
    "Overlapping toy sensor traces"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-infocom",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "정보 및 통신 연구실",
   "Information and Communications Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "712",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/kaist-infolab",
  "homepageStatus": "read",
  "field": [
   "정보이론·무선통신",
   "Information theory and wireless communication"
  ],
  "game": {
   "id": "lab-ee-infocom",
   "type": "lab-parity",
   "title": [
    "깨진 무선 패킷",
    "Corrupted wireless packet"
   ],
   "hint": [
    "세 검사 결과로 오류 비트 위치를 찾아 5번 중 3번 성공하세요.",
    "Use the three parity checks to locate the flipped bit in 3 of 5 rounds."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-ina",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "지능형 네트워크 아키텍처 및 분산 시스템 연구실",
   "Intelligent Network Architecture and Distributed Systems Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "814",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://ina.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "분산 시스템·네트워크 아키텍처",
   "Distributed systems and network architecture"
  ],
  "game": {
   "id": "lab-ee-ina",
   "type": "network",
   "title": [
    "혼잡한 분산망 우회",
    "Distributed network detour"
   ],
   "hint": [
    "제한된 비용 안에서 패킷이 목적지에 도달하도록 경로를 선택하세요.",
    "Route the packet to the goal within the budget."
   ],
   "icon": "📡",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-icl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "지능형 통신 연구실",
   "Intelligent Communications Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "716",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://www.icl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "무선통신·차량 통신·지능형 통신",
   "Wireless, vehicular and intelligent communications"
  ],
  "game": {
   "id": "lab-ee-icl",
   "type": "lab-wave",
   "title": [
    "끊긴 차량 통신",
    "Interrupted vehicle link"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-csnl",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "컴퓨터 시스템 및 네트워크 연구실",
   "Computer System and Network Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "514",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://icn.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "컴퓨터 시스템·네트워크·하드웨어 보안",
   "Computer systems, networks and hardware security"
  ],
  "game": {
   "id": "lab-ee-csnl",
   "type": "lab-cache",
   "title": [
    "네트워크 서버의 작은 캐시",
    "Tiny network-server cache"
   ],
   "hint": [
    "두 슬롯으로 요청을 처리해 캐시 적중을 4회 이상 달성하세요.",
    "Serve the requests with two slots and achieve at least four hits."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-via",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "VIA 연구 그룹",
   "VIA Research Group"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "809",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/kaist-via",
  "homepageStatus": "read",
  "field": [
   "컴퓨터 구조·VLSI·비전 처리",
   "Architecture, VLSI and vision processing"
  ],
  "game": {
   "id": "lab-ee-via",
   "type": "lab-energy",
   "title": [
    "비전 가속기의 작업 배분",
    "Vision accelerator workload"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-ai2",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "AI² Lab",
   "AI² Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "924",
  "precision": "lab",
  "source": "https://www.ai2lab.kaist.ac.kr/",
  "homepage": "https://www.ai2lab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "IoT·기계학습·지능형 시스템",
   "IoT, machine learning and intelligent systems"
  ],
  "game": {
   "id": "lab-cs-ai2",
   "type": "lab-fusion",
   "title": [
    "스마트 공간의 단서",
    "Smart-space clues"
   ],
   "hint": [
    "두 관측 조건을 모두 만족하는 대상을 6번 중 5번 선택하세요.",
    "Choose the target satisfying both observations in 5 of 6 rounds."
   ],
   "icon": "📷",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-plrg",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "프로그래밍 언어 연구실",
   "Programming Languages Research Group"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4409, 4410",
  "precision": "lab",
  "source": "https://plrg.kaist.ac.kr/",
  "homepage": "https://plrg.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "프로그래밍 언어·컴파일러·프로그램 분석",
   "Programming languages, compilers and analysis"
  ],
  "game": {
   "id": "lab-cs-plrg",
   "type": "code",
   "title": [
    "명령어로 완성하는 가상 프로그램",
    "Build a toy program"
   ],
   "hint": [
    "이동 명령을 올바른 순서로 구성해 목표에 도달하세요.",
    "Arrange movement commands to reach the target."
   ],
   "icon": "⌨",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-anlab",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "고급 네트워크 연구실",
   "Advanced Networking Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "621",
  "precision": "lab",
  "source": "https://an.kaist.ac.kr/",
  "homepage": "https://an.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "고속 네트워크·네트워크 시스템",
   "High-speed networking and network systems"
  ],
  "game": {
   "id": "lab-cs-anlab",
   "type": "network",
   "title": [
    "패킷의 고속도로",
    "Packet highway"
   ],
   "hint": [
    "제한된 비용 안에서 패킷이 목적지에 도달하도록 경로를 선택하세요.",
    "Route the packet to the goal within the budget."
   ],
   "icon": "📡",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-bigdyl",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "BigDyL",
   "BigDyL"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "3425",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=118",
  "homepage": "https://sites.google.com/view/npark",
  "homepageStatus": "read",
  "field": [
   "물리 정보 기반 AI·그래프·시계열 학습",
   "Physics-informed AI, graphs and time-series learning"
  ],
  "game": {
   "id": "lab-cs-bigdyl",
   "type": "lab-heat",
   "title": [
    "사라진 물리 데이터",
    "Missing physical data"
   ],
   "hint": [
    "중앙 칸의 값은 상하좌우 평균입니다. 5번 중 3번 성공하세요.",
    "The center equals the mean of its four neighbors. Solve 3 of 5 rounds."
   ],
   "icon": "🌡",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-spiral",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "SPIRAL 연구실",
   "SPIRAL Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "502",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=88",
  "homepage": "https://spiral.kaist.ac.kr/",
  "homepageStatus": "unavailable",
  "field": [
   "소프트웨어 품질·테스트·프로그램 분석",
   "Software quality, testing and program analysis"
  ],
  "game": {
   "id": "lab-cs-spiral",
   "type": "club-debug",
   "title": [
    "출시 전 상태 점검",
    "Pre-release state check"
   ],
   "hint": [
    "스위치를 눌러 현재 및 인접 상태를 바꾸어 목표 패턴을 만드세요.",
    "Toggle switches and their neighbors to match the target."
   ],
   "icon": "🧰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-wsp",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "웹 보안 및 프라이버시 연구실",
   "Web Security and Privacy Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4434",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/people/view?idx=553&kind=faculty&menu=160",
  "homepage": "https://wsp-lab.github.io/",
  "homepageStatus": "read",
  "field": [
   "웹 보안·프라이버시 보호",
   "Web security and privacy protection"
  ],
  "game": {
   "id": "lab-cs-wsp",
   "type": "lab-parity",
   "title": [
    "가상 검증 코드의 오류",
    "Toy verification-code error"
   ],
   "hint": [
    "세 검사 결과로 오류 비트 위치를 찾아 5번 중 3번 성공하세요.",
    "Use the three parity checks to locate the flipped bit in 3 of 5 rounds."
   ],
   "icon": "🔢",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-cps",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "사이버물리시스템 연구실",
   "Cyber-Physical Systems Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4425",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=71",
  "homepage": "https://cps.kaist.ac.kr/",
  "homepageStatus": "unavailable",
  "field": [
   "실시간 시스템·모바일 컴퓨팅·스케줄링",
   "Real-time systems, mobile computing and scheduling"
  ],
  "game": {
   "id": "lab-cs-cps",
   "type": "lab-assign",
   "title": [
    "센서 작업의 실시간 배정",
    "Real-time sensor task assignment"
   ],
   "hint": [
    "세 작업을 서로 다른 자원에 배정해 총비용을 최소화하세요.",
    "Assign three jobs to distinct resources at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-mlml",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "기계학습 및 마음 연구실",
   "Machine Learning and Mind Lab"
  ],
  "officialSite": "E3",
  "site": "E3",
  "room": "3435",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=115",
  "homepage": "https://mlml.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "기계학습·강화학습·에이전트",
   "Machine learning, reinforcement learning and agents"
  ],
  "game": {
   "id": "lab-cs-mlml",
   "type": "lab-route",
   "title": [
    "보상을 향한 에이전트",
    "Agent seeking a reward"
   ],
   "hint": [
    "장애물을 피하면서 16회 이내에 목표 위치로 이동하세요.",
    "Navigate around obstacles to the goal within 16 moves."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-uilab",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "사용자 및 정보 연구실",
   "Users and Information Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "4404",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=83",
  "homepage": "https://uilab.kr/",
  "homepageStatus": "read",
  "field": [
   "사용자 데이터·소셜 컴퓨팅·기계학습",
   "User data, social computing and machine learning"
  ],
  "game": {
   "id": "lab-cs-uilab",
   "type": "lab-classify",
   "title": [
    "가상 사용자 패턴 분류",
    "Synthetic user-pattern classification"
   ],
   "hint": [
    "주어진 결정 경계로 데이터를 분류해 10번 중 8번 성공하세요.",
    "Classify using the decision boundary, succeeding in 8 of 10 rounds."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-coinse",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "COINSE 연구실",
   "COINSE Lab"
  ],
  "officialSite": "E3-5",
  "site": "E3-5",
  "room": "305, 310",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=96",
  "homepage": "https://coinse.github.io/",
  "homepageStatus": "read",
  "field": [
   "소프트웨어 공학·테스트·디버깅",
   "Software engineering, testing and debugging"
  ],
  "game": {
   "id": "lab-cs-coinse",
   "type": "club-debug",
   "title": [
    "실패하는 테스트의 원인",
    "Why the test failed"
   ],
   "hint": [
    "스위치를 눌러 현재 및 인접 상태를 바꾸어 목표 패턴을 만드세요.",
    "Toggle switches and their neighbors to match the target."
   ],
   "icon": "🧰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-sgvr",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "확장형 그래픽스 및 가상현실 연구실",
   "Scalable Graphics and Virtual Reality Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "3443",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=61",
  "homepage": "https://sgvr.kaist.ac.kr/",
  "homepageStatus": "partial",
  "field": [
   "그래픽스·충돌 처리·가상현실",
   "Graphics, collision handling and virtual reality"
  ],
  "game": {
   "id": "lab-cs-sgvr",
   "type": "lab-register",
   "title": [
    "어긋난 가상 오브젝트",
    "Misplaced virtual object"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-kaist-hci",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "인간 컴퓨터 상호작용 연구실",
   "KAIST HCI Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "722",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=73",
  "homepage": "https://hcil.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "인간 컴퓨터 상호작용·XR·인터페이스",
   "Human-computer interaction, XR and interfaces"
  ],
  "game": {
   "id": "lab-cs-kaist-hci",
   "type": "club-spot",
   "title": [
    "다른 인터페이스 찾기",
    "Find the changed interface"
   ],
   "hint": [
    "두 패턴에서 달라진 요소를 찾아 선택하세요.",
    "Find and select the differences between the patterns."
   ],
   "icon": "🔎",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-interactive",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "인터랙티브 컴퓨팅 연구실",
   "Interactive Computing Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "721",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=112",
  "homepage": "https://ic.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "인터랙티브 시스템·HCI·사용자 행동",
   "Interactive systems, HCI and user behavior"
  ],
  "game": {
   "id": "lab-cs-interactive",
   "type": "lab-fusion",
   "title": [
    "사용자의 의도를 맞춰라",
    "Infer a fictional user's intent"
   ],
   "hint": [
    "두 관측 조건을 모두 만족하는 대상을 6번 중 5번 선택하세요.",
    "Choose the target satisfying both observations in 5 of 6 rounds."
   ],
   "icon": "📷",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-dmlab",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "데이터 마이닝 연구실",
   "Data Mining Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "2442",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=113",
  "homepage": "https://www.kaistdmlab.org/",
  "homepageStatus": "partial",
  "field": [
   "시계열·데이터 스트림·데이터 마이닝",
   "Time series, data streams and data mining"
  ],
  "game": {
   "id": "lab-cs-dmlab",
   "type": "lab-signal",
   "title": [
    "이상한 데이터 흐름",
    "An unusual data stream"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-softsec",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "SoftSec 연구실",
   "SoftSec Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "2310",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=98",
  "homepage": "https://softsec.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "소프트웨어 보안·검증·프로그램 분석",
   "Software security, verification and program analysis"
  ],
  "game": {
   "id": "lab-cs-softsec",
   "type": "club-debug",
   "title": [
    "가상 검증 보드 복원",
    "Restore the toy verification board"
   ],
   "hint": [
    "스위치를 눌러 현재 및 인접 상태를 바꾸어 목표 패턴을 만드세요.",
    "Toggle switches and their neighbors to match the target."
   ],
   "icon": "🧰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-cyphy",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "CyPhy 연구실",
   "CyPhy Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "923",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=119",
  "homepage": "https://www.cyphy.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "사이버물리시스템·센싱·시스템 보안",
   "Cyber-physical systems, sensing and system security"
  ],
  "game": {
   "id": "lab-cs-cyphy",
   "type": "lab-signal",
   "title": [
    "센서 오류 탐지",
    "Detect a synthetic sensor error"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-prosys",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "프로그래밍 시스템 연구실",
   "Programming Systems Lab"
  ],
  "officialSite": "N4",
  "site": "N4",
  "room": "1424",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=107",
  "homepage": "https://prosys.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "프로그램 생성·분석·검증",
   "Program generation, analysis and verification"
  ],
  "game": {
   "id": "lab-cs-prosys",
   "type": "lab-logic",
   "title": [
    "조건식의 두 목표",
    "Two goals for a condition"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cs-vllab",
  "department": [
   "전산학부",
   "School of Computing"
  ],
  "name": [
   "비전 및 학습 연구실",
   "Vision and Learning Lab"
  ],
  "officialSite": "E3-1",
  "site": "E3",
  "room": "3422",
  "precision": "office",
  "source": "https://cs.kaist.ac.kr/research/labView?menu=64&sn=116",
  "homepage": "https://vllab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "컴퓨터 비전·시각 학습",
   "Computer vision and visual learning"
  ],
  "game": {
   "id": "lab-cs-vllab",
   "type": "lab-register",
   "title": [
    "이동한 이미지 특징점",
    "Shifted image features"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-mibs",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "분자 영상 및 뇌모사 반도체 연구실",
   "Molecular Imaging and Brain-Inspired Semiconductor Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://changlabkaist.org/",
  "homepageStatus": "read",
  "field": [
   "공간 분해 분자 영상·데이터 기반 영상·뇌모사 소자",
   "Spatial molecular imaging, data-driven imaging and brain-inspired devices"
  ],
  "game": {
   "id": "lab-mse-mibs",
   "type": "lab-register",
   "title": [
    "어긋난 현미경 격자",
    "Shifted microscope grid"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-ecsm",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "에너지 변환 및 저장 소재 연구실",
   "Energy Conversion and Storage Materials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://www.ecsm-kaist.net/",
  "homepageStatus": "read",
  "field": [
   "에너지 변환·연료전지·배터리 소재",
   "Energy conversion, fuel cells and battery materials"
  ],
  "game": {
   "id": "lab-mse-ecsm",
   "type": "lab-energy",
   "title": [
    "에너지 저장 모듈 배분",
    "Energy storage module allocation"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-asdr",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "원자 규모 결함 연구실",
   "Atomic-Scale Defects Research Lab"
  ],
  "officialSite": "E4",
  "site": "E4",
  "room": "A-514",
  "precision": "office",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://sites.google.com/site/atomicscaledefects/",
  "homepageStatus": "read",
  "field": [
   "원자 규모 결함·계면·물성",
   "Atomic-scale defects, interfaces and properties"
  ],
  "game": {
   "id": "lab-mse-asdr",
   "type": "mines",
   "title": [
    "결함이 숨은 결정",
    "Crystal with hidden defects"
   ],
   "hint": [
    "이웃 숫자를 이용하여 결함을 피하고 안전 칸을 찾으세요.",
    "Use neighboring counts to reveal safe cells."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-mii",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "소재 영상 및 집적 연구실",
   "Materials Imaging and Integration Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "3316, 3317, 3415",
  "precision": "lab",
  "source": "https://mii.kaist.ac.kr/sub5_1.php",
  "homepage": "https://mii.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "나노 소재 영상·원자힘 현미경·집적",
   "Nanoscale material imaging, AFM and integration"
  ],
  "game": {
   "id": "lab-mse-mii",
   "type": "lab-register",
   "title": [
    "흔들린 표면 이미지",
    "Drifting surface image"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-funnano",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "Funnano 연구실",
   "Funnano Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "5417",
  "precision": "lab",
  "source": "https://funnano.kaist.ac.kr/",
  "homepage": "https://funnano.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "나노패터닝·자기조립·3D 나노구조",
   "Nanopatterning, self-assembly and 3D nanostructures"
  ],
  "game": {
   "id": "lab-mse-funnano",
   "type": "nonogram",
   "title": [
    "자기조립 나노 패턴",
    "Self-assembly nanopattern"
   ],
   "hint": [
    "행과 열 숫자 단서에 맞게 픽셀을 켜세요.",
    "Fill pixels to match the row and column clues."
   ],
   "icon": "▦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-nmsf",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "나노 소재 시뮬레이션 및 제작 연구실",
   "Nano Materials Simulation and Fabrication Lab"
  ],
  "officialSite": "E4",
  "site": "E4",
  "room": "A-513",
  "precision": "office",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://nanosf.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "나노 소재 계산·제작·에너지 소재",
   "Nanomaterial simulation, fabrication and energy materials"
  ],
  "game": {
   "id": "lab-mse-nmsf",
   "type": "lab-heat",
   "title": [
    "결정 격자의 계산 기록",
    "Crystal-grid calculation"
   ],
   "hint": [
    "중앙 칸의 값은 상하좌우 평균입니다. 5번 중 3번 성공하세요.",
    "The center equals the mean of its four neighbors. Solve 3 of 5 rounds."
   ],
   "icon": "🌡",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-atfe",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "ATFE 연구실",
   "Advanced Thin Film Electronics Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "1314",
  "precision": "lab",
  "source": "https://sites.google.com/view/atfelab",
  "homepage": "https://sites.google.com/view/atfelab",
  "homepageStatus": "read",
  "field": [
   "산화물 박막·전자소자",
   "Oxide thin films and electronic devices"
  ],
  "game": {
   "id": "lab-mse-atfe",
   "type": "lab-quantize",
   "title": [
    "박막 소자의 출력 코드",
    "Thin-film device output code"
   ],
   "hint": [
    "0~7 코드 중 입력 전압을 가장 가까운 단계로 반올림한 코드를 8번 중 6번 고르세요.",
    "Round the input voltage to the nearest code from 0 to 7 in 6 of 8 rounds."
   ],
   "icon": "📶",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-snml",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "연성나노소재 연구실",
   "Soft Nanomaterials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://snml.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "고분자 자기조립·그래핀·연성 나노소재",
   "Polymer self-assembly, graphene and soft nanomaterials"
  ],
  "game": {
   "id": "lab-mse-snml",
   "type": "nonogram",
   "title": [
    "스스로 모이는 나노 픽셀",
    "Self-assembling nanopixels"
   ],
   "hint": [
    "행과 열 숫자 단서에 맞게 픽셀을 켜세요.",
    "Fill pixels to match the row and column clues."
   ],
   "icon": "▦",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-les",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "에너지 및 지속가능성 연구실",
   "Laboratory for Energy and Sustainability"
  ],
  "officialSite": "W8",
  "site": "W8",
  "room": "1112",
  "precision": "lab",
  "source": "https://les.kaist.ac.kr/sub5_1.php",
  "homepage": "https://les.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "전기화학 에너지·탄소 자원화·AI 기반 전기화학",
   "Electrochemical energy, carbon valorization and AI-driven electrochemistry"
  ],
  "game": {
   "id": "lab-mse-les",
   "type": "lab-energy",
   "title": [
    "지속가능한 가상 에너지 예산",
    "Sustainable toy energy budget"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-prism",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "PRISM Lab",
   "PRISM Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://prism.kaist.ac.kr/",
  "homepageStatus": "partial",
  "field": [
   "광촉매·태양에너지 소재",
   "Photocatalysis and solar-energy materials"
  ],
  "game": {
   "id": "lab-mse-prism",
   "type": "lab-signal",
   "title": [
    "빛에 반응하는 소재 기록",
    "Light-responsive material traces"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-one",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "유기 및 나노전자 연구실",
   "Organic and Nano Electronics Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "3303",
  "precision": "lab",
  "source": "https://steveparklab.kaist.ac.kr/",
  "homepage": "https://steveparklab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "유기 전자소자·나노전자·센서",
   "Organic electronics, nanoelectronics and sensors"
  ],
  "game": {
   "id": "lab-mse-one",
   "type": "lab-quantize",
   "title": [
    "유기 센서의 디지털 출력",
    "Organic sensor digital output"
   ],
   "hint": [
    "0~7 코드 중 입력 전압을 가장 가까운 단계로 반올림한 코드를 8번 중 6번 고르세요.",
    "Round the input voltage to the nearest code from 0 to 7 in 6 of 8 rounds."
   ],
   "icon": "📶",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-cmdd",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "계산 소재 설계 및 발견 연구실",
   "Computational Materials Design and Discovery Lab"
  ],
  "officialSite": "W1",
  "site": "W1",
  "room": "2412",
  "precision": "office",
  "source": "https://cmdd.kaist.ac.kr/contact/",
  "homepage": "https://sites.google.com/view/seo-research-group",
  "homepageStatus": "read",
  "field": [
   "계산 소재과학·배터리 소재·데이터 기반 설계",
   "Computational materials science, battery materials and data-driven design"
  ],
  "game": {
   "id": "lab-mse-cmdd",
   "type": "lab-classify",
   "title": [
    "신소재 후보 스크리닝",
    "Materials candidate screening"
   ],
   "hint": [
    "주어진 결정 경계로 데이터를 분류해 10번 중 8번 성공하세요.",
    "Classify using the decision boundary, succeeding in 8 of 10 rounds."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-eml",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "에너지 소재 연구실",
   "Energy Materials Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://energymatlab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "태양전지·에너지 변환 소재",
   "Photovoltaics and energy conversion materials"
  ],
  "game": {
   "id": "lab-mse-eml",
   "type": "lab-energy",
   "title": [
    "햇빛 발전의 가상 배분",
    "Toy solar-energy allocation"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-apmd",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "고등 광재료 및 소자 연구실",
   "Advanced Photonic Materials and Devices Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://www.meta-material.org/",
  "homepageStatus": "read",
  "field": [
   "메타물질·광학 나노구조·광재료",
   "Metamaterials, optical nanostructures and photonic materials"
  ],
  "game": {
   "id": "lab-mse-apmd",
   "type": "lab-wave",
   "title": [
    "메타표면 파동 퍼즐",
    "Metasurface wave puzzle"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-plus",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "PLUS Lab",
   "Novel Nanomaterials for New Platforms Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "",
  "precision": "hub",
  "source": "https://mse.kaist.ac.kr/index.php?mid=mse_pro_abc",
  "homepage": "https://yeom-lab.com/",
  "homepageStatus": "read",
  "field": [
   "키랄 나노소재·나노구조·기능성 소재",
   "Chiral nanomaterials, nanostructures and functional materials"
  ],
  "game": {
   "id": "lab-mse-plus",
   "type": "fit",
   "title": [
    "거울 대칭 나노구조",
    "Mirror-shaped nanostructure"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "mse-sid",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "고체 이온 동역학 연구실",
   "Solid-state Ion Dynamics Laboratory"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "3409",
  "precision": "lab",
  "source": "https://sites.google.com/view/yougroup",
  "homepage": "https://sites.google.com/view/yougroup",
  "homepageStatus": "read",
  "field": [
   "고체 이온 이동·전고체 배터리 소재",
   "Solid-state ion transport and solid-state battery materials"
  ],
  "game": {
   "id": "lab-mse-sid",
   "type": "lab-route",
   "title": [
    "이온의 가상 이동 경로",
    "Toy ion transport route"
   ],
   "hint": [
    "장애물을 피하면서 16회 이내에 목표 위치로 이동하세요.",
    "Navigate around obstacles to the goal within 16 moves."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "mse-emem",
  "department": [
   "신소재공학과",
   "Materials Science and Engineering"
  ],
  "name": [
   "에너지 소재 및 전자현미경 연구실",
   "Energy Materials and Electron Microscopy Lab"
  ],
  "officialSite": "W1-1",
  "site": "W1-1",
  "room": "2303",
  "precision": "listed",
  "source": "https://starlibrary.org/research/laboratoryDetail?mngNo=387",
  "homepage": "https://yuklab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "에너지 소재·전자현미경·원자 수준 분석",
   "Energy materials, electron microscopy and atomic-scale analysis"
  ],
  "game": {
   "id": "lab-mse-emem",
   "type": "lab-register",
   "title": [
    "전후 현미경 프레임 비교",
    "Before-and-after microscope frames"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-msc",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "메카트로닉스 시스템 및 제어 연구실",
   "Mechatronics Systems and Control Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "3439–3445",
  "precision": "lab",
  "source": "https://msc.kaist.ac.kr/",
  "homepage": "https://msc.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "메카트로닉스·모터 제어·배터리 관리",
   "Mechatronics, motor control and battery management"
  ],
  "game": {
   "id": "lab-me-msc",
   "type": "club-balance",
   "title": [
    "균형을 잃은 제어 플랫폼",
    "Unbalanced control platform"
   ],
   "hint": [
    "외란을 보상하며 중앙 영역에서 균형을 유지하세요.",
    "Counter disturbances and keep the platform centered."
   ],
   "icon": "⚖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-acl",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "자동차 제어 연구실",
   "Automotive Control Lab"
  ],
  "officialSite": "N7-5",
  "site": "N7-5",
  "room": "203",
  "precision": "lab",
  "source": "https://acl.kaist.ac.kr/",
  "homepage": "https://acl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "자동차 제어·자율주행·차량 시스템",
   "Automotive control, autonomous driving and vehicle systems"
  ],
  "game": {
   "id": "lab-me-acl",
   "type": "lab-route",
   "title": [
    "주차장의 우회 경로",
    "Parking-lot detour"
   ],
   "hint": [
    "장애물을 피하면서 16회 이내에 목표 위치로 이동하세요.",
    "Navigate around obstacles to the goal within 16 moves."
   ],
   "icon": "🤖",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-srim",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "소프트 로보틱스 및 지능형 소재 연구실",
   "Soft Robotics and Intelligent Materials Lab"
  ],
  "officialSite": "N27",
  "site": "N27",
  "room": "7101",
  "precision": "lab",
  "source": "https://srim.kaist.ac.kr/",
  "homepage": "https://srim.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "소프트 로봇·지능형 소재·유연 구조",
   "Soft robotics, intelligent materials and compliant structures"
  ],
  "game": {
   "id": "lab-me-srim",
   "type": "fit",
   "title": [
    "변형된 소프트 로봇",
    "Deformed soft robot"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-pml",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "정밀 메카트로닉스 연구실",
   "Precision Mechatronics Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "2212",
  "precision": "lab",
  "source": "https://pml.kaist.ac.kr/contact",
  "homepage": "https://pml.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "정밀 운동·메카트로닉스·제어",
   "Precision motion, mechatronics and control"
  ],
  "game": {
   "id": "lab-me-pml",
   "type": "lab-register",
   "title": [
    "정밀 스테이지 정렬",
    "Precision stage alignment"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-cuvic",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "CUVIC 연구실",
   "CUVIC Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "6113",
  "precision": "office",
  "source": "https://me.kaist.ac.kr/eng/pop/team.html?LANGUAGE_TYPE=eng&uid=150",
  "homepage": "https://cuvic.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "연결 차량·협력 이동체 시스템",
   "Connected vehicles and cooperative mobility"
  ],
  "game": {
   "id": "lab-me-cuvic",
   "type": "lab-assign",
   "title": [
    "협력 차량의 임무 배정",
    "Cooperative vehicle assignment"
   ],
   "hint": [
    "세 작업을 서로 다른 자원에 배정해 총비용을 최소화하세요.",
    "Assign three jobs to distinct resources at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "me-wave",
  "department": [
   "기계공학과",
   "Mechanical Engineering"
  ],
  "name": [
   "파동에너지제어 연구실",
   "Wave Energy Control Lab"
  ],
  "officialSite": "N7",
  "site": "N7",
  "room": "",
  "precision": "hub",
  "source": "https://me.kaist.ac.kr/",
  "homepage": "https://wave.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "파동·진동·음향 에너지 제어",
   "Wave, vibration and acoustic energy control"
  ],
  "game": {
   "id": "lab-me-wave",
   "type": "lab-wave",
   "title": [
    "소음 상쇄 챌린지",
    "Noise cancellation challenge"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  },
  "locationSource": "https://admission.kaist.ac.kr/graduate/about/sub02"
 },
 {
  "id": "chem-fimcl",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "기능성 무기 소재 화학 연구실",
   "Functional Inorganic Materials Chemistry Lab"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "3131, 3132",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/eng/faculty/view/id/53",
  "homepage": "https://parklab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "기능성 무기 소재·다공성 소재·촉매",
   "Functional inorganic materials, porous materials and catalysis"
  ],
  "game": {
   "id": "lab-chem-fimcl",
   "type": "fit",
   "title": [
    "다공성 구조 전시 모형",
    "Porous structure exhibit"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-intelligent",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "지능형 화학 연구실",
   "Intelligent Chemistry Lab"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "3119, 3120",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/faculty/view/id/13",
  "homepage": "https://wooyoun.kaist.ac.kr/",
  "homepageStatus": "partial",
  "field": [
   "계산화학·기계학습 기반 화학",
   "Computational chemistry and machine learning"
  ],
  "game": {
   "id": "lab-chem-intelligent",
   "type": "lab-classify",
   "title": [
    "가상 화학 데이터 분류",
    "Toy chemistry data classification"
   ],
   "hint": [
    "주어진 결정 경계로 데이터를 분류해 10번 중 8번 성공하세요.",
    "Classify using the decision boundary, succeeding in 8 of 10 rounds."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-cdnl",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "화학 동역학 및 나노소재 연구실",
   "Chemical Dynamics and Nanomaterials Lab"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "2113, 2116",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/faculty/view/id/11",
  "homepage": "https://cdnl.kaist.ac.kr/",
  "homepageStatus": "partial",
  "field": [
   "화학 동역학·나노소재·분광학",
   "Chemical dynamics, nanomaterials and spectroscopy"
  ],
  "game": {
   "id": "lab-chem-cdnl",
   "type": "lab-signal",
   "title": [
    "분광 기록의 잃어버린 표본",
    "Missing spectrum sample"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-mlg",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "분자 논리 게이트 연구실",
   "Molecular Logic Gate Laboratory"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "5117, 5118",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/faculty/view/id/19",
  "homepage": "https://churchill.kaist.ac.kr/",
  "homepageStatus": "unavailable",
  "field": [
   "분자 논리·화학 센서",
   "Molecular logic and chemical sensors"
  ],
  "game": {
   "id": "lab-chem-mlg",
   "type": "lab-logic",
   "title": [
    "분자 스위치의 논리 조건",
    "Molecular-switch logic"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-bol",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "생체모사 유기화학 연구실",
   "Biomimetic Organic Laboratory"
  ],
  "officialSite": "E6-4",
  "site": "E6-4",
  "room": "4114, 4116",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/faculty/view/id/28",
  "homepage": "https://hslee.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "생체모사 유기화학·초분자 구조",
   "Biomimetic organic chemistry and supramolecular structures"
  ],
  "game": {
   "id": "lab-chem-bol",
   "type": "fit",
   "title": [
    "초분자 조립 전시",
    "Supramolecular assembly exhibit"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "chem-ddos",
  "department": [
   "화학과",
   "Chemistry"
  ],
  "name": [
   "신약 발견 및 유기합성 연구실",
   "Drug Discovery and Organic Synthesis Lab"
  ],
  "officialSite": "E22",
  "site": "E22",
  "room": "A513",
  "precision": "lab",
  "source": "https://chem.kaist.ac.kr/faculty/view/id/36",
  "homepage": "https://ddnpslab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "신약 발견·유기합성 연구",
   "Drug discovery and organic synthesis research"
  ],
  "game": {
   "id": "lab-chem-ddos",
   "type": "lab-classify",
   "title": [
    "가상 분자 도형 분류",
    "Toy molecular-shape classification"
   ],
   "hint": [
    "주어진 결정 경계로 데이터를 분류해 10번 중 8번 성공하세요.",
    "Classify using the decision boundary, succeeding in 8 of 10 rounds."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-mcfl",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "다상 복합유체 연구실",
   "Multiphase Complex Fluids Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "2115",
  "precision": "lab",
  "source": "https://mcfl.kaist.ac.kr/contact/",
  "homepage": "https://mcfl.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "다상 유체·계면 현상·수송",
   "Multiphase fluids, interfaces and transport"
  ],
  "game": {
   "id": "lab-cbe-mcfl",
   "type": "lab-heat",
   "title": [
    "유체 수송 격자의 빈칸",
    "Missing transport-grid value"
   ],
   "hint": [
    "중앙 칸의 값은 상하좌우 평균입니다. 5번 중 3번 성공하세요.",
    "The center equals the mean of its four neighbors. Solve 3 of 5 rounds."
   ],
   "icon": "🌡",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "cbe-isml",
  "department": [
   "생명화학공학과",
   "Chemical and Biomolecular Engineering"
  ],
  "name": [
   "지능형 연성 소재 연구실",
   "Intelligent Soft Materials Lab"
  ],
  "officialSite": "W1-3",
  "site": "W1-3",
  "room": "1111",
  "precision": "lab",
  "source": "https://isml.kaist.ac.kr/",
  "homepage": "https://isml.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "연성 소재·유연 구조·지능형 소재",
   "Soft materials, compliant structures and intelligent materials"
  ],
  "game": {
   "id": "lab-cbe-isml",
   "type": "fit",
   "title": [
    "구부러진 연성 모형",
    "Bent soft-material model"
   ],
   "hint": [
    "제시된 조각을 이동·회전해 보드의 빈칸을 채우세요.",
    "Move and rotate the pieces to fill the board."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "civil-aeml",
  "department": [
   "건설및환경공학과",
   "Civil and Environmental Engineering"
  ],
  "name": [
   "첨단 환경 소재 연구실",
   "Advanced Environmental Materials Laboratory"
  ],
  "officialSite": "W1-2",
  "site": "W1-2",
  "room": "4202",
  "precision": "office",
  "source": "https://cee.kaist.ac.kr/boards/view/people_en/86",
  "homepage": "https://sites.google.com/view/aemlab/home",
  "homepageStatus": "read",
  "field": [
   "수처리·자원 회수·지속가능 환경 소재",
   "Water treatment, resource recovery and sustainable environmental materials"
  ],
  "game": {
   "id": "lab-civil-aeml",
   "type": "lab-energy",
   "title": [
    "가상 물 처리 자원 배분",
    "Toy water-system resource allocation"
   ],
   "hint": [
    "에너지 한도 안에서 작업을 선택해 보상 합을 최대로 만들고 제출하세요.",
    "Choose tasks maximizing total value within the energy budget and submit."
   ],
   "icon": "🔋",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "civil-with",
  "department": [
   "건설및환경공학과",
   "Civil and Environmental Engineering"
  ],
  "name": [
   "WITH Lab",
   "Waste-Innovating Technologies for Humanity Laboratory"
  ],
  "officialSite": "W1-2",
  "site": "W1-2",
  "room": "3211",
  "precision": "office",
  "source": "https://cee.kaist.ac.kr/boards/view/people_en/80/sc_category/1",
  "homepage": "https://sites.google.com/view/withlab",
  "homepageStatus": "read",
  "field": [
   "자원순환·폐기물 처리·지속가능 소재",
   "Circular resources, waste treatment and sustainable materials"
  ],
  "game": {
   "id": "lab-civil-with",
   "type": "lab-assign",
   "title": [
    "재활용 센터 작업 배정",
    "Recycling center task assignment"
   ],
   "hint": [
    "세 작업을 서로 다른 자원에 배정해 총비용을 최소화하세요.",
    "Assign three jobs to distinct resources at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "physics-charm",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "복합 이종구조 및 다강체 연구실",
   "CHARM Laboratory"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "5316",
  "precision": "lab",
  "source": "https://oxide.kaist.ac.kr/",
  "homepage": "https://oxide.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "복합 이종구조·다강체·격자 결함",
   "Complex heterostructures, multiferroics and lattice defects"
  ],
  "game": {
   "id": "lab-physics-charm",
   "type": "mines",
   "title": [
    "복합 격자의 숨은 결함",
    "Hidden defects in a heterostructure"
   ],
   "hint": [
    "이웃 숫자를 이용하여 결함을 피하고 안전 칸을 찾으세요.",
    "Use neighboring counts to reveal safe cells."
   ],
   "icon": "🔍",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-wonder",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "Wonder Lab",
   "Wonder Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "225",
  "precision": "lab",
  "source": "https://wonderlab.kaist.ac.kr/contact",
  "homepage": "https://wonderlab.kaist.ac.kr/",
  "homepageStatus": "read",
  "field": [
   "놀이·학습·창의성 인터랙션 디자인",
   "Interaction design for play, learning and creativity"
  ],
  "game": {
   "id": "lab-id-wonder",
   "type": "club-spot",
   "title": [
    "창의적인 인터랙션 전시",
    "Creative interaction exhibit"
   ],
   "hint": [
    "두 패턴에서 달라진 요소를 찾아 선택하세요.",
    "Find and select the differences between the patterns."
   ],
   "icon": "🔎",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "id-designize",
  "department": [
   "산업디자인학과",
   "Industrial Design"
  ],
  "name": [
   "Designize Lab",
   "Design Strategy and Management Lab"
  ],
  "officialSite": "N25",
  "site": "N25",
  "room": "217",
  "precision": "lab",
  "source": "https://www.designizelab.com/home",
  "homepage": "https://www.designizelab.com/home",
  "homepageStatus": "read",
  "field": [
   "디자인 전략·디자인 경영·서비스 기획",
   "Design strategy, management and service planning"
  ],
  "game": {
   "id": "lab-id-designize",
   "type": "lab-assign",
   "title": [
    "캠퍼스 전시 기획표",
    "Campus exhibit planning sheet"
   ],
   "hint": [
    "세 작업을 서로 다른 자원에 배정해 총비용을 최소화하세요.",
    "Assign three jobs to distinct resources at minimum total cost."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-neuromorphicdevices",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "신경망 모사 소자 및 회로 개발 연구실",
   "Neuromorphic Device and Circuit Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "5224",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://www.shinhyunlab.kaist.ac.kr/",
  "homepageStatus": "unavailable",
  "field": [
   "뉴로모픽 소자·신경망 모사 회로",
   "Neuromorphic devices and neural-inspired circuits"
  ],
  "game": {
   "id": "lab-ee-neuromorphicdevices",
   "type": "lab-logic",
   "title": [
    "뉴런 모사 스위치",
    "Neural-inspired switch"
   ],
   "hint": [
    "두 논리식의 목표 출력에 맞는 A, B, C 입력 조합을 선택하세요. 6번 중 5번 성공.",
    "Choose A, B and C inputs satisfying both logic outputs. Solve 5 of 6."
   ],
   "icon": "🔌",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-integratednano",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "집적 나노포토닉스 연구실",
   "Integrated Nanophotonics Lab"
  ],
  "officialSite": "E3-3",
  "site": "E3-3",
  "room": "2307",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://kaist-yu.notion.site/",
  "homepageStatus": "read",
  "field": [
   "실리콘 포토닉스·광학 MEMS·프로그램 가능 광회로",
   "Silicon photonics, optical MEMS and programmable optics"
  ],
  "game": {
   "id": "lab-ee-integratednano",
   "type": "laser",
   "title": [
    "재구성 가능한 광경로",
    "Reconfigurable optical path"
   ],
   "hint": [
    "거울을 회전해 검출기에 빛을 전달.",
    "Rotate mirrors to guide light to a detector."
   ],
   "icon": "🔦",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-foel",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "플렉서블 광전자연구실",
   "Flexible Optoelectronics Laboratory"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "3207",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://www.ymsong.net/",
  "homepageStatus": "read",
  "field": [
   "유연 광전자·생체모사 광학·광 뉴로모픽 소자",
   "Flexible optoelectronics, bioinspired optics and optical neuromorphic devices"
  ],
  "game": {
   "id": "lab-ee-foel",
   "type": "lab-wave",
   "title": [
    "유연 광센서의 신호 정리",
    "Flexible optical sensor signal"
   ],
   "hint": [
    "네 위상 후보 중 합성 신호의 절대값 합이 최소인 후보를 6번 중 5번 고르세요.",
    "Choose the phase minimizing the summed absolute residual in 5 of 6 rounds."
   ],
   "icon": "〰",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-vlsi",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "VLSI Research Lab",
   "VLSI Research Lab"
  ],
  "officialSite": "E3-2",
  "site": "E3",
  "room": "5228",
  "precision": "listed",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://sites.google.com/view/mslab",
  "homepageStatus": "read",
  "field": [
   "VLSI 칩 설계·메모리 중심 AI 가속기",
   "VLSI chip design and memory-centric AI accelerators"
  ],
  "game": {
   "id": "lab-ee-vlsi",
   "type": "lab-cache",
   "title": [
    "AI 가속기의 메모리 미스",
    "AI accelerator cache miss"
   ],
   "hint": [
    "두 캐시 슬롯을 관리해 10회 접근 중 4회 이상 적중.",
    "Manage two cache slots for at least four hits in ten accesses."
   ],
   "icon": "💾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ee-adaptive-ml",
  "department": [
   "전기및전자공학부",
   "Electrical Engineering"
  ],
  "name": [
   "가변적 기계학습 알고리즘 연구실",
   "Adaptive Machine Learning Algorithms Lab"
  ],
  "officialSite": "N1",
  "site": "N1",
  "room": "914",
  "precision": "office",
  "source": "https://sse.kaist.ac.kr/research-laboratory/",
  "homepage": "https://insuhan.github.io/",
  "homepageStatus": "read",
  "field": [
   "대규모 기계학습 근사 알고리즘·효율적 모델 추론·양자화",
   "Approximate large-scale ML algorithms, efficient inference and quantization"
  ],
  "game": {
   "id": "lab-ee-adaptive-ml",
   "type": "lab-quantize",
   "title": [
    "작아진 가상 모델의 숫자",
    "Smaller toy model numbers"
   ],
   "hint": [
    "0~7 코드 중 입력 전압을 가장 가까운 단계로 반올림한 코드를 8번 중 6번 고르세요.",
    "Round the input voltage to the nearest code from 0 to 7 in 6 of 8 rounds."
   ],
   "icon": "📶",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bio-conncs",
  "department": [
   "생명과학과",
   "Biological Sciences"
  ],
  "name": [
   "Connectomics and Neural Circuit Structure Lab",
   "CONNCS Lab"
  ],
  "officialSite": "E6-3",
  "site": "E6-3",
  "room": "1210",
  "precision": "listed",
  "source": "https://jalexbaelab.com/",
  "homepage": "https://jalexbaelab.com/",
  "homepageStatus": "partial",
  "field": [
   "커넥토믹스·AI 기반 뇌지도·신경회로 구조",
   "Connectomics, AI-based brain mapping and neural circuit structure"
  ],
  "game": {
   "id": "lab-bio-conncs",
   "type": "lab-register",
   "title": [
    "어긋난 가상 뇌지도 프레임",
    "Shifted toy brain-map frames"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🎯",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-cogi",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "인지 지능 연구실",
   "Cognitive Intelligence Laboratory"
  ],
  "officialSite": "E22",
  "site": "E22",
  "room": "",
  "precision": "building",
  "source": "https://cogi.kaist.ac.kr/position/",
  "field": [
   "인지 지능·신경망·뇌와 인공지능",
   "Cognitive intelligence, neural networks and brain-inspired AI"
  ],
  "game": {
   "id": "lab-bcs-cogi",
   "type": "lab-neuron",
   "title": [
    "인지 분류기의 가중치 학습",
    "Cognitive classifier training"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://cogi.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "bcs-sociality",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "사회성 및 정서 연구실",
   "Laboratory of Emotions and Sociality"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "5109",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "정서·사회적 행동의 신경 기반",
   "Neural basis of emotion and social behavior"
  ],
  "game": {
   "id": "lab-bcs-sociality",
   "type": "lab-assign",
   "title": [
    "가상 사회적 신호 연결",
    "Toy social signal matching"
   ],
   "hint": [
    "세 작업을 서로 다른 자원에 배정해 총비용을 최소화하세요.",
    "Assign three jobs to distinct resources at minimum total cost."
   ],
   "icon": "🧩",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-brain",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "뇌-신경질환 연구실",
   "BRaIN Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "",
  "precision": "building",
  "source": "https://sites.google.com/view/kamlab",
  "field": [
   "뇌·신경퇴행성 질환",
   "Brain and neurodegenerative diseases"
  ],
  "game": {
   "id": "lab-bcs-brain",
   "type": "lab-signal",
   "title": [
    "합성 신호의 기준선 찾기",
    "Synthetic signal reference"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://sites.google.com/view/kamlab",
  "homepageStatus": "read"
 },
 {
  "id": "bcs-visual",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "시각 신경과학 연구실",
   "Visual Neurodynamics Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "5108",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "시각 처리·신경동역학",
   "Visual processing and neurodynamics"
  ],
  "game": {
   "id": "lab-bcs-visual",
   "type": "lab-track",
   "title": [
    "움직이는 시각 표적 추적",
    "Moving visual target tracking"
   ],
   "hint": [
    "현재 위치, 목표와 외란을 확인하고 −2~+2 제어 입력으로 8회 중 7회 이상 정확히 추적하세요.",
    "Observe position, target and disturbance. Use control inputs −2 to +2 to hit at least 7 of 8 targets exactly."
   ],
   "icon": "👁",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://soohyunparklab.org/",
  "homepageStatus": "partial"
 },
 {
  "id": "bcs-skim",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "수면유전학 연구실",
   "Sleep Genetics Lab (SKIM Lab)"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "5107",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "수면·생체 리듬의 유전학",
   "Genetics of sleep and biological rhythms"
  ],
  "game": {
   "id": "lab-bcs-skim",
   "type": "lab-seq",
   "title": [
    "사라진 리듬 신호",
    "Missing rhythm signal"
   ],
   "hint": [
    "반복 규칙을 찾아 누락된 기호를 6번 중 5번 맞히기.",
    "Infer repeated patterns and fill missing symbols in five of six rounds."
   ],
   "icon": "🌙",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-aging",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "노화 리프로그래밍 연구실",
   "Reprogramming Aging Lab"
  ],
  "officialSite": "E7",
  "site": "E7",
  "room": "3103",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "노화·세포 리프로그래밍",
   "Aging and cellular reprogramming"
  ],
  "game": {
   "id": "lab-bcs-aging",
   "type": "lab-register",
   "title": [
    "합성 세포 영상 정합",
    "Synthetic cell image alignment"
   ],
   "hint": [
    "화살표로 이동한 5×5 점 패턴을 기준 패턴과 정렬하세요. 12회 이내에 성공하세요.",
    "Use arrows to align a shifted 5×5 dot pattern to the reference within 12 moves."
   ],
   "icon": "🔬",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://www.yanglab.net/",
  "homepageStatus": "partial"
 },
 {
  "id": "phys-oqt",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "OQT 연구실",
   "Opto-Quantumics Lab"
  ],
  "officialSite": "E6-6",
  "site": "E6-6",
  "room": "109",
  "precision": "lab",
  "source": "https://oqt.kaist.ac.kr/home",
  "field": [
   "원자·빛·양자정보",
   "Atoms, light and quantum information"
  ],
  "game": {
   "id": "lab-phys-oqt",
   "type": "lab-track",
   "title": [
    "광학 피드백 잠금",
    "Toy optical feedback lock"
   ],
   "hint": [
    "현재 위치, 목표와 외란을 확인하고 −2~+2 제어 입력으로 8회 중 7회 이상 정확히 추적하세요.",
    "Observe position, target and disturbance. Use control inputs −2 to +2 to hit at least 7 of 8 targets exactly."
   ],
   "icon": "🔭",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://oqt.kaist.ac.kr/home",
  "homepageStatus": "read"
 },
 {
  "id": "phys-msmol",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "마이크로/서브마이크로 광학 연구실",
   "Micro/Submicro Optics Laboratory"
  ],
  "officialSite": "E6-6",
  "site": "E6-6",
  "room": "319",
  "precision": "lab",
  "source": "https://optics.kaist.ac.kr/contact",
  "field": [
   "비선형 광학·양자광학",
   "Nonlinear and quantum optics"
  ],
  "game": {
   "id": "lab-phys-msmol",
   "type": "laser",
   "title": [
    "가상 광경로 정렬",
    "Virtual optical path alignment"
   ],
   "hint": [
    "거울을 회전해 검출기에 빛을 전달.",
    "Rotate mirrors to guide light to a detector."
   ],
   "icon": "🔦",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://optics.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "phys-sqnl",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "초전도 양자나노전자 연구실",
   "Superconducting Quantum Nanoelectronics Lab"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "",
  "precision": "building",
  "source": "https://physics.kaist.ac.kr/p_people1/318",
  "field": [
   "초전도 양자소자·저온 나노전자",
   "Superconducting quantum devices and low-temperature nanoelectronics"
  ],
  "game": {
   "id": "lab-phys-sqnl",
   "type": "lab-track",
   "title": [
    "가상 안정화 제어",
    "Toy stabilization control"
   ],
   "hint": [
    "현재 위치, 목표와 외란을 확인하고 −2~+2 제어 입력으로 8회 중 7회 이상 정확히 추적하세요.",
    "Observe position, target and disturbance. Use control inputs −2 to +2 to hit at least 7 of 8 targets exactly."
   ],
   "icon": "🧊",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://sqnl.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "phys-erl",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "전자구조 연구실",
   "Electronic Structure Research Laboratory"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "5314",
  "precision": "lab",
  "source": "https://erlab.kaist.ac.kr/",
  "field": [
   "전자구조·각분해 광전자분광",
   "Electronic structure and angle-resolved photoemission"
  ],
  "game": {
   "id": "lab-phys-erl",
   "type": "lab-signal",
   "title": [
    "합성 전자 스펙트럼 비교",
    "Synthetic electron spectrum comparison"
   ],
   "hint": [
    "기준과 절대 오차 합이 가장 작은 신호를 6번 중 5번 선택하세요.",
    "Choose the trace with the smallest absolute error in 5 of 6 rounds."
   ],
   "icon": "📊",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://erlab.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "phys-ptg",
  "department": [
   "물리학과",
   "Physics"
  ],
  "name": [
   "입자이론 연구그룹",
   "Particle Theory Group"
  ],
  "officialSite": "E6-2",
  "site": "E6-2",
  "room": "4320",
  "precision": "lab",
  "source": "https://force.kaist.ac.kr/",
  "field": [
   "이론 입자물리학",
   "Theoretical particle physics"
  ],
  "game": {
   "id": "lab-phys-ptg",
   "type": "lab-classify",
   "title": [
    "가상 사건 분류기",
    "Toy event classifier"
   ],
   "hint": [
    "주어진 결정 경계로 데이터를 분류해 10번 중 8번 성공하세요.",
    "Classify using the decision boundary, succeeding in 8 of 10 rounds."
   ],
   "icon": "⚛",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://force.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "bcs-decision",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "의사결정 뇌동역학 연구실",
   "Decision Brain Dynamics Laboratory"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "402",
  "precision": "lab",
  "source": "https://raphe.kaist.ac.kr/contactus",
  "field": [
   "의사결정, 뇌 동역학",
   "Decision-making and brain dynamics"
  ],
  "game": {
   "id": "lab-bcs-decision",
   "type": "lab-neuron",
   "title": [
    "가상 의사결정 경계",
    "Toy decision boundary"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://raphe.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "bcs-behavior",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "행동 지능 연구실",
   "Behavioral Intelligence Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-7",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "행동 지능, 신경계",
   "Behavioral intelligence and neural systems"
  ],
  "game": {
   "id": "lab-bcs-behavior",
   "type": "lab-neuron",
   "title": [
    "행동 선택 모형 학습",
    "Behavior choice model"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-interfaces",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "뇌 인터페이스 및 신경보철 연구실",
   "Brain Interfaces and Neural Prosthetics Laboratory"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-9",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "뇌 인터페이스, 신경보철",
   "Brain interfaces and neural prosthetics"
  ],
  "game": {
   "id": "lab-bcs-interfaces",
   "type": "lab-kinematics",
   "title": [
    "가상 보철 로봇의 자세",
    "Virtual prosthetic robot pose"
   ],
   "hint": [
    "두 관절을 각각 90도씩 회전해 말단의 목표 위치와 방향을 맞추고 검증하세요.",
    "Rotate both joints in 90-degree steps to match the target end-effector position and direction, then validate."
   ],
   "icon": "🦾",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-repair",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "뇌 복구 및 오가노이드 지능 연구실",
   "Brain Repair & Organoid Intelligence Laboratory"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-5",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "뇌 복구, 오가노이드 지능",
   "Brain repair and organoid intelligence"
  ],
  "game": {
   "id": "lab-bcs-repair",
   "type": "lab-spread",
   "title": [
    "가상 연결망의 활성 확산",
    "Synthetic network activation"
   ],
   "hint": [
    "두 시작 노드를 선택해 활성화되는 노드의 가중치 합을 최대화한 뒤 검증하세요.",
    "Select two seeds to maximize total activated weight, then validate."
   ],
   "icon": "🕸️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-body",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "뇌-신체 상호작용 및 의식 연구실",
   "Brain-Body Interactions and Consciousness Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "402-8",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "뇌-신체 상호작용, 의식",
   "Brain-body interactions and consciousness"
  ],
  "game": {
   "id": "lab-bcs-body",
   "type": "lab-filter",
   "title": [
    "가상 신체 신호의 시간 필터",
    "Toy body-signal temporal filter"
   ],
   "hint": [
    "세 계수를 0~4로 조절해 합을 4로 만들고 목표 출력과 일치시킨 뒤 검증하세요.",
    "Adjust three coefficients from 0 to 4, summing to 4, to match the target output, then validate."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-softneuro",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "유연 신경전자 연구실",
   "Soft NeuroElectronics Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-11",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "유연 신경전자",
   "Soft neuroelectronics"
  ],
  "game": {
   "id": "lab-bcs-softneuro",
   "type": "lab-filter",
   "title": [
    "유연 센서의 가상 신호 처리",
    "Virtual flexible sensor processing"
   ],
   "hint": [
    "세 계수를 0~4로 조절해 합을 4로 만들고 목표 출력과 일치시킨 뒤 검증하세요.",
    "Adjust three coefficients from 0 to 4, summing to 4, to match the target output, then validate."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-theory",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "이론 및 계산 신경과학 연구실",
   "Theoretical and Computational Neuroscience Laboratory"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "402-7",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "이론, 계산 신경과학",
   "Theoretical and computational neuroscience"
  ],
  "game": {
   "id": "lab-bcs-theory",
   "type": "lab-neuron",
   "title": [
    "계산 신경 모형 분류",
    "Computational neural classification"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-nep",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "신경전자 보철 연구실",
   "Neuro-Electronics Prosthetics Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "402-9",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "신경전자, 보철",
   "Neuroelectronics and prosthetics"
  ],
  "game": {
   "id": "lab-bcs-nep",
   "type": "lab-filter",
   "title": [
    "신경전자 가상 신호 추정",
    "Toy neuroelectronic signal estimation"
   ],
   "hint": [
    "세 계수를 0~4로 조절해 합을 4로 만들고 목표 출력과 일치시킨 뒤 검증하세요.",
    "Adjust three coefficients from 0 to 4, summing to 4, to match the target output, then validate."
   ],
   "icon": "📈",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-network",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "계산 및 네트워크 신경과학 연구실",
   "Computational and Network Neuroscience Laboratory"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "계산 및 네트워크 신경과학",
   "Computational and network neuroscience"
  ],
  "game": {
   "id": "lab-bcs-network",
   "type": "lab-spread",
   "title": [
    "뇌 연결망 모형의 확산",
    "Toy brain-network diffusion"
   ],
   "hint": [
    "두 시작 노드를 선택해 활성화되는 노드의 가중치 합을 최대화한 뒤 검증하세요.",
    "Select two seeds to maximize total activated weight, then validate."
   ],
   "icon": "🕸️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-socialmind",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "사회적 마음과 뇌 연구실",
   "Social Mind & Brain Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "402-11",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "사회적 인지, 뇌",
   "Social cognition and brain"
  ],
  "game": {
   "id": "lab-bcs-socialmind",
   "type": "lab-spread",
   "title": [
    "가상 사회 연결망 정보 전달",
    "Fictional social network information"
   ],
   "hint": [
    "두 시작 노드를 선택해 활성화되는 노드의 가중치 합을 최대화한 뒤 검증하세요.",
    "Select two seeds to maximize total activated weight, then validate."
   ],
   "icon": "🕸️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-memory",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "기억과 인지 연구실",
   "Memory and Cognition Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-6",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "기억, 인지",
   "Memory and cognition"
  ],
  "game": {
   "id": "lab-bcs-memory",
   "type": "lab-neuron",
   "title": [
    "가상 기억 표본 분류",
    "Toy memory sample classification"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-hardware",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "하드웨어 인공지능 연구실",
   "Hardware Artificial Intelligence Lab"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-4",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "인공지능 하드웨어",
   "Hardware artificial intelligence"
  ],
  "game": {
   "id": "lab-bcs-hardware",
   "type": "lab-neuron",
   "title": [
    "작은 정수 신경망 회로",
    "Tiny integer neural network circuit"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "bcs-circuits",
  "department": [
   "뇌인지과학과",
   "Brain and Cognitive Sciences"
  ],
  "name": [
   "신경회로 및 계산 연구실",
   "Laboratory of Neural Circuits & Computation"
  ],
  "officialSite": "W13",
  "site": "W13",
  "room": "502-5",
  "precision": "office",
  "source": "https://bcs.kaist.ac.kr/sub020101",
  "field": [
   "신경회로, 계산",
   "Neural circuits and computation"
  ],
  "game": {
   "id": "lab-bcs-circuits",
   "type": "lab-spread",
   "title": [
    "합성 신경회로 활성 경로",
    "Synthetic neural circuit activation"
   ],
   "hint": [
    "두 시작 노드를 선택해 활성화되는 노드의 가중치 합을 최대화한 뒤 검증하세요.",
    "Select two seeds to maximize total activated weight, then validate."
   ],
   "icon": "🕸️",
   "first": 18,
   "repeat": 4
  }
 },
 {
  "id": "ct-visual-cognition",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "Visual Cognition Lab",
   "Visual Cognition Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "2342",
  "precision": "lab",
  "source": "https://vcl.kaist.ac.kr/contact",
  "field": [
   "시각 인지, 시각 지각",
   "Visual cognition and perception"
  ],
  "game": {
   "id": "lab-ct-visual-cognition",
   "type": "lab-neuron",
   "title": [
    "가상 시각 자극 분류",
    "Synthetic visual stimulus classification"
   ],
   "hint": [
    "가중치 w1, w2와 편향 b를 조작해 모든 가상 표본을 분류한 뒤 검증하세요.",
    "Adjust w1, w2 and bias b to classify all synthetic samples, then validate."
   ],
   "icon": "🧠",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://vcl.kaist.ac.kr/",
  "homepageStatus": "read"
 },
 {
  "id": "ct-hci-tech",
  "department": [
   "문화기술대학원",
   "Culture Technology"
  ],
  "name": [
   "HCI Tech Lab",
   "HCI Tech Lab"
  ],
  "officialSite": "N5",
  "site": "N5",
  "room": "",
  "precision": "building",
  "source": "https://hcitech.org/contact",
  "field": [
   "인간-컴퓨터 상호작용, 인터랙션 기술",
   "Human-computer interaction and interaction technology"
  ],
  "game": {
   "id": "lab-ct-hci-tech",
   "type": "lab-kinematics",
   "title": [
    "가상 인터랙션 장치 조작",
    "Virtual interaction device positioning"
   ],
   "hint": [
    "두 관절을 각각 90도씩 회전해 말단의 목표 위치와 방향을 맞추고 검증하세요.",
    "Rotate both joints in 90-degree steps to match the target end-effector position and direction, then validate."
   ],
   "icon": "🦾",
   "first": 18,
   "repeat": 4
  },
  "homepage": "https://hcitech.org/",
  "homepageStatus": "read"
 }
];
const LAB_BY=new Map(LABS.map(l=>[l.id,l]));
for(const l of LABS)G.push({...l.game,lab:l.id,site:l.site,room:"outdoor:"+l.site});
const BY=new Map(G.map(g=>[g.id,g]));
const shuffled=(xs,rng)=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const nums=n=>Array.from({length:n},(_,i)=>i);
const adj=(i,j,n=3)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1;
const symbols=["◆","●","▲","■","★","☀"];
const foods=["🍚","🥚","🥦","🍅","🍗","🍙"];
const docs=[
 [["축제 부스 신청","Festival booth form"],0],[["공연 참가 신청","Performance entry"],0],[["동아리 박람회 안내","Club fair notice"],0],[["수강 계획표","Course plan"],1],[["강의 노트","Lecture notes"],1],[["연구 제안서","Research proposal"],1],[["기숙사 입주 안내","Dorm move-in guide"],2],[["분실물 접수","Lost property form"],2],[["생활관 세탁 안내","Laundry guide"],2],[["체육대회 신청","Sports day entry"],0],[["시험 일정표","Exam timetable"],1],[["식당 이용 안내","Cafeteria guide"],2]
];
// Additional campus challenges: deterministic puzzles and real-time skill rounds.
function createExtra(g,rng=Math.random){
 const s={id:g.id,type:g.type,time:0,limit:60,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,moves:0};
 const rev=()=>s.revision++,finish=win=>{if(s.status==="playing"){s.status=win?"won":"lost";rev();}};
 const random=n=>Math.floor(rng()*n),shuffle=a=>shuffled(a,rng),range=nums;
 const step=(pos,d,n)=>{const x=pos%n,y=Math.floor(pos/n),v=[[0,-1],[1,0],[0,1],[-1,0]][d];if(!v)return -1;const a=x+v[0],b=y+v[1];return a<0||a>=n||b<0||b>=n?-1:b*n+a;};
 const groups=a=>{const out=[];let run=0;for(const x of [...a,0]){if(x)run++;else if(run){out.push(run);run=0;}}return out.length?out:[0];};
 const clue=(a,n)=>({rows:range(n).map(y=>groups(a.slice(y*n,(y+1)*n))),cols:range(n).map(x=>groups(range(n).map(y=>a[y*n+x])))});
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const matched=a=>{const hit=new Set();for(let i=0;i<25;i++){if(i%5<3&&a[i]===a[i+1]&&a[i]===a[i+2]){hit.add(i);hit.add(i+1);hit.add(i+2);}if(i<15&&a[i]===a[i+5]&&a[i]===a[i+10]){hit.add(i);hit.add(i+5);hit.add(i+10);}}return [...hit];};
 const swap=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b;};
 const matchMove=a=>{for(let i=0;i<25;i++)for(let j=i+1;j<25;j++)if(adj(i,j,5)&&matched(swap(a,i,j)).length)return [i,j];return null;};
 const newMatch=()=>{for(let tries=0;tries<300;tries++){const a=range(25).map(()=>random(5));if(!matched(a).length&&matchMove(a))return a;}return [0,1,0,2,3,2,0,3,1,4,1,2,4,3,0,3,4,1,0,2,4,3,2,1,4];};
 const curlRound=()=>{s.wind=random(3)-1;s.targetX=Math.max(-2,Math.min(2,random(5)-2+s.wind));s.targetX=Math.max(-2+s.wind,Math.min(2+s.wind,s.targetX));s.targetP=3+random(3);s.aim=0;s.power=3;};
 const scaleRound=()=>{s.weights=shuffle([1,2,3,5,7,11]);s.selected=[];s.target=s.weights[0]+s.weights[1]+(random(2)?s.weights[2]:0);};
 const glideRound=()=>{s.wind=random(3)-1;const possible=range(5).filter(x=>Math.abs(x-s.pos-s.wind)<=1);s.gate=possible[random(possible.length)];};
 const trace=()=>{let pos=10,d=1;const seen=new Set(),path=[];for(let i=0;i<50;i++){const j=step(pos,d,5);if(j<0)return {path,win:pos===s.exit&&d===s.exitDir};const key=j+":"+d;if(seen.has(key))return {path,win:false};seen.add(key);path.push(j);pos=j;const m=s.mirrors.indexOf(j);if(m>=0)d=(s.tiles[m]?[3,2,1,0]:[1,0,3,2])[d];}return {path,win:false};};
 const setupRobot=()=>{s.n=6;s.walls=[0,1,2,3,4,5,6,11,12,17,18,23,24,29,30,31,32,33,34,35];s.pos=25;s.boxes=[14,20];s.targets=[15,21];s.solution=[0,1,3,0,1];};
 const setupCode=()=>{s.n=6;s.walls=[2,8,14,20,22,26,27,28];s.pos=30;s.start=30;s.exit=5;s.queue=[];s.solution=[1,1,1,1,1,0,0,0,0,0];};
 const minesNeighbors=i=>range(25).filter(j=>j!==i&&Math.abs(i%5-j%5)<=1&&Math.abs(Math.floor(i/5)-Math.floor(j/5))<=1);
 const revealMine=i=>{if(s.open.includes(i))return;if(s.mines.includes(i)){s.errors++;finish(false);return;}s.open.push(i);if(!minesNeighbors(i).some(j=>s.mines.includes(j)))minesNeighbors(i).forEach(j=>{if(!s.mines.includes(j))revealMine(j);});s.score=s.open.length;};
 const shapes=[[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[2,0]]];
 const rotate=(shape,n)=>{let a=shape.map(p=>p.slice());for(let i=0;i<n;i++)a=a.map(([x,y])=>[-y,x]);const minX=Math.min(...a.map(p=>p[0])),minY=Math.min(...a.map(p=>p[1]));return a.map(([x,y])=>[x-minX,y-minY]);};
 const fitCells=(pos,shape)=>{const x=pos%4,y=Math.floor(pos/4);const c=shape.map(([dx,dy])=>[x+dx,y+dy]);return c.some(([a,b])=>a>=4||b>=4)?null:c.map(([a,b])=>b*4+a);};
 switch(s.type){
  case "curling":s.goal=3;s.max=5;s.limit=45;curlRound();break;
  case "nonogram":{const patterns=["0111010001100011000101110","0010001110111110111000100","1010101110111110111010101","1000101010001000101010001","1111100100001000010000100"];s.answer=patterns[random(patterns.length)].split("").map(Number);s.cells=Array(25).fill(0);s.clues=clue(s.answer,5);s.limit=85;break;}
  case "match3":s.goal=15;s.cells=newMatch();s.selected=-1;s.limit=65;break;
  case "scale":s.goal=4;s.limit=55;scaleRound();break;
  case "schedule":s.goal=3;s.limit=55;s.intervals=shuffle([[9,10],[10,11],[11,12],[9,11],[10,12],[9,12]]);s.selected=[];break;
  case "sudoku":{const perm=shuffle([1,2,3,4]);s.solution=[0,1,2,3,2,3,0,1,1,0,3,2,3,2,1,0].map(i=>perm[i]);s.given=[0,3,5,6,9,10,12,15];s.cells=s.solution.map((n,i)=>s.given.includes(i)?n:0);s.selected=-1;s.limit=85;break;}
  case "hanoi":s.pegs=[[4,3,2,1],[],[]];s.selected=-1;s.goal=4;s.limit=80;break;
  case "laser":s.mirrors=[12,2];s.tiles=[random(2),random(2)];s.exit=4;s.exitDir=1;s.limit=45;s.beam=trace().path;break;
  case "sokoban":setupRobot();s.goal=2;s.limit=65;break;
  case "dock":s.pos=0;s.velocity=0;s.target=6+random(3);s.limit=50;s.max=16;break;
  case "glider":s.pos=2;s.goal=6;s.max=8;s.limit=45;glideRound();break;
  case "code":setupCode();s.limit=65;break;
  case "network":{s.nodes=["A","B","C","D","E","F"];s.edges=[[0,1,2],[0,2,4],[1,2,1],[1,3,4],[2,3,1],[2,4,4],[3,4,2],[3,5,4],[4,5,1]].map(([a,b,w])=>[a,b,w]);s.node=0;s.path=[0];s.cost=0;s.budget=8;s.limit=55;break;}
  case "rhythm":s.notes=range(12).map(i=>({lane:random(4),at:1.4+i*.85,hit:false,miss:false}));s.goal=8;s.limit=13;break;
  case "mines":{s.mines=shuffle(range(25).filter(i=>![0,1,5,6].includes(i))).slice(0,5);s.open=[];s.goal=18;s.limit=85;revealMine(0);s.counts=range(25).map(i=>minesNeighbors(i).filter(j=>s.mines.includes(j)).length);break;}
  case "fit":{s.cells=Array(16).fill(0);s.pieces=shapes.map(a=>a.map(p=>p.slice()));s.used=[];s.piece=0;s.rotation=0;s.placements=[];s.goal=5;s.limit=85;break;}
 }
 function tick(dt){if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;s.time+=dt;if(s.type==="rhythm"){for(const note of s.notes)if(!note.hit&&!note.miss&&s.time>note.at+.25){note.miss=true;rev();}if(s.notes.every(n=>n.hit||n.miss)){finish(s.score>=s.goal);return;}}if(s.time>=s.limit)finish(false);}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v)||v<0)return false;
  switch(s.type){
   case "curling":
    if(v<5){s.aim=v-2;break;}if(v>=10&&v<=16){s.power=v-10;break;}if(v!==20)return false;s.attempts++;if(s.aim+s.wind===s.targetX&&Math.abs(s.power-s.targetP)<=0)s.score++;if(s.score>=s.goal)finish(true);else if(s.attempts===s.max)finish(false);else curlRound();break;
   case "nonogram":if(v===25){if(equal(clue(s.cells,5),s.clues)){s.score=1;finish(true);}else{s.errors++;if(s.errors>=3)finish(false);}break;}if(v>=25)return false;s.cells[v]=1-s.cells[v];break;
   case "match3":if(v>=25)return false;if(s.selected===-1){s.selected=v;break;}if(s.selected===v){s.selected=-1;break;}if(!adj(s.selected,v,5)){s.selected=v;break;}{const b=swap(s.cells,s.selected,v),hits=matched(b);s.selected=-1;if(!hits.length){s.errors++;if(s.errors>=6)finish(false);break;}s.score+=hits.length;s.moves++;s.cells=newMatch();if(s.score>=s.goal)finish(true);}break;
   case "scale":if(v===6){if(s.selected.reduce((n,i)=>n+s.weights[i],0)===s.target){s.score++;if(s.score===s.goal)finish(true);else scaleRound();}else if(++s.errors>=3)finish(false);break;}if(v>=6)return false;s.selected=s.selected.includes(v)?s.selected.filter(i=>i!==v):[...s.selected,v];break;
   case "schedule":if(v===6){const a=s.selected.map(i=>s.intervals[i]).sort((a,b)=>a[0]-b[0]);if(a.length===3&&a.every((x,i)=>!i||a[i-1][1]<=x[0])){s.score=3;finish(true);}else if(++s.errors>=3)finish(false);break;}if(v>=6)return false;s.selected=s.selected.includes(v)?s.selected.filter(i=>i!==v):[...s.selected,v];break;
   case "sudoku":if(v<16){if(s.given.includes(v))return false;s.selected=v;break;}if(v<17||v>20||s.selected<0)return false;s.cells[s.selected]=v-16;{const good=a=>new Set(a).size===4&&a.every(x=>x>=1&&x<=4);if(range(4).every(i=>good(s.cells.slice(4*i,4*i+4))&&good(range(4).map(j=>s.cells[j*4+i]))&&good(range(4).map(j=>s.cells[(Math.floor(i/2)*2+Math.floor(j/2))*4+(i%2)*2+j%2])))){s.score=1;finish(true);}}break;
   case "hanoi":if(v>2)return false;if(s.selected<0){if(!s.pegs[v].length)return false;s.selected=v;break;}if(s.selected===v){s.selected=-1;break;}const src=s.pegs[s.selected],dst=s.pegs[v];if(dst.length&&dst[dst.length-1]<src[src.length-1]){s.errors++;s.selected=-1;break;}dst.push(src.pop());s.selected=-1;s.moves++;s.score=s.pegs[2].length;if(s.score===4)finish(true);break;
   case "laser":if(v===2){const t=trace();s.beam=t.path;if(t.win){s.score=1;finish(true);}else if(++s.errors>=4)finish(false);break;}if(v>=2)return false;s.tiles[v]=1-s.tiles[v];s.beam=trace().path;break;
   case "sokoban":{if(v>3)return false;const j=step(s.pos,v,6);if(j<0||s.walls.includes(j))return false;const bi=s.boxes.indexOf(j);if(bi>=0){const k=step(j,v,6);if(k<0||s.walls.includes(k)||s.boxes.includes(k))return false;s.boxes[bi]=k;}s.pos=j;s.moves++;s.score=s.targets.filter(x=>s.boxes.includes(x)).length;if(s.score===2)finish(true);else if(s.moves>=50)finish(false);break;}
   case "dock":if(v>2)return false;s.velocity+=v-1;s.pos+=s.velocity;s.moves++;if(Math.abs(s.velocity)>3||s.pos<0||s.pos>s.target+2||s.moves>=s.max)finish(false);else if(s.pos===s.target&&s.velocity===0){s.score=1;finish(true);}break;
   case "glider":if(v>2)return false;s.pos=Math.max(0,Math.min(4,s.pos+v-1+s.wind));s.attempts++;if(s.pos===s.gate)s.score++;if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max)finish(false);else glideRound();break;
   case "code":if(v<4){if(s.queue.length>=18)return false;s.queue.push(v);break;}if(v===4){s.queue.pop();break;}if(v!==5)return false;{let pos=s.start,ok=true;for(const d of s.queue){const j=step(pos,d,6);if(j<0||s.walls.includes(j)){ok=false;break;}pos=j;}s.pos=pos;s.attempts++;if(ok&&pos===s.exit){s.score=1;finish(true);}else if(s.attempts>=4)finish(false);else{s.queue=[];s.pos=s.start;s.errors++;}}break;
   case "network":if(v>=6)return false;{const e=s.edges.find(([a,b])=>a===s.node&&b===v);if(!e)return false;s.cost+=e[2];s.node=v;s.path.push(v);if(s.cost>s.budget)finish(false);else if(v===5){s.score=1;finish(true);}}break;
   case "rhythm":if(v>=4)return false;{const note=s.notes.find(n=>!n.hit&&!n.miss&&Math.abs(n.at-s.time)<=.25);if(!note||note.lane!==v)return false;note.hit=true;s.score++;if(s.score>=s.goal)finish(true);}break;
   case "mines":if(v>=25||s.open.includes(v))return false;revealMine(v);if(s.status==="playing"&&s.score>=s.goal)finish(true);break;
   case "fit":if(v>=20&&v<=24){if(s.used.includes(v-20))return false;s.piece=v-20;s.rotation=0;break;}if(v===16){s.rotation=(s.rotation+1)%4;break;}if(v===17){const p=s.placements.pop();if(!p)return false;p.cells.forEach(i=>s.cells[i]=0);s.used=s.used.filter(i=>i!==p.piece);s.piece=p.piece;s.rotation=p.rotation;s.score=s.used.length;break;}if(v>=16||s.used.includes(s.piece))return false;{const c=fitCells(v,rotate(s.pieces[s.piece],s.rotation));if(!c||c.some(i=>s.cells[i]))return false;c.forEach(i=>s.cells[i]=s.piece+1);s.placements.push({cells:c,piece:s.piece,rotation:s.rotation});s.used.push(s.piece);s.score=s.used.length;if(s.score===s.goal&&s.cells.every(Boolean))finish(true);else{s.piece=range(5).find(i=>!s.used.includes(i))??0;s.rotation=0;}}break;
  }
  rev();return true;
 }
 return {game:g,state:s,tick,action,abort:()=>finish(false),helpers:{matchMove,trace,rotate,fitCells}};
}

// Club-specific game mechanics; the shared reward ledger remains unchanged.
function createClub(g,rng=Math.random){
 const s={id:g.id,type:g.type,time:0,limit:65,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,moves:0};
 const rand=n=>Math.floor(rng()*n),arr=nums,shuffle=a=>shuffled(a,rng),rev=()=>s.revision++;
 const finish=win=>{if(s.status==="playing"){s.status=win?"won":"lost";rev();}};
 const step=(pos,d,n=6)=>{const dirs=[[0,-1],[1,0],[0,1],[-1,0]],v=dirs[d];if(!v)return -1;const x=pos%n+v[0],y=Math.floor(pos/n)+v[1];return x<0||x>=n||y<0||y>=n?-1:y*n+x;};
 const snakeFood=()=>{const blocked=new Set(s.snake.slice(1)),todo=[s.snake[0]],seen=new Set(todo);for(let i=0;i<todo.length;i++)for(let d=0;d<4;d++){const p=step(todo[i],d);if(p>=0&&!blocked.has(p)&&!seen.has(p)){seen.add(p);todo.push(p);}}const free=todo.filter(i=>!s.snake.includes(i));if(!free.length){finish(false);return;}s.food=free[rand(free.length)];};
 const keeperLane=()=>{const p=s.keeper+s.shift;return p<0||p>2?s.keeper-s.shift:p;};
 const goalRound=()=>{s.keeper=rand(3);s.shift=rand(2)?1:-1;};
 const toggle=(bits,i)=>{for(let j=Math.max(0,i-1);j<=Math.min(bits.length-1,i+1);j++)bits[j]^=1;};
 const same=(a,b)=>a.every((v,i)=>v===b[i]);
 const workflows={
  "ee-news":[["취재 주제 결정","Choose a story"],["자료와 인터뷰 수집","Gather sources and interviews"],["사실·인용 확인","Verify facts and quotes"],["원고 편집·교정","Edit and proofread"],["발행","Publish"]],
  "icists":[["발표자·주제 확정","Confirm speakers and topics"],["장소·일정 배정","Assign venue and schedule"],["장비 리허설","Rehearse equipment"],["발표 진행","Run the sessions"],["피드백 정리","Collect feedback"]],
  "theater":[["대본 읽기","Read the script"],["동선·배역 연습","Rehearse blocking and roles"],["조명·음향 리허설","Rehearse lighting and sound"],["공연","Perform"],["무대 정리","Clear the stage"]]
 };
 const waste=[
  [["깨끗한 신문","Clean newspaper"],0],[["깨끗한 종이 상자","Clean cardboard"],0],[["깨끗한 복사용지","Clean copy paper"],0],[["깨끗한 종이 봉투","Clean paper bag"],0],[["깨끗한 PET 물병","Clean PET bottle"],1],[["깨끗한 플라스틱 용기","Clean plastic container"],1],[["깨끗한 플라스틱 뚜껑","Clean plastic lid"],1],[["깨끗한 플라스틱 트레이","Clean plastic tray"],1],[["사용한 휴지","Used tissue"],2],[["오염된 물티슈","Used wet wipe"],2],[["사용한 마스크","Used face mask"],2],[["깨진 도자기 조각","Broken ceramic piece"],2]
 ];
 const winlines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const winner=b=>{for(const [a,c,d] of winlines)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?3:0;};
 const ticRound=()=>{s.board=Array(9).fill(0);s.round=s.attempts+1;};
 const ticFinish=w=>{s.lastRound=w;s.attempts++;if(w===1||w===3)s.score++;if(s.score>=s.goal)finish(true);else if(s.attempts>=3||s.score+3-s.attempts<s.goal)finish(false);else ticRound();};
 const opponent=()=>{const free=arr(9).filter(i=>!s.board[i]);for(const mark of [2,1])for(const i of free){const b=s.board.slice();b[i]=mark;if(winner(b)===mark)return i;}return free.includes(4)?4:free[rand(free.length)];};
 switch(s.type){
  case "club-snake":s.snake=[14,13,12];s.goal=6;s.limit=85;snakeFood();break;
  case "club-balance":s.goal=8;s.value=0;s.drift=rand(3)-1;s.limit=55;break;
  case "club-cipher":s.secret=shuffle(arr(6)).slice(0,3);s.guess=[];s.history=[];s.limit=100;break;
  case "club-goal":s.goal=4;s.limit=40;goalRound();break;
  case "club-mix":s.goal=4;s.levels=arr(4).map(()=>rand(6));s.target=arr(4).map(()=>1+rand(5));if(same(s.levels,s.target))s.levels[0]=(s.levels[0]+1)%6;s.score=s.levels.filter((x,i)=>x===s.target[i]).length;s.limit=60;break;
  case "club-editor":s.cards=workflows[g.club]||workflows["ee-news"];s.order=shuffle(arr(5));s.chosen=[];s.goal=5;s.limit=55;break;
  case "club-spot":s.base=arr(16).map(()=>rand(6));s.candidate=s.base.slice();s.differences=shuffle(arr(16)).slice(0,4);for(const i of s.differences)s.candidate[i]=(s.candidate[i]+1+rand(5))%6;s.found=[];s.goal=4;s.limit=45;break;
  case "club-debug":s.bits=arr(7).map(()=>rand(2));s.target=s.bits.slice();s.scramble=shuffle(arr(7)).slice(0,3+rand(3));s.scramble.forEach(i=>toggle(s.target,i));if(same(s.bits,s.target)){toggle(s.target,0);s.scramble.push(0);}s.limit=55;break;
  case "club-sorteco":s.items=shuffle(waste).slice(0,10);s.goal=8;s.limit=45;break;
  case "club-tictac":s.goal=2;s.limit=90;ticRound();break;
  default:throw Error("Unknown club game type "+s.type);
 }
 function tick(dt){if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;s.time+=dt;if(s.time>=s.limit)finish(false);}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v)||v<0)return false;
  switch(s.type){
   case "club-snake":{if(v>3)return false;const p=step(s.snake[0],v),grow=p===s.food,body=grow?s.snake:s.snake.slice(0,-1);if(p<0||body.includes(p)){finish(false);break;}s.snake.unshift(p);if(grow){s.score++;if(s.score===s.goal)finish(true);else snakeFood();}else s.snake.pop();s.moves++;break;}
   case "club-balance":if(v>2)return false;s.value+=s.drift+v-1;s.attempts++;if(Math.abs(s.value)<=1)s.score++;if(Math.abs(s.value)>3||s.attempts>=12&&s.score<s.goal)finish(false);else if(s.score>=s.goal)finish(true);else s.drift=rand(3)-1;break;
   case "club-cipher":if(v===6){if(!s.guess.length)return false;s.guess.pop();break;}if(v===7){if(s.guess.length!==3)return false;const exact=s.guess.filter((x,i)=>x===s.secret[i]).length,present=s.guess.filter(x=>s.secret.includes(x)).length;s.history.push({digits:s.guess.slice(),exact,present:present-exact});s.attempts++;s.guess=[];if(exact===3){s.score=1;finish(true);}else if(s.attempts>=8)finish(false);break;}if(v>=6||s.guess.length>=3||s.guess.includes(v))return false;s.guess.push(v);break;
   case "club-goal":if(v>2)return false;s.attempts++;s.lastKeeper=keeperLane();s.lastShot=v;if(v!==s.lastKeeper)s.score++;if(s.score>=s.goal)finish(true);else if(s.attempts>=7||s.score+7-s.attempts<s.goal)finish(false);else goalRound();break;
   case "club-mix":{if(v>7)return false;const ch=Math.floor(v/2),val=s.levels[ch]+(v%2?1:-1);if(val<0||val>5)return false;s.levels[ch]=val;s.moves++;s.score=s.levels.filter((x,i)=>x===s.target[i]).length;if(s.score===4)finish(true);break;}
   case "club-editor":if(v>4||s.chosen.includes(v))return false;if(v!==s.chosen.length){s.errors++;if(s.errors>=3)finish(false);break;}s.chosen.push(v);s.score=s.chosen.length;if(s.score===5)finish(true);break;
   case "club-spot":if(v>=16||s.found.includes(v))return false;if(!s.differences.includes(v)){if(++s.errors>=3)finish(false);break;}s.found.push(v);s.score=s.found.length;if(s.score===4)finish(true);break;
   case "club-debug":if(v>=7)return false;toggle(s.bits,v);s.moves++;if(same(s.bits,s.target)){s.score=1;finish(true);}else if(s.moves>=18)finish(false);break;
   case "club-sorteco":if(v>=3)return false;if(v===s.items[s.attempts][1])s.score++;s.attempts++;if(s.score>=s.goal)finish(true);else if(s.attempts>=10||s.score+10-s.attempts<s.goal)finish(false);break;
   case "club-tictac":{if(v>=9||s.board[v])return false;s.board[v]=1;let w=winner(s.board);if(w){ticFinish(w);break;}s.board[opponent()]=2;w=winner(s.board);if(w)ticFinish(w);break;}
  }
  rev();return true;
 }
 return {game:g,state:s,tick,action,abort:()=>finish(false),helpers:{step,keeperLane,winner}};
}

// Educational models using synthetic data only.
function createLabSimulation(g,rng){
 const s={id:g.id,type:g.type,time:0,limit:75,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,moves:0};
 const rand=n=>Math.floor(rng()*n),range=n=>Array.from({length:n},(_,i)=>i),dirs=[[1,0],[0,-1],[-1,0],[0,1]];
 const pose=(a,b)=>{const [x,y]=dirs[a],dir=(a+b)%4,[dx,dy]=dirs[dir];return {elbow:[3+2*x,3+2*y],end:[3+2*x+dx,3+2*y+dy],dir};};
 const predict=(w,x,y)=>Number(w[0]*x+w[1]*y+w[2]>=0);
 const coverage=seeds=>[...new Set(seeds.flatMap(i=>[i,...s.edges[i]]))].sort((a,b)=>a-b);
 const mass=nodes=>nodes.reduce((n,i)=>n+s.weights[i],0);
 const filtered=w=>s.signal.slice(2).map((v,i)=>w[0]*s.signal[i]+w[1]*s.signal[i+1]+w[2]*v);
 if(s.type==="lab-neuron"){
  const teachers=[[1,1,0],[2,-1,-1],[-1,2,0],[-2,-1,1],[1,-2,0],[-1,-1,-1]],teacher=teachers[rand(teachers.length)];
  s.weights=[0,0,0];s.samples=range(9).map(i=>{const x=i%3-1,y=Math.floor(i/3)-1;return {x,y,label:predict(teacher,x,y)};});
 }else if(s.type==="lab-spread"){
  s.edges=range(8).map(i=>[(i+7)%8,(i+1)%8]);s.weights=range(8).map(()=>1+rand(5));s.seeds=[];
  for(let i=0;i<3;i++){const a=rand(8),b=rand(8);if(a!==b&&!s.edges[a].includes(b)){s.edges[a].push(b);s.edges[b].push(a);}}
  s.edges.forEach(r=>r.sort((a,b)=>a-b));s.optimal=Math.max(...range(8).flatMap(a=>range(8).filter(b=>b>a).map(b=>mass(coverage([a,b])))));
 }else if(s.type==="lab-kinematics"){
  s.joints=[0,0];const v=1+rand(15);s.target=pose(Math.floor(v/4),v%4);
 }else if(s.type==="lab-filter"){
  s.signal=range(10).map(()=>rand(9)-4);s.weights=[0,0,0];const a=rand(5),b=rand(5-a);s.target=filtered([a,b,4-a-b]);
 }
 function update(){
  if(s.type==="lab-neuron"){s.predictions=s.samples.map(p=>predict(s.weights,p.x,p.y));s.loss=s.samples.reduce((n,p,i)=>n+Number(p.label!==s.predictions[i]),0);}
  if(s.type==="lab-spread"){s.active=coverage(s.seeds);s.value=mass(s.active);}
  if(s.type==="lab-kinematics"){s.pose=pose(...s.joints);s.aligned=s.pose.dir===s.target.dir&&s.pose.end.every((v,i)=>v===s.target.end[i]);}
  if(s.type==="lab-filter"){s.output=filtered(s.weights);s.loss=s.output.reduce((n,v,i)=>n+(v-s.target[i])**2,0);}
 }
 update();
 function finish(win){if(s.status==="playing"){s.status=win?"won":"lost";s.score=win?1:0;s.revision++;}}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v)||v<0)return false;
  const confirm=s.type==="lab-spread"?8:s.type==="lab-kinematics"?4:6;
  if(v===confirm){
   s.attempts++;const pass=s.type==="lab-neuron"?s.loss===0:s.type==="lab-spread"?s.seeds.length===2&&s.value===s.optimal:s.type==="lab-kinematics"?s.aligned:s.loss===0&&s.weights.reduce((n,w)=>n+w,0)===4;
   if(pass)finish(true);else if(++s.errors>=3)finish(false);else s.revision++;return true;
  }
  if(v>=confirm)return false;
  if(s.type==="lab-spread"){if(s.seeds.includes(v))s.seeds=s.seeds.filter(i=>i!==v);else if(s.seeds.length===2)return false;else s.seeds.push(v);}
  else if(s.type==="lab-kinematics"){const i=Math.floor(v/2);s.joints[i]=(s.joints[i]+(v%2?1:3))%4;}
  else{const i=Math.floor(v/2),lo=s.type==="lab-filter"?0:-2,hi=s.type==="lab-filter"?4:2,next=s.weights[i]+(v%2?1:-1);if(next<lo||next>hi)return false;s.weights[i]=next;}
  s.moves++;update();s.revision++;return true;
 }
 function tick(dt){if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;s.time+=dt;if(s.time>=s.limit)finish(false);}
 return {game:g,state:s,tick,action,abort:()=>finish(false)};
}
function createResearch(g,rng=Math.random){
 if(["lab-neuron","lab-spread","lab-kinematics","lab-filter"].includes(g.type))return createLabSimulation(g,rng);
 const s={id:g.id,type:g.type,time:0,limit:75,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,moves:0};
 const rand=n=>Math.floor(rng()*n),sh=a=>shuffled(a,rng),rev=()=>s.revision++;
 const finish=win=>{if(s.status==="playing"){s.status=win?"won":"lost";rev();}};
 const step=(pos,d,n=6)=>{const v=[[0,-1],[1,0],[0,1],[-1,0]][d];if(!v)return -1;const x=pos%n+v[0],y=Math.floor(pos/n)+v[1];return x<0||x>=n||y<0||y>=n?-1:y*n+x;};
 const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const sets=[[0,2,4,6],[1,2,5,6],[3,4,5,6]];
 const parity=a=>sets.reduce((n,set,i)=>n+(set.reduce((sum,j)=>sum+a[j],0)%2)*(1<<i),0);
 const options=(answer)=>sh([answer,answer-2,answer+2,answer+4]);
 const heat=()=>{const t=20+rand(21),a=rand(7)-3,b=rand(7)-3;s.grid=[t+a+b,t+b,t-a+b,t+a,null,t-a,t+a-b,t-b,t-a-b];s.answer=t;s.choices=options(t);};
 const signal=()=>{s.reference=nums(6).map(()=>3+rand(5));const near=s.reference.slice();near[rand(6)]+=rand(2)?1:-1;const far=k=>{const a=s.reference.slice(),j=rand(6);a[j]+=k;a[(j+2)%6]-=2;return a;};const rows=sh([{v:near,ok:true},{v:far(3),ok:false},{v:far(5),ok:false}]);s.traces=rows.map(x=>x.v);s.answer=rows.findIndex(x=>x.ok);};
 const fusion=()=>{s.targets=sh([["△","H"],["△","L"],["○","H"],["○","L"]]);s.answer=rand(4);s.shape=s.targets[s.answer][0];s.thermal=s.targets[s.answer][1];};
 const classify=()=>{s.threshold=9+rand(5);s.features=[rand(9),rand(7)];s.answer=s.features[0]+2*s.features[1]>=s.threshold?1:0;};
 const seq=()=>{const period=2+rand(2),pattern=sh(nums(5)).slice(0,period);s.symbols=nums(9).map(i=>pattern[i%period]);s.hole=3+rand(4);s.answer=s.symbols[s.hole];s.symbols[s.hole]=-1;};
 const parityRound=()=>{const a=nums(7).map(()=>0);for(const j of [2,4,5,6])a[j]=rand(2);for(let i=0;i<3;i++)a[(1<<i)-1]=sets[i].reduce((sum,j)=>sum+a[j],0)%2;s.answer=rand(7);a[s.answer]^=1;s.bits=a;s.checks=sets.map(set=>set.reduce((sum,j)=>sum+a[j],0)%2);};
 // Independent toy research mechanics; all goals are achievable from visible clues.
 const logicEval=(i,ops)=>{const a=(i>>2)&1,b=(i>>1)&1,c=i&1,op=(x,y,k)=>k==="AND"?x&y:k==="OR"?x|y:x^y;return [op(a,b,ops[0]),op(b,c,ops[1])];};
 const logic=()=>{s.ops=nums(2).map(()=>["AND","OR","XOR"][rand(3)]);s.targets=logicEval(rand(8),s.ops);};
 const wave=()=>{const base=sh([1,2,-1,-2]);const offset=rand(4);s.reference=base.map((_,i)=>base[(i+offset)%4]);s.comp=base.map(x=>-x);s.traces=nums(4).map(k=>s.comp.map((_,i)=>s.comp[(i+k)%4]));s.errorsByPhase=s.traces.map(row=>row.reduce((sum,x,i)=>sum+Math.abs(x+s.reference[i]),0));s.answer=s.errorsByPhase.indexOf(Math.min(...s.errorsByPhase));};
 const quantize=()=>{const tenths=rand(71);s.voltage=tenths/10;s.answer=Math.round(s.voltage);};
 const energyCost=(mask)=>s.tasks.reduce((v,t,i)=>v+((mask>>i)&1?t.energy:0),0);
 const energyValue=(mask)=>s.tasks.reduce((v,t,i)=>v+((mask>>i)&1?t.value:0),0);
 const rounds={"lab-heat":heat,"lab-signal":signal,"lab-fusion":fusion,"lab-classify":classify,"lab-seq":seq,"lab-parity":parityRound,"lab-logic":logic,"lab-wave":wave,"lab-quantize":quantize};
 const config={"lab-heat":[3,5],"lab-signal":[5,6],"lab-fusion":[5,6],"lab-classify":[8,10],"lab-seq":[5,6],"lab-parity":[3,5],"lab-logic":[5,6],"lab-wave":[5,6],"lab-quantize":[6,8]};
 if(rounds[s.type]){[s.goal,s.maxAttempts]=config[s.type];rounds[s.type]();}
 else if(s.type==="lab-track"){s.goal=7;s.index=0;s.position=4;s.targets=[];s.disturbances=nums(8).map(()=>rand(3)-1);let t=4;for(let i=0;i<8;i++){t=Math.max(0,Math.min(8,t+rand(3)-1));s.targets.push(t);}}
 else if(s.type==="lab-assign"){s.cost=nums(3).map(()=>nums(3).map(()=>1+rand(9)));s.best=Math.min(...perms.map(p=>p.reduce((sum,j,i)=>sum+s.cost[i][j],0)));s.chosen=[];}
 else if(s.type==="lab-route"){s.pos=30;s.exit=5;s.budget=16;const keep=new Set([30]),path=sh([...Array(5).fill(0),...Array(5).fill(1)]);let p=30;for(const d of path){p=step(p,d);keep.add(p);}s.grid=nums(36).map(i=>keep.has(i)?0:rand(100)<32?1:0);}
 else if(s.type==="lab-cache"){const [a,b,c]=sh(nums(4));s.requests=[a,b,a,c,a,c,b,c,b,c];s.slots=[null,null];s.index=0;s.goal=4;}
 else if(s.type==="lab-energy"){s.tasks=nums(6).map((i)=>({label:String.fromCharCode(65+i),energy:2+rand(6),value:3+rand(12)}));s.budget=9+rand(7);s.mask=0;s.best=Math.max(...nums(64).filter(m=>energyCost(m)<=s.budget).map(energyValue));}
 else if(s.type==="lab-register"){s.pattern=sh([6,7,8,11,12,13,16,17,18]).slice(0,4);s.dx=rand(3)-1;s.dy=rand(3)-1;if(!s.dx&&!s.dy)s.dx=1;s.budget=12;s.shifted=s.pattern.map(i=>i+5*s.dy+s.dx);}
 else throw Error("Unknown research game "+s.type);
 function tick(dt){if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;s.time+=dt;if(s.time>=s.limit)finish(false);}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v)||v<0)return false;
  if(rounds[s.type]){
   const count=s.type==="lab-heat"?4:s.type==="lab-signal"?3:s.type==="lab-fusion"?4:s.type==="lab-classify"?2:s.type==="lab-seq"?5:s.type==="lab-logic"||s.type==="lab-quantize"?8:s.type==="lab-wave"?4:7;
   if(v>=count)return false;const answer=s.answer;
   const correct=s.type==="lab-logic"?logicEval(v,s.ops).every((x,i)=>x===s.targets[i]):s.type==="lab-heat"?s.choices[v]===answer:v===answer;
   s.attempts++;if(correct)s.score++;else s.errors++;
   if(s.score>=s.goal)finish(true);else if(s.attempts>=s.maxAttempts||s.score+s.maxAttempts-s.attempts<s.goal)finish(false);else rounds[s.type]();rev();return true;
  }
  if(s.type==="lab-track"){if(v>4)return false;const target=s.targets[s.index];s.position=Math.max(0,Math.min(8,s.position+v-2+s.disturbances[s.index]));s.index++;s.attempts++;s.moves++;if(s.position===target)s.score++;else s.errors++;if(s.index===s.targets.length)finish(s.score>=s.goal);rev();return true;}
  if(s.type==="lab-assign"){
   if(v===3){if(s.chosen.length!==3)return false;s.attempts++;const c=s.chosen.reduce((sum,j,i)=>sum+s.cost[i][j],0);if(c===s.best){s.score=1;finish(true);}else{s.errors++;s.chosen=[];if(s.attempts>=3)finish(false);}rev();return true;}
   if(v===4){if(!s.chosen.length)return false;s.chosen.pop();rev();return true;}
   if(v>=3||s.chosen.length>=3||s.chosen.includes(v))return false;s.chosen.push(v);rev();return true;
  }
  if(s.type==="lab-route"){if(v>=4)return false;const p=step(s.pos,v);if(p<0||s.grid[p])return false;s.pos=p;s.moves++;if(p===s.exit){s.score=1;finish(true);}else if(s.moves>=s.budget)finish(false);rev();return true;}
  if(s.type==="lab-cache"){
   if(v>=2)return false;const p=s.requests[s.index],hit=s.slots.indexOf(p);if(hit>=0){if(v!==hit)return false;s.score++;}else{s.slots[v]=p;}
   s.index++;s.attempts++;if(s.index>=s.requests.length)finish(s.score>=s.goal);rev();return true;
  }
  if(s.type==="lab-energy"){
   if(v<6){s.mask^=1<<v;rev();return true;}
   if(v!==6)return false;s.attempts++;if(energyCost(s.mask)<=s.budget&&energyValue(s.mask)===s.best){s.score=1;finish(true);}else{s.errors++;if(s.attempts>=3)finish(false);}rev();return true;
  }
  if(s.type==="lab-register"){
   if(v>=4)return false;const next=s.shifted.map(i=>step(i,v,5));if(next.some(i=>i<0))return false;
   s.shifted=next;s.moves++;if(s.shifted.every((p,i)=>p===s.pattern[i])){s.score=1;finish(true);}else if(s.moves>=s.budget)finish(false);rev();return true;
  }
  return false;
 }
 return {game:g,state:s,tick,action,abort:()=>finish(false),helpers:{step,parity}};
}

function create(id,rng=Math.random){
 const g=BY.get(id);if(!g)throw Error("Unknown arcade game "+id);
 if(g.type.startsWith("lab-"))return createResearch(g,rng);
 if(g.type.startsWith("club-"))return createClub(g,rng);
 if(!["timing","reaction","catch","sequence","order","sort","classify","pairs","maze","lights","slide"].includes(g.type))return createExtra(g,rng);
 const s={id,type:g.type,time:0,limit:45,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,last:-100};
 const finish=win=>{if(s.status!=="playing")return;s.status=win?"won":"lost";s.revision++;};
 const rev=()=>s.revision++;
 const choose=n=>Math.floor(rng()*n);
 const nextSequence=()=>{s.sequence=Array.from({length:3+s.score+(id==="flags"?1:0)},()=>choose(symbols.length));s.index=0;s.revealUntil=s.time+2.8+s.score*.4;rev();};
 const nextOrder=()=>{s.order=shuffled(nums(6),rng).slice(0,3);s.selected=[];s.revealUntil=s.time+2.2;rev();};
 const nextSort=()=>{s.books=shuffled(nums(26).map(i=>1995+i),rng).slice(0,5);s.sorted=[];rev();};
 const nextLane=()=>{s.target=choose(3);s.goose=(s.target+1+choose(2))%3;s.roundStart=s.time;s.answered=false;rev();};
 const cross=i=>{for(let j=0;j<9;j++)if(i===j||adj(i,j))s.tiles[j]=1-s.tiles[j];};
 const makeMaze=()=>{
  const n=7,grid=Array(n*n).fill(1),visited=new Set([8]),stack=[8];grid[8]=0;
  while(stack.length){const i=stack[stack.length-1],x=i%n,y=Math.floor(i/n);const opts=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=1&&a<=5&&b>=1&&b<=5&&!visited.has(b*n+a));if(!opts.length){stack.pop();continue;}const [a,b]=opts[choose(opts.length)],j=b*n+a;grid[j]=grid[(i+j)/2]=0;visited.add(j);stack.push(j);}
  s.grid=grid;s.pos=8;s.exit=40;s.moves=0;s.goal=1;
 };
 switch(s.type){
  case "timing":s.goal=4;s.max=7;s.limit=28;s.period=id==="coffee"?1.65:1.85;s.low=id==="coffee"?.73:.62;s.high=id==="coffee"?.90:.90;break;
  case "reaction":case "catch":s.goal=7;s.max=10;s.limit=24;s.duration=s.type==="catch"?1.65:1.5;s.lane=1;nextLane();break;
  case "sequence":s.goal=3;s.limit=55;nextSequence();break;
  case "order":s.goal=4;s.limit=50;nextOrder();break;
  case "sort":s.goal=3;s.limit=45;nextSort();break;
  case "classify":s.goal=8;s.max=10;s.limit=35;s.docs=shuffled(nums(docs.length),rng).slice(0,10);break;
  case "pairs":s.goal=6;s.limit=60;s.cards=shuffled([...nums(6),...nums(6)],rng);s.matched=[];s.flipped=[];s.hideAt=0;break;
  case "maze":s.limit=50;makeMaze();break;
  case "lights":s.limit=55;s.tiles=Array(9).fill(0);s.moves=0;s.scramble=shuffled(nums(9),rng).slice(0,3+choose(3));s.scramble.forEach(cross);if(!s.tiles.some(Boolean)){cross(4);s.scramble.push(4);}break;
  case "slide":s.limit=75;s.tiles=[1,2,3,4,5,6,7,8,0];s.moves=0;s.scramble=[];let blank=8,prev=-1;for(let j=0;j<14;j++){const options=nums(9).filter(i=>i!==prev&&adj(i,blank));const i=options[choose(options.length)];s.scramble.push(blank);[s.tiles[blank],s.tiles[i]]=[s.tiles[i],0];prev=blank;blank=i;}if(s.tiles.every((v,i)=>v===(i+1)%9)){const i=nums(9).find(i=>adj(i,blank));s.scramble.push(blank);[s.tiles[blank],s.tiles[i]]=[s.tiles[i],0];}break;
 }
 function completeLane(){if(s.type==="catch"&&s.lane===s.target)s.score++;if(s.type==="catch"&&s.lane===s.goose)s.errors++;s.attempts++;if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else nextLane();}
 function tick(dt){
  if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;
  s.time+=dt;
  if(s.time>=s.limit){finish(false);return;}
  if((s.type==="reaction"||s.type==="catch")&&s.time-s.roundStart>=s.duration)completeLane();
  if(s.type==="pairs"&&s.flipped.length===2&&s.hideAt&&s.time>=s.hideAt){s.flipped=[];s.hideAt=0;rev();}
 }
 function mistake(reset){s.errors++;if(s.errors>=3)finish(false);else if(reset)reset();else rev();}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v))return false;
  switch(s.type){
   case "timing":if(v!==0||s.time-s.last<.30)return false;s.last=s.time;s.attempts++;{const p=(s.time/s.period)%1;if(p>=s.low&&p<=s.high)s.score++;}if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else rev();break;
   case "reaction":if(v<0||v>2||s.answered||s.time-s.roundStart<.12)return false;s.answered=true;if(v===s.target&&s.time-s.roundStart<=1.15)s.score++;if(s.score>=s.goal)finish(true);else rev();break;
   case "catch":if(v<0||v>2)return false;s.lane=v;rev();break;
   case "sequence":if(s.time<s.revealUntil||v<0||v>=6)return false;if(v!==s.sequence[s.index]){mistake(nextSequence);break;}s.index++;if(s.index===s.sequence.length){s.score++;if(s.score===s.goal)finish(true);else nextSequence();}else rev();break;
   case "order":if(s.time<s.revealUntil||v<0||v>=6||s.selected.includes(v))return false;if(!s.order.includes(v)){mistake(nextOrder);break;}s.selected.push(v);if(s.selected.length===3){s.score++;if(s.score===s.goal)finish(true);else nextOrder();}else rev();break;
   case "sort":if(v<0||v>=5||s.sorted.includes(v))return false;{const left=nums(5).filter(i=>!s.sorted.includes(i));const best=left.reduce((a,b)=>s.books[a]<s.books[b]?a:b);if(v!==best){mistake(nextSort);break;}}s.sorted.push(v);if(s.sorted.length===5){s.score++;if(s.score===s.goal)finish(true);else nextSort();}else rev();break;
   case "classify":if(v<0||v>2)return false;if(v===docs[s.docs[s.attempts]][1])s.score++;s.attempts++;if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else rev();break;
   case "pairs":if(v<0||v>=12||s.matched.includes(v)||s.flipped.includes(v)||s.flipped.length===2)return false;s.flipped.push(v);if(s.flipped.length===2){s.attempts++;const [a,b]=s.flipped;if(s.cards[a]===s.cards[b]){s.matched.push(a,b);s.flipped=[];s.score++;if(s.score===6)finish(true);}else{s.hideAt=s.time+.75;}if(s.status==="playing"&&s.attempts>=14)finish(false);}rev();break;
   case "maze":{const n=7,x=s.pos%n,y=Math.floor(s.pos/n),d=[[0,-1],[1,0],[0,1],[-1,0]][v];if(!d)return false;const a=x+d[0],b=y+d[1],i=b*n+a;if(a<0||a>=n||b<0||b>=n||s.grid[i])return false;s.pos=i;s.moves++;if(i===s.exit){s.score=1;finish(true);}else rev();break;}
   case "lights":if(v<0||v>=9)return false;cross(v);s.moves++;if(!s.tiles.some(Boolean)){s.score=1;finish(true);}else if(s.moves>=14)finish(false);else rev();break;
   case "slide":{const blank=s.tiles.indexOf(0);if(v<0||v>=9||!adj(v,blank))return false;[s.tiles[blank],s.tiles[v]]=[s.tiles[v],0];s.moves++;if(s.tiles.every((n,i)=>n===(i+1)%9)){s.score=1;finish(true);}else if(s.moves>=70)finish(false);else rev();break;}
  }
  return true;
 }
 return {game:g,state:s,tick,action,abort:()=>finish(false)};
}
// First win per game, then up to two repeat rewards per simulated day; 30 repeat XP/day total.
function reward(ledger,id,day){
 const g=BY.get(id);if(!g||!Number.isSafeInteger(day)||day<0)return {xp:0,ledger};
 const prev=ledger&&typeof ledger==="object"?ledger:{};
 const d=Math.max(day,Number.isSafeInteger(prev.day)?prev.day:0);
 const l={day:d,repeatXP:d===prev.day?Math.max(0,Number(prev.repeatXP)||0):0,repeats:d===prev.day?{...prev.repeats}:{},clears:{...prev.clears}};
 const first=!l.clears[id];l.clears[id]=(Number(l.clears[id])||0)+1;
 let xp=0;if(first)xp=g.first;
 else if((l.repeats[id]||0)<2&&l.repeatXP+g.repeat<=30){xp=g.repeat;l.repeats[id]=(l.repeats[id]||0)+1;l.repeatXP+=xp;}
 return {xp,ledger:l,first};
}
root.KaistArcadeRules={games:G,byId:BY,clubs:CLUBS,clubById:CLUB_BY,labs:LABS,labById:LAB_BY,create,reward,symbols,foods,docs,adj};
})(typeof window==="undefined"?globalThis:window);
