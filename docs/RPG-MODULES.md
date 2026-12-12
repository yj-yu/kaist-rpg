# RPG 놀이 모듈 목록

관악, 코리아월드 모듈을 KRPG API로 다시 만든 것과 새로 만든 놀이 모듈. 모두 새 파일, 저장은 각자 localStorage, `?이름=0`으로 끈다. 시험은 `tests/<이름>.js`. 고리와 규칙은 HANDOFF.md의 "퀘스트, NPC 묶음" 절을 본다.

## 사람과 관계
- `campus-specials.js` + `content/special-npcs.json` 특수 인물 32명(시간대 출몰, 친밀도, 부탁 종류 visit/quiz/fish/legend/photo/lost/askway/busk/lecture, 주간 작은 부탁, 엽서 `K.specials.gift`)
- `campus-chatter.js` 보행자 말 걸기(combat.js `person.chat` 멈춤)
- `campus-askway.js` 길 묻는 보행자(8방위 맞히기)
- `campus-bonds.js` + `content/bonds.json` 인맥(우정 점수 = 특수 인물 aff x4 + 선물, 나들이, 장면; 인물끼리 관계 69줄, 소개, 셋이 함께 장면, 라이벌 편들기; 이벤트 bondLevel)
- `campus-regulars.js` 단골 얼굴과 📱 동기 단톡방(보행자 번호별 지어낸 인물, pedTalk idx로 친숙도, chatter가 `K.regulars.line(idx)`를 먼저 물음, 밥 약속)
- `campus-meetups.js` 💬 서로 아는 특수 인물 둘이 둘 다 나와 있으면 가끔 한쪽이 다른 쪽 자리로 가서 이야기(실제 3분), 4m 안 E로 끼면 관계 이야기와 둘 다 우정 +3. specials follow 고리
- `campus-reconcile.js` 🕊️ 같은 라이벌 쌍의 다툼을 공평하게 두 번 풀면 화해: K.bonds.edges를 감싸 그 쌍을 친구로(원본 자료는 그대로), 둘 다 우정 +5
- `campus-reputation.js` 🏅 캠퍼스 평판: 우정 합/5 + 칭호x3 + 관계 활동x2로 6단계, 단계마다 XP와 혜택(K.bag.bonus에 합산: 요금, 가게, 선물 우정, XP). 기록 줄
- `campus-dropby.js` 👋 단짝 이상 특수 인물이 이틀에 한 번쯤 캠퍼스에서 25m 밖에 나타나 걸어와 인사(우정 +2), 다가오면 E로 특수 인물 창. specials follow 고리 사용
- `campus-books.js` 📚 도서관(E9, N10) 건물 카드에서 책 빌리기(24권, content/books.json 지연 로드, 기한 7일), 목표판 줄로 한 장씩 읽기(게임 40분, 도서관 근처면 XP 더), 반납하면 책 갈래 능력치. 책 좋아하는 인물과 이야기하면 우정 +4
- `campus-teamproj.js` 👥 강의동 건물 카드에서 아는 특수 인물 둘과 팀 프로젝트(한 주 하나): 도서관 자료 조사, 식당 중간 회의에서 조원 말썽 풀기(선택), 처음 강의동에서 발표. 답과 우정으로 A+~C, XP와 조원 우정
- `campus-busrally.js` 🏁 버스 창(transitHooks)에서 하루 한 번 대중교통 랠리: 그날 동네 셋을 버스, 도시철도로 찍고 KAIST로(메달 기준은 그날 최단 순서 버스 시간 +10, +35, +90분, 택시 타면 무효). XP와 교통비 환급
- `campus-myroom.js` 🛏️ 기숙사 건물 카드의 내 방: 칸 6개에 지갑으로 산 가구(선반은 책, 팀 프로젝트 A, 랠리 금, 칭호 5개로 열림), 벽지. 아늑함이 잘 때 XP 보너스, 하루 한 명 친구 초대(우정 +3~4). 이모지 방이라 그리기 호출 없음
- `campus-weekly.js` 📮 게임 한 주가 넘어가면 지난주 돌아보기(XP, 이번 주의 친구, 버스, 책, 팀 프로젝트, 랠리, 알바, 손님). 알림과 목표판 줄로만 알리고 열면 XP +20, 8주 보관
- `campus-studygroup.js` 📖 도서관 카드에서 친한 사람 한두 명과 스터디(하루 한 번, 게임 90분, 우정 +2씩, 지력). 다음 중간, 기말 시작 집중력 +10/+15(최대 +30, campus-exams가 take로 씀). 시험 사흘 전엔 절박한 대사
- `campus-tashu.js` 🚲 버스 창에 타슈(공영자전거) 칸: 지금 정류장에서 7km 안 동네로 transit.ride(id,{mode:"bike"}), 게임 요금 500원, 버스보다 느림(약 12km/h), 밤에도, 환승 없음. 체력, 새 길 XP
- `campus-allowance.js` 🏠 게임 14일마다 집에서 용돈 15,000원과 문자, 세 번에 한 번 택배(가방에 우유, 라면, 초콜릿). 처음 켠 날부터 셈
- `campus-escape.js` 🗝️ 학생회관 N12 카드의 방탈출 동아리 지하 미궁(하루 한 번 글 던전): 방 6개, 고른 길 능력치로 성공 확률, 실패하면 손전등 배터리 감소, 초콜릿 +20, 단짝 동행이면 힌트 한 번. ?escapeluck=1은 시험용 늘 성공
- `campus-endterm.js` 🎓 학기(28일)가 넘어가면 성적표(중간, 기말, 팀 프로젝트, 책, URP, 대중교통)와 종강 파티(그 학기 가장 친해진 세 사람 한마디, 우정 +3, XP 100). 알림과 목표판 줄만
- `campus-transitpoints.js` 🎟️ 대중교통 마일리지: 버스, 지하철 10점, 타슈 15점(busRide mode), 버스 창 칸에서 커피, 라면, 교통카드, 감사 편지(XP)로 바꿈
- `campus-graduate.js` 🎓 졸업 요건 여덟(전공 시험, 책, URP, 팀 프로젝트, 봉사, 절친 3, 시내 8곳, 메인 이야기 1부)을 E15 카드와 나의 기록에서 보고, 다 채우면 졸업식 장면과 갈 길 고르기(대학원, 취업, 창업, 여행), XP 1000. 이 게임의 엔딩, 뒤에도 계속 명예 표창 6개(봉사 30시간, 리그 우승, 사건 넷, 캡스톤, 전액 장학, 엘리 배웅)는 졸업 때 하나에 XP +100. 봉사 요건은 시내 봉사 10시간으로도 채움.
- `campus-catdex.js` 🐈 급식소 고양이(campus-cat-stations propAction cat)를 쓰다듬은 날을 급식소마다 세는 도감: 3일 별명, 6일 무릎냥 버릇, 10일 단짝냥(XP 50). 집사(catkeeper) 한마디와 우정
- `campus-baseball.js` ⚾ 경기 날(화~토 18~22시, 일 14~18시 게임 시각) 시내 대흥, 은행동 근처(260m)에서 목표판으로 야구 직관: 표 9,000원, 친구 한 명, 세 장면 응원 고르기로 승률 조금 오름. 팀은 지어낸 이름. ?baseballwin=1 시험용
- `campus-volunteer.js` 🤲 하루 한 곳 시내 봉사처(8곳, 날짜 해시)가 목표판에 뜸. 그 동네 260m 안에서 두 장면 고르기, 봉사 2~4시간, 게임 3시간 흐름, 담당자 대사는 방문 수로 바뀜, 친구 한 명(우정 +3), 10/30/60시간 인증서. ?volsite=coal 등으로 고정.
- `campus-sportsday.js` 🏅 토요일 10~17시(게임 시각) 동측 운동장(E17, 110m)에서 학과 리그 한 경기: 여섯 종목 중 셋(날짜 해시), 작전 고르기(기본+능력치+팀원 2명까지 x2+운) 대 상대(7+운+주차), 2선승. 라이벌 한결을 만났으면 상대 주장. 4승이면 트로피. ?sportsluck=1.
- `campus-hometown.js` 🚆 일요일 10~21시 고향 친구 도윤이 대전역(station-market)에 옴. 마중, 코스 셋 중 하나(캠퍼스 두 곳, 캠퍼스+엑스포, 유성+은행동) 도착 감지(캠퍼스 40m, 시내 260m, 들어설 때만), 대답으로 친밀도, 대전역 배웅. 재수 이야기 5회, 새내기 이야기 4회 더. 22시 넘으면 혼자 감. ?hometownday=1.
- `campus-secondhand.js` 🥕 휴대폰 '중고' 앱: 가방 물건(장착 장비 빼고)을 정가 50/70/90%로 올림, 1~3시간 뒤 연락, 정문 또는 시내 동네에서 5시간 안 직거래, 사는 사람 셋 중 하나와 대답 고르기, 매너 온도. 못 가면 물건 돌아오고 -1도. ?shnow=1.
- `campus-citycase.js` 🔍 시내 사건 수첩 4개(마스코트 탈, 빵 레시피, 고양이 방울, 시장 간판). 사건마다 단서 동네 셋(260m 안이면 목표판으로 조사), 용의자 셋 중 지목, 두 번째 기회. 레벨 3부터 목표판에 뜸(단서 동네에 가면 언제든).
- `campus-scholarship.js` 🏅 기말고사 뒤 그 학기 중간, 기말 평균으로 장학금(4.15 이상 5만, 3.5 이상 3만, 3.0 이상 1.5만 원, 지갑). 목표판 줄, 스터디 친구에게 한턱(5천 원, 우정 +3).
- `campus-mt.js` 🏕️ 학기마다 한 번 금, 토 15~21시 친구 둘~넷과 MT(회비 2만 원, 중구 남쪽 펜션 260m). 역할, 놀이, 밤 이야기(한 명), 대답 네 장면 뒤 다음 날 9시. 우정 +3, 밤 친구 +6, XP 150. ?mtday=1.
- `campus-langex.js` 🌍 핀란드 교환학생 엘리와 언어 교환 8번(이틀에 한 번 17~21시, N11 45m). 한국어 표현 뜻 고르기, 핀란드어 낱말 배우기, 끝나면 사흘 안 대전역 배웅(놓치면 잠잘 때 문자). ?langexany=1.
- `campus-major.js` 🎓 7일째나 레벨 3부터 전공 일곱(N1 전산, N7 기계, E6-2 물리, E6-4 화학, E6-3 생명, N25 산디, N7-2 항공) 중 하나. 전공 능력치 경험 +20%(K.statBonus(k), campus-skills gain이 읽음). 학과 건물 카드에서 하루 한 걸음 과제 5개, 캡스톤 XP 300. 학기마다 전과 한 번.
- `campus-happenings.js` ⚡ 캠퍼스 돌발 상황 8가지(소나기, 거위 떼, 학생증, 자전거 체인, 사진 부탁, 택배 기사님, 커피 시음, 정전). 실제 12분 뒤부터 8~15분마다(캠퍼스, 탈것 아님, 창 없음) 알림과 목표판 줄, 고르기로 XP, 능력치, 생활, 지갑, 가방. 게임 2시간 지나면 사라짐. 시험에 안 끼도록 첫 발생이 늦음. ?happen=0.
- `campus-train.js` 🚆 대전역(station-market 260m)에서 7~14시 기차 당일치기(공주 8천, 전주 1.5만, 부산 3만, 강릉 3.5만 원). 글 장면 셋, 엽서 넷 모으기, 저녁 8시 귀환, 친구 한 명(우정 +4). 다른 도시 지형은 없음. ?trainany=1.
- `campus-election.js` 🗳️ 레벨 4부터 학기 1~12일 학생회 출마(공약 셋). 표: pedTalk +1(하루 10), specialTalk +3/+5(사람마다 하루 한 번), 새 건물 카드 visit +2(하루 5). 토론회 학기 17~19일 공약과 맞는 대답 +15, 21일째 개표(상대 45+학기x10, 한결 만났으면 한결).
- `campus-ladder.js` 🍗 기숙사 카드에서 밤 21~02시 친구 둘~넷과 야식 사다리(SVG 사다리, 걸리면 18,000원), 모두 우정 +2, 배부름 +40. 밤마다 한 번.
- `campus-scrapbook.js` 📔 추억 앨범(휴대폰 앱): MT, 리그 승리, 도윤 배웅, 기차 여행, 엘리 배웅, 선거, 졸업, 봉사 인증서, 사건, 장학금, 전공, 절친, 메인 장, 야구 승리, 방탈출, 팀 A 같은 순간을 날짜와 한 장씩(최근 80). K.scrapbook.add(ic, ko, en)으로 다른 모듈도 남길 수 있음.
- `campus-goldenbell.js` 🔔 목요일 19~22시 대강당(E15 60m) 캠퍼스 골든벨: 강의 자료 문제 10개(열 때만 lectures.json 받음), 틀리면 탈락, 친한 친구 있으면 패자부활 한 번, 문제당 XP 15, 골든벨 XP 400. ?gbany=1.
- `campus-band.js` 🎸 레벨 3부터 친구 셋과 밴드(N12 카드). 합주는 하루 한 번 리듬 놀이 20초(D F J K, 화면 단추, canvas), 합 += 점수/10+2. 합주 3번 뒤 금요일 19~22시 N12 50m 공연 30초, (합+점수)/2로 반응 네 단계, XP 100~400, 앨범. ?bandany=1.
- `campus-dicecafe.js` 🎲 월평 동네 12~24시 보드게임 카페(6천 원, 친구 1~2명): 주사위 다섯, 네 라운드, 세 번 굴리기와 남기기, 족보 여섯 중 하나에 적기. 친구는 욕심내는 규칙. 1등 XP 40, 우정 +3(지면 +2). ?diceany=1.
- `campus-photobooth.js` 📷 둔산 동네 10~23시 네 컷 사진관(4천 원, 친구 1~3명): 컷마다 포즈 넷, 친구가 좋아하는 포즈(이름 해시)면 우정 +1. 가방에 네 컷 사진. ?boothany=1.
- `campus-bfftrip.js` 💛 절친(bondLevel 3)이 되면 그 친구와 하루 여행 제안. 좋아하는 선물로 동네가 정해지고(커피 유성 등), 9~21시 가면 도착 장면, 처음 만난 날 이야기(고민 상담 바라는 말투면 속마음), 사진. XP 100, 우정 +10, 사진 아이템. ?bffany=1.
- `campus-cityrace.js` 🏁 레벨 2+ 주 한 번쯤 캠퍼스에서 한결의 도전장: 시내 동네까지 누가 먼저. 게임 시각으로 재고, 한결은 버스(거리/300+5분 x1.2 + 4분). 택시도 되지만 한결이 투덜. 이기면 XP 50, rivalDuel race. ?racenow=1.
- `campus-cityhub.js` 🚏 휴대폰 '시내 놀거리' 앱: 노래방, 빵집, 빵집 알바, 보문산, 플리마켓, 야구, 국밥집, 옛 필름의 동네, 시간, 지금 열림, 오늘 함. 가까우면 열기, 아니면 버스 창.
- `campus-bakeryjob.js` 🧑‍🍳 은행동 달빛제과 평일 6~9시 아침 알바: 손님 다섯 주문(빵 2~4개)을 2.5초 보고 기억해 담기. 시급 1만 2천 원 + 다 맞히면 팁 3천 원. 다섯 번 뒤엔 일할 때마다 빵 하나. ?bjany=1.
- `campus-busdriver.js` 🚌 시내버스 두 번 탈 때마다 지어낸 오 기사님 이야기 한 장(다섯 장, 대답 둘). 넷째 장 뒤 pedTalk 셋으로 롤링페이퍼, 다음 버스가 마지막 운행. XP 150, 배지 아이템. ?drivernow=1.
- `campus-sickday.js` 🤒 열흘쯤마다 우정 2+ 친구가 감기 연락. 이틀 안에 기숙사 카드 병문안으로 가방 음식(요리, 빵, 편의점)이나 감기약. 속 편한 요리 +10, 매운 요리 +3. 다음 날 고맙다는 연락. ?sicknow=1.
- `campus-lastbus.js` 🌙 시내 동네에서 막차(23:30) 뒤 버스를 타려 하면(busMissed): 택시, 찜질방(9천 원, 5:30까지, 밤 이야기 다섯), 이사 간 친구 집(moving 마지막 dest가 이 동네면, 우정 +5), 동네 산책.
- `campus-invites.js` 📨 하루 한 번쯤 9~20시 우정 1+ 친구가 노래방, 빵집, 보문산(주말 오전), 탁구, 네 컷 사진, 보드게임 카페, 밤 타슈(19시 넘어 tashuRide) 중 하나를 같이 하자고 연락. 기한 안에 그 친구와 하면 우정 +4, XP 30. 못 가도 벌 없음. ?invitenow=1.
- `campus-film.js` 🎞️ 레벨 2+ 도룡 동네 9~18시 할머니의 현상 안 한 필름: 유성 사진관 현상(8천 원), 사진 석 장 단서로 찍은 곳 맞히기(오리연못, 대전역, 둔산), 그 자리에서 다시 찍기(onFrame 자동), 도룡으로 돌아가 앨범. XP 150, 옛 사진 아이템. ?filmany=1.
- `campus-bakery.js` 🥐 은행동 동네 8~20시 지어낸 빵집 달빛제과: 주말 40분, 평일 20분 줄. 줄 서며 친구와 이야기 셋(좋아하는 이야깃거리는 이름 해시, 맞히면 +2), 혼자면 앞사람 요령. 빵 다섯은 시각마다 다 팔림(딸기 시루 11시). 셋까지 사서 가방에, 친구에게 하나 나눔 +2. ?bakeryany=1.
- `campus-karaoke.js` 🎤 유성 동네 18~03시 코인 노래방: 친구 1~3명, 2만 원에 세 곡. 지어낸 네 장르 곡, 음표가 선에 닿을 때 스페이스. 곡마다 우정 +1, 친구가 좋아하는 장르(이름 해시)면 +2 더. 하루 한 방. ?karaokeany=1.
- `campus-hike.js` ⛰️ 중구 남쪽 동네(junggu-south)에서 5~15시 출발하는 보문산 산행(7시 전 출발이면 일출 장면, XP +20, 칭호). 체력(체력 능력치, 기운)과 해 지기 17시 안에 다섯 구간, 걸음 고르기와 구간 일. 정상 XP 60, 친구 우정 +3. 하루 한 번. ?hikeany=1.
- `campus-pingpong.js` 🏓 N3 카드에서 만난 인물(또는 한결)과 5점 탁구: 캔버스, 공이 초록 칸에 오면 스페이스/누르기, 가운데일수록 세게. 이기면 우정 +3(친구마다 하루 한 번), 한결이면 rivalDuel pong. ?pongluck=1.
- `campus-lostdog.js` 🐕 레벨 2+ 노은 첫 방문 때 시작: 잃어버린 강아지 콩이를 갈마동, 학원가(둔산), 도안 호수공원 이웃에게 물어 찾기. 장면 실패하면 다음 동네 후보 둘(틀리면 헛걸음). 호숫가에서 부르기 실패면 게임 한 시간 뒤. XP 120, 나물 반찬. ?dogluck=1.
- `campus-cupid.js` 💘 우정 2+ 친구가 서로 아는 인물(edges, 라이벌, 학생, 선배 관계 제외)을 좋아한다고 털어놓음(열흘쯤마다). 상대에게 말 걸어 취향(조용, 별, 단 것) 알아내고 장소 셋 중 고르기, 저녁 19~22시 그 장소(30m)에서 장면. 맞으면 커플(인물 반응), 아니면 50% + 매력. ?cupidnow=1.
- `campus-pot.js` 🌱 기숙사 카드 창가 화분: 씨앗 셋(해바라기 꽃다발 선물 +10/+14, 방울토마토 5, 바질 3), 하루 한 번 물, 여섯 번이면 수확, 이틀 넘게 안 주면 시듦. 기숙사 60m 안이면 목표판 줄로 바로.
- `campus-patrol.js` 🔦 밤 22~01시 정문 경비실(E1) 카드에서 순찰 알바: 그날 밤 건물 넷(빛기둥 메시 하나, 12m), 건물마다 사건(능력치 길 셋), 경비실로 돌아오면 20,000원 + 사건당 3,000원. 사감 조교 만났으면 +10%. 밤마다 한 번. ?patrolany=1 ?patrolluck=1.
- `campus-gukbap.js` 🍲 레벨 3+ 대전역 동네 첫 방문 때 시작하는 이야기: 학생 설문 5(pedTalk), N25 메뉴판(장면), 은행동 전단(장면), 주말 11~20시 친구 둘과 학생 할인 행사(장면). 성공 3+면 줄 서는 가게. 끝나면 대전역 동네에서 하루 한 번 공짜 국밥. ?gukbapluck=1 ?gukbapany=1.
- `campus-fleamarket.js` 🧺 일요일 11~17시 도안, 관저(260m) 플리마켓, 주마다 한 번, 자릿세 5,000원. 가방의 요리, 간식, 남는 기념품 넷까지, 값 셋(0.8/1/1.3배), 손님 다섯(먹을거리나 물건 선호), 확률 = 값 + 매력 단계 x8% + 선호 15% + 도우미 5%. ?fleaany=1 ?flealuck=1.
- `campus-advice.js` 💭 우정 2+ 친구가 3~4일마다 고민(12개)을 털어놓음(그날 안). 대답 셋(들어 주기, 방법 찾기, 웃겨 주기), 친구마다 바라는 대답이 이름 해시로 정해짐. 맞으면 우정 +5와 ⭐ 표시, 틀리면 +2. 이틀 뒤 그 뒤 이야기 토스트. ?advicenow=1.
- `campus-running.js` 🏃 N3 앞(60m)에서 6~22시 러닝 코스 셋(건물 앞 체크포인트, 빛기둥 메시 하나, 10m). 실제 시각 기록, 기준 직선 8m/s, 금 10.5m/s, 탈것은 무효. 화, 목 19~21시 크루(친구 둘, 기준 안이면 우정 +2).
- `campus-housewarm.js` 🏠 이사 도와준 친구가 3~4일 뒤 집들이 초대(그날 18~22시, 새 동네 260m). 선물(직접 만든 요리, 휴지, 세제, 화분), 이어진 친구 둘이 손님, 놀이 장면 하나. 집주인 우정 +6~8, 손님 +1~3. ?hwluck=1.
- `campus-moving.js` 📦 우정 2+ 친구가 8~12일마다 시내 원룸 이사 부탁(그날, 다음 날 8~20시). 기숙사 앞 짐 싸기(장면), 버스로 새 동네(260m) 가서 짐 풀기(장면), 짜장면, 우정 +5~10, 이사 떡. ?movenow=1 ?moveluck=1.
- `campus-hackathon.js` 💻 토요일 9~13시 N1 카드에서 레벨 3+, 친구 둘과 24시간 해커톤(주제 셋 중 하나). 고비 다섯마다 능력치 붙은 길 셋, 확률 = 45% + 능력치 단계 x10% + 팀원 우정 x3%. 점수로 대상(10만), 최우수(5만), 우수(2만), 참가상. ?hackluck=1 ?hackany=1.
- `campus-cooking.js` 🍳 기숙사 카드(7~24시) 공용 주방: 재료 11가지 사서(화분 토마토, 바질도) 두세 가지 조합, 요리 16가지(틀리면 정체불명 요리), 바늘 막대 불 조절로 ★1~3. 요리는 가방에 들어가 먹으면 체력, 배부름. 하루 한 번 친구와 나눠 먹기(우정 +3~6), 친구가 못 찾은 조합 귀띔.
- `campus-surprise.js` 🎉 친한 친구(우정 2+) 생일 전날, 당일에 깜짝 파티 준비: 케이크 15,000원, 도울 친구 둘, 장소 셋(오리연못, 장영실상 잔디, N12). 생일 18~22시 장소에서 파티, 그날 미리 말 걸면 들킬 뻔. 친구마다 학기 한 번, 생일 축하(birthdays.wish)도 같이.
- `campus-cityask.js` 🧳 시내에 내리면 가끔(34%) 여행자가 명소(한빛탑, 소제동, 동춘당 등 13곳, 동네 이름에 답이 안 보이는 곳) 가는 동네를 물음: 목표판 줄로 열고 세 동네 중 고르기, 맞으면 XP 20. ?cityask=1 시험용
- `campus-urp.js` 🔬 학부연구생: 인공위성연구센터 E13, 풍동실험실 W10, 기초실험연구동 N5 카드에서 지원(사수: 위성 관제 인턴, 풍동 연구원, 7년차). 하루 한 번 출근(게임 120분) 상황 골라 능력치 단계만큼 성과, 8번 뒤 포스터 발표(우수상, 장려상, 참가)
- `campus-remarks.js` 💭 K.remarkHooks(campus-specials.js 한마디 고리)로 팀 프로젝트 조원, 스터디 친구, 방 손님, 이번 주의 친구, 랠리 금메달, URP 사수, 방탈출 동행을 인물이 알아보고 말함(게임 10일 안 일만)
- `campus-courier.js` 📦 우체국(가게 post_office) 창에서 시내 배달 알바: 대전 동네로 게임 150분 안에(하차 지점 90m), 삯 5,000원+거리, 늦으면 절반. 하루 3건
- `campus-giftback.js` 🎁 단짝 이상 인물이 이야기할 때 가끔(25%, 절친 40%, 하루 한 번) 가방에 소모품을 넣어 줌. 내가 선물했으면 다음 만남에 꼭 답례
- `campus-sos.js` 🆘 친한 인물이 나흘에 한 번쯤 시내 동네에서 SOS(사정 6가지), 게임 3시간 안에 하차 지점 90m 안에 가면 도움(우정 +10, XP 80, 쓴 돈은 다음 날 갚음). 시내 자료가 이미 받아졌을 때만
- `campus-friendweb.js` 🫂 친구 모임에서 처음 만난 둘이 가까워짐: 둘 중 하나와 이야기할 때(하루 한 번) 다른 사람 이야기, 3번이면 친구가 됐다는 소식과 둘 다 우정 +5. 인맥 창에 이어 준 쌍
- `campus-cards.js` 🃏 친한 사이 특수 인물마다 카드(속성 🧠💪🎨 상성 +3, 힘 3~6 + 우정 단계x2). 휴대폰 카드첩, 특수 인물 창에서 하루 한 번 3장 대결
- `campus-errandnotes.js` ✉️ 친한 특수 인물이 하루 한 번 40%로 다른 인물에게 쪽지 심부름(관계 종류별 쪽지와 답장), 받는 사람과 이야기하면 전달, 둘 다 우정 +3. KRPG.noteErrand (campus-notes.js의 K.notes는 멀티플레이 쪽지라 다른 것)
- `campus-gathering.js` 🍻 휴대폰 모임 앱: 친한 사이 2~4명과 오늘 18~22시 학생식당, 학생회관, 태울관 앞 모임(25m 안이면 열림). 아는 둘은 bonds edges 이야기, 모르는 둘은 첫 인사. 모두 우정 +6, 사흘에 한 번
- `campus-mentee.js` 🐣 새내기 하람(특수 인물 freshman) 부탁을 끝내면 게임 하루 한 번 고민 상담(특수 인물 창 줄), 답마다 공부/사람/쉼으로 자라 8번 뒤 끝 셋 중 하나
- `campus-escort.js` 🚶 친구(우정 1단계 이상) 특수 인물과 같이 걷기: 특수 인물 창 단추, 6분 동안 뒤따라 걸으며 건물 앞 한마디, 100m마다 우정 +1(최대 10), 버스 같이 타면 +2. 하루 한 번. campus-specials.js `follow(id,on)` 사용
- `campus-taxitalk.js` 🚕 1.5km 넘게 택시 타면 열에 넷꼴 기사님의 대전 이야기(10개), 맞장구치면 한마디 더와 XP 15
- `campus-cityfest.js` 🎪 게임 주마다 대전 동네 하나가 주말 11~20시 작은 축제(지어낸 행사 12개 순환). 하차 지점 90m 안 E로 체험 하나, XP, 동네 도장
- `campus-mybirthday.js` 🎂 휴대폰에서 게임 달력 생일을 정하면 그날 친한 친구들(최대 8)과 룸메이트가 💌 문자로 축하, 가방에 생일 케이크
- `campus-townvisits.js` + `content/townvisits.json` 🏘️ 마음 3 이상 대전 이웃이 사흘에 한 번꼴 10~18시 정문 정류장 옆에 놀러 옴, E로 맞이하면 선물, 마음 +1
- `campus-friendstories.js` + `content/friendstories.json` 💛 특수 인물과 절친(인맥 3단계)이 되면 속 이야기 장면과 기념품, XP 150(32명, 지연 로드)
- `campus-spats.js` + `content/spats.json` ⚔️ 라이벌 다섯 쌍이 게임 주마다 한 번 다툼. 두 사람 specialTalk로 양쪽 이야기, 해결책 셋(공평 둘 다 +8, 편들기 +12/-4)
- `campus-townfolk2.js` + `content/townfolk2.json` 🏘️ 이웃 2막: 부탁 해결, 마음 4 이상 이웃이 속 이야기와 함께 캠퍼스 특수 인물 소개를 부탁(specialTalk로 승낙, 다시 가면 만남 장면, 우정 +15)
- `campus-planner.js` 📅 앞으로 게임 7일 일정(동아리 모임, 시험, 생일, 장날, 주말 시내, 약속, 학기 끝), 휴대폰 앱과 아침 7시 토스트
- `campus-roommate.js` + `content/roommate.json` 🛏️ 룸메이트 서하. 기숙사에서 자면(sleep) 하루 한 번 밤 장면(답에 따라 신뢰), 신뢰 12/25/45/70/100에서 이야기 다섯 장(사진, 강의, 알바, 둔산행 버스)
- `campus-clubs.js` + `content/clubs.json` 🎪 동아리 6개 중 둘까지. 요일, 시각에 동방 30m 안 E로 주간 모임(+12), 그 동아리 활동 이벤트 +3, 등급 신입/정회원/임원/회장, 정회원부터 학기에 한 번 대전 동네 MT(busRide to)
- `campus-exams.js` 📝 시험 기간 보스전. 학기(28일) 13, 14일째 중간고사, 26, 27일째 기말고사, 그 밖엔 하루 한 번 모의고사. 강의 건물 카드 단추, 문제는 lectures.json. 지력=피해, 체력=집중력 손실 감소, 감성=크게 맞힘, 커피와 친구 노트. 학점 XP, 평점
- `campus-texts.js` + `content/texts.json` 💌 만난 특수 인물이 게임 150분마다 가끔 문자(일상 18, 부탁 6). 답장에 따라 우정 +6/+3/+1, 부탁은 해당 활동 한 번 하면 +12, XP 40. 휴대폰 💌 앱, 목표판 안 읽은 문자
- `campus-weekend.js` + `content/weekend.json` 🌤️ 주말(게임 토, 일)엔 만난 특수 인물 넷이 대전 동네 하차 지점 길가에 나와 있음(동네 이웃 반대편), 말 걸면 하루 한 번 우정 +8
- `campus-birthdays.js` 🎂 특수 인물 생일(게임 28일 중 하루, 당일 선물이면 우정 +20 더, 목표판 알림)
- `campus-rival.js` 😼 라이벌 동기 한결(레벨 2부터 하루 한 번 건물 들를 때 나타남, 달리기와 방향 퀴즈 대결, 5판 3승이면 친구; 이벤트 rivalDuel)
- `campus-townfolk.js` + `content/townfolk.json` 🏘️ 대전 동네 이웃 열둘(하차 지점 길가에 한 명씩, 첫 만남에 캠퍼스 부탁, 해결하고 돌아가면 마음과 XP, 하루 수다; 가까운 한 명만 모형을 만든다)
- `campus-hangouts.js` 📅 약속 잡기(단짝 특수 인물과 30분 뒤 동네에서 만나기, 버스로 도착하면 우정 +15, 늦으면 -5, `K.bonds.likes`로 장소 고름)

## 이야기와 퀘스트
- `campus-daily.js` 오늘의 챌린지
- `campus-cluehunt.js` 주간 보물찾기
- `campus-role.js` 역할 고르기와 역할별 이야기
- `campus-firststeps.js` 첫걸음 안내(세 단계: 첫걸음, 두 번째 걸음, 대학 생활)
- `campus-legends.js` + `content/legends.json` 캠퍼스 괴담 24개(건물 둘레 40m, 시각 조건)
- `campus-lostfound.js` 하루 분실물 셋(줍고 주인 건물에 돌려주기)
- `campus-mystery.js` 이번 주 캠퍼스 사건(특수 인물 대화로 단서 셋, `K.specials.info`)
- `campus-sitcom.js` 길에서 마주치는 시트콤 20편
- `campus-rally.js` 스탬프 랠리 코스 다섯(visit 이벤트로 도장, 시간 기록)
- `campus-outings.js` + `content/outings.json` 나들이 이야기 23개(특수 인물 부탁으로 버스 타고 동네 다녀오기, 걸음 go/home/talk/visit, 이벤트 outingDone, bond)
- `campus-mainstory.js` + `content/mainstory.json` 🌟 메인 이야기 "학기를 건너온 편지"(레벨로 여는 열두 장, 2부 "답장"은 레벨 7부터 노은, 관평, 도안, 대전역과 문자, 시험, 동아리 모임 걸음, 캠퍼스와 시내, 걸음 talk/visit/go/home/ev, 이벤트 storyChapter)
- `campus-board.js` 📋 의뢰 게시판(날마다 의뢰 넷, 배달, 심부름, 사진, 마중; 이벤트 boardDone)

## 놀거리
- `campus-festival.js` 실제 날짜 축제 달력
- `campus-stargaze.js` 노천극장 별보기
- `campus-fishing.js` 연못 낚시(E, 도감)
- `campus-photocontest.js` 주간 사진 공모전(카메라 화면 채점)
- `campus-bingo.js` 주간 빙고(놀거리 이벤트 3x3)
- `campus-quirks.js` 딴짓 도감(숨은 행동 기록 18가지)
- `campus-radio.js` 캠퍼스 라디오(시간대 자막, 사연)
- `campus-lectures.js` + `content/lectures.json` 강의 듣기(과목 건물 카드 단추, 지연 로드)
- `campus-busker.js` 명당 버스킹(박자 놀이, 보행자 관객)
- `campus-worldev.js` 월드 이벤트(실제 시각 :10 :40)
- `campus-chosung.js` 건물 초성 퀴즈
- `campus-gigs.js` 캠퍼스 알바 넷(배식, 서가 정리, 과외, 배달; 번 돈은 기록, 보상 XP, 이벤트 gig)
- `campus-labgames.js` 연구실 놀이 다섯(연구동 카드, 도장 3 석사 5 박사, 이벤트 labGame)

## 시내와 이동
- `campus-transit.js` 시내버스(캠퍼스 정류장에서 destinations.json 동네 12곳으로, `K.daejeon.prepare` 뒤 내려 줌, 30분 무료 환승, 이벤트 busRide, 시험은 ?busfast)
- `campus-subway.js` 🚇 도시철도 1호선(역 있는 동네 여섯 사이, `K.transitHooks`로 버스 창에 칸, `K.transit.ride(id, {mode:"subway"})`)
- `campus-busarrive.js` 탈 때 시내버스가 정류장에 들어오고 내린 뒤 떠남(OLEV 모형을 초록으로 칠해 재사용)
- `campus-busscenes.js` 🚌 버스에서 생긴 일 12장면(버스에서 내릴 때 10번에 4번, 능력치 🎲 판정 선택지, ?busfast면 안 뜸, ?busscene=1 늘 뜸)
- `campus-trips.js` 🧳 수단별 이동 거리와 🎟️ 교통 패스(버스, 지하철, 택시, 자전거, 운전, OLEV 셔틀 중 다섯)
- `campus-search.js` 🔎 장소 검색(/ 또는 Ctrl+K, 건물, 가게, 정류장, 동네, 전망, 만난 인물; 한글 초성; 먼 곳은 🚕)
- `campus-markets.js` 🧺 유성 장날(4, 9일 8~18시)과 🏮 원도심 야시장(게임 속 금토 18~23시), 천막, 흥정(매력 단계), 가방에 넣음(`K.bag.add`)
- `campus-tours.js` 🎫 시티 투어 코스 다섯과 🍲 맛 지도(동네마다 지어낸 메뉴 하나, 하차 지점 150m 안 E; 투어 정류장은 동네 id나 view:전망 id)
- `campus-views.js` 🏔️ 전망 명소 도장(대전 산과 전망대 8곳 + 캠퍼스 꼭대기, 산은 둘레 지형 최고점을 정상으로, 정상에서 카메라를 270도 돌리면 도장; 택시 목적지에도 들어감)
- `campus-taxi.js` 🚕 택시(승강장 E나 📱 앱, 캠퍼스 건물과 동네 12곳, 예시 요금; 운전 중엔 콜 받아 손님 태우는 알바, 이벤트 taxiRide/taxiJob, 동네 도착 땐 busRide mode taxi도 냄)
- `campus-bikeride.js` 🚲 공공자전거 빌려 타기(대여소 E, K.speedMul 1.6, 60분 1,000원 뒤 30분 500원, 버스나 차 타면 자동 반납)

## 생활과 성장
- `campus-minimarks.js` 미니맵 표시
- `campus-news.js` 오늘의 소식
- `campus-journal.js` 나의 KAIST 기록(진행 모아 보기)
- `campus-semester.js` 학기 도장판(게임 28일, 이벤트 점수, 칭호)
- `campus-titles.js` 칭호 도감(`K.rpg.titleOf`를 감싸 HUD에 단다)
- `campus-wallet.js` 지갑(`K.wallet`, 용돈 3만 원 + 알바 - 쓴 돈)
- `campus-bag.js` 가방과 가게(먹을 것 회복과 XP 버프, 장비 칸 셋 `K.bag.bonus(xp|gig|bond|fare)`, 식당 카드 매점, 동네 기념품 12종; K.rpg.addXP를 감싼다)
- `campus-skills.js` 능력치 넷(이벤트로 자람)과 스킬 12개(레벨업 포인트, `K.skills.bonus`를 `K.bag.bonus`가 더함)
- `campus-phone.js` 📱 휴대폰(I 키, 위젯과 앱 칸, 앱은 기능 API가 있을 때만)
- `campus-life.js` 🙂 나의 생활(욕구 다섯이 게임 시각으로 줄고 이벤트로 참, 기분이 XP ±10%로 K.rpg.addXP를 감쌈, 기숙사 E로 잠, 자동 일기, HUD #stat 아래 기분 줄; ?life=0 끄기)
- `campus-shops.js` 🏪 걸어 들어가는 동네 가게(campus.json OSM 점의 편의점, 카페, 빵집, 약국, 식당, 미용실, 빨래방, 복사집, 우체국, ATM 앞에서 E, 게임 시각 영업시간, 가방 품목 넷 추가; koreaworld city-interact 참고)
- `campus-pwa.js` + `sw.js` 홈 화면 앱(네트워크 먼저)
## 뒤에 더한 이벤트
gig, labGame, wallet, busRide {from,to,first,mode: bus|subway|bike|taxi}, volunteer {id,hours,mate,total}, sportsDay {win,wins,mates,events}, sportsTrophy, hometownVisit {n,close,done}, secondhand {item,price,temp}, secondhandMiss, cityCaseClue {case,place}, cityCase {case,first}, scholarship {sem,amt,avg}, scholarTreat {id}, mt {sem,ids,talk}, langEx {n,ok,word}, langExBye {close,missed}, majorPick {id}, majorStep {id,n}, majorDone {id}, happening {id,i}, trainTrip {city,mate,first}, electionRun {sem}, electionDebate {ok}, election {win,votes,foe}, ladder {ids,loser}, goldenBell {score,bell}, bandForm {ids}, bandPractice {score}, bandGig {score,tier}, surpriseParty {id,helpers,caught}, cook {dish,q,first}, hackStep {i,ok,k}, movingAsk {id,dest}, housewarm {id,gift,guests,ok}, runDone {course,ms,medal,crew,pb}, advice {id,style,ok}, fleaMarket {sold,earned,mate}, gukbapStep {step,ok}, gukbapDone {score,mates}, gukbapMeal, patrolCase {id,ok}, patrol {ok,pay}, plantWater {kind,stage}, plantHarvest {kind}, plantGift {id,liked}, cupid {a,b,ok}, lostDogStep {step,ok}, lostDogFound {tries}, diceCafe {win,score,foes,ids,yacht}, photoBooth {ids,hits,best}, bffTrip {id,place,deep}, cityRace {to,win,mine,his,taxi}, bakeryJob {right,pay,shifts}, busDriver {ch,pick}, busDriverDone {warm}, sickAsk {id}, sickVisit {id,item,n}, lastBus {how,place,id}, invite {id,kind}, inviteDone {id,kind}, filmStep {step,i}, filmDone {mate}, bakery {mate,wait,bought,cake}, karaoke {song,score,ids,fave}, hike {ok,mate,min,why}, pingpong {id,win,me,foe}, moving {id,dest,ok}, hackathon {theme,score,rank,mates}, cookShare {id,dish,q}, volunteerCert {hours}, outingStep, outingDone, bond {id,n}, bondLevel, bondGift, bondScene, bagUse, souvenir, regularMeal, statUp, skillLearn, boardDone, storyChapter, hangout, townfolk {step}, textReply {id,w}, exam {kind,grade}, friendStory {id}, townVisit {id}, myBirthday {friends}, cityFest {id,pick}, taxiTalk {i}, escort {id,m}, mentee {n,pick}, gathering {ids,place,pairs}, noteDelivered {from,to}, cardNew {id}, cardDuel {id,win}, friendWeb {a,b}, sos {id,to}, sosDone {id,to}, giftBack {id,item}, courierDone {to,pay,late}, bookBorrow {id}, bookChapter {id,ch,lib}, bookRead {id,k,late,first}, bookTalk {id,fan}, teamStart {mates}, teamStep {st,pick}, teamProject {grade,mates,pts}, busRallyStart {ids}, busRallyStop {id,n}, busRally {min,medal}, roomBuy {id,slot}, roomVisit {id,cozy}, weeklyRecap {wk}, studyGroup {ids,bonus}, urpJoin {lab}, urpShift {lab,n,pts}, urpPoster {lab,award}, tashuRide {to,km}, allowance {won,box}, escapeRoom {room,ok}, escapeDone {clues,out,mate}, endTerm {sem,friends}, transitPoints {n,total}, transitRedeem {id}, graduate {path}, catPet {i,n}, catLevel {i,lv}, baseball {win,mate,cheer}, cityAsk {id,ok}, dropBy {id}, repTier {tier}, reconcile {a,b}, meetupJoin {a,b}, menteeEnd {end}, spatResolved {a,b,how}, townfolkIntro {id,who}, roommateNight {w}, roommateChapter {ch}, clubJoin, clubMeet, clubRank {id,rank}, clubMT, examStart, textHelp {id,need}, busScene, rivalDuel {kind,win}, rivalFriend, birthdayWish, shopVisit, shopAction {kind,act}, bikeRide {m,min,fee}, sleep, moodChange, phoneApp, taxiRide, taxiJob, viewStamp, foodStamp, tourStop, tourDone, marketBuy, searchGo, passStamp, passDone, weekendMeet.
새 활동은 이벤트를 내고 `campus-semester.js` KINDS 한 줄, `campus-titles.js` 칭호, `campus-journal.js` rows() 한 줄(변수 이름이 겹치면 기록 창 전체가 깨진다), 필요하면 `campus-skills.js` 능력치 표에 더한다.
