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
 }
];
for(const c of CLUBS)for(const g of c.games)G.push({...g,club:c.id,room:"outdoor:"+c.site,site:c.site});
for(const c of CLUBS)c.checked="2026-12-04";
const CLUB_BY=new Map(CLUBS.map(c=>[c.id,c]));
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

function create(id,rng=Math.random){
 const g=BY.get(id);if(!g)throw Error("Unknown arcade game "+id);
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
root.KaistArcadeRules={games:G,byId:BY,clubs:CLUBS,clubById:CLUB_BY,create,reward,symbols,foods,docs,adj};
})(typeof window==="undefined"?globalThis:window);
