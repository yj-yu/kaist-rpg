/* campus-titles.js: 칭호 도감. 관악 RPG titles.js처럼 하던 일을 세어 재미있는 칭호를 주고, 하나를 골라 HUD 칭호 자리에 단다.
   - 다른 모듈을 고치지 않고 이벤트만 듣는다(fishCatch, legend, askWay, lostReturn, busk, lecture, sitcomEnd, radioRead, mysterySolved, worldEvent, photoContest, stargaze, quirk, pedTalk, specialTalk, bingoLine, dailyComplete, fishMiss, levelup).
   - 칭호 34개, 등급 넷(흔함, 보통, 드묾, 전설) + 숨은 칭호 6개(조건 안 보임). 학기 도장판 칭호도 도감에 같이 보인다.
   - 고른 칭호는 K.rpg.titleOf를 감싸서 HUD와 내 정보에 보인다(레벨업 알림은 그대로 레벨 칭호).
   저장 localStorage "kaist.titles.v1" {c:{카운터}, got:{id:시각}, eq}
   API: KRPG.titles = {open, list(), equip(id|null), count(key), state}  끄기: ?titles=0 */
(function () {
  "use strict";
  if (/[?&]titles=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.titles.v1";
  const TIER = { c: { n: ["흔함", "Common"], col: "#9fb3c8" }, u: { n: ["보통", "Uncommon"], col: "#7bd88f" }, r: { n: ["드묾", "Rare"], col: "#6fb3d1" }, l: { n: ["전설", "Legendary"], col: "#f6c453" } };
  // [id, 등급, 이름, 조건 설명, 카운터, 목표, 숨김]
  const T = [
    ["hello", "c", ["인사성 밝은 새내기", "Friendly Freshman"], ["보행자와 10번 이야기", "Chat with passersby 10 times"], "talk", 10],
    ["social", "u", ["캠퍼스 마당발", "Campus Socialite"], ["보행자와 50번 이야기", "Chat with passersby 50 times"], "talk", 50],
    ["people", "u", ["인물 도감 애독자", "People Watcher"], ["특수 인물과 30번 대화", "Talk with special people 30 times"], "special", 30],
    ["angler1", "c", ["연못의 단골", "Pond Regular"], ["물고기 10마리", "Catch 10 fish"], "fish", 10],
    ["angler2", "r", ["오리연못 낚시왕", "Duck Pond Angler King"], ["물고기 50마리", "Catch 50 fish"], "fish", 50],
    ["ghost1", "c", ["괴담 수집가", "Legend Collector"], ["괴담 5개 확인", "Check 5 legends"], "legend", 5],
    ["ghost2", "r", ["심야 괴담 전문가", "Late-Night Legend Expert"], ["괴담 15번 확인", "Check legends 15 times"], "legend", 15],
    ["guide1", "c", ["길 잘 알려 주는 사람", "Good Direction Giver"], ["길 안내 5번 맞힘", "Give 5 correct directions"], "askway", 5],
    ["guide2", "u", ["걸어 다니는 안내도", "Walking Campus Map"], ["길 안내 25번 맞힘", "Give 25 correct directions"], "askway", 25],
    ["lost1", "c", ["주운 건 돌려주는 사람", "Finder Returner"], ["분실물 3개 돌려주기", "Return 3 lost items"], "lost", 3],
    ["lost2", "u", ["분실물 센터 명예 직원", "Honorary Lost-and-Found Staff"], ["분실물 15개 돌려주기", "Return 15 lost items"], "lost", 15],
    ["busk1", "c", ["길거리 음악가", "Street Musician"], ["버스킹 3번", "Busk 3 times"], "busk", 3],
    ["busk2", "r", ["노천극장의 스타", "Star of the Amphitheater"], ["관객 8명 넘게 모으기", "Draw a crowd of 8+"], "crowd8", 1],
    ["lec1", "c", ["맨 앞줄 학생", "Front-Row Student"], ["강의 10번 듣기", "Attend 10 lectures"], "lecture", 10],
    ["lec2", "u", ["질문 많은 학생", "Curious Student"], ["강의 확인 문제 30번 맞힘", "Get 30 lecture questions right"], "lectureOk", 30],
    ["lec3", "r", ["과목 수료생", "Course Graduate"], ["한 과목 8강 다 듣기", "Finish all 8 lectures of a course"], "grad", 1],
    ["sit1", "c", ["시트콤 애청자", "Sitcom Fan"], ["시트콤 결말 10개", "Find 10 sitcom endings"], "sitcom", 10],
    ["sit2", "r", ["시트콤 결말 수집가", "Sitcom Ending Collector"], ["시트콤 결말 25개", "Find 25 sitcom endings"], "sitcom", 25],
    ["radio", "u", ["사연 단골", "Radio Regular"], ["라디오 사연 3통 읽힘", "Get 3 radio letters read"], "radio", 3],
    ["detect1", "u", ["초보 탐정", "Rookie Detective"], ["캠퍼스 사건 1번 해결", "Solve a campus case"], "mystery", 1],
    ["detect2", "l", ["캠퍼스 명탐정", "Campus Sleuth"], ["캠퍼스 사건 6번 해결", "Solve 6 campus cases"], "mystery", 6],
    ["signup", "r", ["수강신청 금손", "Registration Ace"], ["수강신청 대란 50점 넘기", "Score 50+ in the registration rush"], "signup50", 1],
    ["wev", "u", ["이벤트 개근", "Event Regular"], ["월드 이벤트 5번 참여", "Join 5 world events"], "wev", 5],
    ["photo", "r", ["인생샷 장인", "Shot of a Lifetime"], ["사진 공모전 90점 넘기", "Score 90+ in the photo contest"], "photo90", 1],
    ["star", "u", ["밤하늘 관찰자", "Night Sky Watcher"], ["별보기 5번", "Stargaze 5 times"], "star", 5],
    ["bingo", "u", ["빙고 장인", "Bingo Artisan"], ["빙고 3줄", "Complete 3 bingo lines"], "bingo", 3],
    ["daily", "r", ["오늘의 KAIST 개근상", "Perfect Attendance"], ["오늘의 KAIST 7번 완료", "Finish Today's KAIST 7 times"], "daily", 7],
    ["rally1", "u", ["도장 수집가", "Stamp Collector"], ["스탬프 랠리 코스 3개 완주", "Finish 3 stamp rally courses"], "rally", 3],
    ["rally2", "l", ["캠퍼스 완주자", "Campus Finisher"], ["스탬프 랠리 코스 5개 모두 완주", "Finish all 5 stamp rally courses"], "rallyAll", 5],
    ["gig1", "c", ["성실한 근로 학생", "Diligent Worker"], ["알바 10번", "Work 10 shifts"], "gig", 10],
    ["gig2", "r", ["통장 두둑", "Fat Wallet"], ["알바로 30만 원 모으기", "Earn 300,000 won from jobs"], "gigWon", 300000],
    ["labMs", "r", ["게임 속 석사", "In-game Master's"], ["연구실 놀이 도장 3개", "Earn 3 lab game stamps"], "labStamp", 3],
    ["labPhd", "l", ["게임 속 박사", "In-game PhD"], ["연구실 놀이 도장 5개", "Earn all 5 lab game stamps"], "labStamp", 5],
    ["bus1", "u", ["버스 타는 카이스트인", "Bus Rider"], ["대전 동네 5곳 가 보기", "Visit 5 Daejeon neighborhoods"], "busTown", 5],
    ["bus2", "l", ["대전 토박이", "Daejeon Local"], ["대전 동네 12곳 모두 가 보기", "Visit all 12 Daejeon neighborhoods"], "busTown", 12],
    ["out1", "u", ["부탁 잘 들어주는 후배", "Reliable Junior"], ["나들이 이야기 3개", "Finish 3 outing stories"], "outing", 3],
    ["out2", "l", ["대전 이야기꾼", "Daejeon Storyteller"], ["나들이 이야기 16개 모두", "Finish all 16 outing stories"], "outing", 16],
    ["bond1", "u", ["친구 부자", "Friend Magnet"], ["친한 사이 5명", "Make 5 friends"], "friends", 5],
    ["bond2", "l", ["캠퍼스의 절친", "Everyone's Best Friend"], ["절친 3명", "Have 3 best friends"], "bestf", 3],
    ["bond3", "r", ["인맥 지도 제작자", "Network Cartographer"], ["관계 15줄 알아내기", "Discover 15 relations"], "relKnown", 15],
    ["souv1", "u", ["기념품 수집가", "Souvenir Collector"], ["대전 기념품 6종", "Collect 6 Daejeon souvenirs"], "souv", 6],
    ["souv2", "l", ["대전 기념품 도감 완성", "Daejeon Souvenir Master"], ["대전 기념품 12종 모두", "Collect all 12 Daejeon souvenirs"], "souv", 12],
    ["gear", "c", ["장비 갖춘 카이스트인", "Fully Equipped"], ["장비 칸 셋 모두 채우기", "Fill all three gear slots"], "gearFull", 1],
    ["reg1", "u", ["단톡방 인기인", "Group Chat Star"], ["단골 친구 5명", "Have 5 regular friends"], "regFriends", 5],
    ["reg2", "r", ["밥 약속 장인", "Meal Plan Master"], ["친구와 밥 5번", "Eat with friends 5 times"], "meals", 5],
    ["skill1", "u", ["다재다능", "Jack of All Trades"], ["능력치 넷 모두 3단계", "Reach level 3 in all four stats"], "allStat3", 1],
    ["skill2", "l", ["스킬 트리 완성", "Skill Tree Complete"], ["스킬 12개 모두 배우기", "Learn all 12 skills"], "skills", 12],
    ["board1", "u", ["해결사", "Fixer"], ["의뢰 10건 해결", "Complete 10 requests"], "board", 10],
    ["story", "l", ["편지의 끝을 찾은 사람", "The One Who Found the Last Letter"], ["메인 이야기 여섯 장 모두", "Finish all six main story chapters"], "story", 6],
    ["story2", "l", ["답장을 이어 준 사람", "The One Who Carried the Reply"], ["메인 이야기 2부까지 열두 장 모두", "Finish all twelve main story chapters"], "story", 12],
    ["story3", "l", ["다음 편지를 건넨 사람", "The One Who Passed On the Letter"], ["메인 이야기 3부까지 열여덟 장 모두", "Finish all eighteen main story chapters"], "story", 18],
    ["story4", "l", ["도시에 편지를 남긴 사람", "The One Who Left a Letter to the City"], ["메인 이야기 4부까지 스물네 장 모두", "Finish all twenty-four main story chapters"], "story", 24],
    ["story5", "l", ["도시와 편지를 주고받은 사람", "The One Who Wrote Back and Forth with the City"], ["메인 이야기 5부까지 서른 장 모두", "Finish all thirty main story chapters"], "story", 30],
    ["story6", "l", ["다음 봄에게 편지를 건넨 사람", "The One Who Handed a Letter to Next Spring"], ["메인 이야기 6부까지 서른여섯 장 모두", "Finish all thirty-six main story chapters"], "story", 36],
    ["hang1", "r", ["약속 장인", "Plans Keeper"], ["단짝과 시내 약속 5번 지키기", "Keep 5 city hangouts with close friends"], "hangout", 5],
    ["town1", "u", ["대전 이웃사촌", "Daejeon Neighbor"], ["동네 이웃 부탁 6개", "Help 6 Daejeon neighbors"], "townDone", 6],
    ["town2", "l", ["대전 반장님", "Daejeon Block Captain"], ["동네 이웃 열둘 모두 돕기", "Help all 12 Daejeon neighbors"], "townDone", 12],
    ["busPhil", "u", ["버스 위의 철학자", "Bus Philosopher"], ["버스에서 생긴 일 10번", "Live through 10 bus moments"], "busScene", 10],
    ["rival1", "r", ["좋은 라이벌", "Worthy Rival"], ["한결에게 5번 이기기", "Beat Hangyeol 5 times"], "rivalWin", 5],
    ["rival2", "u", ["라이벌이자 친구", "Rival and Friend"], ["한결과 친구 되기", "Become friends with Hangyeol"], "rivalFriend", 1],
    ["bday1", "r", ["생일 요정", "Birthday Fairy"], ["특수 인물 생일 5번 축하", "Celebrate 5 birthdays"], "bday", 5],
    ["shop1", "c", ["동네 가게 탐방", "Shop Explorer"], ["가게 15곳 들어가 보기", "Visit 15 different shops"], "shops", 15],
    ["bike1", "u", ["두 바퀴 통학러", "Two-Wheel Commuter"], ["공공자전거 10번 타기", "Ride the bike share 10 times"], "bike", 10],
    ["sleep1", "c", ["꿀잠 장학생", "Sleep Scholar"], ["기숙사에서 7번 자기", "Sleep at the dorm 7 times"], "sleep", 7],
    ["taxi1", "r", ["캠퍼스 모범 기사", "Model Cab Driver"], ["택시 손님 10명 태우기", "Complete 10 taxi fares"], "taxiJob", 10],
    ["view1", "u", ["대전 전망 수집가", "Daejeon View Collector"], ["전망 도장 5개", "Collect 5 view stamps"], "views", 5],
    ["food1", "r", ["대전 맛 탐험가", "Daejeon Food Explorer"], ["맛 도장 12개 모두", "Collect all 12 food stamps"], "foodStamp", 12],
    ["tour1", "u", ["투어 완주러", "Tour Finisher"], ["시티 투어 코스 3개 완주", "Finish 3 city tours"], "tourDone", 3],
    ["market1", "r", ["흥정의 달인", "Haggling Master"], ["장터에서 10번 사기", "Buy 10 times at markets"], "marketBuy", 10],
    ["pass1", "r", ["대전 교통 패스", "Daejeon Transit Pass"], ["탈것 여섯 중 다섯 타 보기", "Ride five of six transit modes"], "passDone", 1],
    ["meet1", "u", ["대화에 끼는 사람", "The One Who Joins In"], ["캠퍼스에서 마주친 두 사람 이야기에 10번 끼기", "Join 10 chats between two people on campus"], "meetupJoin", 10],
    ["recon1", "r", ["평화의 비둘기", "Dove of Peace"], ["라이벌 두 쌍 화해시키기", "Reconcile two pairs of rivals"], "reconcile", 2],
    ["rep1", "r", ["캠퍼스 셀럽", "Campus Celebrity"], ["평판 5단계(캠퍼스 셀럽)", "Reach reputation tier 5 (Campus Celebrity)"], "repTier", 4],
    ["drop1", "u", ["반가운 얼굴", "A Welcome Face"], ["친구가 먼저 찾아오기 10번", "Have friends drop by 10 times"], "dropBy", 10],
    ["brally1", "u", ["환승의 달인", "Transfer Master"], ["대중교통 랠리 금메달", "Win a transit rally gold medal"], "busRallyGold", 1],
    ["grad1", "r", ["KAIST 졸업생", "KAIST Alumni"], ["졸업 요건을 모두 채우고 졸업하기", "Meet every requirement and graduate"], "graduate", 1],
    ["city1", "u", ["대전 길잡이", "Daejeon Guide"], ["시내 여행자에게 길 10번 맞게 알려 주기", "Give 10 travelers the right directions"], "cityAskOk", 10],
    ["lift1", "u", ["엘리베이터 길잡이", "Elevator Guide"], ["역에서 엘리베이터 출구 5번 맞게 알려 주기", "Point 5 people to the right elevator exit"], "liftWayOk", 5],
    ["ball1", "u", ["승리 요정", "Lucky Charm"], ["야구 직관 승리 3번", "See your home team win 3 times"], "baseballWin", 3],
    ["cat1", "u", ["캠퍼스 집사", "Campus Cat Butler"], ["단짝냥 3마리", "Become best friends with 3 cats"], "catBest", 3],
    ["surprise1", "u", ["파티 플래너", "Party Planner"], ["들키지 않고 깜짝 파티 두 번", "Pull off two surprise parties undetected"], "surpriseClean", 2],
    ["firstsnow1", "r", ["첫눈의 약속", "First-Snow Promise"], ["첫눈 오는 날 친구와의 약속 제시간에 지키기", "Keep a first-snow promise with a friend on time"], "firstSnowOk", 1],
    ["snowman1", "r", ["눈사람 장인", "Snowman Artisan"], ["오리연못에 눈사람 세우기", "Build a snowman by the duck pond"], "snowmen", 1],
    ["busdawn1", "r", ["첫차와 막차 사이", "Between First and Last Bus"], ["첫차, 출근길, 막차 버스 장면 다섯 가지 보기", "See five dawn, rush-hour and late-night bus scenes"], "busTimes", 5],
    ["baggift1", "u", ["나눔 부자", "Generous Pockets"], ["가방 물건을 친구들에게 열 번 건네기", "Give friends things from your bag ten times"], "bagGifts", 10],
    ["party2", "r", ["잔치 단골", "Party Regular"], ["동네 잔치에 두 번 가기", "Go to two block parties"], "partyN", 2],
    ["hood3", "u", ["대전 토박이", "Daejeon Local"], ["시내 동네 세 곳을 우리 동네로 만들기", "Make three city neighborhoods your own"], "hoodHome", 3],
    ["hood1", "r", ["단골손님", "Regular"], ["시내 동네 한 곳을 단골 동네로", "Become a regular in one city neighborhood"], "hoodReg", 1],
    ["cheer3", "r", ["맨 앞줄 응원단", "Front-Row Fan"], ["친구의 큰 날 세 번 응원 가기", "Show up for three of your friends' big days"], "cheerN", 3],
    ["arbor1", "u", ["나무 한 그루의 주인", "Tree Keeper"], ["식목일에 심은 나무를 자리 잡을 때까지 돌보기", "Care for your Arbor Day tree until it takes root"], "arborGrown", 1],
    ["hallow1", "r", ["분장 대회 1등", "Costume Champ"], ["핼러윈 분장 대회에서 1등 하기", "Win the Halloween costume contest"], "hallowWin", 1],
    ["hangeul5", "r", ["우리말 지킴이", "Word Keeper"], ["한글날 우리말 겨루기 다섯 문제 다 맞히기", "Get all five right in the Hangeul Day word contest"], "hangeulPerfect", 1],
    ["sticks6", "r", ["간식 배달부", "Snack Courier"], ["11월 11일에 친구 여섯에게 막대 간식 나누기", "Share stick snacks with six friends on November 11"], "sticksSix", 1],
    ["resolve1", "u", ["작심삼일 졸업", "Past Day Three"], ["새해 다짐 하나를 30일 안에 지켜 내기", "Keep a New Year's resolution within 30 days"], "resKept", 1],
    ["holiday1", "u", ["기념일 챙기미", "Holiday Keeper"], ["스승의 날, 추석, 크리스마스를 모두 친구들과 보내기", "Spend Teachers' Day, Chuseok and Christmas with friends"], "holidayKinds", 3],
    ["seasons1", "u", ["사계절 산책가", "Four-Season Walker"], ["봄, 여름, 가을, 겨울 철 산책을 모두 친구와 걷기", "Take a friend on the spring, summer, autumn and winter walks"], "walkSeasons", 4],
    ["omok1", "c", ["족욕장 고수", "Foot-Bath Master"], ["유성 족욕장 할아버지에게 오목 다섯 번 이기기", "Beat the Yuseong foot-bath grandpa at omok five times"], "omokWin", 5],
    ["terminal1", "u", ["배웅 전문", "Send-off Specialist"], ["터미널 배웅에서 친구가 좋아하는 간식을 세 번 맞히기", "Pick a friend's favorite snack at three terminal send-offs"], "terminalLiked", 3],
    ["sundayfc1", "c", ["새벽 FC 회원", "Dawn FC Member"], ["관평 조기축구에 세 번 나가 형광 조끼 받기", "Play three Sunday shootouts in Gwanpyeong and earn the neon vest"], "fcMember", 1],
    ["pickup1", "r", ["한밤의 구조대", "Midnight Rescue"], ["막차 놓친 친구를 데리러 가기", "Pick up a friend who missed the last bus"], "pickups", 1],
    ["sled3", "u", ["눈썰매 시합 왕", "Sled Race Champ"], ["눈썰매장에서 친구와 시합해 세 번 이기기", "Beat a friend in a sled race three times"], "sledWin", 3],
    ["skate3", "r", ["빙판 위의 뒷걸음", "Backward on Ice"], ["빙상장에서 뒤로 타기 단계까지 오르기", "Reach the skating-backward level at the ice rink"], "skateLv", 3],
    ["farm3", "r", ["주말 농부", "Weekend Farmer"], ["텃밭에서 세 번 거두기", "Harvest your plot three times"], "farmHarvests", 3],
    ["arbo6", "r", ["꽃 사진가", "Flower Photographer"], ["수목원 꽃 도감 여섯 칸 채우기", "Log six plants at the arboretum"], "arboLogged", 6],
    ["arbo12", "r", ["사계절 사진가", "Four-Season Photographer"], ["수목원 꽃 도감 열두 칸 다 채우기", "Log all twelve plants at the arboretum"], "arboLogged", 12],
    ["coach1", "r", ["면접 코치", "Interview Coach"], ["연습을 도와준 친구가 면접에 붙기", "A friend you coached gets the job"], "coachPass", 1],
    ["explain1", "r", ["설명왕", "Master Explainer"], ["과학 축제 부스에서 좋은 대답 셋 이상", "Give three good answers at the science festival booth"], "sciStar", 1],
    ["ultra1", "r", ["서포터즈", "Ultras"], ["축구 직관에서 응원 세 번 다 성공하기", "Nail all three chants at a football match"], "chantPerfect", 1],
    ["fnote1", "r", ["취향 탐정", "Taste Detective"], ["친구 하나의 취향 노트 다 채우기", "Fill in one friend's taste notes"], "noteFull", 1],
    ["potter3", "r", ["물레의 손", "Wheel Hands"], ["공방에서 그릇 세 개 완성하기", "Finish three pieces at the pottery studio"], "potteryMade", 3],
    ["obs4", "r", ["별지기", "Stargazer"], ["천문대 관측 노트 네 칸 채우기", "Log four sights at the observatory"], "obsLogged", 4],
    ["movie5", "r", ["영화광", "Movie Buff"], ["영화관에서 영화 다섯 편 보기", "Watch five movies at the cinema"], "movies", 5],
    ["donor1", "r", ["첫 헌혈", "First Donation"], ["헌혈 한 번 하기", "Donate blood once"], "donations", 1],
    ["donor5", "r", ["팔뚝의 영웅", "Hero of the Arm"], ["헌혈 다섯 번 하기", "Donate blood five times"], "donations", 5],
    ["barefoot1", "r", ["맨발의 청춘", "Barefoot Youth"], ["계족산 황톳길을 개운하게 걷기", "Have a great barefoot walk on the clay trail"], "barefootGood", 1],
    ["taste4", "r", ["대전 맛 탐방가", "Daejeon Food Explorer"], ["대전의 맛 도장 네 개 찍기", "Collect four Daejeon taste stamps"], "tasteStamps", 4],
    ["taste8", "r", ["대전 입맛", "Daejeon Palate"], ["대전의 맛 도장 여덟 개 다 찍기", "Collect all eight Daejeon taste stamps"], "tasteStamps", 8],
    ["yut1", "r", ["윷놀이 고수", "Yut Master"], ["설날 윷놀이에서 이기기", "Win a New Year yut game"], "yutWins", 1],
    ["care1", "r", ["밤샘 지원군", "All-Nighter Backup"], ["시험 전날 밤 친구에게 야식 세 번 갖다주기", "Bring friends snacks on three exam eves"], "examCares", 3],
    ["rainbow1", "r", ["무지개 사냥꾼", "Rainbow Hunter"], ["비 갠 뒤 무지개 사진 찍기", "Photograph a rainbow after the rain"], "rainbows", 1],
    ["dbook1", "r", ["사람 잇는 사람", "The Connector"], ["겹친 약속에서 셋이 놀기 세 번", "Turn three double bookings into a threesome"], "dbBoth", 3],
    ["dinner1", "r", ["또 오래요", "Always Welcome"], ["친구네 저녁 초대에 세 번 가기", "Go to dinner at friends' homes three times"], "homeDinners", 3],
    ["zerofest1", "c", ["0시 축제 박사", "Midnight Festival Expert"], ["대전 0시 축제 아홉 체험 다 해 보기", "Try all nine experiences at the Daejeon Midnight Festival"], "zeroAll", 1],
    ["robo1", "c", ["송이의 길잡이", "Songi's Navigator"], ["송촌 단지 로봇 시범 운행 세 집 배달", "Finish all three Songchon robot pilot deliveries"], "roboDone", 1],
    ["intern1", "c", ["다음 여름에도 와요", "Come Back Next Summer"], ["관평 로봇 회사 인턴 데모데이에서 제안 받기", "Get an offer at the Gwanpyeong robotics demo day"], "internOffer", 1],
    ["uam1", "c", ["동네 해설사", "Neighborhood Docent"], ["우암사적공원 해설 세 번 잘하기", "Guide three good tours at Uam Historic Park"], "uamGood", 3],
    ["brush1", "c", ["젊은 선비", "Young Scholar"], ["송촌 붓글씨 교실에서 낙관 받기(다섯 번 수업)", "Earn a seal stamp at the Songchon calligraphy class (five classes)"], "brushSeal", 1],
    ["buddy1", "u", ["버스 과외 선생님", "Bus Tutor"], ["버스에서 만난 윤서의 시험을 끝까지 응원하기", "See Yunseo from the bus all the way through their exam"], "buddyDone", 1],
    ["mural1", "u", ["골목 화가", "Alley Painter"], ["언덕 골목 벽화를 주민들과 다시 칠하기", "Repaint the hillside alley mural with the neighbors"], "muralDone", 1],
    ["otter1", "u", ["수달 지킴이", "Otter Keeper"], ["갑천 수달 가족을 세고 산책로 조명을 바꾸기", "Count the Gapcheon otter family and change the path lights"], "otterSaved", 1],
    ["storyteller", "l", ["대전 이야기꾼", "Daejeon Storyteller"], ["시내 이야기 열여섯 끝내기", "Finish sixteen city stories"], "storyMap16", 1],
    ["letter5", "u", ["손편지 쓰는 사람", "Letter Writer"], ["친구에게 손편지 다섯 통 보내기", "Send five handwritten letters to friends"], "letterSent", 5],
    ["heritage5", "u", ["원도심 산책가", "Old Downtown Walker"], ["원도심 근대 건축 다섯 곳 도장 찍기", "Stamp all five historic downtown buildings"], "heritageDone", 1],
    ["ledger", "u", ["알뜰 대학생", "Thrifty Student"], ["가계부 예산을 네 주 잇달아 지키기", "Stay under your weekly budget four weeks in a row"], "ledgerStreak", 4],
    ["balance", "u", ["단톡방 대통합", "Group Chat Unifier"], ["밸런스 게임에서 친구들과 다 같은 쪽을 세 번 고르기", "Agree with everyone in the balance game three times"], "balUnan", 3],
    ["summernight", "u", ["씨 뱉기 왕", "Seed-Spitting Champion"], ["열대야 옥상에서 친구 둘보다 수박 씨 멀리 뱉기", "Out-spit two friends on a tropical-night rooftop"], "seedKing", 1],
    ["lostcard", "u", ["되짚기 탐정", "Retrace Detective"], ["잃어버린 학생증을 첫 번째로 물어본 곳에서 찾기", "Find your lost student ID at the first place you ask"], "cardFirst", 1],
    ["picnic", "u", ["입맛 기억 장인", "Taste Memory Master"], ["도시락 소풍에서 9점 넘기기", "Score over 9 on a lunchbox picnic"], "picnicBest", 10],
    ["friendrace", "u", ["공정한 친구", "Fair Friend"], ["두 친구가 맞붙은 선거에서 두 번 넘게 말을 전해 둘 다 지키기", "Mediate more than once when two friends run against each other"], "raceFair", 1],
    ["exhibit", "u", ["골목 사진가", "Alley Photographer"], ["골목 갤러리 사진전에서 80점 넘기기", "Score over 80 at the alley gallery photo show"], "exhibitBest", 80],
    ["comiccafe", "u", ["만화카페 정주행러", "Comic Binger"], ["만화카페에서 여섯 편을 모두 완결까지 읽기", "Finish all six series at the comic cafe"], "comicDone", 6],
    ["stoppetition", "u", ["정류장 의자 장인", "Bench Builder"], ["서명을 모아 단골 정류장에 의자 놓기", "Gather signatures and get a bench at your regular stop"], "stopBench", 1],
    ["billiards", "u", ["노은 큐대", "Noeun Cue"], ["당구장 한 게임에서 4점 넘게 내기", "Score more than 4 in one game of billiards"], "bilBest", 5],
    ["citytour", "u", ["대전 해설사 지망생", "Aspiring Daejeon Guide"], ["시티투어 도장 여섯 곳 다 모으기", "Collect all six City Tour stamps"], "tourStamps", 6],
    ["wedding", "u", ["눈치 백단 하객", "Model Wedding Guest"], ["친구 사촌 결혼식에서 옷부터 마지막 한마디까지 다 잘 고르기", "Get everything right at a friend's cousin's wedding, from outfit to the last word"], "weddingPerfect", 1],
    ["nextdoor", "u", ["좋은 이웃", "Good Neighbor"], ["옆방 다온의 곡이 입선하도록 곁에 있어 주기", "Stand by Daon next door until their piece places"], "nextDoorWin", 1],
    ["roomtidy", "u", ["공평한 룸메", "Fair Roommate"], ["방 청소를 서하와 고르게 다섯 번 나누기", "Split the cleaning fairly with Seoha five times"], "choresFair", 5],
    ["matchmaker", "u", ["다리 놓는 사람", "Bridge Builder"], ["서로 모르던 친구 셋을 이어 주기", "Introduce three pairs of friends who hit it off"], "matchLinks", 3],
    ["routeguru", "u", ["걸어 다니는 노선도", "Walking Route Map"], ["친구에게 딱 맞는 교통수단 열 번 알려 주기", "Tell friends the right way to travel ten times"], "routeOk", 10],
    ["metroace", "u", ["1호선 박사", "Line 1 Expert"], ["다음 역 맞히기로 1호선 역 스무 곳 외우기", "Learn 20 Line 1 stations in the next-station quiz"], "stationLearned", 20],
    ["rootpark", "u", ["뿌리 찾는 사람", "Root Seeker"], ["뿌리공원에서 친구 셋과 성씨 비석 찾기", "Find surname stones with three friends at Ppuri Park"], "rootFriends", 3],
    ["fogpen", "u", ["창문 펜팔", "Window Pen Pal"], ["버스 창 김서림 낙서에 모르는 사람의 답 다섯 받기", "Get five replies from strangers on your foggy bus window doodles"], "fogReply", 5],
    ["misread3", "u", ["눈치 빠른 친구", "Reads the Room"], ["친구와의 오해를 세 번 풀기", "Clear up three misunderstandings with friends"], "misreadOk", 3],
    ["podcast10", "u", ["동네 방송인", "Local Broadcaster"], ["팟캐스트 10화까지 녹음하기", "Record 10 podcast episodes"], "podcastEp", 10],
    ["plantfull", "u", ["초록 손", "Green Thumb"], ["창가 화분을 새 줄기가 날 때까지 키우기", "Grow your windowsill plant until it sprouts a new stem"], "plantFull", 1],
    ["plantshare", "u", ["화분 나눔꾼", "Cutting Sharer"], ["친구 셋에게 꺾꽂이 나눠 주기", "Give cuttings to three friends"], "plantShare", 3],
    ["lend", "u", ["물건 많은 친구", "The Friend With Everything"], ["친구에게 물건을 열 번 빌려주기", "Lend things to friends ten times"], "lendN", 10],
    ["routecontest", "u", ["노선 설계자", "Route Designer"], ["시민 버스 노선 공모전 대상 받기", "Win the grand prize in the citizen bus route contest"], "routeGrand", 1],
    ["dialect12", "u", ["충청 말 척척박사", "Local Speech Scholar"], ["충청 말 수첩 열두 마디 다 익히기", "Learn all twelve phrases in the local speech notebook"], "dialectKnown", 12],
    ["peaks6", "r", ["대전 산 도장 완주", "Daejeon Summit Stamps"], ["보문산과 산 다섯, 정상 도장 여섯 모으기", "Collect all six summit stamps, Bomunsan included"], "peakStamps", 6],
    ["skypark", "u", ["대동 언덕 길잡이", "Daedong Hill Guide"], ["하늘공원을 한 번도 안 헤매고 불빛 셋 다 맞히기", "Reach the sky park without a wrong turn and name all three lights"], "skyPerfect", 1],
    ["momgift", "u", ["엄마 마음 읽는 자식", "Reads Mom's Mind"], ["엄마 생일 선물로 4점 받기", "Score 4 points with Mom's birthday gift"], "momBest", 4],
    ["interview", "u", ["학보 단골 취재원", "Campus Weekly Regular"], ["학보에 기사 세 번 실리기", "Appear in the campus paper three times"], "articles", 3],
    ["juniorday", "u", ["객석의 선배", "Sunbae in the Audience"], ["후배 셋의 큰날에 꼭 맞는 응원하기", "Cheer three juniors on their big days in just the right way"], "juniorBest", 3],
    ["profilepic", "u", ["인생 사진 장인", "Portrait Pro"], ["친구 인생 사진 세 장 찍어 주기", "Take three perfect profile pics for friends"], "picBest", 3],
    ["roomhunt", "u", ["발품 파는 친구", "The Legwork Friend"], ["친구에게 꼭 맞는 방 세 번 권하기", "Recommend the right room to friends three times"], "roomHuntOk", 3],
    ["dano", "u", ["단오 장사", "Dano Champion"], ["단옷날 씨름에서 두 판 이기기", "Win two rounds of Dano ssireum"], "danoChamp", 1],
    ["seehome", "u", ["막차 동무", "Last-Bus Companion"], ["친구를 동네까지 바래다주며 걱정에 맞게 대답하기 다섯 번", "See friends home and answer their worries the right way five times"], "seeHomeOk", 5],
    ["wakecall", "u", ["인간 알람", "Human Alarm Clock"], ["시험날 아침 친구를 딱 맞게 다섯 번 깨우기", "Wake a friend right on time five exam mornings"], "wakeOk", 5],
    ["bookpass", "u", ["밑줄 친 선배", "The Sunbae Who Underlines"], ["후배에게 맞는 책 다섯 권 물려주기", "Pass five books to the juniors who need them"], "bookPassN", 5],
    ["babyak", "u", ["밥 잘 사 주는 선배", "The Sunbae Who Feeds Us"], ["밥약 후배 셋과 끝까지 친해지기", "Get fully close with three freshmen over meals"], "babyakClose", 3],
    ["siblingtutor", "u", ["집안 과외 선생", "Family Tutor"], ["동생 모의고사 수학 2등급 만들기", "Get your sibling to grade 2 in mock exam math"], "siblingTop", 1],
    ["siblingtour", "u", ["동생 전담 가이드", "Sibling Tour Guide"], ["놀러 온 동생의 하루 코스를 6점 넘게 짜기", "Plan a 6-point day for your visiting sibling"], "siblingBest", 6],
    ["homecall", "u", ["효자 효녀 연습생", "Good Kid in Training"], ["일요일 엄마 전화에서 엄마 안부를 다섯 번 되묻기", "Ask how Mom is doing on five Sunday calls"], "homeAskBack", 5],
    ["kitemaker", "u", ["방패연 제자", "Kite Apprentice"], ["유등천 연 할아버지와 방패연을 만들어 띄우기", "Build and fly a shield kite with the Yudeungcheon kite maker"], "kiteMakerDone", 1],
    ["nightguard", "u", ["공동 작가", "Co-Photographer"], ["탄방동 경비원님의 사진 공모전을 끝까지 돕기", "Help the Tanbang-dong night guard all the way through the photo contest"], "nightGuardDone", 1],
    ["recital", "u", ["맨 뒷줄 응원단", "Back-Row Cheer Squad"], ["갈마동 서준이의 피아노 발표회까지 함께하기", "Stay with Seojun in Galma-dong all the way to the piano recital"], "recitalDone", 1],
    ["lastroute", "u", ["마지막 배달 동행", "Last Route Companion"], ["유성 집배원의 마지막 달을 끝까지 함께하기", "See the Yuseong mail carrier's last month through"], "lastRouteDone", 1],
    ["pingclub", "u", ["옥순 할머니 짝꿍", "Oksun's Partner"], ["송촌 어르신 탁구 동호회와 구 대회까지 함께하기", "See the Songchon seniors' table tennis story through the tournament"], "pingClubDone", 1],
    ["oldseeds", "u", ["논둑꽃을 다시 피운 사람", "Brought Back the Dike Flower"], ["신성동 할아버지의 서른 해 묵은 씨앗 꽃 피우기", "Help the Sinseong-dong grandpa's thirty-year seeds bloom"], "seedDone", 1],
    ["bookbus", "u", ["책 버스 이름 지은 사람", "Named the Book Bus"], ["관저동 이동 도서관 버스의 마지막 노선 함께하기", "Ride along on the Gwanjeo-dong library bus's last route"], "bookBusDone", 1],
    ["blinklight", "u", ["동그라미 신호를 아는 사람", "Knows the Circle Signal"], ["갈마동 아이와 할머니의 불빛 신호를 끝까지 돕기", "Help the Galma-dong kid and grandma's light signals to the end"], "blinkDone", 1],
    ["footbath", "u", ["여든의 결승선 증인", "Witness at the Finish"], ["유성 족욕장 할아버지의 마지막 완주 함께하기", "See the Yuseong foot bath grandpa through one last race"], "footDone", 1],
    ["cinemasign", "u", ["간판 속 사다리 학생", "The Student on the Sign"], ["은행동 옛 극장의 마지막 손 간판 함께 그리기", "Help paint the old Eunhaeng-dong cinema's last hand-painted sign"], "signDone", 1],
    ["canteen", "u", ["모두의 반찬 담당", "Keeper of Everyone's Side Dish"], ["공단 식당 차림표에 모두가 먹을 반찬 올리기", "Get a dish everyone can eat onto the canteen menu"], "canteenDone", 1],
    ["watchshop", "u", ["태엽 감는 사람", "The One Who Winds"], ["지하상가 시계방에 제자를 이어 주기", "Find the arcade watchmaker an apprentice"], "watchDone", 1],
    ["morningclub", "u", ["약수터 구령 반장", "Spring-Side Count Leader"], ["흩어지려던 아침 체조 모임을 백 번째 아침까지 잇기", "Keep the morning exercise club going to its hundredth morning"], "clubDone", 1],
    ["rooftopbees", "u", ["벌통 이삿짐꾼", "Hive Mover"], ["노은 옥상 벌통을 민원 없이 반석천으로 옮기기", "Move the Noeun rooftop hives to Banseokcheon with everyone on board"], "beeDone", 1],
    ["laundrysuit", "u", ["정장 심부름꾼", "Suit Courier"], ["삼 년 묵은 면접 정장을 주인에게 돌려주기", "Return a three-year-old interview suit to its owner"], "suitDone", 1],
    ["oilmill", "u", ["방앗간 다리", "Mill Bridge"], ["송촌 방앗간을 할아버지에게서 손주에게 잇기", "See the Songchon mill passed from grandpa to grandkid"], "millDone", 1],
    ["shoebooth", "u", ["부스 지킴이", "Booth Keeper"], ["시청역 구두 수선 부스를 새 자리로 옮기기까지 함께하기", "See the City Hall shoe booth through to its new spot"], "shoeDone", 1],
    ["postcards", "u", ["삼십 년 늦은 우체부", "Mail Carrier, Thirty Years Late"], ["신성동 문방구의 부치지 못한 엽서를 주인에게 전하기", "Deliver the Sinseong-dong shop's unsent postcard to its owner"], "postcardsDone", 1],
    ["expopass", "u", ["엑스포 여권 지기", "Expo Passport Keeper"], ["한빛탑 윤 할머니의 엑스포 이야기를 끝까지 함께하기", "See Grandma Yoon's Expo story through to the end"], "expoPassDone", 1],
    ["addressline", "u", ["보내는 사람 칸", "The Sender's Box"], ["삼 년째 대전역에서 잠드는 정균이 주민 등록과 방을 되찾고 동생에게 답장을 보내도록 함께하기", "Help Jeonggyun, who has slept at Daejeon Station for three years, regain registration and a room, and write back to a sibling"], "addressLineDone", 1],
    ["uglytomato", "u", ["맛은 똑같아요", "Same Taste"], ["회사를 그만두고 노은에서 첫 해 토마토 농사를 지은 새길이 갈라진 토마토로 이웃과 길을 내도록 함께하기", "Help Saegil, who quit a company job for a first year of tomato farming in Noeun, find a way to neighbors through cracked tomatoes"], "uglyTomatoDone", 1],
    ["emptyleash", "u", ["세 번째 벤치", "The Third Bench"], ["열여섯 해를 같이 산 개를 보낸 매화 할머니가 이웃과 손주와 함께 슬픔을 제대로 지나가도록 함께하기", "Help Grandma Maehwa, who lost a dog of sixteen years, move through grief properly with neighbors and a grandchild"], "emptyLeashDone", 1],
    ["afterbell", "u", ["하루가 빨리 가는 일", "Work That Makes the Day Go Fast"], ["수능을 망친 열아홉 단해가 재수와 진학 사이에서 부모 대신 자기 이유로 길을 고르도록 함께하기", "Help nineteen-year-old Danhae, after a bad college entrance exam, choose between a retake year and enrolling for a reason of their own rather than their parents'"], "afterBellDone", 1],
    ["plusone", "u", ["그래서, 북쪽", "So: North"], ["연구원 파트너를 따라 신성동에 온 건축가 카미유가 말과 비자의 벽 안에서 동네 사람들과 놀이터를 함께 다시 그리도록 함께하기", "Help Camille, an architect who followed a researcher partner to Sinseong-dong, redraw the neighborhood playground with neighbors despite the walls of language and visa"], "plusOneDone", 1],
    ["welcomesign", "u", ["모두 환영, 이렇게 부탁해요", "Everyone Welcome, Here's What We Ask"], ["관저동 카페의 노키즈존 종이를 두고, 사고가 무서운 사장 재희와 갈 곳 없는 부모 라임이 함께 규칙을 만들도록 돕기", "Help cafe owner Jaehui, scared of accidents, and parent Raim, with nowhere else to go, write shared rules in place of a Gwanjeo-dong cafe's No Kids Zone sign"], "welcomeSignDone", 1],
    ["halfssam", "u", ["한 상에서", "At One Table"], ["은행동 고깃집 골목에 채식 분식집을 연 푸름이 상인회장 곽 회장님과 맞서는 대신 골목에 함께 자리 잡도록 함께하기", "Help Pureum, who opened a vegetarian snack bar in Eunhaeng-dong's barbecue alley, find a place in the alley alongside merchants' chair Gwak instead of fighting them"], "halfSsamDone", 1],
    ["hundreddays", "u", ["다시가 쉬운 말", "Again Is an Easy Word"], ["송촌의 택시 기사 병철 할아버지가 첫 손주 백일까지 마흔다섯 해 피운 담배를 끊고, 미끄러져도 다시 시작하도록 함께하기", "Help taxi driver Grandpa Byeongcheol in Songchon quit forty-five years of smoking by their first grandchild's hundredth day, and start again after a slip"], "hundredDaysDone", 1],
    ["livingcharge", "u", ["나란히 충전", "Charging Side by Side"], ["유성의 열네 살 이현과 부모 아윤이 휴대폰 싸움 대신 가족 모두의 규칙을 정하고, 화면 속 그림을 함께 꺼내도록 함께하기", "Help fourteen-year-old Ihyeon and their parent Ayun in Yuseong swap phone fights for family-wide rules, and bring the drawings on the screen out into the world together"], "livingChargeDone", 1],
    ["fourwords", "u", ["멈춰, 로크", "Stop, Rok"], ["관평 공단에서 일하는 네팔 출신 수닐과 길 반장이 말이 안 통해 생긴 위험을 함께 줄이고 서로의 말과 명절을 배우도록 함께하기", "Help Sunil from Nepal and Lead Gil at a Gwanpyeong factory reduce the danger caused by a language gap, and learn each other's words and holidays"], "fourWordsDone", 1],
    ["lastrow", "u", ["춘옥 씨 ㄱㄱ", "Chunok Gogo"], ["가양동 대학에 쉰여섯에 입학한 춘옥이 노트북과 단톡방을 넘고, 스무 살 조원들과 동기로 함께 발표하도록 함께하기", "Help Chunok, a fifty-six-year-old freshman at a Gayang-dong university, get past laptops and group chats and present alongside twenty-year-old teammates as classmates"], "lastRowDone", 1],
    ["cartlane", "u", ["시속 십", "Ten Kilometers an Hour"], ["갈마동 아파트의 택배 차량 금지를 두고 아이 안전을 걱정하는 주민과 무릎이 상하는 택배 기사가 함께 길을 찾도록 돕기", "Help residents worried about child safety and a delivery driver wearing out their knees find a shared path over a Galma-dong apartment's delivery truck ban"], "cartLaneDone", 1],
    ["fivethirty", "u", ["기차 엄마", "Train Mom"], ["대전역에서 이 년째 새벽 다섯 시 반 기차로 서울에 출근하는 서라가 몸과 가족을 챙기고, 가족과 함께 다음 길을 정하도록 함께하기", "Help Seora, who has commuted from Daejeon Station to Seoul on the five thirty train for two years, take care of body and family, and choose the next path together with them"], "fiveThirtyDone", 1],
    ["comingday", "u", ["가짜는 없어", "Nobody's Fake"], ["노은동 공개 입양 가족이 일곱 살 봄결에게 입양 이야기를 처음 하고, 유치원과 놀이터의 말을 함께 넘도록 함께하기", "Help an adoptive family in Noeun-dong tell seven-year-old Bomgyeol about the adoption for the first time, and get through daycare and the playground together"], "comingDayDone", 1],
    ["seatkept", "u", ["이제 그냥 내 자리", "Just My Seat Now"], ["대사동에서 백혈병 치료를 마치고 일 년 만에 학교로 돌아간 열 살 다인이 아픈 애가 아니라 반 친구로 다시 자리 잡도록 함께하기", "Help ten-year-old Dain, back at school in Daesa-dong after a year of leukemia treatment, settle in again as a classmate rather than the sick kid"], "seatKeptDone", 1],
    ["ninebench", "u", ["출근 시간이라서요", "It's Commute Time"], ["희망퇴직 뒤 석 달째 양복을 입고 공원 벤치에 앉는 정만이 도움을 받고, 가족에게 말하고, 다시 일을 찾도록 함께하기", "Help Jeongman, who has sat on a park bench in a suit for three months since taking voluntary retirement, get help, tell the family and find work again"], "nineBenchDone", 1],
    ["pastabridge", "u", ["삼각형이야", "It's the Triangles"], ["신성동에서 영재원 시험에 떨어진 열두 살 이든이 점수 말고 스스로 재미를 다시 찾고, 엄마 아빠가 그 속도를 믿도록 함께하기", "Help twelve-year-old Eden in Sinseong-dong, who failed the gifted program test, find the fun again on their own terms, and help Mom and Dad trust that pace"], "pastaBridgeDone", 1],
    ["snailwords", "u", ["비앵기", "Pwane"], ["관저동 세 살 새봄의 늦은 말을 두고 걱정하는 태윤이 비교 대신 새봄의 속도로 말을 키우도록 함께하기", "Help Taeyun, worried about three-year-old Saebom's late talking in Gwanjeo-dong, grow Saebom's words at Saebom's own pace instead of comparing"], "snailWordsDone", 1],
    ["holdline", "u", ["끊어도 됩니다", "You Can Hang Up"], ["은행동 콜센터 상담원 아람이 폭언 통화에서 자기를 지키는 법을 찾고, 동료와 신입에게 그 방법을 나누도록 함께하기", "Help Eunhaeng-dong call center agent Aram find ways to protect themselves from abusive calls and share them with coworkers and new hires"], "holdLineDone", 1],
    ["eveningduet", "u", ["비 안 오면요", "If It Doesn't Rain"], ["송촌 노래 교실 짝 길례 할머니와 판돌 할아버지가 마음을 전하고, 가족의 걱정을 듣고, 둘의 방식을 직접 정하도록 함께하기", "Help singing partners Gillye and Pandol in Songchon share their feelings, hear out their families and decide on their own terms"], "eveningDuetDone", 1],
    ["adobonight", "u", ["다시 말씀해 주세요", "Say That Again, Please"], ["유성에 열두 해 산 마리셀이 귀화 시험을 준비하며 낱말을 익히고, 루하와 말을 나누고, 자기 이름을 고르도록 함께하기", "Help Maricel, twelve years in Yuseong, prepare for the naturalization test, learn the words, share languages with Ruha and choose their own name"], "adoboNightDone", 1],
    ["lastsprint", "u", ["닫는 법", "How to Close"], ["넉 달 치 돈만 남은 연재가 직원들에게 솔직히 말하고, 다음 자리를 챙기고, 월급을 먼저 지키며 회사를 닫도록 함께하기", "Help Yeonjae, with four months of runway left, be honest with the team, help them land next jobs, pay them first and close the company"], "lastSprintDone", 1],
    ["greasehand", "u", ["별 모양 순서", "Star Order"], ["학교를 그만둔 찬휘가 동네 카센터에서 정비를 배우고 공정한 조건으로 일하며 자격증을 따도록 함께하기", "Help Chanhwi, who quit school, learn auto repair at a neighborhood shop, work on fair terms and earn a certification"], "greaseHandDone", 1],
    ["shortsleeve", "u", ["삼 분 안에", "Within Three Minutes"], ["아토피로 한여름에도 긴소매를 입던 서이가 숨지 않고 관리법을 익혀 반소매로 여름을 보내도록 함께하기", "Help Seoi, who wore long sleeves all summer because of atopic dermatitis, learn to manage it without hiding and spend a summer in short sleeves"], "shortSleeveDone", 1],
    ["nightcarer", "u", ["말투보다 손", "Hands, Not Accent"], ["연변에서 온 간병인 금화가 말투 대신 돌봄으로 인정받고 쉬는 날과 자기 꿈을 되찾도록 함께하기", "Help Geumhwa, a caregiver from Yanbian, be judged by the care rather than the accent, and win back days off and a dream of their own"], "nightCarerDone", 1],
    ["namecall", "u", ["노크 두 번", "Knock Twice"], ["엄마의 재혼으로 새 가족과 살게 된 솔빈이 재촉 없이 자기 속도로 부르는 이름과 자리를 찾도록 함께하기", "Help Solbin, living with a new family after Mom remarried, find names and a place at their own pace, without being rushed"], "nameCallDone", 1],
    ["raisehand", "u", ["열 번 들면 열 번", "Ten Raises, Ten Stops"], ["어릴 때 기억으로 십 년 치과를 피한 수하가 멈춤 신호를 직접 정하고 한 단계씩 치료받도록 함께하기", "Help Suha, who avoided the dentist for ten years over a childhood memory, set a personal stop signal and get treated one step at a time"], "raiseHandDone", 1],
    ["debtlist", "u", ["육십 칸 중 하나", "One of Sixty"], ["카드 돌려 막기에 빠진 무결이 당일 대출 문자 대신 빚 목록과 공공 상담으로 오 년 계획을 시작하도록 함께하기", "Help Mugyeol, caught in a card-juggling debt spiral, pass up a same-day loan text and start a five-year plan with a debt list and public counseling"], "debtListDone", 1],
    ["tavlatea", "u", ["바꿔 두기", "Swap Day"], ["손주를 돌보러 튀르키예에서 온 할릴 할아버지가 혼자 두던 타블라를 경로당 바꿔 두기로 바꾸고 동네에 섞이도록 함께하기", "Help Grandpa Halil, who came from Türkiye to look after a grandkid, turn solo tavla into a senior center swap day and find a place in the neighborhood"], "tavlaTeaDone", 1],
    ["nodebut", "u", ["원, 투, 쓰리, 포", "One, Two, Three, Four"], ["데뷔 조에서 빠지고 학교로 돌아온 연습생 리아가 점수 대신 박수 속에서 춤과 공부를 다시 시작하도록 함께하기", "Help Ria, a trainee cut from a debut team and back at school, restart dancing and studying amid applause instead of scores"], "noDebutDone", 1],
    ["twelveyears", "u", ["콜론 뒤부터", "Start After the Colon"], ["열두 해 일을 쉰 편집 디자이너 명주가 빈칸을 숨기지 않고 그동안 한 일로 채워 다시 일을 시작하도록 함께하기", "Help Myeongju, an editorial designer off work for twelve years, fill the résumé gap with what they did instead of hiding it, and get back to work"], "twelveYearsDone", 1],
    ["sirenmorning", "u", ["숨 네 번", "Four Breaths"], ["큰 사고 현장 뒤 잠을 잃은 구급대원 재하가 혼자 버티는 대신 상담과 걷는 약속으로 아침을 되찾도록 함께하기", "Help paramedic Jaeha, sleepless since a major crash call, trade toughing it out for counseling and a walking routine, and win back the mornings"], "sirenMorningDone", 1],
    ["featherweight", "u", ["개월 말고 주", "Weeks, Not Months"], ["스물아홉 주에 태어난 콩알을 키우는 서온이 비교 대신 교정 나이로, 두려움 대신 기준으로 밖에 나서도록 함께하기", "Help Seoon, raising Kongal born at 29 weeks, step outside with corrected age instead of comparisons and clear rules instead of fear"], "featherWeightDone", 1],
    ["halfmoon", "u", ["반은 나, 반은 너", "Half Me, Half You"], ["발달장애 동생 곁에서 늘 괜찮다고만 하던 별하가 자기 시간과 자기 발표를 되찾도록 함께하기", "Help Byeolha, who always says \"It's fine\" beside a developmentally disabled sibling, reclaim their own time and their own presentation"], "halfMoonDone", 1],
    ["fivecard", "u", ["안 하는 게 더 많아", "Mostly What Not to Do"], ["뇌전증이 있는 온결이 숨기지 않고 대처 카드를 들고 동네 빵집 알바를 시작하도록 함께하기", "Help Ongyeol, who has epilepsy, stop hiding it and start a neighborhood bakery job with a seizure card"], "fiveCardDone", 1],
    ["hedgehome", "u", ["선반 하나만큼", "One Shelf's Worth"], ["십 년 동안 아무것도 버리지 못한 태곤 할아버지가 직접 고르며 집을 되찾도록 함께하기", "Help Grandpa Taegon, who couldn't let go of anything for ten years, reclaim home by choosing for themselves"], "hedgeHomeDone", 1],
    ["talkboard", "u", ["엇박이 내 스타일", "Offbeat Is My Style"], ["태블릿으로 말하는 라율이 대신 대답하는 사람들을 지나 혼자 기차를 타고 부산 공연에 가도록 함께하기", "Help Rayul, who speaks through a tablet, get past people answering for them and take the train alone to a concert in Busan"], "talkBoardDone", 1],
    ["sorryletter", "u", ["근데, 금지", "No 'But'"], ["작년 따돌림 무리에 있던 노은 중학생 하건이 베낀 반성문 대신 변명 없는 편지를 쓰고, 답을 기다리지 않고 달라지도록 함께하기", "Help Hageon, a Noeun middle schooler who was part of last year's bullying, write a letter without excuses instead of a copied template, and change without waiting for an answer"], "sorryLetterDone", 1],
    ["thirdperiod", "u", ["노크 금지", "No Knocking"], ["두 달째 학교에 못 가는 중구 중학생 유채가 쪽지, 교문, 상담실, 미술실을 지나 3교시부터 학교에 가도록 함께하기", "Help Yuchae, a Jung-gu middle schooler who hasn't managed school for two months, get from notes under the door to the gate, the counseling room and the art room, starting with third period"], "thirdPeriodDone", 1],
    ["lastlist", "u", ["벚꽃 아래 세 줄", "Three Lines Under the Blossoms"], ["호스피스 병동의 학범 할아버지가 손주에게 목소리를 남기고, 동생과 밥을 먹고, 수목원 벚꽃을 보도록 봉사자로 함께하기", "As a hospice volunteer, help Grandpa Hakbeom leave a voice for a grandkid, share a meal with an estranged sibling and see the arboretum blossoms"], "lastListDone", 1],
    ["lastbet", "u", ["파도는 지나간다", "Waves Pass"], ["불법 베팅 사이트에 빠진 신성동 고2 다겸이 빚 목록, 1336 상담, 엄마와의 대화를 지나 백 일을 채우도록 함께하기", "Help Dagyeom, a Sinseong-dong high school junior hooked on an illegal betting site, get through a debt list, the 1336 help line and a talk with Mom to a hundred days"], "lastBetDone", 1],
    ["threestroll", "u", ["넷째 손", "The Fourth Pair of Hands"], ["세쌍둥이를 낮에 혼자 돌보는 해수가 버스, 화장실, 주민센터, 아픈 밤을 지나 아기 셋의 첫 걸음을 보도록 함께하기", "Help Haesu, alone with triplets during the day, get past the bus, the restroom, the community center and a sick night to see all three take their first steps"], "threeStrollDone", 1],
    ["cradle", "u", ["여기 있다고", "Right Here"], ["열아홉 살에 혼자 은새를 키우는 차온이 \"보호자는요?\"라는 말을 지나 은새 첫돌을 맞도록 함께하기", "Help Chaon, raising Eunsae alone at nineteen, get past \"Where's the guardian?\" all the way to Eunsae's first birthday"], "cradleYearDone", 1],
    ["eyelevel", "u", ["앉아서 듣는 약국", "The Sit-Down Pharmacy"], ["키 128cm 해밀 약사가 높은 계산대와 약장, 단톡방 사진을 지나 송촌 약국을 자기 눈높이로 물려받도록 함께하기", "Help Haemil, a 128 cm pharmacist, take over the Songchon pharmacy at their own eye level, past the high counter, the top shelves and a group-chat photo"], "eyeLevelDone", 1],
    ["twoname", "u", ["두 이름으로", "By Two Names"], ["노르웨이로 입양된 잉에가 유성에서 한국 이름 봉희를 처음 소리 내 읽고, 서두르지 않고 기다리는 길을 찾도록 함께하기", "Help Inge, adopted to Norway, read their Korean name Bonghui aloud for the first time in Yuseong and find a way to wait without forcing it"], "twoNameDone", 1],
    ["latewalk", "u", ["같이 걷는 사이", "Walking Partners"], ["배우자를 먼저 보낸 관평 영춘 할아버지와 계순 할머니가 수군거림과 걱정을 지나 같이 걷는 사이가 되도록 함께하기", "Help Grandpa Yeongchun and Grandma Gyesun, both widowed, become walking partners past the gossip and their kids' worries"], "lateWalkDone", 1],
    ["onething", "u", ["한 장에 한 일", "One Task per Card"], ["경계선 지능 청년 나봄이 가양동 마트 첫 직장에서 사기와 농담과 계산대를 넘어 자리 잡도록 함께하기", "Help Nabom, a young adult with borderline intellectual functioning, settle into a first job at a Gayang mart past scams, jokes and the register"], "oneThingDone", 1],
    ["twobrush", "u", ["버스가 복도", "The Bus Is My Hallway"], ["엄마 집과 아빠 집을 버스로 오가는 갈마 아이 새온이 두 집 모두를 내 집으로 만들도록 함께하기", "Help Saeon, a Galma kid who rides the bus between Mom's and Dad's, make both places home"], "twoBrushDone", 1],
    ["framefaces", "u", ["이름 먼저", "Names First"], ["얼굴을 알아보지 못하는 대전역 시장 안경점 서담이 단골과 아이를 이름과 신호로 알아보도록 함께하기", "Help Seodam, a Daejeon Station market optician who can't recognize faces, know regulars and their own kid by names and signals"], "frameFacesDone", 1],
    ["commacafe", "u", ["쪽지 두 장", "Two Notes"], ["조현병을 치료하며 노은 쉼표 카페 바리스타로 일하는 재온이 반대 쪽지와 나쁜 한 주를 지나 동네 단골을 얻도록 함께하기", "Help Jaeon, a Noeun barista in treatment for schizophrenia, get through protest notes and a bad week to win over the neighborhood"], "commaCafeDone", 1],
    ["songhello", "u", ["가위는 싹둑", "Scissors Go Snip"], ["실어증이 온 대사동 이용원 춘길 할아버지가 노래에 문장을 실어 다시 가게 문을 열도록 함께하기", "Help Grandpa Chungil, a Daesa-dong barber with aphasia, carry sentences on songs and reopen the shop"], "songHelloDone", 1],
    ["seabetween", "u", ["돌산 자갈 소리", "Pebbles at Dolsan"], ["칠 년째 투석 중인 탄방 해심 할머니가 투석 사이 이틀 동안 고향 여수 바다를 보고 오도록 함께하기", "Help Grandma Haesim, on dialysis in Tanbang for seven years, see the Yeosu sea in the two days between sessions"], "seaBetweenDone", 1],
    ["pipettehand", "u", ["다시 켠 후드", "The Hood Back On"], ["실험실 화재로 화상을 입은 신성동 연구원 류하가 재활을 거쳐 실험대로 돌아가도록 함께하기", "Help Ryuha, a Sinseong researcher burned in a lab fire, work through rehab and back to the lab bench"], "pipetteHandDone", 1],
    ["fifteengram", "u", ["주머니 속 주스", "Juice in the Pocket"], ["관저동 1형 당뇨 아이 찬솔이 숨지 않고 계산하고, 수련회에 가도록 함께하기", "Help Chansol, a Gwanjeo kid with type 1 diabetes, stop hiding, do the math and make it to school camp"], "fifteenGramDone", 1],
    ["buzzvoice", "u", ["한 숨에 세 켤레", "Three Pairs in One Breath"], ["후두를 떼어 낸 은행동 양말 가게 동팔 할아버지가 전기 후두로 다시 골목에서 외치도록 함께하기", "Help Grandpa Dongpal, an Eunhaeng-dong sock seller who lost their voice box, call out in the alley again with an electrolarynx"], "buzzVoiceDone", 1],
    ["acornword", "u", ["도토리 한 알", "One Acorn"], ["송촌 공부방의 선택적 함구증 아이 보늬가 말할 자리를 한 걸음씩 넓히도록 함께하기", "Help Bonui, a Songchon kid with selective mutism, widen the places they can speak, one step at a time"], "acornWordDone", 1],
    ["tenchecks", "u", ["사다리 한 칸", "One Rung Up"], ["궁동 대학원생 지온이 강박장애로 늘어난 확인을 상담과 사다리 연습으로 한 칸씩 줄이도록 함께하기", "Help Jion, a Gungdong grad student with OCD, cut down the checking one rung at a time through counseling and ladder practice"], "tenChecksDone", 1],
    ["eightfinger", "u", ["멈추고 넣는 손", "Stop-Then-Reach Hand"], ["관평 공단 도은이 프레스 사고 뒤 산재를 인정받고 여덟 손가락으로 다시 기타를 치도록 함께하기", "Help Doeun at the Gwanpyeong industrial park win an accident claim and play guitar again with eight fingers"], "eightFingerDone", 1],
    ["lowfloor", "u", ["경사판 선생님", "Ramp Teacher"], ["용전동 유빈이 전동 휠체어로 시내버스를 타고 출근하도록 기사님들과 연습하고 정류장을 고치게 돕기", "Help Yubin in Yongjeon-dong commute by city bus in a power wheelchair by training with drivers and getting stops fixed"], "lowFloorDone", 1],
    ["silverpad", "u", ["성벽 작전 코치", "The Wall Coach"], ["갈마동 경로당 어르신들이 게임 팀을 꾸려 구청 대회에 나가고 손주 세대와 리그를 열도록 돕기", "Help Galma-dong senior center elders form a game team, enter the district tournament and start a league with the grandkids' generation"], "silverPadDone", 1],
    ["oboklap", "u", ["공책 랩 크루", "Notebook Rap Crew"], ["대전역 오복 할머니가 한글 교실 시 공책으로 손주 시헌과 첫 랩을 만들어 시장 무대에 서도록 돕기", "Help Grandma Obok near Daejeon Station turn literacy-class poems into a first rap with grandkid Siheon and take the market stage"], "obokLapDone", 1],
    ["thidaword", "u", ["열네 살로 돌아가기", "Back to Fourteen"], ["노은동 띠다가 가족의 통역을 혼자 떠맡지 않고 열네 살 학생으로 돌아가도록 함께하기", "Help Thida in Noeun-dong stop carrying all the family's interpreting alone and get back to being a fourteen-year-old student"], "thidaWordDone", 1],
    ["raccoonboard", "u", ["자석 옮기는 사육사", "Magnet-Moving Keeper"], ["보문산 아래 동물원 수습 사육사 윤하가 ADHD에 맞는 일하는 법을 찾고 너구리 먹이 퍼즐로 자기 자리를 만들도록 돕기", "Help Yunha, a trainee zookeeper below Bomunsan, find ways of working that fit ADHD and carve out a place with raccoon dog food puzzles"], "raccoonBoardDone", 1],
    ["newwall", "u", ["다시 바르는 손", "Hands That Paper Again"], ["탄방동 도배 가게 정우가 출소 뒤 동네의 의심 속에서도 첫 현장과 두 번째 시작을 해내도록 함께하기", "Help Jeongu at a Tanbang-dong wallpaper shop make a first job and a second start, despite neighborhood suspicion after prison"], "newWallDone", 1],
    ["carerkid", "u", ["다섯 시의 동무", "Five O'Clock Companion"], ["신성동 태하가 뇌졸중을 겪은 엄마를 돌보면서도 과학 동아리와 자기 자신을 놓지 않도록 함께하기", "Help Taeha in Sinseong-dong care for Mom after a stroke without giving up the science club, or themselves"], "carerKidDone", 1],
    ["onestop", "u", ["문 옆자리 동무", "Door-Seat Companion"], ["관저동 소은이 공황 발작 뒤 끊었던 출근 버스를 한 정거장씩 다시 타도록 함께하기", "Help Soeun in Gwanjeo-dong ride the commuter bus again, one stop at a time, after a panic attack"], "oneStopDone", 1],
    ["onelegbreak", "u", ["한 박자 늦게", "One Beat Late"], ["은행동 비보이 세찬이 의족을 단 채 크루 연습실로 돌아가 거리 배틀 무대에 다시 서도록 함께하기", "Help Sechan, a b-boy in Eunhaeng-dong with a prosthetic leg, return to the crew and the street battle stage"], "oneLegBreakDone", 1],
    ["hatday", "u", ["별 모자 사서", "Star Cap Librarian"], ["송촌동 아린이 원형 탈모를 숨기지 않고 자기가 고른 방법으로 반 단체 사진을 찍도록 돕기", "Help Arin in Songchon-dong, who has alopecia areata, take the class photo their own chosen way"], "hatDayDone", 1],
    ["shakyseal", "u", ["물결 획", "Rippled Stroke"], ["봉명동 경순 할머니가 떨리는 손으로도 다슬의 첫 도장을 새기도록 돕기", "Help Grandma Gyeongsun in Bongmyeong-dong carve Daseul's first seal despite shaking hands"], "shakySealDone", 1],
    ["keyreturn", "u", ["느린 버스 동무", "Slow Bus Buddy"], ["전민동 정호 할아버지가 운전면허를 내려놓고 손주 나린과 버스를 처음부터 배우도록 함께하기", "Help Grandpa Jeongho in Jeonmin-dong give up the driver's license and learn the bus from scratch with grandkid Narin"], "keyReturnDone", 1],
    ["dadbraid", "u", ["세 가닥의 조교", "Assistant of Three Strands"], ["가양동에서 혼자 아이를 키우는 연우 아빠가 학예회 날 채이 머리를 직접 땋도록 함께 연습하기", "Practice with Yeonu, a single dad in Gayang-dong, until they can braid Chaei's hair themselves on talent show day"], "dadBraidDone", 1],
    ["samecolor", "u", ["무늬로 나누는 사람", "The One Who Sorts by Pattern"], ["갈마동 축구 교실에서 색약이 있는 겨레와 모두가 덜 헷갈리는 판 만들기", "Make the game less confusing for everyone, starting with Gyeore's color deficiency, at Galma-dong kids' soccer"], "sameColorDone", 1],
    ["midnightcharge", "u", ["두 칸 떨어진 자리", "Two Seats Away"], ["대전역 대합실에서 집을 나온 열여섯 새결이 스스로 다음 걸음을 고르기까지 곁에 있기", "Stay near Saegyeol, 16 and away from home, at the Daejeon Station waiting hall until they choose their own next step"], "midnightChargeDone", 1],
    ["goryeoroots", "u", ["세 나라 말의 이웃", "Neighbor in Three Languages"], ["노은에서 고려인 4세 사샤가 자기 뿌리를 부족함이 아니라 이야기로 꺼내도록 곁에 있기", "Stand by Sasha, a fourth-generation Koryo-saram in Noeun, until they tell their roots as a story rather than a lack"], "goryeoRootsDone", 1],
    ["nongma", "u", ["한 그릇의 고향", "A Bowl of Home"], ["보문산 아래 국숫집에서 함경도에서 온 금별이 고향 감자 국수를 자기 말로 내놓도록 곁에 있기", "Help Geumbyeol, from Hamgyeong Province, serve hometown potato noodles in their own words at a noodle shop below Bomunsan"], "nongmaDone", 1],
    ["soberday", "u", ["곁에 있는 이웃", "The Neighbor Who Stayed"], ["탄방동 치킨집 창식 사장님이 술을 끊은 지 삼백예순다섯 날이 되도록 곁에 있기", "Stand by Changsik of the Tanbang-dong chicken shop until day 365 without a drink"], "soberDayDone", 1],
    ["swingdad", "u", ["놀이터의 어른 이웃", "Grown-up Neighbor at the Playground"], ["신성동 놀이터에서 육아휴직 중인 동백 곁에 어른 이웃을 만들어 주기", "Help Dongbaek, on parental leave, find grown-up neighbors at the Sinseong-dong playground"], "swingDadDone", 1],
    ["yellowpage", "u", ["천천히 읽는 책장지기", "Keeper of the Slow Shelf"], ["관저동 서점에서 난독증이 있는 루다가 자기에게 맞는 읽는 길을 찾도록 곁에 있기", "Help Ruda, who has dyslexia, find a way of reading that fits them at the Gwanjeo-dong bookshop"], "yellowPageDone", 1],
    ["letterdesk", "u", ["편지 책상의 손", "The Hand at the Letter Desk"], ["은행동 편지 책상에서 한석 할아버지와 함께 손님들의 편지를 받아 적고 할아버지의 편지까지 쓰기", "Take down customers' letters with Grandpa Hanseok at the Eunhaeng-dong letter desk, and finally write Grandpa Hanseok's own"], "letterDeskDone", 1],
    ["haegeumtic", "u", ["편하게 듣는 귀", "The Relaxed Listener"], ["송촌에서 투렛이 있는 예강이 동춘당 공원 국악 마당에서 해금을 끝까지 연주하도록 곁에 있기", "Stay with Yegang, who has Tourette's, until they play the haegeum all the way through at the Dongchundang park festival in Songchon"], "haegeumTicDone", 1],
    ["doorbag", "u", ["기다려 주는 어른", "A Grown-up Who Waits"], ["유성 봉명동 위탁 가정의 열세 살 새솔이 첫 생일을 맞고 가방에서 한 가지를 꺼내기까지 곁에 있기", "Stay with Saesol, 13, in foster care in Bongmyeong-dong, through a first birthday until they take one thing out of the bag"], "doorBagDone", 1],
    ["threeseconds", "u", ["기다리는 청중", "The Audience That Waits"], ["관평 테크노밸리에서 말을 더듬는 온유가 투자 설명회를 직접 끝까지 발표하도록 함께 연습하기", "Practice with Onyu, who stutters, until they deliver the whole investor pitch themselves in Gwanpyeong Techno Valley"], "threeSecondsDone", 1],
    ["lastfarewell", "u", ["이웃의 배웅", "A Neighbor's Farewell"], ["가양동에서 연고 없이 떠난 봉수 할아버지를 동네 사람들과 함께 배웅하기", "See off Grandpa Bongsu, who passed with no next of kin, together with Gayang-dong neighbors"], "lastFarewellDone", 1],
    ["dawntofu", "u", ["쪽지 한 장의 이웃", "Neighbor of One Note"], ["갈마동 두부집에서 삼 년 동안 방에만 있던 선재가 아침 계산대에 서도록 곁에 있기", "Stay alongside Seonjae, who spent three years in their room, until they stand at the morning counter of the Galma-dong tofu shop"], "dawnTofuDone", 1],
    ["oldjeogori", "u", ["옛 옷 살리는 손", "Mender of Old Clothes"], ["대전역 중앙시장에서 할머니의 쉰여덟 해 된 저고리를 자르지 않고 고쳐 팔순 잔치에 입히기", "Mend Grandma's 58-year-old jeogori without cutting it, in time for their 80th birthday"], "oldJeogoriDone", 1],
    ["quiethour", "u", ["조용한 시장 길잡이", "Quiet Market Guide"], ["노은 농수산물시장에 자폐가 있는 아이도 장 볼 수 있는 조용한 한 시간 만들기", "Create a quiet hour at the Noeun market so an autistic child can shop too"], "quietHourDone", 1],
    ["firstmeal", "u", ["첫 밥상 조수", "First Meal Helper"], ["보문산 아래 혼자 된 할아버지가 처음으로 자기 밥상을 차리도록 돕기", "Help a recently widowed grandpa below Bomunsan cook their own meals for the first time"], "firstMealDone", 1],
    ["youngcare", "u", ["스물네 칸 친구", "Friend of the Twenty-Four Boxes"], ["탄방동에서 가족을 돌보는 열아홉 청년에게 자기 시간을 찾아 주기", "Help a nineteen-year-old family caregiver in Tanbang-dong find time of their own"], "youngCareDone", 1],
    ["wormbox", "u", ["지렁이 상자 조수", "Worm Box Assistant"], ["신성동 아파트에서 반대하던 이웃들과 함께 지렁이 퇴비 상자 키우기", "Grow a worm compost box with once-skeptical neighbors at a Sinseong-dong apartment"], "wormBoxDone", 1],
    ["sharecab", "u", ["합승 택시 조 짜기", "Ride-Share Planner"], ["관저 산자락 마을 어르신 넷의 병원 택시를 한 대로 묶기", "Combine four elders' hospital taxis into one in a Gwanjeo hillside village"], "shareCabDone", 1],
    ["handshoe", "u", ["번개 뒤꿈치 조수", "Lightning Heel Assistant"], ["은행동 수제화 장인과 다리 길이가 다른 아이의 달리기 신발 만들기", "Make running shoes for a kid with uneven legs with an Eunhaeng-dong shoemaker"], "handShoeDone", 1],
    ["ringring", "u", ["전화 연습 상대", "Practice Call Partner"], ["송촌 분식집에서 전화가 무서운 알바와 전화 받는 법을 같이 만들기", "Help a phone-shy part-timer at a Songchon snack shop learn to take calls"], "ringRingDone", 1],
    ["blossomwalk", "u", ["꽃길 휠체어 길잡이", "Blossom Path Wheelchair Guide"], ["유성 요양원 휠체어 어르신들을 벚꽃길까지 모시고 나가기", "Take wheelchair-using residents of a Yuseong care home out to the cherry blossom path"], "blossomWalkDone", 1],
    ["bluelight", "u", ["빛으로 지키는 동료", "Coworker Who Guards With Light"], ["관평 공단 공장에서 청각장애 동료와 함께 소리 대신 빛과 손말로 안전을 만들기", "Build safety with light and signs instead of sound, alongside a deaf coworker at a Gwanpyeong factory"], "blueLightDone", 1],
    ["firsterrand", "u", ["첫 심부름 지킴이", "First Errand Guardian"], ["가양시장 사람들과 일곱 살 아이의 첫 혼자 심부름을 몰래 지켜보기", "Quietly watch over a seven-year-old's first solo errand with the Gayang market folks"], "firstErrandDone", 1],
    ["aptcast", "u", ["이웃 화분 당번", "Neighborhood Plant Sitter"], ["갈마동 아파트에서 입원한 할머니의 화분 서른 개를 이웃과 함께 돌보기", "Look after a hospitalized grandma's thirty plants with neighbors at a Galma-dong apartment"], "aptCastDone", 1],
    ["railhouse", "u", ["관사촌 견습 신호원", "Railway House Trainee"], ["소제동 관사촌 옛 신호원 할아버지의 신호등과 일지를 구경꾼 사이에서 지키기", "Protect a retired signal worker's lamp and logs among sightseers in Sojae-dong railway housing"], "railHouseDone", 1],
    ["benchchess", "u", ["벤치 체스 모임지기", "Bench Chess Host"], ["노은 공원 벤치에서 할아버지와 전학생을 이어 동네 체스 모임 열기", "Connect a grandpa and a transfer student to start a neighborhood chess group on a Noeun park bench"], "benchChessDone", 1],
    ["alleyplate", "u", ["골목 길잡이", "Alley Wayfinder"], ["문화동 비탈 골목에 주민들과 갈림길 화살표와 손그림 지도 만들기", "Make fork arrows and a hand-drawn map with residents of a Munhwa-dong hillside alley"], "alleyPlateDone", 1],
    ["budgetstop", "u", ["정류장 그늘 제안자", "Bus Stop Shade Proposer"], ["탄방동 정류장에 주민참여예산으로 그늘과 의자를 만들기", "Get shade and seats at a Tanbang-dong bus stop through the participatory budget"], "budgetStopDone", 1],
    ["failnight", "u", ["망했다 박수", "Applause for Failure"], ["신성동 북카페에서 연구원과 학생이 실패한 실험을 발표하는 밤을 열기", "Start a night at a Sinseong-dong café where researchers and students present failed experiments"], "failNightDone", 1],
    ["kidclinic", "u", ["통역 짝", "Interpreter Buddy"], ["관저동 소아과에 그림 문진표를 만들고 이주 가정 부모가 통역 짝이 되도록 돕기", "Make a picture intake form at a Gwanjeo-dong pediatric clinic and help a migrant parent become an interpreter buddy"], "kidClinicDone", 1],
    ["memoryshop", "u", ["기억 지킴이", "Memory Keeper"], ["은행동 상가 가게들을 치매 어르신을 알아보고 지키는 기억 지킴이 가게로 엮기", "Link the Eunhaeng-dong mall shops into memory keeper shops that recognize and look after an elder with dementia"], "memoryShopDone", 1],
    ["guiderun", "u", ["가이드 러너", "Guide Runner"], ["송촌에서 시력을 잃은 러너와 끈 하나로 같이 달려 십 킬로미터 대회를 마치기", "Run with a visually impaired runner on one tether in Songchon and finish a 10 km race"], "guideRunDone", 1],
    ["roomcheck", "u", ["확인하는 새내기", "Freshman Who Checks"], ["유성 궁동 새내기가 원룸 계약 전 등기부, 특약, 확정일자를 확인하도록 돕고 다음 새내기에게 잇기", "Help a Gungdong freshman check the register, special terms, and fixed date before a lease, then pass it on"], "roomCheckDone", 1],
    ["smellmap", "u", ["탓하기 전에 적기", "Log Before You Blame"], ["관평동 아파트 냄새를 일기로 모아 공장 대신 진짜 원인을 찾고 같이 쓰는 표를 만들기", "Track a Gwanpyeong-dong apartment odor in a diary, find the real source instead of the factory, and start a shared log"], "smellMapDone", 1],
    ["firstpedal", "u", ["두발자전거 조교", "Two-Wheel Assistant"], ["가양동 할머니가 예순여덟에 자전거를 배우고 친구들 교실을 열도록 돕기", "Help a Gayang-dong grandmother learn to ride at sixty-eight and start a class for friends"], "firstPedalDone", 1],
    ["roofcoat", "u", ["옥상 반상회", "Rooftop Meeting"], ["갈마동 빌라 여덟 집이 함께 옥상 방수를 하고 당번을 잇게 하기", "Get eight villa households in Galma-dong to waterproof the roof together and keep a roster"], "roofCoatDone", 1],
    ["solotrain", "u", ["혼자 기차 길잡이", "Solo Train Guide"], ["대전역에서 열세 살 아이의 첫 혼자 기차 여행을 돕고 다른 아이에게 잇기", "Help a thirteen-year-old take their first solo train from Daejeon Station and pass it on"], "soloTrainDone", 1],
    ["aedmap", "u", ["초록 상자 지킴이", "Green Box Keeper"], ["노은역 둘레 자동심장충격기 지도를 만들고 심폐소생 교실을 열기", "Map the defibrillators around Noeun Station and start a CPR class"], "aedMapDone", 1],
    ["twighut", "u", ["숲에 돌려준 집", "House Returned to the Forest"], ["보문산 숲 유치원 아이들과 떨어진 가지로 집을 짓고 숲에 돌려주기", "Build a fallen-branch house with Bomunsan forest kindergarteners and give it back to the forest"], "twigHutDone", 1],
    ["firstcontract", "u", ["계약서 먼저", "Contract First"], ["둔산 분식집에서 열일곱 알바생이 사장님과 첫 근로계약서를 쓰고 다음 알바생에게 넘기기", "Help a seventeen-year-old write a first work contract with a Dunsan snack shop manager and pass it on"], "firstContractDone", 1],
    ["hillroute", "u", ["노선 제안자", "Route Proposer"], ["신성동 언덕 어르신들을 위해 마을버스 노선을 세어 제안하고 정류장 이름 짓기", "Count, propose, and name a village bus route for the elders on the Sinseong-dong hill"], "hillRouteDone", 1],
    ["toollib", "u", ["공구 사서", "Tool Librarian"], ["관저동 경비실 옆 공구 도서관을 열고 이웃에게 넘기기", "Open a tool library by the Gwanjeo-dong guard post and hand it to the neighbors"], "toolLibDone", 1],
    ["dayshop", "u", ["골목 가게 열쇠", "Alley Shop Key"], ["은행동 빈 가게를 학생들과 일주일 열고 다음 팀에 열쇠 넘기기", "Run an empty Eunhaeng-dong shop for a week with students and pass the key on"], "dayShopDone", 1],
    ["hanjidoor", "u", ["문 바르는 손", "Door Paper Hands"], ["송촌 사랑방 창호지 문을 아이들과 새로 바르고 잎 창을 넣기", "Repaper the Songchon sarangbang doors with the kids and press in leaf windows"], "hanjiDoorDone", 1],
    ["sortboard", "u", ["골목 그림판", "Alley Board Maker"], ["봉명동 원룸 골목에 글 대신 그림으로 된 분리수거 안내판을 세우고 옆 골목에 넘기기", "Put up a picture-based recycling board in a Bongmyeong-dong alley and pass it to the next alley"], "sortBoardDone", 1],
    ["toadpond", "u", ["맹꽁이 이웃", "Toad Neighbor"], ["관평동 공사장 옆 맹꽁이를 새 웅덩이로 옮기고 이듬해 울음을 다시 듣기", "Move the toads by the Gwanpyeong-dong site to a new pond and hear them call again the next year"], "toadPondDone", 1],
    ["scamtext", "u", ["문자 지킴이", "Text Guardian"], ["송촌 경로당 어르신들이 수상한 문자를 서로 지켜 주게 상담소를 열고 넘기기", "Open a clinic at the Songchon seniors' center and hand it over so elders guard each other from scam texts"], "scamTextDone", 1],
    ["longrope", "u", ["긴 줄 구령꾼", "Long Rope Caller"], ["노은 5학년 2반이 한 명도 빼지 않고 서른 명이 긴 줄을 뛰기까지 돕기", "Help Noeun's Class 5-2 jump the long rope with all thirty, nobody left out"], "longRopeDone", 1],
    ["puppywalk", "u", ["퍼피워커 도우미", "Puppy Raiser's Helper"], ["예비 안내견 자두가 원도심 길을 익혀 하경의 파트너로 졸업하기까지 돕기", "Help guide dog in training Jadu learn the downtown streets and graduate as Hagyeong's partner"], "puppyWalkDone", 1],
    ["hearingaid", "u", ["얼굴 보고 말하는 사람", "Face-to-Face Talker"], ["덕순 할머니가 보청기로 소리를 되찾아 손주 결혼식 축사를 하기까지 곁에 있기", "Stay by Grandma Deoksun's side as hearing aids bring sound back, all the way to the wedding toast"], "hearingAidDone", 1],
    ["steppingstone", "u", ["징검다리 놓는 사람", "Stepping Stone Setter"], ["유성천 징검다리 빈 돌 셋을 아이 보폭에 맞춰 다시 놓기", "Relay the three missing Yuseong Stream stepping stones at a child's stride"], "steppingStoneDone", 1],
    ["liftpause", "u", ["계단 정거장지기", "Stair Station Keeper"], ["관저동 아파트 한 라인을 승강기 없는 삼 주 동안 계단으로 함께 버티기", "Help an apartment line in Gwanjeo-dong get through three weeks without an elevator, together on the stairs"], "liftPauseDone", 1],
    ["stairpulley", "u", ["계단 도르래 기술자", "Stair Pulley Rigger"], ["중구 남쪽 백열두 계단 옆에 줄과 도르래로 짐 올리는 길 만들기", "Rig a rope-and-pulley line to haul things up 112 hillside steps in south Jung-gu"], "stairPulleyDone", 1],
    ["streetmag", "u", ["빨간 조끼의 단골", "Red Vest Regular"], ["대전역 동광장 거리 잡지 판매원과 한 겨울을 지나 보증금을 채우기", "See a Daejeon Station street magazine vendor through a winter to a full housing deposit"], "streetMagDone", 1],
    ["wingcount", "u", ["나비 세는 사람", "Butterfly Counter"], ["신성동 나비 세기를 그물 대신 수첩으로, 빈칸은 정직하게 한 해 마치기", "Finish a year of the Sinseong butterfly count with a notebook instead of a net, blanks recorded honestly"], "wingCountDone", 1],
    ["oldworkbook", "u", ["참고서 물림 도우미", "Workbook Hand-Me-Down Helper"], ["갈마동 졸업식 날 참고서 산을 다음 학년에게 물려주는 장터로 바꾸기", "Turn a graduation-day workbook pile in Galma-dong into a market for the next class"], "oldWorkbookDone", 1],
    ["jurybox", "u", ["쪽지 쓰는 배심원", "Note-Taking Juror"], ["둔산 국민참여재판에서 본 것만 적고 끝까지 들어 평의를 마치기", "At a Dunsan citizen participation trial, write only what you saw and hear everyone out to the end of deliberations"], "juryBoxDone", 1],
    ["boardtable", "u", ["목요일 밥상 당번", "Thursday Table Helper"], ["궁동 하숙집 저녁상을 원룸 사람 열다섯이 둘러앉는 상으로 다시 차리기", "Bring the Gung-dong boarding-house table back to life with fifteen studio-dwellers around it"], "boardTableDone", 1],
    ["playdesign", "u", ["놀이터 그리는 사람", "Playground Sketcher"], ["관평동 놀이터를 아이들 그림, 휠체어 길, 그늘 벤치로 다시 그리기", "Redraw a Gwanpyeong playground with kids' drawings, a wheelchair route, and the shady bench"], "playDesignDone", 1],
    ["seedlib", "u", ["씨앗 서랍 도우미", "Seed Drawer Helper"], ["노은 씨앗 도서관의 갑수 마늘을 서른 집 베란다로 보냈다가 두 배로 돌려받기", "Send Gapsu Garlic from the Noeun seed library to thirty balconies and get it back doubled"], "seedLibDone", 1],
    ["sharefridge", "u", ["나눔 냉장고 당번", "Share Fridge Rota"], ["송촌 나눔 냉장고를 텅 빈 날부터 쪽지 공책이 두꺼워질 때까지 함께 굴리기", "Help run the Songchon share fridge from its empty first days to a notebook thick with notes"], "shareFridgeDone", 1],
    ["meterquilt", "u", ["계량기 이불 도우미", "Meter Blanket Helper"], ["선화동 골목 열두 집 계량기를 한 겨울 내내 얼지 않게 지키기", "Keep all twelve meters in a Seonhwa alley from freezing for a whole winter"], "meterQuiltDone", 1],
    ["stewbattle", "u", ["찌개 대결 도우미", "Stew Battle Helper"], ["가양동 경로당 팀과 원룸 청년 팀의 찌개 대결을 도와 한 솥으로 끝내기", "Help the Gayang seniors and studio-apartment youth through their stew battle and end it in one pot"], "stewBattleDone", 1],
    ["swinggift", "u", ["그네 탐정단 조수", "Swing Detective Assistant"], ["관저동 놀이터 그네 위 나무 선물의 주인을 아이들과 찾아내고 고마움을 갚기", "Track down who leaves wooden gifts on a Gwanjeo playground swing with the kids, and return the kindness"], "swingGiftDone", 1],
    ["plantclinic", "u", ["화분 병원 조수", "Plant Clinic Assistant"], ["도룡동 은퇴 식물 연구원과 동네 화분 병원을 꾸려 할머니의 게발선인장을 살리기", "Help a retired plant researcher run a neighborhood plant clinic in Doryong and save a grandma's Christmas cactus"], "plantClinicDone", 1],
    ["nightroute", "u", ["밤 버스 세는 사람", "Night Bus Counter"], ["관평 공단 야간 조가 밤 열 시 반에도 집에 갈 버스를 얻도록 승객을 세고 시청을 설득하기", "Count riders and win over city hall so the Gwanpyeong night shift still has a bus home at 10:30 p.m."], "nightRouteDone", 1],
    ["guardrest", "u", ["휴게실 지킴이", "Rest Room Keeper"], ["월평동 아파트 경비원이 계단 밑이 아닌 진짜 휴게실에서 쉬도록 주민들과 바꾸기", "Work with residents so a Wolpyeong apartment guard can rest in a real rest room, not under the stairs"], "guardRestDone", 1],
    ["berryfarm", "u", ["같이 농장 단골", "Together Farm Regular"], ["보문산 아래 발달장애 청년들의 블루베리 농장이 풍년을 팔 길을 찾도록 돕기", "Help a Bomunsan blueberry farm run with young adults with developmental disabilities sell its bumper crop"], "berryFarmDone", 1],
    ["plazasax", "u", ["광장 시간표지기", "Plaza Scheduler"], ["대전역 서광장 색소폰과 기타 버스커가 상인, 역무원과 시간을 나누고 같이 무대에 서도록 돕기", "Help the sax player and guitar busker on Daejeon Station plaza share time with shops and staff, and play together"], "plazaSaxDone", 1],
    ["uniformswap", "u", ["옷장지기", "Closet Keeper"], ["탄방동 중학교 졸업생 교복을 모아 누구나 치수를 바꿔 입는 옷장 열기", "Collect graduates' uniforms and open a closet in Tanbang where any kid can swap sizes"], "uniformSwapDone", 1],
    ["cornstall", "u", ["출구 앞 중재인", "Exit 3 Mediator"], ["노은역 3번 출구 옥수수 노점이 길도 비우고 거리 가게 허가도 받도록 돕기", "Help the Noeun Station corn stall clear the path and get a street-stall permit"], "cornStallDone", 1],
    ["alleyfire", "u", ["골목 소방 반장", "Alley Fire Captain"], ["은행동 노포 골목 서른두 가게의 소화기와 소방차 길을 챙기기", "Get extinguishers and fire-truck access sorted for all thirty-two shops in an Eunhaeng-dong alley"], "alleyFireDone", 1],
    ["rollernight", "u", ["롤러장 기차 맨 앞", "Head of the Skate Train"], ["스무 해 닫혀 있던 송촌 지하 롤러장을 동네 축제 날 하룻밤 다시 열기", "Reopen the Songchon basement roller rink for one festival night after twenty years"], "rollerNightDone", 1],
    ["lakeduck", "u", ["흰 오리 이사꾼", "Duck Mover"], ["도안 호수공원에 버려진 흰 집오리 둘이 겨울 전에 새 연못을 찾도록 돕기", "Help two abandoned white ducks at Doan Lake Park find a new pond before winter"], "lakeDuckDone", 1],
    ["morningcart", "u", ["아침 수레꾼", "Morning Cart Crew"], ["가양동 중학교 앞에서 아침을 거르는 아이들에게 누구나 먹는 아침 수레 열기", "Open a breakfast cart for everyone at the Gayang middle school gate, so kids stop skipping breakfast"], "morningCartDone", 1],
    ["woodboat", "u", ["갈마호 선원", "Galma Crew"], ["통영 조선소 목수였던 갈마동 할아버지의 나무배를 동네 아이들과 완성해 갑천에 띄우기", "Help a retired Tongyeong shipwright in Galma finish a wooden boat with the neighborhood kids and launch it on the Gapcheon"], "woodBoatDone", 1],
    ["deerpath", "u", ["고라니 길잡이", "Deer Path Guide"], ["신성동 연구단지 고라니가 찻길 대신 굴다리로 갑천에 가도록 길 내기", "Help the Sinseong water deer reach the Gapcheon through the underpass instead of across the road"], "deerPathDone", 1],
    ["wheelhoop", "u", ["다섯 번째 바퀴", "The Fifth Wheel"], ["넷뿐이던 중구 휠체어 농구팀이 다섯을 채워 첫 통합 경기에 나가도록 돕기", "Help a four-player Jung-gu wheelchair basketball team find a fifth and play its first integrated game"], "wheelHoopDone", 1],
    ["dawnline", "u", ["새벽 쉼터지기", "Dawn Shelter Keeper"], ["대전역 새벽 인력사무소 앞 사람들이 쉼터와 따뜻한 차를 얻도록 돕기", "Help the people waiting at the Daejeon Station day-labor office get a shelter and a warm cup"], "dawnLineDone", 1],
    ["parkpuzzle", "u", ["정자 퍼즐 모임", "Pavilion Puzzler"], ["둔산 공원 정자 천 조각 퍼즐을 동네 사람들과 두 주 만에 완성하기", "Finish the thousand-piece puzzle at the Dunsan park pavilion with the neighbors in two weeks"], "parkPuzzleDone", 1],
    ["kestrelnest", "u", ["둥지 지킴이", "Nest Keeper"], ["전민동 14층 베란다 황조롱이 가족이 무사히 둥지를 떠나도록 이웃들과 지켜보기", "Watch over the Jeonmin balcony kestrels with the neighbors until the chicks safely fledge"], "kestrelNestDone", 1],
    ["brassband", "u", ["합주단 매니저", "Brass Band Manager"], ["관악부가 없어진 노은 아이들이 동네 금관 합주단으로 다시 불게 돕기", "Help the Noeun kids who lost their school band play again as a neighborhood brass"], "brassBandDone", 1],
    ["skatelot", "u", ["보드장 중재인", "Skate Lot Mediator"], ["유성 광장에서 쫓겨나던 아이들이 상가 주차장 주말 보드장을 얻도록 돕기", "Help the kids chased off the Yuseong plaza win a weekend skate lot in the arcade garage"], "skateLotDone", 1],
    ["grancafe", "u", ["어르신 카페 단골", "Seniors' Café Regular"], ["선화동 어르신 카페에서 그만두려던 일흔셋 바리스타가 수석 바리스타가 되기까지 곁에 있기", "Stand by a seventy-three-year-old barista in Seonhwa-dong until they go from almost quitting to head barista"], "granCafeDone", 1],
    ["sockseat", "u", ["방석 정류장 지기", "Cushion Stop Keeper"], ["관저 경로당 양말목 뜨개 모임과 정류장 열네 곳 의자에 방석 깔기", "Cover the benches at fourteen Gwanjeo bus stops with cushions from the seniors' sock-loop circle"], "sockSeatDone", 1],
    ["pepperroof", "u", ["옥상 고추 지킴이", "Rooftop Pepper Keeper"], ["송촌 아파트 옥상에 공동 건조대를 열어 할머니들의 고추를 말리고 고춧가루 나누기", "Open a shared rooftop drying space in a Songchon apartment so the grandmas can sun-dry peppers and share the powder"], "pepperRoofDone", 1],
    ["cherrymove", "u", ["벚나무 이삿짐꾼", "Cherry Tree Mover"], ["갈마동 재건축 단지의 사십 년 된 벚나무를 동네 공원으로 옮겨 다음 봄 꽃 피우기", "Move forty-year-old cherry trees from a Galma-dong redevelopment site to a local park and see them bloom the next spring"], "cherryMoveDone", 1],
    ["banhmi", "u", ["첫 가게 단골", "First Shop Regular"], ["가양 시장에 반미 가게를 여는 란 사장님을 도와 이웃 가게들과 함께 자리 잡게 하기", "Help Lan open a banh mi shop in the Gayang market and settle in alongside the neighboring stalls"], "banhMiDone", 1],
    ["alleychair", "u", ["골목 의자 지기", "Alley Chair Keeper"], ["유성 시장 오르막 골목에 버려진 의자를 고쳐 쉬어 가는 자리 서른 곳 만들기", "Fix up discarded chairs and make thirty resting spots along the uphill alley to the Yuseong market"], "alleyChairDone", 1],
    ["nightcare", "u", ["밤 돌봄방 이웃", "Evening Care Neighbor"], ["관평 교대 근무 부모의 아이들을 위한 경로당 저녁 돌봄방 열기", "Open an evening care room in the Gwanpyeong seniors' room for the kids of shift-working parents"], "nightCareDone", 1],
    ["liftboard", "u", ["질문판 지기", "Question Board Keeper"], ["노은 아파트 엘리베이터 포스트잇 하나로 한 라인 서른 집이 서로 인사하게 만들기", "Turn one sticky note in a Noeun elevator into thirty households who say hello"], "liftBoardDone", 1],
    ["puppetshow", "u", ["다락방 인형 손", "Attic Puppet Hand"], ["대흥동 옛 인형극단을 다시 꾸려 소아 병동 아이들 앞에서 공연하기", "Revive the old Daeheung-dong puppet troupe and perform for the kids on a children's ward"], "puppetShowDone", 1],
    ["rainwatch", "u", ["반지하 골목 파수꾼", "Basement Alley Watch"], ["중구 남쪽 반지하 골목에 큰비 오는 밤 서로 깨우는 연락망과 물막이판 갖추기", "Set up a call chain and flood barriers so a southern Jung-gu basement alley can wake each other on heavy-rain nights"], "rainWatchDone", 1],
    ["doorname", "u", ["이름 문패 조판공", "Nameplate Typesetter"], ["대전역 뒤 쪽방 골목의 겨울을 막고 이웃마다 원하는 이름을 활판 문패로 걸기", "Weatherproof the alley rooms behind Daejeon Station and hang letterpress nameplates with the names each neighbor chooses"], "doorNameDone", 1],
    ["darkhour", "u", ["별 보는 시간 지기", "Stargazing Hour Keeper"], ["신성동 단지와 상가가 한 시간 불을 줄여 은하수를 보는 밤 만들기", "Get a Sinseong-dong complex and its shops to dim the lights for an hour and see the Milky Way"], "darkHourDone", 1],
    ["grannote", "u", ["알림장 도우미", "Notice Helper"], ["관저동에서 손주를 키우는 할머니가 알림장, 숙제, 공개수업을 당당히 해내게 돕기", "Help a Gwanjeo-dong grandma raising a grandkid take on school notices, homework, and open class day"], "granNoteDone", 1],
    ["lakevillage", "u", ["물 밑 마을 지도꾼", "Drowned Village Mapmaker"], ["대청호에 잠긴 마을을 실향민들의 기억으로 천 지도에 다시 그리기", "Redraw a village flooded by Daecheong Lake on cloth, from the memories of those who left it"], "lakeVillageDone", 1],
    ["firstroom", "u", ["첫 방 이웃", "First Room Neighbor"], ["갈마동 원룸에서 혼자 사는 열여덟 하늬의 첫 해를 이웃과 함께 버티기", "Help eighteen-year-old Hanui get through a first year alone in a Galma-dong studio, with the neighbors"], "firstRoomDone", 1],
    ["lifephoto", "u", ["인생 사진 조수", "Best Photo Assistant"], ["유성 시장 사진관에서 어르신 서른한 분의 인생 사진을 찍어 걸기", "Help the Yuseong market studio shoot and hang best-ever portraits of thirty-one elders"], "lifePhotoDone", 1],
    ["lastclass", "u", ["마지막 종지기", "Last Bell Ringer"], ["문 닫는 가양동 언덕 학교의 61년치 졸업생을 마지막 날 한 운동장에 모으기", "Gather sixty-one years of graduates onto one playground on the closing day of Gayang-dong's hilltop school"], "lastClassDone", 1],
    ["jangdok", "u", ["장독대 지킴이", "Jar Stand Keeper"], ["노은 옛 마을 장독 열두 개를 이웃이 함께 돌보는 공동 장독대로 옮기기", "Move twelve jars from old Noeun village to a shared jar stand the neighbors tend together"], "jangDokDone", 1],
    ["cricketfield", "u", ["둔치 크리켓 해설가", "Riverside Cricket Commentator"], ["관평 공단 크리켓 팀에게 일요일 구장을 찾아 동네 야구 동호회와 함께 첫 경기 열기", "Find a Sunday field for the Gwanpyeong factory cricket team and play a first match with the local baseball club"], "cricketFieldDone", 1],
    ["tugrope", "u", ["골목 줄꾼", "Alley Rope Puller"], ["은행동 갈라진 두 골목을 대보름 줄다리기로 한 줄에 세우기", "Get Eunhaeng-dong's two feuding alleys onto one rope for the full moon tug-of-war"], "tugRopeDone", 1],
    ["owlbus", "u", ["올빼미 노선 개척자", "Owl Route Pioneer"], ["유성 새벽 대리기사 귀갓길에 심야 버스를 정식 노선까지 함께 열기", "Help open a night bus for Yuseong's early-morning drivers, all the way to a permanent route"], "owlBusDone", 1],
    ["jobcard", "u", ["명함 건네는 사람", "Card Bearer"], ["노은 요양원 어르신들의 옛 직업 명함을 교환의 날까지 함께 만들기", "Help the Noeun care home residents make and trade their old job cards"], "jobCardDone", 1],
    ["riderrest", "u", ["쉼터 한 칸", "One-Room Rest Stop"], ["둔산 라이더 쉼터를 여는 날까지 함께하기", "Help open a rider rest stop in Dunsan"], "riderRestDone", 1],
    ["flowergate", "u", ["빈집 꽃밭 지기", "Empty House Gardener"], ["대전역 뒤 빈집 앞 쓰레기 더미를 가을 꽃밭까지 함께 바꾸기", "Help turn the trash pile at an empty house behind Daejeon Station into an autumn garden"], "flowerGateDone", 1],
    ["alleysound", "u", ["골목 소리 채집가", "Alley Sound Collector"], ["중구 골목 소리 지도를 들려주는 날까지 함께하기", "Help record the south Jung-gu alley sound map through its listening day"], "alleySoundDone", 1],
    ["longgreen", "u", ["초록불 재는 사람", "Green Light Timer"], ["용전 터미널 앞 보행 신호를 서른두 초로 늘릴 때까지 함께하기", "Help stretch the Yongjeon terminal crosswalk signal to thirty-two seconds"], "longGreenDone", 1],
    ["gateball", "u", ["공원 시간표 지기", "Park Schedule Keeper"], ["관평 공원 게이트볼장을 세대 섞인 한 판까지 함께 나누기", "Help share the Gwanpyeong gateball court all the way to a mixed-generation game"], "gateBallDone", 1],
    ["poemwall", "u", ["늦은 글씨 짝꿍", "Late Letters Partner"], ["탄방 한글 교실 시화전을 끝까지 함께하기", "See the Tanbang literacy class through its poem exhibit"], "poemWallDone", 1],
    ["sidegate", "u", ["쪽문 여는 사람", "Gate Opener"], ["도안 두 단지 사이 등하굣길 쪽문을 여는 날까지 함께하기", "Help open a school-route gate between two Doan complexes"], "sideGateDone", 1],
    ["newstop", "u", ["정류장 이름 짓는 사람", "Stop Namer"], ["송촌 정류장에 새 이름이 불릴 때까지 함께하기", "Help Songchon's bus stop get a new name, all the way to the first announcement"], "newStopDone", 1],
    ["scrollgift", "u", ["한 글자 족자 도우미", "One-Character Scroll Helper"], ["갈마동 아이들의 감사 족자를 급식실에 걸 때까지 함께하기", "Help the Galma-dong kids hang their thank-you scroll in the cafeteria"], "scrollGiftDone", 1],
    ["boxstop", "u", ["박스 정거장 지기", "Box Stop Keeper"], ["은행동 폐지 리어카 밤길을 박스 정거장까지 함께 바꾸기", "Help make Eunhaeng-dong safer for a night cardboard collector, all the way to box stops"], "boxStopDone", 1],
    ["knifegrind", "u", ["장날 숫돌지기", "Market Whetstone Keeper"], ["유성 장날 칼갈이 자리를 두 숫돌로 다시 세우기", "Help rebuild the Yuseong market knife stand into a two-stone stall"], "knifeGrindDone", 1],
    ["pricetag", "u", ["칠판 가격표 서기", "Chalkboard Scribe"], ["중앙시장 과일 가게의 칠판 가격표를 장날까지 함께 달기", "Help put chalkboard prices on a Jungang Market fruit stall through market day"], "priceTagDone", 1],
    ["openfactory", "u", ["열린 공장 길잡이", "Open Factory Guide"], ["관평 나사 공장의 첫 열린 공장의 날을 함께 열기", "Help open the Gwanpyeong screw factory to kids for the first time"], "openFactoryDone", 1],
    ["braillepath", "u", ["노란 길 지킴이", "Yellow Line Keeper"], ["탄방 점자블록 길을 같이 걷는 날까지 함께 되찾기", "Help clear Tanbang's tactile paving through walk-together day"], "braillePathDone", 1],
    ["whybox", "u", ["왜요 답장 조수", "Why? Reply Assistant"], ["도룡 왜요 우체통의 밀린 답장을 질문 잔치까지 함께 쓰기", "Help clear the Why? Mailbox backlog through the question party"], "whyBoxDone", 1],
    ["villagecast", "u", ["단지 방송 원고지기", "Complex Broadcast Scriptwriter"], ["도안 아파트 방송을 주민 방송 날까지 함께 바꾸기", "Help remake the Doan complex broadcast through its first resident night"], "villageCastDone", 1],
    ["harmonica", "u", ["숲속 음악회 박자지기", "Forest Concert Timekeeper"], ["보문산 하모니카 동호회 숲속 음악회를 끝까지 함께하기", "See the Bomunsan harmonica club through its forest concert"], "harmonicaDone", 1],
    ["rooftopfilm", "u", ["옥상 영사기사", "Rooftop Projectionist"], ["송촌동 옥상 영화의 밤을 끝까지 함께 열기", "Put on the Songchon rooftop movie night from start to finish"], "rooftopFilmDone", 1],
    ["phonebooth", "u", ["부스 책방지기", "Booth Librarian"], ["갈마동 공중전화 부스 책방을 끝까지 함께 열기", "Open the Galma phone booth library from start to finish"], "phoneBoothDone", 1],
    ["terminalpiano", "u", ["대합실 조율 조수", "Waiting Hall Tuning Assistant"], ["복합터미널 대합실 피아노를 끝까지 함께 되살리기", "Bring the terminal waiting hall piano back to life"], "terminalPianoDone", 1],
    ["ginkgo", "u", ["은행 줍기 반장", "Ginkgo Pickup Captain"], ["선화동 은행나무 골목의 가을을 끝까지 함께하기", "See the Seonhwa ginkgo lane through to autumn's end"], "ginkgoDone", 1],
    ["umbrellabin", "u", ["우산 돌려보내는 사람", "Umbrella Homing Expert"], ["노은역 나눔 우산이 돌아오는 길을 끝까지 만들기", "Build the way home for the Noeun share umbrellas"], "umbrellaBinDone", 1],
    ["dictation", "u", ["숨은 받침 선생님", "Hidden Letter Teacher"], ["도룡동 니나의 첫 받아쓰기를 끝까지 함께하기", "See Nina through a first dictation test in Doryong"], "dictationDone", 1],
    ["nightexam", "u", ["새벽 과외 선생", "Dawn Tutor"], ["터미널 편의점 준서의 검정고시를 끝까지 함께하기", "See Junseo through the equivalency exam at the terminal store"], "nightExamDone", 1],
    ["firstswim", "u", ["물 친구", "Water Buddy"], ["도안 체육센터 임 할머니의 첫 25미터를 끝까지 함께하기", "See Grandma Im through a first twenty-five meters at Doan"], "firstSwimDone", 1],
    ["kidpaper", "u", ["명예 어린이 기자", "Honorary Kid Reporter"], ["관평 어린이 신문 창간호를 끝까지 함께하기", "See the Gwanpyeong kids' paper first issue through to the end"], "kidPaperDone", 1],
    ["cottonquilt", "u", ["솜틀 기계 정비사", "Cotton Machine Fixer"], ["중앙시장 솜틀집 할머니 솜이불을 끝까지 함께하기", "See Grandma's cotton quilt at the central market through to the end"], "cottonQuiltDone", 1],
    ["touchbook", "u", ["손끝 그림책 짓는 사람", "Touch Book Maker"], ["중구 작은 도서관 손으로 읽는 그림책을 끝까지 함께하기", "See the south Jung-gu touch book through to the end"], "touchBookDone", 1],
    ["bansang", "u", ["층간소음 탐정", "Noise Detective"], ["탄방동 아파트 쿵쿵 소리의 범인을 끝까지 찾기", "Solve the Tanbang apartment thumping to the end"], "bansangDone", 1],
    ["bojagi", "u", ["보자기 짓는 손", "Bojagi Maker"], ["유성 수선집 장날 보자기를 끝까지 함께하기", "See the Yuseong market-day bojagi through to the end"], "bojagiDone", 1],
    ["sharebike", "u", ["골목 정비사", "Alley Mechanic"], ["갈마 자전거포 나눔 자전거를 끝까지 함께하기", "See the Galma shared bikes through to the end"], "shareBikeDone", 1],
    ["poomsae", "u", ["품새 노래 선생님", "Form Song Teacher"], ["송촌 태권도장 하람이의 심사를 끝까지 함께하기", "See Haram through the Songchon belt test"], "poomsaeDone", 1],
    ["handtalk", "u", ["손가락 주문 도우미", "Finger Order Helper"], ["노은 포장마차 이야기를 끝까지 함께하기", "See the Noeun stall story through to the end"], "handTalkDone", 1],
    ["recordshop", "u", ["신청곡 배달부", "Request Courier"], ["은행동 레코드 가게의 마지막 신청곡을 끝까지 함께하기", "See the Eunhaeng-dong record shop's last request night through to the end"], "recordShopDone", 1],
    ["oldradio", "u", ["납땜 제자", "Solder Apprentice"], ["전민동 박사님의 라디오를 끝까지 함께 고치기", "Help Dr. Jeong in Jeonmin-dong fix the radio to the end"], "oldRadioDone", 1],
    ["tramwork", "u", ["화살표 선생님", "Arrow Teacher"], ["공사장 옆 떡집 이야기를 끝까지 함께하기", "See the rice cake shop by the construction through to the end"], "tramworkDone", 1],
    ["cellist", "u", ["맨 앞줄 관객", "Front-Row Fan"], ["지하철 첼로 그 사람의 첫 연주회를 맨 앞줄에서 보기", "Watch the subway cellist's first concert from the front row"], "cellistWent", 1],
    ["bikefix", "u", ["캠퍼스 자전거 의사", "Campus Bike Doctor"], ["자전거 스무 대 고치기", "Fix twenty bikes"], "bikeFixed", 20],
    ["badminton", "u", ["둔치의 복식조", "Riverside Doubles"], ["갑천 둔치 동호회 경기에서 다섯 번 이기기", "Win five games with the Gapcheon riverside club"], "badWins", 5],
    ["clawgame", "u", ["인형 수집가", "Plush Collector"], ["유성 인형뽑기에서 인형 여섯 가지 다 모으기", "Collect all six plushies from the Yuseong claw machines"], "clawKinds", 6],
    ["bathhouse", "u", ["개운 만점", "Perfectly Refreshed"], ["동네 목욕탕에서 개운함 90 넘기기", "Reach 90 refreshment at the bathhouse"], "bathBest", 90],
    ["teahouse", "u", ["찻잔 장인", "Master of the Cup"], ["월평 찻집에서 세 잔 모두 향긋하게 우리기", "Brew three perfect cups at the Wolpyeong tea house"], "teaPerfect", 1],
    ["museum6", "u", ["과학관 탐구왕", "Museum Explorer"], ["도룡 과학관 전시 도장 여섯 다 모으기", "Collect all six exhibit stamps at the Doryong science museum"], "museumStamps", 6],
    ["djbooth", "u", ["수요일 밤의 목소리", "Voice of Wednesday Night"], ["밤 라디오를 청취자 80명 넘게 진행하기", "Host a night radio show with over 80 listeners"], "djBest", 80],
    ["homecoming", "u", ["명절엔 집으로", "Home for the Holidays"], ["귀성 버스로 명절에 집에 다녀오기 두 번", "Ride the holiday bus home twice"], "homeTrips", 2],
    ["meetplan", "u", ["단톡방 총무", "Group Chat Organizer"], ["주말 약속을 잡아 셋이 다 모이기 다섯 번", "Get all three friends together on five planned weekends"], "meetPlanMet", 5],
    ["gym4", "u", ["넉 주 개근 헬린이", "Four-Week Gym Regular"], ["헬스장에 한 주 세 번씩 넉 주 이어 가기", "Hit the gym three times a week for four weeks straight"], "gymStreak", 4],
    ["climbv4", "u", ["관평 V4 클라이머", "Gwanpyeong V4 Climber"], ["실내 클라이밍장에서 V4 문제 완등하기", "Send a V4 problem at the climbing gym"], "climbBest", 5],
    ["zooday", "u", ["취향 저격 가이드", "Taste-Savvy Guide"], ["친구와 동물원에 가서 친구 기분 6 이상으로 하루 보내기", "Spend a zoo day with a friend whose mood reaches 6"], "zooMood", 6],
    ["stationpiano", "u", ["시청역 피아니스트", "City Hall Station Pianist"], ["대합실 피아노에서 세 곡 모두 다섯 마디 끝까지 치기", "Play all three songs to the fifth bar on the station piano"], "pianoSongs", 3],
    ["timecapsule", "u", ["60일 전의 나와 약속", "A Promise to Past Me"], ["타임캡슐을 열었을 때 그때 바라던 나가 되어 있기", "Open a time capsule having become who you hoped to be"], "capsuleMet", 1],
    ["nightorder", "u", ["야식 총무", "Snack Treasurer"], ["단톡방 모두가 당기던 야식을 시켜 다 같이 먹기", "Order the snack everyone in the chat was craving and eat together"], "nightOrderAll", 1],
    ["dormlaundry", "u", ["세탁실 매너왕", "Laundry Room Gentle Soul"], ["남의 빨래를 곱게 꺼내 주고 고맙다는 쪽지 받기", "Move someone's laundry gently and get a thank-you note"], "laundryThanks", 1],
    ["metrostamps", "u", ["1호선 완주", "Line 1 Complete"], ["도시철도 1호선 노은~대전역 역 도장을 다 모으기", "Stamp every Line 1 station from Noeun to Daejeon Station"], "metroFull", 1],
    ["duckguard", "u", ["오리 건널목 지킴이", "Duck Crossing Guard"], ["오리 가족이 건너는 동안 건널목에 서서 열 번 지켜 주기", "Stand guard at the crossing ten times while the duck family crosses"], "duckGuard", 10],
    ["townvisit", "u", ["캠퍼스 안내인", "Campus Host"], ["시내 이웃 셋에게 캠퍼스 구경시켜 주기", "Show three city neighbors around campus"], "townVisitDone", 3],
    ["breadfest", "u", ["빵지순례 완주", "Bread Pilgrim"], ["빵축제 다섯 부스 빵을 모두 사 보기", "Buy bread from all five festival booths"], "breadFestAll", 1],
    ["sciencewar", "u", ["사이언스 워 용사", "Science War Hero"], ["학생대제전에서 직접 나간 종목 다섯 개 이기기", "Win five events you took part in at the Science War"], "scienceWarWin", 5],
    ["umbrellawalk", "u", ["우산 기사", "Umbrella Knight"], ["비 오는 날 친구를 안 젖게 세 번 데려다주기", "Walk friends through the rain three times without getting them wet"], "umbrellaDry", 3],
    ["lostshift", "u", ["주인 찾는 눈", "An Eye for Owners"], ["분실물 창구에서 다섯 사람을 모두 제대로 판단하기", "Judge all five visitors right at the lost-and-found counter"], "lostShiftAll", 1],
    ["goosetalk", "u", ["꽉꽉 꾹", "Honk-honk Hoonk"], ["거위말 상황 넷을 모두 맞히기", "Get all four goose-speak scenes right"], "gooseTalkAll", 1],
    ["returnslip", "u", ["분실물 사서", "Lost-Page Librarian"], ["반납된 책 속 물건 넷의 주인을 모두 찾기", "Find the owners of all four things left in returned books"], "returnSlipAll", 1],
    ["talkrun", "u", ["기록도 얘기도", "Time and Talk"], ["조깅러와 30분 안에 5km를 뛰며 얘기 둘 이상 듣기", "Run 5K with the jogger under 30 min and hear at least two stories"], "talkRunBoth", 1],
    ["menuprophecy", "u", ["예언가의 예언가", "Oracle's Oracle"], ["학식 예언가 앞에서 세 메뉴 모두 맞히기", "Predict all three menus in front of the menu oracle"], "menuProphecyAll", 1],
    ["sleepplan", "u", ["진짜 연금술", "The Real Alchemy"], ["연금술사가 밤새지 않고 A+를 받게 잠 계획 짜기", "Plan the alchemist's sleep so they get an A+ without all-nighters"], "sleepPlanAp", 1],
    ["hometowndish", "u", ["엄마 맛 탐정", "Mom's-Taste Detective"], ["버디의 고향 국수 재료를 셋 다 맞게 고르기", "Pick all three right ingredients for your buddy's hometown noodles"], "hometownDish", 1],
    ["softghost", "u", ["괴담 뒤집는 사람", "Ghost Story Flipper"], ["괴담 동아리 회장과 안 무서운 괴담을 써서 읽기", "Write and read a not-scary ghost story with the club president"], "softGhost", 1],
    ["swimbreath", "u", ["숨 쉬는 물개", "A Seal That Breathes"], ["물개 선배에게 물속 숨쉬기 배워 25m 끝까지 가기", "Learn to breathe in water from the seal senior and swim the full 25 m"], "swimBreath", 1],
    ["notimetable", "u", ["다음 차 타면 되지", "There\'s Always the Next Bus"], ["OLEV 선배와 배차표 없이 세 동네 내려 보기", "Get off in three neighborhoods with the OLEV senior, no timetable"], "noTimetable", 1],
    ["favroute", "u", ["길을 묻는 사람", "One Who Asks the Way"], ["길잡이 선배가 좋아하는 길을 끝까지 같이 걷기", "Walk the guide's favorite path to the end"], "favRoute", 1],
    ["catcensus", "u", ["명부 속 유일한 사람", "The Only Human on the Roster"], ["번진 고양이 명부를 다섯 마리 다 맞춰 다시 쓰기", "Rewrite the smeared cat roster with all five correct"], "catCensus", 1],
    ["safetywalk", "u", ["서명란의 두 번째 이름", "Second Name on the Sign-off"], ["안전 지킴이 선배와 실험실 점검 돌기", "Do a lab inspection with the safety keeper"], "safetyWalk", 1],
    ["paperplane", "u", ["바람의 말을 듣는 사람", "One Who Hears the Wind"], ["풍동 선배와 종이비행기 32m 날리기", "Fly a paper plane 32 m with the wind tunnel researcher"], "planeBest", 1],
    ["nightround", "u", ["문 너머를 듣는 사람", "One Who Listens Through Doors"], ["사감 선배와 밤 복도 순찰 돌기", "Walk the night round with the dorm RA"], "nightRound", 1],
    ["stockday", "u", ["절대 버리지 말 것", "Never Throw Away"], ["창고 지기 선배의 재고 조사 돕기", "Help the warehouse keeper with the stock check"], "stockDay", 1],
    ["bughunt", "u", ["커밋 기록 속 이름", "Name in the Commit Log"], ["해커 선배와 버그 넷 찾기", "Hunt four bugs with the hacker"], "bugHunt", 1],
    ["cuesheet", "u", ["조명실의 목소리", "Voice in the Booth"], ["조명 담당 선배와 토요일 연극 큐 부르기", "Call the cues for Saturday's play with the stagehand"], "cueSheet", 1],
    ["firstpage", "u", ["지우개 없는 화가", "Artist Without an Eraser"], ["스케치하는 선배를 새 스케치북 첫 장에 그리기", "Draw the sketcher on the first page of their new sketchbook"], "firstPage", 1],
    ["shelfphoto", "u", ["비매품", "Not for Sale"], ["수집가 선배 진열장 맨 앞에 내 사진 넣기", "Put your photo at the front of the collector's shelf"], "shelfPhoto", 1],
    ["festposter", "u", ["깨알 같은 이름", "Fine Print"], ["축제 포스터에 숨은 내 이름 찾기", "Find your name hidden in the festival poster"], "festPoster", 1],
    ["tacoffee", "u", ["거꾸로 조교", "The TA's TA"], ["조교 선배의 커피 도장판 채우기", "Fill the TA's coffee stamp card"], "taCoffee", 1],
    ["pivot18", "u", ["공동 창업자", "Co-founder"], ["피벗 선배와 열여덟 번째 아이디어로 발표하기", "Pitch the eighteenth idea with the pivot senior"], "pivot18", 1],
    ["bigfish1", "u", ["갑천의 뜰채", "The Gapcheon Net"], ["낚시 선배와 갑천 대물 잉어 건지기", "Land a big Gapcheon carp with the angler"], "bigFish", 1],
    ["blend1", "u", ["이름 붙은 원두", "A Blend in My Name"], ["바리스타 선배와 내 이름 블렌드 만들기", "Make a blend in your name with the barista senior"], "blendMade", 1],
    ["third1", "u", ["세 번째 계단의 주인", "Owner of the Third Step"], ["통기타 선배의 새 곡 첫 무대를 세 번째 계단에서 듣기", "Hear the guitar senior's premiere from the third step"], "thirdSeat", 1],
    ["haram1", "u", ["선배의 선배", "Senior's Senior"], ["하람의 첫 캠퍼스 안내를 지켜보기", "Watch Haram lead a campus tour for the first time"], "haramTour", 1],
    ["film2", "u", ["필름 속 단골 얼굴", "Regular Face on Film"], ["필름 카메라 선배와 롤 두 개 인화하기", "Develop two rolls with the film camera senior"], "filmPrint", 2],
    ["satpass3", "u", ["지상의 관측자", "Ground Observer"], ["인턴이 알려 준 위성 패스를 세 번 보기", "Catch three satellite passes the intern told you about"], "satPass", 3],
    ["meteor10", "u", ["별똥별 세는 사람", "Shooting Star Counter"], ["유성우 밤에 별똥별 열 개 넘게 세기", "Count more than ten shooting stars in one shower night"], "meteorBest", 11],
    ["bucket1", "u", ["졸업 동행", "Graduation Companion"], ["칠 년 차 선배의 졸업 버킷리스트를 끝까지 함께하기", "See the seventh-year senior's bucket list through to the end"], "bucketDone", 1],
    ["bphoto12", "u", ["창가 자리 단골", "Window Seat Regular"], ["창밖 사진 열두 장 모으기", "Collect twelve window photos"], "busPhotoN", 12],
    ["bphoto24", "u", ["대전 창밖 사진가", "Daejeon Window Photographer"], ["창밖 사진 스물네 장 다 모으기", "Collect all twenty-four window photos"], "busPhotoN", 24],
    ["count0", "u", ["딱 0", "Right on Zero"], ["새해 카운트다운에서 0에 딱 맞추기", "Hit exactly zero in the New Year countdown"], "countPerfect", 1],
    ["course3", "u", ["코스 짜는 사람", "Route Planner"], ["친구 모두 만족한 나들이 코스 세 번", "Plan three outings where every friend got what they wanted"], "courseAll", 3],
    ["bungeo6", "u", ["붕어빵 탐정", "Bun Stall Detective"], ["붕어빵 노점을 서로 다른 동네 여섯 곳에서 찾기", "Find the bun stall in six different neighborhoods"], "bungeoKinds", 6],
    ["abroad1", "u", ["기다려 준 친구", "The One Who Waited"], ["교환학생 간 친구를 배웅하고 돌아올 때 마중하기", "See a friend off abroad and welcome them back"], "abroadBack", 1],
    ["plog5", "u", ["갑천 지킴이", "Gapcheon Keeper"], ["갑천 줍깅 다섯 번", "Go plogging on the Gapcheon five times"], "plog", 5],
    ["dogwalk5", "u", ["동네 강아지 산책꾼", "Neighborhood Dog Walker"], ["호숫가 강아지 산책 알바 다섯 번", "Walk the lakeside dogs five times"], "dogWalk", 5],
    ["store5", "u", ["편의점 밤 지킴이", "Night Store Keeper"], ["동네 편의점 밤 알바 다섯 번", "Work five convenience store night shifts"], "nightStore", 5],
    ["tweek4", "u", ["대중교통 달인", "Transit Pro"], ["이번 주 교통 미션 셋을 다 해낸 주가 넷", "Finish all three weekly transit missions in four weeks"], "transitWeeks", 4],
    ["kidfound", "c", ["광장의 길잡이", "Plaza Guide"], ["어린이날 길 잃은 아이를 부모에게 데려다주기", "Reunite a lost child with their parent on Children's Day"], "kidFound", 1],
    ["suneung1", "c", ["수능 응원단", "Exam-Day Cheer Squad"], ["수능 날 아침 고등학교 앞에서 수험생 응원하기", "Cheer on test takers outside a high school on exam morning"], "suneung", 1],
    ["catmatch", "u", ["고양이 중매쟁이", "Cat Matchmaker"], ["친구 성격에 딱 맞는 고양이를 함께 고르기", "Help a friend pick the cat that fits them perfectly"], "petMatch", 1],
    ["fday5", "u", ["기념일 챙기는 사람", "Anniversary Keeper"], ["친구와의 기념일을 다섯 번 챙기기", "Celebrate five friendship anniversaries"], "friendDay", 5],
    ["stylist3", "u", ["친구 전속 코디", "Personal Stylist"], ["친구 옷을 자리에 딱 맞게 세 번 골라 주기", "Pick a perfect outfit for a friend three times"], "outfitPerfect", 3],
    ["endline5", "u", ["종점 수집가", "End-of-the-Line Collector"], ["친구와 서로 다른 종점 다섯 곳까지 버스 타고 가 보기", "Ride to five different last stops with a friend"], "endLineN", 5],
    ["snowbus4", "u", ["눈길 승객", "Snow-Day Rider"], ["눈 오는 날 버스에서 서로 다른 장면 넷 다 보기", "See all four snow-day bus scenes"], "snowBusSeen", 4],
    ["firstbus5", "u", ["첫차 단골", "First-Bus Regular"], ["새벽 첫차에서 서로 다른 장면 다섯 보기", "See five different scenes on the dawn first bus"], "firstBusSeen", 5],
    ["wallet3", "u", ["지갑 탐정", "Wallet Detective"], ["버스에서 주운 지갑을 단서로 주인 동네까지 찾아가 세 번 돌려주기", "Track down the owners of three wallets found on buses using the clues"], "walletSelf", 3],
    ["meetup5", "u", ["모임 성사 요정", "Plan Maker"], ["단톡방 주말 투표로 정한 모임 다섯 번 성사시키기", "Make five weekend-poll plans actually happen"], "weekendMeetup", 5],
    ["promise3", "u", ["약속 지키는 사람", "Keeps Their Word"], ["뜸했던 친구와 한 밥 약속 세 번 지키기", "Keep three meal promises with friends you drifted from"], "missKept", 3],
    ["tutor8", "u", ["공부방 선생님", "Study-Room Teacher"], ["갈마 공부방에서 하준이 수학을 여덟 번 봐 주기", "Tutor Hajun in math eight times at the Galma study room"], "tutorDone", 1],
    ["strike10", "u", ["스트라이크 열 개", "Ten Strikes"], ["볼링에서 스트라이크를 모두 열 번", "Roll ten strikes in total at bowling"], "bowlStrikes", 10],
    ["perfect5", "r", ["퍼펙트 레인", "Perfect Lane"], ["볼링 한 게임 다섯 프레임 모두 스트라이크", "Strike all five frames in one bowling game"], "bowlPerfect", 1],
    ["cards5", "u", ["동네 우체부", "Neighborhood Postie"], ["연말에 대전 이웃 다섯에게 꼭 맞는 카드 전하기", "Hand five Daejeon neighbors a card that truly fits them at year-end"], "yearCardFit", 5],
    ["sound1", "r", ["소리 사냥꾼", "Sound Hunter"], ["대중교통으로 대전 소리를 모아 친구 노래의 첫 공연까지 함께하기", "Gather Daejeon sounds by transit and see a friend's song through its first show"], "songLive", 1],
    ["pacer1", "r", ["페이스메이커", "Pacemaker"], ["친구와 연습해서 10km 대회 완주까지 함께하기", "Train with a friend and see them through a 10K"], "runRace", 1],
    ["popup1", "r", ["하루 동업자", "Partner for a Day"], ["친구의 하루 팝업 카페를 끝까지 함께 열기", "Help a friend open their one-day pop-up cafe"], "popupOpen", 1],
    ["knit3", "u", ["뜨개 장인", "Knitting Artisan"], ["직접 뜬 목도리를 친구 셋에게 건네기", "Give hand-knit scarves to three friends"], "knitGift", 3],
    ["hotpot3", "u", ["전골 반장", "Hotpot Captain"], ["친구들 좋아하는 재료를 맞혀 전골 모임에서 셋 다 웃게 하기", "Make all three guests happy with their favorite hotpot ingredients"], "hotpotBest", 3],
    ["camp3", "u", ["캠핑 단골", "Camping Regular"], ["친구들과 호숫가 캠핑 세 번 가기", "Go lakeside camping with friends three times"], "campTrip", 3],
    ["bok3", "u", ["삼복 완주", "All Three Boknal"], ["한 해 초복, 중복, 말복 삼계탕 다 먹기", "Eat samgyetang on all three boknal days in one year"], "bokAll", 1],
    ["doze3", "c", ["종점 여행자", "End-of-the-Line Traveler"], ["졸다가 다른 종점 세 곳까지 가 보기", "Doze off and end up at three different last stops"], "dozeEnds", 3],
    ["heat1", "c", ["더위 장사꾼", "Heat Merchant"], ["정월대보름에 친구에게 더위 팔기", "Sell your summer heat to a friend on Daeboreum"], "heatSold", 1],
    ["pday1", "c", ["효도 문자", "Dutiful Texter"], ["어버이날 집에 안부 전하기", "Send love home on Parents' Day"], "parentsDay", 1],
    ["docent1", "u", ["대학생 도슨트", "Student Docent"], ["둔산 미술관에서 그림 해설 하기", "Give a gallery tour at the Dunsan museum"], "docentDone", 1],
    ["concert1", "u", ["이웃 사중주 매니저", "Neighborhood Quartet Manager"], ["호숫가 아파트 이웃 넷으로 음악회 열기", "Put on a concert with four lakeside neighbors"], "concertDone", 1],
    ["auction1", "u", ["새벽 경매 손짓", "Dawn Auction Hands"], ["노은 새벽 경매에서 과일가게 대신 사과 받아 오기", "Win apples for the fruit stall at the Noeun dawn auction"], "auctionDone", 1],
    ["recipe1", "u", ["할머니 맛 받아쓰기", "Grandma's Taste, Transcribed"], ["반찬가게 할머니의 젖은 공책을 새로 쓰고 반찬 나누기", "Rewrite the side-dish grandma's notebook and share the dishes"], "recipeDone", 1],
    ["puff1", "u", ["뻥이요!", "Pop Coming!"], ["유성 장날 뻥튀기 기계를 새 주인에게 이어 주기", "Pass the Yuseong market puffing machine to a new owner"], "puffDone", 1],
    ["shop3", "r", ["친구네 단골 일손", "Family Shop Regular"], ["친구네 가게 세 번 돕기", "Help at friends' family shops three times"], "familyShop", 3],
    ["diary1", "u", ["교환일기 짝꿍", "Diary Pal"], ["친구와 교환일기 한 권 다 채우기", "Fill an exchange diary with a friend"], "diaryDone", 1],
    ["mall5", "r", ["지하상가 길잡이", "Underground Guide"], ["지하상가에서 길 잃은 사람 다섯 번 안내하기", "Guide five lost people through the underground mall"], "underMall", 5],
    ["story1", "u", ["그림책 이야기꾼", "Picture-Book Storyteller"], ["작은도서관에서 아이들에게 그림책 읽어 주기", "Read a picture book to the kids at the little library"], "storytimeDone", 1],
    ["studio1", "u", ["공방 지킴이", "Studio Keeper"], ["전시회로 가양 도자기 공방 살리기", "Save the Gayang pottery studio with a show"], "studioSaved", 1],
    ["bookshop1", "u", ["책방 지킴이", "Bookshop Keeper"], ["낭독의 밤으로 은행동 헌책방을 1년 더 열게 하기", "Keep the Eunhaeng-dong bookshop open another year with a reading night"], "bookshopSaved", 1],
    ["kimjang1", "c", ["시장 손맛", "Market Hands"], ["노은 시장 품앗이를 한 번도 안 틀리고 끝내기", "Finish a Noeun market kimchi session without a mistake"], "kimjangPerfect", 1],
    ["parents1", "u", ["대전 가이드", "Daejeon Guide"], ["부모님 바람 셋을 다 들어드리고 배웅하기", "Fulfill all three of your parents' wishes and see them off"], "parentsFull", 1],
    ["citizen1", "u", ["명예 대전 시민", "Honorary Daejeon Citizen"], ["시내 이야기 넷을 끝내고 대전역 잔치 받기", "Finish four city stories and get the station party"], "citizen", 1],
    ["fountain1", "u", ["분수 앞 단골", "Fountain Regular"], ["음악분수를 친구 다섯과 각각 보기", "Watch the fountain with five different friends"], "fountainMates", 5],
    ["letters1", "u", ["편지 배달부", "Letter Carrier"], ["다리 밑 편지 넷을 찾아 주인에게 건네기", "Find all four bridge letters and return them"], "lettersDone", 1],
    ["dice1", "u", ["주사위의 신", "Dice Deity"], ["보드게임 카페에서 다섯 같음 내기", "Roll five of a kind at the board game cafe"], "yacht", 1],
    ["booth1", "u", ["인생 사진 장인", "Photo-of-the-Year Pro"], ["네 컷 모두 친구가 신난 사진 찍기", "Get a strip where every shot thrills a friend"], "boothBest", 1],
    ["bff1", "u", ["마음을 아는 친구", "Knows Your Heart"], ["절친 여행에서 속마음 세 번 듣기", "Hear a best friend's true feelings on three trips"], "bffDeep", 3],
    ["cityrace1", "u", ["환승의 달인", "Transfer Master"], ["한결과 시내 경주 세 번 이기기", "Beat Hangyeol in three city races"], "raceWin", 3],
    ["bakejob1", "u", ["달빛제과 식구", "Dalbit Bakery Family"], ["빵집 아침 알바 다섯 번", "Work five bakery morning shifts"], "bakeryJob", 5],
    ["driver1", "u", ["기사님의 단골", "The Driver's Regular"], ["오 기사님 이야기 끝내기", "Finish Driver Oh's story"], "driverDone", 1],
    ["sick1", "u", ["죽 대신 김치찌개", "Stew Instead of Porridge"], ["아픈 친구 병문안 다섯 번", "Visit sick friends five times"], "sickVisit", 5],
    ["lastbus1", "u", ["첫차 동지", "First-Bus Comrade"], ["찜질방에서 첫차 세 번 기다리기", "Wait for the first bus at a jjimjilbang three times"], "sauna", 3],
    ["invite1", "u", ["부르면 가는 친구", "Always Shows Up"], ["친구 초대에 열 번 응하기", "Accept ten friend invites"], "inviteDone", 10],
    ["film1", "u", ["시간 여행 사진사", "Time-Travel Photographer"], ["서른 해 묵은 필름 이야기 끝내기", "Finish the thirty-year-old film story"], "filmDone", 1],
    ["bake1", "u", ["딸기 시루 사냥꾼", "Strawberry Cake Hunter"], ["달빛제과 딸기 시루 세 번 사기", "Buy the strawberry cake three times"], "bakeCake", 3],
    ["kara1", "u", ["노래방 팡파르", "Karaoke Fanfare"], ["노래방 90점 이상 다섯 번", "Score 90+ at karaoke five times"], "karaHi", 5],
    ["hikesun1", "u", ["보문산 일출", "Bomunsan Sunrise"], ["새벽에 출발해 보문산에서 해돋이 보기", "Start at dawn and watch the sunrise on Bomunsan"], "hikeSun", 1],
    ["hike1", "u", ["보문산 단골", "Bomunsan Regular"], ["보문산 정상 세 번", "Summit Bomunsan three times"], "hikeTop", 3],
    ["pong1", "u", ["탁구 고수", "Ping-pong Ace"], ["탁구 열 번 이기기", "Win ten ping-pong matches"], "pongWin", 10],
    ["dog1", "u", ["강아지 탐정", "Puppy Detective"], ["잃어버린 강아지 콩이 찾기", "Find the lost dog Kong-i"], "lostDog", 1],
    ["cupid1", "u", ["캠퍼스 큐피드", "Campus Cupid"], ["커플 둘 이어 주기", "Match two couples"], "cupidOk", 2],
    ["pot1", "u", ["초록 손가락", "Green Thumb"], ["화분 세 가지 모두 키워 수확하기", "Grow and harvest all three plants"], "potKinds", 3],
    ["patrol1", "u", ["캠퍼스 야경꾼", "Campus Night Watch"], ["야간 순찰 다섯 번", "Finish five night patrols"], "patrol", 5],
    ["gukbap1", "u", ["국밥집 은인", "Soup Shop Savior"], ["역전 국밥집 살리기 끝내기", "Finish saving the station soup shop"], "gukbap", 1],
    ["flea1", "u", ["호수공원 장사꾼", "Lake Park Merchant"], ["플리마켓에서 물건 스무 개 팔기", "Sell twenty items at the flea market"], "fleaSold", 20],
    ["adv1", "u", ["캠퍼스 상담소", "Campus Confidant"], ["친구가 바라는 대답 열 번", "Give friends the answer they needed ten times"], "adviceOk", 10],
    ["run1", "u", ["캠퍼스 스프린터", "Campus Sprinter"], ["러닝 코스 금메달 세 번", "Earn three running gold medals"], "runGold", 3],
    ["hw1", "u", ["집들이 단골손님", "Housewarming Regular"], ["집들이에 직접 만든 요리 들고 가기 두 번", "Bring a home-cooked dish to two housewarmings"], "hwDish", 2],
    ["move1", "u", ["이삿짐 센터", "Moving Crew"], ["친구 이사 세 번 돕기", "Help friends move three times"], "moving", 3],
    ["hack1", "u", ["해커톤 우승팀", "Hackathon Champions"], ["해커톤 대상 받기", "Win a hackathon grand prize"], "hackWin", 1],
    ["cook1", "u", ["기숙사 셰프", "Dorm Chef"], ["요리책 요리 16가지 찾기", "Find 16 cookbook recipes"], "cookFound", 16],
    ["cookfarm", "u", ["밭에서 식탁까지", "Farm to Table"], ["텃밭 채소 요리 7가지 모두 찾기", "Find all 7 garden-vegetable recipes"], "cookFarm", 7],
    ["band1", "u", ["전설의 무대", "Legendary Stage"], ["밴드 공연 무대 점수 82 넘기기", "Score 82+ on a band gig"], "bandLegend", 1],
    ["bell1", "u", ["골든벨", "Golden Bell"], ["캠퍼스 골든벨 열 문제 모두 맞히기", "Ring the campus Golden Bell"], "goldenBell", 1],
    ["ladder1", "u", ["사다리의 저주", "Cursed by the Ladder"], ["야식 사다리에서 세 번 걸리기", "Lose the late-night ladder three times"], "ladderPaid", 3],
    ["elect1", "u", ["학생회장", "Council President"], ["학생회 선거 당선", "Win a student council election"], "electionWin", 1],
    ["train1", "u", ["엽서 수집가", "Postcard Collector"], ["기차로 네 도시 모두 다녀오기", "Visit all four cities by train"], "trainCities", 4],
    ["happen1", "u", ["무슨 일이든 해결사", "Fixer of Little Things"], ["돌발 상황 여덟 가지 모두 겪기", "Run into all eight campus happenings"], "happenKinds", 8],
    ["major1", "u", ["캡스톤 발표자", "Capstone Presenter"], ["전공 과제 다섯 걸음과 캡스톤 발표", "Finish five major tasks and the capstone"], "majorDone", 1],
    ["langtest6", "u", ["말문이 트였다", "Found My Voice"], ["어학 시험 레벨 6 넘기", "Reach level 6 on the language test"], "langLv", 6],
    ["tutor90", "u", ["우리 쌤 최고", "Best Tutor Ever"], ["과외 학생 중간고사 90점 넘기기", "Get a tutee past 90 on the midterm"], "tutorBest", 90],
    ["bookhost", "u", ["책방 모임 진행자", "Book Club Host"], ["노은 책방 독서 모임에서 다음 책 고르기", "Pick the next book at the Noeun book club"], "bookHost", 1],
    ["tixwin", "u", ["광클의 신", "Speed-Click Legend"], ["티켓팅으로 공연 표 세 번 잡기", "Snag concert tickets three times"], "tixWin", 3],
    ["dormpack", "u", ["테트리스 장인", "Packing Master"], ["기숙사 방 옮길 때 상자 하나에 짐 다 넣기", "Fit everything into one box on a dorm move"], "dormPerfect", 1],
    ["whereami1", "u", ["한 방에 찾음", "Found in One"], ["'나 어디게' 실마리 하나만 보고 친구 찾기", "Find a friend from just one where-am-I clue"], "whereOne", 1],
    ["twentyq4", "u", ["질문 설계자", "Question Architect"], ["스무고개를 질문 넷 이하로 맞히기", "Win twenty questions in four or fewer"], "tqFast", 1],
    ["santa10", "u", ["편지 읽는 산타", "Santa Who Reads Letters"], ["산타 봉사에서 아이 다섯 모두 딱 맞는 선물", "Give all five kids the perfect gift as Santa"], "santaPerfect", 1],
    ["cupHost", "u", ["풍선 맞추는 손", "Balloon Balancer"], ["성실관 환영회 별 둘 두 번", "Earn both welcome party stars twice"], "cgdPerfect", 2],
    ["boxCloser", "u", ["숫자판 마무리꾼", "Box Closer"], ["경로당 숫자판 별 둘 두 번", "Earn both number box stars twice"], "dbxPerfect", 2],
    ["signFixer", "u", ["글자판 되살리는 손", "Sign Fixer"], ["여울관 글자판 별 둘 두 번", "Earn both festival sign stars twice"], "sgsPerfect", 2],
    ["robotHerder", "u", ["로봇 세우는 손", "Robot Herder"], ["과학관 로봇 별 둘 두 번", "Earn both robot demo stars twice"], "bdkPerfect", 2],
    ["crateMover", "u", ["창고 비우는 손", "Crate Mover"], ["계룡관 창고 별 둘 두 번", "Earn both storeroom stars twice"], "ccrPerfect", 2],
    ["stallMarker", "u", ["공평한 줄잡이", "Fair Rope Setter"], ["야시장 매대 별 둘 두 번", "Earn both night market stars twice"], "stpPerfect", 2],
    ["beamReader", "u", ["빛길 읽는 눈", "Beam Reader"], ["숨은 구슬 상자 별 둘 두 번", "Earn both hidden marble stars twice"], "lbxPerfect", 2],
    ["toyFixer", "u", ["장난감 손보는 손", "Toy Fixer"], ["장난감 도서관 별 둘 두 번", "Earn both toy library stars twice"], "ttnPerfect", 2],
    ["pebbleWalker", "u", ["두 길 정원사", "Two-Path Gardener"], ["자갈 정원 별 둘 두 번", "Earn both pebble garden stars twice"], "pbpPerfect", 2],
    ["vanDriver", "u", ["입양 행사 운전수", "Fair Van Driver"], ["입양 행사 승합차 별 둘 두 번", "Earn both adoption van stars twice"], "pvnPerfect", 2],
    ["cardHost", "u", ["숫자 카드 진행자", "Card Host"], ["숫자 카드 목표 수 별 둘 두 번", "Earn both number card stars twice"], "tgnPerfect", 2],
    ["quiltMaker", "u", ["조각보 잇는 손", "Quilt Maker"], ["조각보 별 둘 두 번", "Earn both patchwork stars twice"], "pqtPerfect", 2],
    ["symbolReader", "u", ["기호 읽는 눈", "Symbol Reader"], ["사물함 기호 덧셈 별 둘 두 번", "Earn both locker cipher stars twice"], "lcpPerfect", 2],
    ["spongeRoller", "u", ["주사위 굴리는 손", "Sponge Roller"], ["물감 놀이터 별 둘 두 번", "Earn both paint playground stars twice"], "sgcPerfect", 2],
    ["mirrorKeeper", "u", ["거울방 지기", "Mirror Keeper"], ["거울방 별 둘 두 번", "Earn both mirror room stars twice"], "mhsPerfect", 2],
    ["horseGuide", "u", ["마 길 안내자", "Horse Guide"], ["마 길 번호표 별 둘 두 번", "Earn both horse path stars twice"], "hspPerfect", 2],
    ["ductLayer", "u", ["한 줄로 잇는 손", "Duct Layer"], ["케이블 덕트 별 둘 두 번", "Earn both cable duct stars twice"], "cblPerfect", 2],
    ["routeLighter", "u", ["길을 밝히는 사람", "Route Lighter"], ["등불 행렬 길 별 둘 두 번", "Earn both lantern route stars twice"], "lnpPerfect", 2],
    ["bookBalancer", "u", ["한 원도 안 틀리는 손", "Book Balancer"], ["회비 장부 별 둘 두 번", "Earn both dues book stars twice"], "duePerfect", 2],
    ["stallKeeper", "u", ["좌판 지기", "Stall Keeper"], ["과일 좌판 별 둘 두 번", "Earn both fruit stall stars twice"], "frsPerfect", 2],
    ["starHanger", "u", ["별 거는 사람", "Star Hanger"], ["천장 별 조명 별 둘 두 번", "Earn both ceiling star light stars twice"], "stcPerfect", 2],
    ["dotPainter", "u", ["점으로 그리는 손", "Dot Painter"], ["셔터 점 그림 별 둘 두 번", "Earn both shutter art stars twice"], "shdPerfect", 2],
    ["tankTender", "u", ["수위 읽는 눈", "Tank Tender"], ["산호 수조 별 둘 두 번", "Earn both coral tank stars twice"], "crtPerfect", 2],
    ["medalHanger", "u", ["등수 맞추는 손", "Medal Hanger"], ["메달 진열장 별 둘 두 번", "Earn both medal case stars twice"], "mdcPerfect", 2],
    ["bulbFinder", "u", ["땅속을 읽는 눈", "Bulb Finder"], ["구근 지도 별 둘 두 번", "Earn both bulb map stars twice"], "blbPerfect", 2],
    ["colorSorter", "u", ["여섯 빛깔 손", "Color Sorter"], ["블록 정리함 별 둘 두 번", "Earn both block tray stars twice"], "btrPerfect", 2],
    ["tunnelKeeper", "u", ["생쥐 길잡이", "Tunnel Keeper"], ["생쥐 터널 별 둘 두 번", "Earn both mouse tunnel stars twice"], "mzPerfect", 2],
    ["deckSetter", "u", ["평상 놓는 손", "Deck Setter"], ["공원 평상 별 둘 두 번", "Earn both park platform stars twice"], "pdkPerfect", 2],
    ["scooterCoach", "u", ["코스 그리는 분필", "Course Chalker"], ["킥보드 코스 별 둘 두 번", "Earn both scooter course stars twice"], "scoPerfect", 2],
    ["ropeKeeper", "u", ["한 바퀴 로프", "Rope Keeper"], ["정원 울타리 별 둘 두 번", "Earn both garden fence stars twice"], "grpPerfect", 2],
    ["matLayer", "u", ["매트 까는 손", "Mat Layer"], ["놀이터 매트 별 둘 두 번", "Earn both playground mat stars twice"], "pmtPerfect", 2],
    ["spinPainter", "u", ["돌려도 같은 붓", "Spin Painter"], ["대칭 타일 별 둘 두 번", "Earn both tile pattern stars twice"], "sptPerfect", 2],
    ["aisleKeeper", "u", ["굽은 통로 설계자", "Aisle Keeper"], ["벼룩시장 별 둘 두 번", "Earn both flea market stars twice"], "fmtPerfect", 2],
    ["soilShaper", "u", ["흙 고르는 손", "Soil Shaper"], ["지반 모형 별 둘 두 번", "Earn both soil model stars twice"], "sckPerfect", 2],
    ["rippleTagger", "u", ["물결 재는 손", "Ripple Tagger"], ["연못 수련 별 둘 두 번", "Earn both pond lily stars twice"], "lrpPerfect", 2],
    ["gutterPilot", "u", ["물길 비끼는 손", "Gutter Pilot"], ["옥상 홈통 별 둘 두 번", "Earn both rooftop gutter stars twice"], "gtsPerfect", 2],
    ["poleKeeper", "u", ["극을 아는 손", "Pole Keeper"], ["자석 교실 별 둘 두 번", "Earn both magnet class stars twice"], "mgbPerfect", 2],
    ["chipSaver", "u", ["칩 아끼는 손", "Chip Saver"], ["정렬 회로 별 둘 두 번", "Earn both sorting circuit stars twice"], "sntPerfect", 2],
    ["glowMarshal", "u", ["불빛 재는 자리꾼", "Glow Marshal"], ["푸드트럭 야시장 별 둘 두 번", "Earn both food truck market stars twice"], "tgwPerfect", 2],
    ["bitFixer", "u", ["뒤집힌 비트 사냥꾼", "Bit Fixer"], ["모뎀 부호 별 둘 두 번", "Earn both modem stars twice"], "bmdPerfect", 2],
    ["ditchDigger", "u", ["물길 트는 삽", "Ditch Digger"], ["주말농장 물길 별 둘 두 번", "Earn both allotment ditch stars twice"], "fdhPerfect", 2],
    ["ratioSmith", "u", ["기어비 맞추는 사람", "Ratio Smith"], ["감속기 조립 별 둘 두 번", "Earn both gearbox stars twice"], "gbxPerfect", 2],
    ["patchPlanter", "u", ["무리 지어 심는 손", "Patch Planter"], ["단지 꽃밭 별 둘 두 번", "Earn both flower bed stars twice"], "bmpPerfect", 2],
    ["rosterSleuth", "u", ["메모로 다 맞히는 사람", "Roster Sleuth"], ["택배 명단 별 둘 두 번", "Earn both parcel roster stars twice"], "rrsPerfect", 2],
    ["sumFixer", "u", ["막대 하나로 셈 고치는 사람", "Sum Fixer"], ["막대 셈 별 둘 두 번", "Earn both stick math stars twice"], "skmPerfect", 2],
    ["cartRunner", "u", ["지름길 아는 수레꾼", "Shortcut Runner"], ["사료 수레 별 둘 두 번", "Earn both feed cart stars twice"], "fdcPerfect", 2],
    ["levelHanger", "u", ["수평 잡는 손", "Level Hand"], ["아기 모빌 별 둘 두 번", "Earn both baby mobile stars twice"], "mbhPerfect", 2],
    ["liarReader", "u", ["거짓말 읽는 사람", "Lie Reader"], ["진실 카드 게임 별 둘 두 번", "Earn both truth card stars twice"], "tcdPerfect", 2],
    ["puckStopper", "u", ["퍽 세우는 사람", "Puck Stopper"], ["하키 교실 별 둘 두 번", "Earn both hockey class stars twice"], "pckPerfect", 2],
    ["tileCounter", "u", ["한 장도 안 빠뜨리는 사람", "Tile Counter"], ["도미노 상자 별 둘 두 번", "Earn both domino box stars twice"], "dmbPerfect", 2],
    ["waffleWinner", "u", ["매운 칸 피하는 사람", "Spice Dodger"], ["와플 먹기 놀이 별 둘 두 번", "Earn both waffle game stars twice"], "wbtPerfect", 2],
    ["cableTamer", "u", ["케이블 길들이는 사람", "Cable Tamer"], ["통신실 케이블 별 둘 두 번", "Earn both cable room stars twice"], "untPerfect", 2],
    ["shelfSpinner", "u", ["진열대 돌리기 달인", "Turntable Pro"], ["회전 진열대 별 둘 두 번", "Earn both spinning shelf stars twice"], "sspPerfect", 2],
    ["ringUndoer", "u", ["고리 푸는 손", "Ring Undoer"], ["고리 자물쇠 별 둘 두 번", "Earn both ring lock stars twice"], "rlkPerfect", 2],
    ["warmRunner", "u", ["온기 배달부", "Warm Courier"], ["도시락 배달 별 둘 두 번", "Earn both meal delivery stars twice"], "mrnPerfect", 2],
    ["potPilot", "u", ["화단 로봇 조종사", "Garden Bot Pilot"], ["화단 로봇 별 둘 두 번", "Earn both garden robot stars twice"], "pbtPerfect", 2],
    ["endGamer", "u", ["할머니의 맞수", "Grandma's Rival"], ["양 끝 떡 집기 별 둘 두 번", "Earn both rice cake game stars twice"], "tkePerfect", 2],
    ["boxLifter", "u", ["허리 지킴이", "Back Saver"], ["짐 보관실 별 둘 두 번", "Earn both storage room stars twice"], "hvsPerfect", 2],
    ["alleyOpener", "u", ["골목 잇는 사람", "Alley Linker"], ["골목 샛길 별 둘 두 번", "Earn both alley shortcut stars twice"], "snlPerfect", 2],
    ["trayLabeler", "u", ["라벨 장인", "Label Artisan"], ["시료 트레이 별 둘 두 번", "Earn both sample tray stars twice"], "sttPerfect", 2],
    ["shelfSorter", "u", ["수레 정리의 달인", "Cart Sorter"], ["책 수레 정리 별 둘 두 번", "Earn both book cart stars twice"], "bksPerfect", 2],
    ["fairSlicer", "u", ["공평한 칼잡이", "Fair Slicer"], ["파이 나누기 별 둘 두 번", "Earn both pie cutting stars twice"], "pctPerfect", 2],
    ["torchBearer", "u", ["어둠 속 길잡이", "Torchbearer"], ["정전 대피 안내 별 둘 두 번", "Earn both blackout evacuation stars twice"], "dxtPerfect", 2],
    ["leagueMaker", "u", ["리그 사무국장", "League Secretary"], ["층별 리그 일정 별 둘 두 번", "Earn both dorm league stars twice"], "dlgPerfect", 2],
    ["strandLighter", "u", ["불빛 잇는 사람", "Strand Lighter"], ["호수공원 전구 줄 별 둘 두 번", "Earn both light strand stars twice"], "lgsPerfect", 2],
    ["tileLayer", "u", ["빈틈 메우미", "Gap Filler"], ["카펫 타일 별 둘 두 번", "Earn both carpet tile stars twice"], "ctlPerfect", 2],
    ["yardSwitcher", "u", ["입환 신호수", "Yard Switcher"], ["화차 입환 별 둘 두 번", "Earn both shunting stars twice"], "shyPerfect", 2],
    ["coefMaster", "u", ["계수 맞춤꾼", "Coefficient Fixer"], ["반응식 계수 별 둘 두 번", "Earn both equation balancing stars twice"], "eqbPerfect", 2],
    ["sideSplitter", "u", ["대진표 장인", "Bracket Maker"], ["토론 대회 편 가르기 별 둘 두 번", "Earn both debate split stars twice"], "dspPerfect", 2],
    ["cueKeeper", "u", ["큐시트 지기", "Cue Keeper"], ["음향 점검 별 둘 두 번", "Earn both sound check stars twice"], "stgPerfect", 2],
    ["classGatherer", "u", ["교실 모으미", "Class Gatherer"], ["겨울 교실 별 둘 두 번", "Earn both winter class stars twice"], "wcmPerfect", 2],
    ["bondSmith", "u", ["금선 장인", "Bond Smith"], ["칩 금선 본딩 별 둘 두 번", "Earn both wire bonding stars twice"], "wbdPerfect", 2],
    ["boothMaster", "u", ["장터 살림꾼", "Fair Steward"], ["나눔 장터 별 둘 두 번", "Earn both charity fair stars twice"], "fbtPerfect", 2],
    ["lockBreaker", "u", ["교착 해결사", "Lock Breaker"], ["실습 서버 교착 별 둘 두 번", "Earn both lab deadlock stars twice"], "dlkPerfect", 2],
    ["gaugeReader", "u", ["눈금 해독가", "Gauge Reader"], ["경로당 난방 기록 별 둘 두 번", "Earn both heating log stars twice"], "thmPerfect", 2],
    ["lightRigger", "u", ["조명 레일 감독", "Light Rigger"], ["졸업 전시 조명 별 둘 두 번", "Earn both grad show lighting stars twice"], "rllPerfect", 2],
    ["laneScout", "u", ["진입로 척후병", "Lane Scout"], ["산불 진입로 별 둘 두 번", "Earn both fire lane stars twice"], "flnPerfect", 2],
    ["stageWeaver", "u", ["합동 무대 연출가", "Stage Weaver"], ["합동 무대 별 둘 두 번", "Earn both joint stage stars twice"], "jstPerfect", 2],
    ["streamWarden", "u", ["냇가 반장", "Stream Warden"], ["관평천 정화 별 둘 두 번", "Earn both stream cleanup stars twice"], "trlPerfect", 2],
    ["lockerPlanner", "u", ["보관함 설계사", "Locker Planner"], ["택배 보관함 별 둘 두 번", "Earn both parcel locker stars twice"], "lkrPerfect", 2],
    ["ledgerMender", "u", ["장부 복원가", "Ledger Mender"], ["소극장 장부 별 둘 두 번", "Earn both theater ledger stars twice"], "stlgPerfect", 2],
    ["gateTrimmer", "u", ["게이트 절약왕", "Gate Trimmer"], ["논리 회로 실습 별 둘 두 번", "Earn both logic lab stars twice"], "kmpPerfect", 2],
    ["plotKeeper", "u", ["텃밭 경계 지킴이", "Plot Keeper"], ["텃밭 나누기 별 둘 두 번", "Earn both garden plot stars twice"], "pltPerfect", 2],
    ["seqWeaver", "u", ["서열 짜깁기 장인", "Sequence Weaver"], ["유전체 실습 별 둘 두 번", "Earn both genomics lab stars twice"], "rdmPerfect", 2],
    ["cartCaptain", "u", ["손수레 반장", "Cart Captain"], ["장터 배달 별 둘 두 번", "Earn both market delivery stars twice"], "cspPerfect", 2],
    ["strainSleuth", "u", ["균주 탐정", "Strain Sleuth"], ["미생물 실습 별 둘 두 번", "Earn both microbiology lab stars twice"], "mkpPerfect", 2],
    ["signKeeper", "u", ["부등호 선생님", "Sign Keeper"], ["과학관 부등호 퍼즐 별 둘 두 번", "Earn both science museum puzzle stars twice"], "igdPerfect", 2],
    ["routeKeeper", "u", ["운송비 정답지", "Route Keeper"], ["물류 실습 별 둘 두 번", "Earn both logistics lab stars twice"], "shpPerfect", 2],
    ["fareSage", "u", ["교통비 지킴이", "Fare Sage"], ["교통 상담 별 둘 두 번", "Earn both transit advice stars twice"], "ppnPerfect", 2],
    ["shadeMaster", "u", ["숫자판 검수관", "Shade Master"], ["숫자판 칠하기 별 둘 두 번", "Earn both number shading stars twice"], "nshPerfect", 2],
    ["tentScribe", "u", ["장터 지도 복원가", "Tent Scribe"], ["장터 천막 지도 별 둘 두 번", "Earn both tent map stars twice"], "stmPerfect", 2],
    ["layoutSmith", "u", ["걸음 아끼는 배치가", "Layout Smith"], ["연구실 장비 배치 별 둘 두 번", "Earn both lab layout stars twice"], "lbmPerfect", 2],
    ["vanDispatcher", "u", ["한 대 아낀 배차왕", "Van Dispatcher"], ["엑스포 셔틀 배차 별 둘 두 번", "Earn both shuttle dispatch stars twice"], "evnPerfect", 2],
    ["snackRunner", "u", ["불평 없는 야식 반장", "Snack Runner"], ["기말 야식 나눔 별 둘 두 번", "Earn both snack run stars twice"], "dmpPerfect", 2],
    ["townRebuilder", "u", ["블록 도시 복원가", "Town Rebuilder"], ["블록 도시 별 둘 두 번", "Earn both block town stars twice"], "btnPerfect", 2],
    ["dropSage", "u", ["시편 아끼는 시험꾼", "Drop Sage"], ["시편 낙하 별 둘 두 번", "Earn both drop test stars twice"], "dtsPerfect", 2],
    ["hoseLayer", "u", ["물길 잇는 이", "Hose Layer"], ["텃밭 호스 별 둘 두 번", "Earn both garden hose stars twice"], "ghsPerfect", 2],
    ["serverPacker", "u", ["빈틈 없는 서버지기", "Server Packer"], ["GPU 서버 배치 별 둘 두 번", "Earn both GPU packing stars twice"], "gpkPerfect", 2],
    ["pegSage", "u", ["바둑알 고수", "Peg Sage"], ["바둑알 뛰어넘기 별 둘 두 번", "Earn both peg jumping stars twice"], "pgjPerfect", 2],
    ["strandFolder", "u", ["가닥 접기 장인", "Strand Folder"], ["RNA 접힘 별 둘 두 번", "Earn both RNA folding stars twice"], "rnfPerfect", 2],
    ["floodGuard", "u", ["물막이 반장", "Flood Guard"], ["물길 모래주머니 별 둘 두 번", "Earn both sandbag stars twice"], "fgdPerfect", 2],
    ["rosterSmith", "u", ["배정의 달인", "Roster Smith"], ["조교 배정 별 둘 두 번", "Earn both TA assignment stars twice"], "asgPerfect", 2],
    ["kindRounds", "u", ["안부 길잡이", "Kind Rounds"], ["안부 방문 별 둘 두 번", "Earn both check-in visit stars twice"], "cvPerfect", 2],
    ["dieCutter", "u", ["칩 재단사", "Die Cutter"], ["웨이퍼 다이싱 별 둘 두 번", "Earn both wafer dicing stars twice"], "dcPerfect", 2],
    ["alleyWarden", "u", ["골목 파수꾼", "Alley Warden"], ["안심 귀갓길 별 둘 두 번", "Earn both safe-walk stars twice"], "gpPerfect", 2],
    ["spineMaster", "u", ["제본 달인", "Spine Master"], ["합본 제본 별 둘 두 번", "Earn both binding stars twice"], "bdyPerfect", 2],
    ["muralGuide", "u", ["골목 안내인", "Alley Guide"], ["벽화 골목 별 둘 두 번", "Earn both mural walk stars twice"], "mwPerfect", 2],
    ["orbitMender", "u", ["교신 복구반", "Orbit Mender"], ["교신 복구 별 둘 두 번", "Earn both downlink stars twice"], "dlPerfect", 2],
    ["choirKeeper", "u", ["사진 줄반장", "Lineup Captain"], ["합창단 사진 별 둘 두 번", "Earn both choir photo stars twice"], "chpPerfect", 2],
    ["alignAce", "u", ["서열 맞춤 장인", "Alignment Ace"], ["서열 정렬 별 둘 두 번", "Earn both gene alignment stars twice"], "saPerfect", 2],
    ["tourWeaver", "u", ["투어 길잡이", "Tour Weaver"], ["스탬프 투어 별 둘 두 번", "Earn both stamp tour stars twice"], "srPerfect", 2],
    ["seatWarden", "u", ["배치표 장인", "Seat Warden"], ["감독 자리 배치 별 둘 두 번", "Earn both proctor seating stars twice"], "psPerfect", 2],
    ["chargePlanner", "u", ["충전 계획가", "Charge Planner"], ["마을버스 충전 별 둘 두 번", "Earn both shuttle charging stars twice"], "bcPerfect", 2],
    ["intakeAce", "u", ["일정의 달인", "Intake Ace"], ["외주 접수 별 둘 두 번", "Earn both job intake stars twice"], "dqPerfect", 2],
    ["deckBuilder", "u", ["데크 목수", "Deck Builder"], ["습지 데크 별 둘 두 번", "Earn both wetland deck stars twice"], "sbPerfect", 2],
    ["patternSmith", "u", ["패턴 장인", "Pattern Smith"], ["메모리 시험 패턴 별 둘 두 번", "Earn both memory pattern stars twice"], "bgPerfect", 2],
    ["outingCompanion", "u", ["나들이 길동무", "Outing Companion"], ["어르신 나들이 별 둘 두 번", "Earn both outing stars twice"], "ogPerfect", 2],
    ["lotUntangler", "u", ["주차장 해결사", "Lot Untangler"], ["이중 주차 빼기 별 둘 두 번", "Earn both double parking stars twice"], "dpPerfect", 2],
    ["lampLighter", "u", ["골목 등지기", "Alley Lamplighter"], ["골목 정원등 별 둘 두 번", "Earn both alley lamp stars twice"], "alPerfect", 2],
    ["marbleMaster", "u", ["물감 길잡이", "Ink Pathfinder"], ["마블링 물판 별 둘 두 번", "Earn both marbling stars twice"], "ikPerfect", 2],
    ["mentorMatcher", "u", ["짝꿍 매듭사", "Match Knotter"], ["멘토링 짝짓기 별 둘 두 번", "Earn both mentoring stars twice"], "pmPerfect", 2],
    ["benchKeeper", "u", ["작업대 지기", "Bench Keeper"], ["공구실 순서표 별 둘 두 번", "Earn both tool desk stars twice"], "tbPerfect", 2],
    ["ferryman", "u", ["나루 사공", "Ferry Rower"], ["나룻배 두 무리 다 별 받기 두 번", "Earn both ferry stars twice"], "fcPerfect", 2],
    ["netWeaver", "u", ["케이블 직조공", "Net Weaver"], ["광케이블 도면 별 둘 두 번", "Two stars on fiber plans twice"], "fnPerfect", 2],
    ["numberCoach", "u", ["숫자 놀이 선생님", "Number Coach"], ["수학 놀이 문제 셋 다 풀기 두 번", "Solve all three math play problems twice"], "mkPerfect", 2],
    ["pathAdvisor", "u", ["길잡이 선배", "Path Advisor"], ["수강 계획 상담 별 둘 두 번", "Two stars at the course planning desk twice"], "cpPerfect", 2],
    ["flyerRunner", "u", ["골목 한붓", "Alley Runner"], ["중앙시장 전단지 별 둘 두 번", "Two stars on market flyers twice"], "frPerfect", 2],
    ["roomKeeper", "u", ["예약표 장인", "Room Keeper"], ["세미나실 예약표 별 둘 두 번", "Two stars on the seminar room schedule twice"], "rbPerfect", 2],
    ["saltSorter", "u", ["무지개 진열사", "Rainbow Shelver"], ["입욕 소금 공방 별 둘 두 번", "Two stars at the bath salt workshop twice"], "sltPerfect", 2],
    ["bitSaver", "u", ["비트 구두쇠", "Bit Saver"], ["압축 챌린지 별 둘 두 번", "Two stars in the compression challenge twice"], "hzPerfect", 2],
    ["campHost", "u", ["캠핑장 배치왕", "Camp Host"], ["텐트 배치도 첫 확인에 두 번 맞히기", "Nail the tent plan on the first check twice"], "tpPerfect", 2],
    ["dawnDriver", "u", ["새벽 길잡이", "Dawn Driver"], ["시설팀 새벽 청소 가장 짧게 두 번", "Shortest dawn sweep twice"], "swPerfect", 2],
    ["boxMover", "u", ["창고 달인", "Box Mover"], ["이삿짐 창고 별 둘 두 번", "Two stars at the moving warehouse twice"], "bpPerfect", 2],
    ["changeKeeper", "u", ["거스름 달인", "Change Keeper"], ["바자회 거스름 별 둘 두 번", "Two stars on bazaar change twice"], "bzPerfect", 2],
    ["puzzleFixer", "u", ["퍼즐 수선공", "Puzzle Fixer"], ["장난감 수리점 밀기 퍼즐 별 둘 두 번", "Two stars on toy shop sliding puzzles twice"], "stPerfect", 2],
    ["measureMaster", "u", ["눈대중 계량사", "Measure Master"], ["화학과 용액 준비 별 둘 두 번", "Two stars on chemistry solution prep twice"], "plPerfect", 2],
    ["lightBringer", "u", ["불 끄는 해설사", "Lights-out guide"], ["과학관 전구판 별 둘 두 번", "Two stars at the museum light board twice"], "loPerfect", 2],
    ["boxLord", "u", ["땅따먹기 왕", "Box Lord"], ["휴게실 땅따먹기 여섯 칸 이상으로 두 번 이기기", "Win dots and boxes with six or more boxes twice"], "dbPerfect", 2],
    ["laundryPro", "u", ["빨래방 지휘자", "Laundry Conductor"], ["빨래방 대행 별 둘 두 번", "Two stars on laundromat runs twice"], "wrPerfect", 2],
    ["pathFinder", "u", ["길잡이", "Pathfinder"], ["무장애 길 지도 별 둘 두 번", "Two stars on barrier-free maps twice"], "rmPerfect", 2],
    ["shelfSage", "u", ["서가의 달인", "Shelf Sage"], ["서가 정리 별 둘 두 번", "Two stars on library shelving twice"], "ssPerfect", 2],
    ["safeCracker", "u", ["금고 귀", "Safe Whisperer"], ["옛 금고를 여섯 번 안에 두 번 열기", "Open the old safe within six tries twice"], "osPerfect", 2],
    ["stickSage", "u", ["산가지 고수", "Stick Sage"], ["산가지 놀이 세 판 다 이기기 두 번", "Win all three sangaji games twice"], "sgPerfect", 2],
    ["timeTabler", "u", ["요일표 장인", "Timetabler"], ["주민센터 동아리 요일 별 둘 두 번", "Two stars on community club nights twice"], "cslPerfect", 2],
    ["foldMaster", "u", ["접기의 달인", "Fold Master"], ["상자 전개도 검수 별 둘 두 번", "Two stars on box net checks twice"], "bnPerfect", 2],
    ["vanGuardian", "u", ["노란 차 지킴이", "Van Guardian"], ["학원 차 동승 별 둘 두 번", "Two stars on the academy van twice"], "ksPerfect", 2],
    ["partyPlanner", "u", ["행사의 달인", "Party Planner"], ["연회장 큐시트 별 둘 두 번", "Two stars on banquet cue sheets twice"], "bqPerfect", 2],
    ["signalKeeper", "u", ["신호 지킴이", "Signal Keeper"], ["와이파이 자리 잡기 별 둘 두 번", "Two stars on Wi-Fi planning twice"], "wfPerfect", 2],
    ["loadMaster", "u", ["상차의 달인", "Loading Master"], ["택배 상차 별 둘 두 번", "Two stars on parcel loading twice"], "tlPerfect", 2],
    ["hangArtist", "u", ["걸개 장인", "Hanging Artist"], ["미술관 그림 걸기 별 둘 두 번", "Two stars on gallery hanging twice"], "hsPerfect", 2],
    ["primerPro", "u", ["프라이머 장인", "Primer Pro"], ["PCR 프라이머 별 넷 두 번", "Four stars on PCR primers twice"], "pcPerfect", 2],
    ["pantryHero", "u", ["나눔 꾸러미 장인", "Pantry Hero"], ["푸드뱅크 꾸러미 최고 점수 세 번", "Best food bank split three times"], "fbPerfect", 3],
    ["truthTable", "u", ["진리표 장인", "Truth Table Pro"], ["논리 회로 실습 별 셋 두 번", "Three stars in the logic lab twice"], "lgPerfect", 2],
    ["armWhisperer", "u", ["로봇 팔 조련사", "Arm Whisperer"], ["로봇 팔 실습 최소 수로 두 번", "Finish the robot arm lab in the fewest moves twice"], "raPerfect", 2],
    ["quakeHunter", "u", ["진앙 추적자", "Epicenter Tracker"], ["지진 진앙 찾기 별 넷 두 번", "Four stars at finding epicenters twice"], "qfPerfect", 2],
    ["fairCounter", "u", ["공정한 개표원", "Fair Counter"], ["순위 투표 개표 별 넷 두 번", "Four stars on ranked-vote counts twice"], "rvPerfect", 2],
    ["streamWatcher", "u", ["하천 지킴이", "Stream Watcher"], ["물속 생물 조사 별 셋 두 번", "Three stars on the stream survey twice"], "sbugPerfect", 2],
    ["flagHunter", "u", ["플래그 사냥꾼", "Flag Hunter"], ["암호 입문 밤 세 문제 모두 한 번에 두 번", "Solve all three cipher-night problems first try twice"], "cnPerfect", 2],
    ["slotMaster", "u", ["시간 맞춤의 달인", "Schedule Whisperer"], ["모두 만족하는 모임 시간 세 번", "Find a time everyone likes three times"], "gsPerfect", 3],
    ["forestKeeper", "u", ["숲지기", "Forest Keeper"], ["숲 가꾸기 조사 별 넷 두 번", "Four stars on the forest survey twice"], "thPerfect", 2],
    ["orderSmith", "u", ["순서의 장인", "Order Smith"], ["fMRI 순서표 별 넷 두 번", "Four stars on fMRI order tables twice"], "cbPerfect", 2],
    ["sunWirer", "u", ["햇빛 배선공", "Sun Wirer"], ["태양광 배선 별 넷 두 번", "Four stars at rooftop solar wiring twice"], "pvPerfect", 2],
    ["spinHand", "u", ["원심기 조수", "Centrifuge Hand"], ["원심 실험 보조 별 여섯 두 번", "Six stars at the centrifuge lab twice"], "cfPerfect", 2],
    ["statSense", "u", ["숫자 감각", "Stat Sense"], ["A/B 실험 넷 다 맞히기 두 번", "Read all four A/B tests right twice"], "abPerfect", 2],
    ["peacemaker", "u", ["동네 중재자", "Neighborhood Peacemaker"], ["이웃 조정 모임 별 넷 두 번", "Four stars at neighbor mediation twice"], "mediatePerfect", 2],
    ["mapRunner", "u", ["지도 읽는 러너", "Map Runner"], ["오리엔티어링 두 코스 다 최단 두 번", "Shortest route on both courses twice"], "orPerfect", 2],
    ["lineBalancer", "u", ["라인 장인", "Line Master"], ["라인 밸런싱 실습 별 셋 두 번", "Three stars at the line balancing lab twice"], "linePerfect", 2],
    ["cityBuddy", "u", ["든든한 도우미", "Dependable Buddy"], ["아마라와 여섯 볼일 다 마치기", "Finish all six errands with Amara"], "langBuddyDone", 1],
    ["ringSpotter", "u", ["고리 사냥꾼", "Ring Spotter"], ["천문 동아리 관측 별 셋 두 번", "Three stars at the astronomy club twice"], "scopePerfect", 2],
    ["marketRunner", "u", ["시장 해결사", "Market Fixer"], ["경로당 점심 장보기 별 셋 두 번", "Three stars on the senior center shopping twice"], "marketPerfect", 2],
    ["faultFinder", "u", ["고장 탐정", "Fault Finder"], ["칩 검사 알바에서 셋 다 짚기 두 번", "Diagnose all three chips twice"], "chipPerfect", 2],
    ["turtleTeacher", "u", ["거북이 쌤", "Turtle Teacher"], ["어린이 코딩 교실 별 셋 두 번", "Three stars at the kids' coding class twice"], "turtlePerfect", 2],
    ["inkSleuth", "u", ["잉크 탐정", "Ink Sleuth"], ["냉장고 쪽지 셋 다 주인 찾기 두 번", "Match all three fridge notes twice"], "inkPerfect", 2],
    ["skepticEye", "u", ["의심하는 눈", "Skeptic's Eye"], ["허점 찾기 모임에서 기사 셋 다 맞히기 세 번", "Catch all three flaws at the fact-check club three times"], "jcPerfect", 3],
    ["matchmakerRep", "u", ["짝 맞춤 층장", "Matchmaker Rep"], ["층장 방 배정 별 셋 두 번", "Get three stars on room matching twice"], "roomPerfect", 2],
    ["balanceEye", "u", ["저울눈", "Balance Eye"], ["건어물 가게 저울에서 열두 상자 판 맞히기", "Solve the twelve-box round at the market scale"], "anchovyHard", 1],
    ["layerWise", "u", ["층을 아는 사람", "Layer Wise"], ["3D 프린터 당번에서 별 스무 개", "Earn twenty stars on 3D printer duty"], "makerStar", 20],
    ["playgroundKing", "u", ["놀이 마당 대장", "Playground Champ"], ["전통 놀이 마당에서 세 번 이기기", "Win the folk games three times"], "folkWin", 3],
    ["rushMaster", "u", ["점심 러시 지휘자", "Rush Conductor"], ["김밥집 점심 러시에서 별 스무 개", "Earn twenty stars in the gimbap lunch rush"], "rushStar", 20],
    ["goodListener", "u", ["들어 주는 사람", "Good Listener"], ["봉례 할머니 이야기 여섯 장 다 듣기", "Hear all six of Grandma Bongrye's stories"], "malbeotDone", 1],
    ["rockReader", "u", ["돌 읽는 사람", "Rock Reader"], ["광물 감정에서 별 여섯 개", "Earn six stars at Mineral ID"], "mineralStar", 6],
    ["pokerFace", "u", ["포커페이스", "Poker Face"], ["라이어 게임에서 열 판 이기기", "Win ten rounds of the liar game"], "liarWin", 10],
    ["hiddenLine", "u", ["숨은 선 사냥꾼", "Hidden Line Hunter"], ["분광 맞히기에서 별 다섯 개", "Earn five stars at Spectrum ID"], "spectroStar", 5],
    ["flowerWords", "u", ["꽃말 통역사", "Flower Interpreter"], ["꽃집 알바에서 별 스무 개", "Earn twenty stars at the flower shop"], "floristStar", 20],
    ["janggiMate", "u", ["외통의 눈", "Eye for Mate"], ["공원 박보 장기를 아홉 판 풀기", "Solve nine janggi puzzles in the park"], "janggiSolve", 9],
    ["pipeHands", "u", ["물길 잇는 손", "Pipe Hands"], ["집수리 봉사에서 별 네 개", "Earn four stars at home repair volunteering"], "pipeStar", 4],
    ["testCross", "u", ["검정 교배의 달인", "Test-Cross Ace"], ["초파리 실험에서 별 네 개", "Earn four stars in the fruit fly lab"], "flyStar", 4],
    ["tenSkips", "u", ["물 위를 걷는 돌", "Water Walker"], ["갑천 물수제비 열 번 넘게 튀기기", "Skip a stone more than ten times on the Gapcheon"], "skipTen", 1],
    ["djFriend", "u", ["친구 전용 DJ", "Friends' DJ"], ["별 셋 플레이리스트 세 번", "Make three three-star playlists"], "playlistTop", 3],
    ["evenSplit", "u", ["반반의 달인", "Even Split"], ["식혜 나누기에서 별 아홉 개 받은 날 두 번", "Earn all nine stars at sikhye sharing twice"], "sikhyePerfect", 2],
    ["cageSolver", "u", ["상자 풀이꾼", "Cage Solver"], ["수학 카페에서 별 세 개", "Earn three stars at the math cafe"], "kenkenStar", 3],
    ["tenBeats", "u", ["열 박 장단", "Ten-Beat Rhythm"], ["사물놀이 교실에서 열 박 마디를 끝까지 치기", "Play a full ten-beat phrase at samul nori class"], "samulTen", 1],
    ["codeBreaker", "u", ["번호 해독가", "Code Breaker"], ["친구 사물함을 다섯 번 안에 연 날 세 번", "Open a friend's locker within five tries, three times"], "lockerFast", 3],
    ["timetableSage", "u", ["시간표 박사", "Timetable Sage"], ["터미널 안내 창구에서 손님 여섯을 모두 맞게 보낸 날 두 번", "Send all six terminal customers on the right bus, twice"], "deskStar", 2],
    ["beamBender", "u", ["빛길 내는 사람", "Beam Bender"], ["레이저 거울 미로에서 별 세 개", "Earn three stars in the laser mirror maze"], "laserStar", 3],
    ["tableHost", "u", ["자리 짜는 사람", "Table Whisperer"], ["원탁 저녁 자리를 가장 좋게 짠 날 세 번", "Seat a round-table dinner perfectly three times"], "seatPerfect", 3],
    ["canopyLight", "u", ["천장의 불빛", "Canopy Light"], ["LED 천장 거리 그림을 모두 첫 켜 보기에 살린 밤 두 번", "Fix every LED canopy picture on the first try, twice"], "canopyStar", 2],
    ["sourceHunter", "u", ["선원 사냥꾼", "Source Hunter"], ["계수기 실습에서 별 세 개", "Earn three stars at the Geiger counter lab"], "geigerStar", 3],
    ["clearWater", "u", ["맑은 물 장인", "Clear Water Maker"], ["물 거르기 실습에서 별 세 개", "Earn three stars at the water filter lab"], "filterStar", 3],
    ["flipMaster", "u", ["가장 적은 뒤집기", "Fewest Flips"], ["팬케이크 정렬의 밤에서 별 아홉 개", "Earn all nine stars at pancake sorting night"], "pancakePerfect", 1],
    ["onePinkDrop", "u", ["분홍빛 한 방울", "One Pink Drop"], ["적정 실험 만점 두 번", "Score a perfect titration twice"], "titrPerfect", 2],
    ["rocketEye", "u", ["과녁 한가운데 물벼락", "Bullseye Splash"], ["물로켓 대회에서 과녁 1m 안에 떨어뜨리기", "Land a water rocket within 1 m of the target"], "rocketBull", 1],
    ["ohmsLaw", "u", ["옴의 법칙 장인", "Ohm's Law Artisan"], ["납땜의 밤 LED 배지 만점 세 번", "Three perfect LED badges at soldering night"], "ledPerfect", 3],
    ["bridgeBuilder", "u", ["2킬로그램의 다리", "The Two-Kilo Bridge"], ["종이 다리 대회에서 2.0kg 버티기", "Hold 2.0 kg at the paper bridge contest"], "bridge2kg", 1],
    ["eggSaver", "u", ["달걀을 지킨 쌤", "The Teacher Who Saved the Egg"], ["과학의 달 달걀 낙하 대회 1등", "Win the Science Month egg drop"], "eggWin", 1],
    ["bikeBalancer", "u", ["새벽의 자전거 저울", "Dawn Bike Balancer"], ["타슈 재배치에서 여섯 곳을 다 맞춘 날 세 번", "Balance all six stations on three dawn shifts"], "tashuPerfect", 3],
    ["lineHopper", "u", ["노선 수집가", "Bus Line Collector"], ["서로 다른 버스 노선 15개 타 보기", "Ride 15 different bus lines"], "busLines", 15],
    ["lineMaster", "u", ["대전 버스 박사", "Daejeon Bus Scholar"], ["서로 다른 버스 노선 50개 타 보기", "Ride 50 different bus lines"], "busLines", 50],
    ["jegiElder", "u", ["어르신 기록을 넘은 발", "Beat the Elder's Record"], ["공원 제기차기에서 30점 넘기기", "Score over 30 at jegi in the park"], "jegiHigh", 1],
    ["sharpScorer", "u", ["서브 순서 지킴이", "Keeper of the Serve Order"], ["동네 배구 대회 한 세트를 하나도 안 틀리고 기록하기", "Score a neighborhood volleyball set without a single mistake"], "volleyPerfect", 1],
    ["fairFriend", "u", ["딱 중간을 아는 사람", "Knows the Middle"], ["친구 셋 모두 덜 기다리는 동네를 세 번 고르기", "Pick the fairest meeting spot for three friends three times"], "fairMeets", 3],
    ["snowPath", "u", ["눈길 내는 사람", "Path Through the Snow"], ["눈 온 날 비탈 마을 골목을 세 번 치우기", "Clear the hillside alleys on three snow days"], "snowDays", 3],
    ["potatoBoss", "u", ["드럼통 사장님", "Drum Barrel Boss"], ["군고구마 노점에서 이만 원 넘게 남기기", "Clear ₩20,000 profit at the sweet potato stall"], "potatoRich", 1],
    ["pitchCoach", "u", ["포스트잇 코치", "Sticky-Note Coach"], ["친구 발표 연습을 들어 주고 세 번 잘 끝나게 돕기", "Help three friends' talks go well"], "pitchGood", 3],
    ["altoVoice", "u", ["빈 음 채우는 알토", "The Alto Who Fills the Gap"], ["동네 합창단 정기 공연에 서기", "Sing at the neighborhood choir concert"], "choirConcert", 1],
    ["woodworker", "u", ["두 번 재는 목수", "Measure-Twice Carpenter"], ["목공 공방에서 한 번에 딱 맞게 세 번 자르기", "Get a first-try fit at the woodshop three times"], "woodPerfect", 3],
    ["jokguAce", "u", ["족구장의 눈치왕", "Jokgu court mind reader"], ["학과 족구에서 세 번 이기기", "Win three department jokgu matches"], "jokguWin", 3],
    ["cityPenpal", "l", ["도시의 펜팔", "Pen pal of the city"], ["반납함에 온 도시의 답장 여덟 통 모두 읽기", "Read all eight replies from the city in the return box"], "cityReply", 8],
    ["windowSeat", "u", ["창가 자리 단골", "Window seat regular"], ["창밖 빙고 판 하나를 다 채우기", "Fill a whole window bingo card"], "bingoFull", 1],
    ["perfectTable", "u", ["완벽한 급수대", "Perfect water table"], ["마라톤 급수대에서 주자 90% 이상에게 건네기", "Serve 90% or more of the runners at a marathon water station"], "water90", 1],
    ["streetMagician", "u", ["광장의 마술사", "Plaza magician"], ["카드 마술 공연에서 관객 셋 모두의 카드 맞히기", "Find all three spectators' cards in one magic show"], "magicAll", 1],
    ["calmPilot", "u", ["바람 읽는 조종사", "Wind-reading pilot"], ["드론으로 세 장 모두 선명하게 찍고 무사히 착륙하기", "Shoot all three drone photos sharp and land safely"], "droneAce", 1],
    ["coalHands", "u", ["까만 손 천사", "Sooty-handed angel"], ["연탄 나눔을 세 번 제시간에 끝내기", "Finish three briquette deliveries in time"], "coalOk", 3],
    ["wingsVoice", "u", ["막 뒤의 목소리", "Voice in the wings"], ["엿보지 않고 동네 극단 막힌 곳 셋을 모두 살리기", "Save all three freezes at the community theater without peeking"], "promptAll", 1],
    ["fixMaster", "u", ["동네 수리 명인", "Neighborhood fix-it master"], ["수리 카페에서 하루에 물건 넷을 모두 고치기", "Fix all four items in one repair café session"], "fixAll", 1],
    ["swapStylist", "u", ["장터 코디네이터", "Swap stylist"], ["옷 바꿔 입기 장터에서 손님 다섯 모두에게 맞는 옷 찾아 주기", "Find a fit for all five guests at a clothing swap"], "swapAll", 1],
    ["festLegend", "r", ["전설의 사회자", "Legendary MC"], ["축제 장기자랑 객석 열기 80 이상으로 마치기", "End a festival talent show with crowd energy 80 or higher"], "mcLegend", 1],
    ["seatKeeper", "u", ["자리 맡기 장인", "Seat-Saving Artisan"], ["친구 셋 모두 바라는 자리에, 둘 이상은 내 옆에", "Get three friends their ideal seats, two or more right next to you"], "seatBest", 8],
    ["grillMaster", "u", ["집게의 달인", "Master of the Tongs"], ["고깃집에서 여섯 점 모두 알맞게, 하나도 안 태우고", "Grill all six pieces just right without burning any"], "grillAll", 6],
    ["tourGuide", "u", ["명예 캠퍼스 안내원", "Honorary Campus Guide"], ["견학 온 고등학생 안내에서 7점 만점", "Score a perfect 7 guiding visiting high schoolers"], "tourBest", 7],
    ["sideBySide", "u", ["나란히 페달", "Side by Side"], ["갑천 자전거길을 친구와 여섯 구간 내내 같은 속도로, 1시간 안에", "Ride the Gapcheon path with a friend at the same pace all six stretches, under an hour"], "sideBySide", 1],
    ["gradBouquet", "u", ["꽃 고르는 후배", "The Junior Who Picks the Right Flowers"], ["선배 졸업식에 딱 맞는 꽃을 들고 추억 자리 둘 이상에서 사진 찍기", "Bring the perfect bouquet to a senior's graduation and take photos at two or more memory spots"], "gradBouquet", 1],
    ["confAward", "r", ["학부생 발표상", "Undergrad Presentation Award"], ["학술대회 포스터 세션에서 발표상 받기", "Win the presentation award at a conference poster session"], "confAward", 1],
    ["fridgeRep", "u", ["냉장고 평화 협정", "Fridge Peace Accord"], ["공용 냉장고 규칙으로 이웃 넷 이상이 반기고 아무도 언짢지 않게", "Set fridge rules that please four neighbors and annoy none"], "fridgeAll", 1],
    ["hearingVoice", "u", ["버스 타는 사람들의 목소리", "Voice of the Bus Riders"], ["노선 공청회에서 개편안 세 항목을 모두 고치기", "Get all three items of a route plan amended at a hearing"], "hearingBest", 3],
    ["kioskTeacher", "u", ["동네 디지털 선생님", "Neighborhood Digital Teacher"], ["복지관 어르신 다섯 분 모두 혼자 해내시도록 돕기", "Help all five learners at the community center do it on their own"], "kioskGrad", 5],
    ["molgi", "u", ["몰기", "Perfect Five"], ["활터에서 한 순 다섯 발 모두 맞히기", "Hit with all five arrows in a round"], "molgi", 1],
    ["listener", "u", ["좋은 귀", "Good Listener"], ["휴학을 고민하는 친구가 스스로 마음을 정하도록 들어 주기", "Help a friend decide about a leave by truly listening"], "gapGood", 1],
    ["recruit20", "u", ["모집의 달인", "Master Recruiter"], ["동아리 박람회에서 신입 부원 스무 명 모으기", "Recruit twenty freshers at club fairs"], "recruitTotal", 20],
    ["mailup", "u", ["정중한 이의 신청", "Polite Appeal"], ["교수님께 메일을 보내 학점을 바로잡기", "Get a grade corrected by emailing the professor"], "mailUp", 1],
    ["stone7", "u", ["돌탑 장인", "Cairn Builder"], ["상소동에서 돌 일곱 개를 무너뜨리지 않고 쌓기", "Stack seven stones at Sangso without a collapse"], "stoneSeven", 1],
    ["booth100", "u", ["부스 대박", "Booth Boom"], ["축제 학과 부스에서 이익 10만 원 넘기기", "Make over 100,000 won profit at the festival booth"], "boothRich", 1],
    ["jacket6", "u", ["치수 감별사", "Size Whisperer"], ["과잠 단체 주문에서 받은 사람 모두 치수 딱 맞히기", "Get every size right on the jacket group order"], "jacketAll", 1],
    ["drive0", "u", ["길 박사", "Human GPS"], ["드라이브에서 한 번도 안 헤매고 도착하기", "Reach a drive destination without a wrong turn"], "drivePerfect", 1],
    ["license1", "u", ["초보 운전", "Fresh Driver"], ["송촌 학원에서 운전면허 따기", "Earn your driver's license in Songchon"], "licensed", 1],
    ["hair4", "u", ["말 통하는 단골", "Understood at Last"], ["미용실에서 머릿속 그림 그대로 잘리기", "Get exactly the haircut you pictured"], "hairBest", 4],
    ["birds10", "u", ["탐조 수첩 완성", "Full Notebook"], ["하천에서 새 열 종 모두 알아보기", "Identify all ten river birds"], "birdKinds", 10],
    ["office5", "u", ["좋은 질문", "Good Question"], ["교수님 면담에서 좋은 질문 다섯 번 하기", "Ask five good questions at office hours"], "officeGood", 5],
    ["candle10", "c", ["향의 기억", "Scent Memory"], ["친구 취향에 꼭 맞는 향초(10점)를 만들어 건네기", "Give a friend a candle that matches their taste perfectly (10/10)"], "candlePerfect", 1],
    ["snow10", "c", ["백발백중 눈뭉치", "Never-Miss Snowball"], ["눈싸움에서 눈뭉치 열 개를 다 맞히기", "Hit with all ten snowballs in a snowball fight"], "snowPerfect", 1],
    ["kayak0", "c", ["물 위의 붓질", "Brushstroke on Water"], ["갑천 카약에서 바위에 한 번도 안 부딪히고 내려오기", "Kayak the Gapcheon without bumping a single rock"], "kayakClean", 1],
    ["hoops5", "u", ["코트의 눈", "Court Vision"], ["3대3 길거리 농구 다섯 번 이기기", "Win five 3-on-3 pickup games"], "hoopsWin", 5],
    ["print5", "u", ["마감 전 출력 장인", "Deadline Printer"], ["마감 직전 인쇄에서 다섯 번 제때 내기", "Hand in five last-minute printouts on time"], "printOnTime", 5],
    ["poet1", "c", ["장원 시인", "Prize Poet"], ["시민 백일장에서 장원 받기", "Win the grand prize at the citizens' writing contest"], "poetWin", 1],
    ["gyeryong4", "c", ["단풍 능선 종주", "Ridge in Full Color"], ["계룡산에서 네 곳을 다 보고 해 지기 전에 내려오기", "See all four spots on Gyeryongsan and get down before sunset"], "gyeryongFull", 1],
    ["hotpack3", "c", ["핫팩 천사", "Hand Warmer Angel"], ["한파 날 친구나 이웃에게 핫팩 세 번 건네기", "Hand out hand warmers three times on cold-wave days"], "hotpackGive", 3],
    ["drill1", "u", ["모범 대피", "Model Evacuee"], ["화재 대피 훈련에서 계단으로 60초 안에 대피", "Evacuate by stairs within 60 s in a fire drill"], "drillGood", 1],
    ["codex50", "u", ["이것저것 다 해 봄", "Tried a Bit of Everything"], ["놀거리 도감 50가지 채우기", "Try 50 activities in the codex"], "codexN", 50],
    ["codex100", "u", ["대전 생활 백과", "Daejeon Life Encyclopedia"], ["놀거리 도감 100가지 채우기", "Try 100 activities in the codex"], "codexN", 100],
    ["codex200", "u", ["안 해 본 게 없는 사람", "Done It All"], ["놀거리 도감 200가지 채우기", "Try 200 activities in the codex"], "codexN", 200],
    ["nbbang", "u", ["정산의 신", "Bill-Split Master"], ["친구들과 쓴 돈을 딱 맞게 다섯 번 나누기", "Split a group bill exactly five times"], "nbbangFair", 5],
    ["ellivisit", "u", ["Nähdään, 또 봐", "Nähdään, See You"], ["다시 온 엘리와 대전에서 하루 보내기", "Spend a Daejeon day with Elli on the return visit"], "elliVisitDone", 1],
    ["ellicall", "u", ["시차 계산 장인", "Time Zone Pro"], ["핀란드의 엘리와 영상 통화 세 번 잇기", "Connect three video calls with Elli in Finland"], "elliOk", 3],
    ["langex1", "u", ["Nähdään", "Nähdään"], ["교환학생 엘리를 대전역에서 배웅", "See Elli off at Daejeon Station"], "langExBye", 1],
    ["mt1", "u", ["MT 총무", "Trip Treasurer"], ["친구들과 MT 두 번", "Go on two MT trips with friends"], "mt", 2],
    ["schol1", "u", ["장학생", "Scholarship Student"], ["전액 장학금 받기", "Win a full scholarship"], "scholarFull", 1],
    ["case1", "u", ["대전 탐정", "Daejeon Detective"], ["시내 사건 4개 모두 해결", "Solve all four city cases"], "cityCase", 4],
    ["resale1", "u", ["매너 온도 40도", "Warm Trader"], ["중고 장터 매너 온도 40도", "Reach a 40° manner score"], "resaleTemp", 40],
    ["home1", "u", ["대전 안내원", "Daejeon Tour Guide"], ["고향 친구 도윤이를 다섯 번 배웅", "See Doyun off five times"], "hometownDone", 5],
    ["sport1", "u", ["운동장의 주인", "Owner of the Field"], ["토요 학과 리그 우승 트로피", "Win the Saturday league trophy"], "sportsTrophy", 1],
    ["vol1", "u", ["동네의 손", "Helping Hands"], ["봉사 활동 누적 30시간", "Log 30 volunteer hours"], "volHours", 30],
    ["esc1", "u", ["미궁의 열쇠", "Key to the Maze"], ["방탈출 미궁 단서 6개 모두 찾고 탈출", "Escape the maze with all 6 clues"], "escapePerfect", 1],
    ["tashu1", "u", ["두 바퀴 대전", "Daejeon on Two Wheels"], ["타슈로 30km 달리기", "Ride 30 km on Tashu bikes"], "tashuKm", 30],
    ["urp1", "u", ["예비 대학원생", "Grad School Bound"], ["URP 포스터 발표 하기", "Present a URP poster"], "urpPoster", 1],
    ["study1", "u", ["스터디 반장", "Study Group Leader"], ["스터디 모임 10번", "Hold 10 study groups"], "studyGroup", 10],
    ["room1", "u", ["집들이 고수", "Housewarming Pro"], ["내 방에 친구 5번 초대", "Invite friends to your room 5 times"], "roomVisit", 5],
    ["team1", "u", ["무임승차 없는 조", "No Free Riders"], ["팀 프로젝트 A 이상 3번", "Get an A or better on 3 team projects"], "teamA", 3],
    ["book1", "u", ["도서관 붙박이", "Library Regular"], ["도서관 책 5권 다 읽기", "Finish 5 library books"], "bookRead", 5],
    ["cour1", "u", ["대전 퀵서비스", "Daejeon Express"], ["시내 배달 10건", "Make 10 city deliveries"], "courierDone", 10],
    ["gb1", "u", ["받는 기쁨", "The Joy of Receiving"], ["친구에게 선물 10번 받기", "Receive 10 gifts from friends"], "giftBack", 10],
    ["sos1", "u", ["오면 오는 친구", "The Friend Who Shows Up"], ["친구 SOS에 5번 달려가기", "Answer 5 friend SOS calls"], "sosDone", 5],
    ["web1", "r", ["인연 제조기", "Matchmaker of Friends"], ["모임에서 만난 두 사람을 친구로 5쌍", "Turn 5 gathering pairs into friends"], "friendWeb", 5],
    ["card1", "u", ["카드 수집가", "Card Collector"], ["인물 카드 12장 모으기", "Collect 12 cards"], "cards", 12],
    ["card2", "r", ["캠퍼스 카드왕", "Campus Card Champ"], ["카드 대결 15번 이기기", "Win 15 card duels"], "cardWin", 15],
    ["note1", "u", ["캠퍼스 우체부", "Campus Postie"], ["쪽지 심부름 10번", "Deliver 10 notes"], "noteDelivered", 10],
    ["gat1", "u", ["모임 주최자", "The Host"], ["친구 모임 5번 열기", "Host 5 gatherings"], "gathering", 5],
    ["gat2", "r", ["인맥의 다리", "Social Bridge"], ["모임에서 서로 처음 만난 친구 10쌍", "Introduce 10 pairs of friends at gatherings"], "gatherPairs", 10],
    ["men1", "r", ["든든한 선배", "Reliable Senior"], ["새내기 하람 멘토링 끝까지", "Finish mentoring Haram"], "menteeEnd", 1],
    ["walkMate", "u", ["산책 메이트", "Walking Buddy"], ["친구와 같이 걷기 5번", "Walk with friends 5 times"], "escort", 5],
    ["esc2", "r", ["캠퍼스 산책왕", "Campus Stroll Champion"], ["친구와 함께 3km 걷기", "Walk 3km with friends"], "escortM", 3000],
    ["cf1", "u", ["대전 축제 순례자", "Daejeon Fest Pilgrim"], ["동네 주말 축제 6곳 도장", "Stamp 6 neighborhood festivals"], "cityFest", 6],
    ["fs1", "u", ["마음을 듣는 사람", "The One They Confide In"], ["절친 이야기 3번 듣기", "Hear 3 best friend stories"], "friendStory", 3],
    ["spat1", "u", ["캠퍼스 중재자", "Campus Mediator"], ["다툼을 공평하게 3번 풀기", "Settle 3 fights fairly"], "spatFair", 3],
    ["tf2", "u", ["다리 놓는 사람", "Bridge Builder"], ["동네 이웃에게 캠퍼스 친구 5명 소개", "Introduce 5 campus friends to neighbors"], "townIntro", 5],
    ["roomies", "u", ["한 방 식구", "Roomies"], ["룸메이트 이야기 끝까지", "Finish your roommate's story"], "roomEnd", 1],
    ["club1", "u", ["동아리 사람", "Club Regular"], ["동아리 모임 8번", "Attend 8 club meetings"], "clubMeet", 8],
    ["club2", "u", ["회장님", "Club President"], ["동아리 회장 되기", "Become a club president"], "clubPres", 1],
    ["exm1", "u", ["시험 생존자", "Exam Survivor"], ["중간, 기말고사 4번 보기", "Sit 4 midterms or finals"], "examReal", 4],
    ["exm2", "u", ["올 A+", "Straight A+"], ["시험에서 A+ 3번", "Get A+ on 3 exams"], "examTop", 3],
    ["txt1", "u", ["답장 장인", "Reply Artisan"], ["문자 답장 30번", "Reply to 30 texts"], "textReply", 30],
    ["txt2", "u", ["부탁 잘 들어주는 사람", "Go-To Helper"], ["문자 부탁 5번 들어주기", "Do 5 favors asked by text"], "textHelp", 5],
    ["wkd1", "u", ["주말엔 시내파", "Weekend Townie"], ["주말에 시내에서 인물 8번 만나기", "Meet people in town on weekends 8 times"], "weekendMeet", 8],
    ["lv10", "l", ["캠퍼스의 터줏대감", "Campus Old-Timer"], ["레벨 10", "Reach level 10"], "level", 10],
    // 숨은 칭호
    ["miss", "u", ["물고기와 친구", "Friend of the Fish"], null, "fishMiss", 10, 1],
    ["quirk", "u", ["딴짓 전문가", "Professional Procrastinator"], null, "quirk", 5, 1],
    ["storm", "r", ["폭풍을 걷는 자", "Storm Walker"], null, "storm", 1, 1],
    ["dawnbusk", "l", ["새벽 버스커", "Dawn Busker"], null, "dawnBusk", 1, 1],
    ["goose", "r", ["거위만 들은 공연", "Audience of One Goose"], null, "flop", 1, 1],
    ["wrong", "c", ["찍기의 달인", "Master Guesser"], null, "lectureNo", 10, 1]
  ];
  let S = { c: {}, got: {}, eq: null };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.c) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(function () {
    const R = K.rpg;
    function check(quiet) {
      for (const t of T) {
        if (S.got[t[0]] || (S.c[t[4]] || 0) < t[5]) continue;
        S.got[t[0]] = Date.now();
        if (!quiet) { K.toast?.("🏷️ " + L(`새 칭호: ${P(t[2])} (${P(TIER[t[1]].n)})`, `New title: ${P(t[2])} (${P(TIER[t[1]].n)})`), t[1] === "r" || t[1] === "l"); K.emit("titleGet", { id: t[0] }); }
      }
      save();
    }
    function bump(k, n = 1) { S.c[k] = (S.c[k] || 0) + n; check(); }
    const setMax = (k, v) => { if (v > (S.c[k] || 0)) { S.c[k] = v; check(); } };
    const hour = () => K.clock?.hour ?? new Date().getHours();
    K.on("pedTalk", () => bump("talk"));
    K.on("specialTalk", () => bump("special"));
    K.on("hangout", () => bump("hangout"));
    K.on("busScene", () => bump("busScene"));
    K.on("sleep", () => bump("sleep"));
    K.on("weekendMeet", () => bump("weekendMeet"));
    K.on("textReply", () => bump("textReply"));
    K.on("clubMeet", () => bump("clubMeet"));
    K.on("townfolkIntro", () => bump("townIntro"));
    K.on("friendStory", () => bump("friendStory"));
    K.on("meetupJoin", () => bump("meetupJoin"));
    K.on("reconcile", () => bump("reconcile"));
    K.on("repTier", e => setMax("repTier", e?.tier || 0));
    K.on("dropBy", () => bump("dropBy"));
    K.on("courierDone", () => bump("courierDone"));
    K.on("bookRead", () => bump("bookRead"));
    K.on("roomVisit", () => bump("roomVisit"));
    K.on("studyGroup", () => bump("studyGroup"));
    K.on("urpPoster", () => bump("urpPoster"));
    K.on("graduate", () => bump("graduate"));
    K.on("cityAsk", e => { if (e?.ok) bump("cityAskOk"); });
    K.on("liftWay", e => { if (e?.ok) bump("liftWayOk"); });
    K.on("baseball", e => { if (e?.win) bump("baseballWin"); });
    K.on("catLevel", e => { if (e?.lv === 4) bump("catBest"); });
    K.on("surpriseParty", e => { if (!e?.caught) bump("surpriseClean"); });
    K.on("moving", () => bump("moving"));
    K.on("gukbapDone", () => bump("gukbap"));
    K.on("patrol", () => bump("patrol"));
    K.on("lostDogFound", () => bump("lostDog"));
    K.on("bagGift", () => bump("bagGifts"));
    K.on("busSceneTimes", () => bump("busTimes"));
    K.on("snowman", () => bump("snowmen"));
    K.on("firstSnow", e => { if (!e?.late) bump("firstSnowOk"); });
    K.on("cheer", () => bump("cheerN"));
    K.on("hoodParty", () => bump("partyN"));
    K.on("hoodLevel", e => { if (e?.lv === 2) bump("hoodReg"); if (e?.lv === 3) bump("hoodHome"); });
    K.on("arborWater", e => { if (e?.grown) bump("arborGrown"); });
    K.on("halloween", e => { if (e?.win) bump("hallowWin"); });
    K.on("hangeul", e => { if (e?.score >= 5) bump("hangeulPerfect"); });
    K.on("sticks", e => { if ((e?.ids || []).length >= 6) bump("sticksSix"); });
    K.on("resolution", e => { if (e?.done) bump("resKept"); });
    K.on("holiday", e => { if (e?.id && !(S.hk || {})[e.id]) { S.hk = { ...(S.hk || {}), [e.id]: 1 }; bump("holidayKinds"); } });
    K.on("seasonWalk", e => { if (e?.firstSeason) bump("walkSeasons"); });
    K.on("omok", e => { if (e?.win) bump("omokWin"); });
    K.on("terminalBye", e => { if (e?.liked) bump("terminalLiked"); });
    K.on("sundayFC", e => { if (e?.n >= 3) bump("fcMember"); });
    K.on("homeDinner", () => bump("homeDinners"));
    K.on("rainbow", () => bump("rainbows"));
    K.on("examCare", () => bump("examCares"));
    K.on("pickup", e => { if (e?.how === "fetch") bump("pickups"); });
    K.on("farm", e => { if (e?.act === "harvest") bump("farmHarvests"); });
    K.on("skate", e => { if (e?.up) bump("skateLv"); });
    K.on("yearCard", e => { if (e?.fit) bump("yearCardFit"); });
    K.on("songLive", () => bump("songLive"));
    K.on("runRace", () => bump("runRace"));
    K.on("popupOpen", () => bump("popupOpen"));
    K.on("knitGift", () => bump("knitGift"));
    K.on("hotpot", e => setMax("hotpotBest", (e?.liked || []).length));
    K.on("sled", e => { if (e?.win) bump("sledWin"); });
    K.on("arboretum", e => { if (e?.first) bump("arboLogged"); });
    K.on("interviewResult", e => { if (e?.pass) bump("coachPass"); });
    K.on("sciFest", e => { if (e?.star) bump("sciStar"); });
    K.on("football", e => { if (e?.chant >= 3) bump("chantPerfect"); });
    K.on("friendNoteFull", () => bump("noteFull"));
    K.on("potteryPick", e => { if (e?.ok) bump("potteryMade"); });
    K.on("observatory", e => { if (e?.first) bump("obsLogged"); });
    K.on("movie", () => bump("movies"));
    K.on("blood", () => bump("donations"));
    K.on("barefoot", e => { if (e?.good) bump("barefootGood"); });
    K.on("taste", e => { if (e?.first) bump("tasteStamps"); });
    K.on("seollal", e => { if (e?.win) bump("yutWins"); });
    K.on("doubleBook", e => { if (e?.pick === "both") bump("dbBoth"); });
    K.on("zeroFest", e => { if (e?.all) bump("zeroAll"); });
    K.on("roboPilot", e => { if (e?.done) bump("roboDone"); });
    K.on("intern", e => { if (e?.stage === "demo" && e.ok) bump("internOffer"); });
    K.on("uamTour", e => { if (e?.ok) bump("uamGood"); });
    K.on("brush", e => { if (e?.n >= 5) bump("brushSeal"); });
    K.on("studioDone", () => bump("studioSaved"));
    K.on("otterDone", () => bump("otterSaved"));
    K.on("storytimeDone", () => bump("storytimeDone"));
    K.on("underMall", () => bump("underMall"));
    K.on("diaryDone", () => bump("diaryDone"));
    K.on("familyShop", () => bump("familyShop"));
    K.on("puffDone", () => bump("puffDone"));
    K.on("recipeDone", () => bump("recipeDone"));
    K.on("auctionDone", () => bump("auctionDone"));
    K.on("concertDone", () => bump("concertDone"));
    K.on("docentDone", () => bump("docentDone"));
    K.on("parentsDay", () => bump("parentsDay"));
    K.on("letterSent", () => bump("letterSent"));
    K.on("heritageDone", () => bump("heritageDone"));
    K.on("nightStore", () => bump("nightStore"));
    K.on("dogWalk", () => bump("dogWalk"));
    K.on("plog", () => bump("plog"));
    K.on("satPass", () => bump("satPass"));
    K.on("ledgerWeek", e => setMax("ledgerStreak", e?.best || 0));
    K.on("balance", e => { if (e?.unanimous) bump("balUnan"); });
    K.on("lend", e => { if (e?.act === "lend") bump("lendN"); });
    K.on("routeContest", e => { if (e?.prize === "grand") setMax("routeGrand", 1); });
    K.on("dialect", () => setMax("dialectKnown", K.dialect?.known?.().length || 0));
    K.on("peak", () => { const s = K.peaks?.stamps?.(); if (s) setMax("peakStamps", Object.values(s).filter(Boolean).length); });
    K.on("hike", () => { const s = K.peaks?.stamps?.(); if (s) setMax("peakStamps", Object.values(s).filter(Boolean).length); });
    K.on("skyPark", e => { if (e?.lost === 0 && e?.right === 3) setMax("skyPerfect", 1); });
    K.on("momBirthday", e => setMax("momBest", e?.score || 0));
    K.on("article", e => setMax("articles", e?.n || 0));
    K.on("juniorDay", e => { if (e?.best) bump("juniorBest"); });
    K.on("profilePic", e => e?.grade === 2 && setMax("picBest", K.profilePic?.state?.best || 0));
    K.on("roomHunt", e => e?.ok && setMax("roomHuntOk", K.roomHunt?.state?.good || 0));
    K.on("dano", e => e?.part === "ssireum" && e.wins >= 2 && setMax("danoChamp", 1));
    K.on("seeHome", e => e?.ok && setMax("seeHomeOk", K.seeHome?.state?.good || 0));
    K.on("wakeCall", e => e?.ok && setMax("wakeOk", K.wakeCall?.state?.ok || 0));
    K.on("bookPass", e => e?.ok && setMax("bookPassN", K.booksDown?.state?.n || 0));
    K.on("babyak", () => setMax("babyakClose", Object.values(K.babyak?.state?.lv || {}).filter(v => v >= 3).length));
    K.on("siblingMock", e => { if (e?.grade <= 2) setMax("siblingTop", 1); });
    K.on("siblingVisit", e => { if (!e?.missed) setMax("siblingBest", e?.score || 0); });
    K.on("homeCall", e => { if (e?.askBack) bump("homeAskBack"); });
    K.on("chores", e => { if (e?.fair) bump("choresFair"); });
    K.on("matchFriends", e => { if (e?.linked) bump("matchLinks"); });
    K.on("routeAdvice", e => { if (e?.ok) bump("routeOk"); });
    K.on("stationQuiz", e => { if (e?.learned) setMax("stationLearned", e.learned); });
    K.on("rootPark", e => { if (e?.friend) setMax("rootFriends", Object.keys(K.rootPark?.state?.with || {}).length); });
    K.on("fogDoodle", e => { if (e?.act === "reply") bump("fogReply"); });
    K.on("misread", e => { if (e?.ok) bump("misreadOk"); });
    K.on("podcast", e => { if (e?.ep) setMax("podcastEp", e.ep); });
    K.on("windowPlant", e => { if (e?.act === "stage" && e.stage >= 4) bump("plantFull"); if (e?.act === "share") bump("plantShare"); });
    K.on("summerNight", e => { if (e?.kind === "seed" && e.win) bump("seedKing"); });
    K.on("lostCard", e => { if (e?.step === "found" && e.tries === 1) bump("cardFirst"); });
    K.on("picnic", e => setMax("picnicBest", e?.best || 0));
    K.on("friendRace", e => { if (e?.step === "vote" && e.mediate >= 2) bump("raceFair"); });
    K.on("exhibit", e => { if (e?.step === "open") setMax("exhibitBest", e.score || 0); });
    K.on("comicCafe", e => setMax("comicDone", e?.done || 0));
    K.on("stopPetition", e => { if (e?.step === "built") bump("stopBench"); });
    K.on("billiards", e => setMax("bilBest", e?.best || 0));
    K.on("cityTour", e => setMax("tourStamps", e?.stamps || 0));
    K.on("wedding", e => { if (e?.went && e.warm >= 5) bump("weddingPerfect"); });
    K.on("nextDoor", e => { if (e?.done && e.warm >= 3) bump("nextDoorWin"); });
    K.on("kiteMaker", e => { if (e?.done) bump("kiteMakerDone"); });
    K.on("nightGuard", e => { if (e?.done) bump("nightGuardDone"); });
    K.on("recital", e => { if (e?.done) bump("recitalDone"); });
    K.on("lastRoute", e => { if (e?.done) bump("lastRouteDone"); });
    K.on("pingClub", e => { if (e?.done) bump("pingClubDone"); });
    K.on("oldSeeds", e => { if (e?.done) bump("seedDone"); });
    K.on("bookBus", e => { if (e?.done) bump("bookBusDone"); });
    K.on("blinkLight", e => { if (e?.done) bump("blinkDone"); });
    K.on("footBath", e => { if (e?.done) bump("footDone"); });
    K.on("cinemaSign", e => { if (e?.done) bump("signDone"); });
    K.on("canteen", e => { if (e?.done) bump("canteenDone"); });
    K.on("watchShop", e => { if (e?.done) bump("watchDone"); });
    K.on("morningClub", e => { if (e?.done) bump("clubDone"); });
    K.on("rooftopBees", e => { if (e?.done) bump("beeDone"); });
    K.on("laundrySuit", e => { if (e?.done) bump("suitDone"); });
    K.on("oilMill", e => { if (e?.done) bump("millDone"); });
    K.on("shoeBooth", e => { if (e?.done) bump("shoeDone"); });
    K.on("postcards", e => { if (e?.done) bump("postcardsDone"); });
    K.on("expoPass", e => { if (e?.done) bump("expoPassDone"); });
    K.on("addressLine", e => { if (e?.done) bump("addressLineDone"); });
    K.on("uglyTomato", e => { if (e?.done) bump("uglyTomatoDone"); });
    K.on("emptyLeash", e => { if (e?.done) bump("emptyLeashDone"); });
    K.on("afterBell", e => { if (e?.done) bump("afterBellDone"); });
    K.on("plusOne", e => { if (e?.done) bump("plusOneDone"); });
    K.on("welcomeSign", e => { if (e?.done) bump("welcomeSignDone"); });
    K.on("halfSsam", e => { if (e?.done) bump("halfSsamDone"); });
    K.on("hundredDays", e => { if (e?.done) bump("hundredDaysDone"); });
    K.on("livingCharge", e => { if (e?.done) bump("livingChargeDone"); });
    K.on("fourWords", e => { if (e?.done) bump("fourWordsDone"); });
    K.on("lastRow", e => { if (e?.done) bump("lastRowDone"); });
    K.on("cartLane", e => { if (e?.done) bump("cartLaneDone"); });
    K.on("fiveThirty", e => { if (e?.done) bump("fiveThirtyDone"); });
    K.on("comingDay", e => { if (e?.done) bump("comingDayDone"); });
    K.on("seatKept", e => { if (e?.done) bump("seatKeptDone"); });
    K.on("nineBench", e => { if (e?.done) bump("nineBenchDone"); });
    K.on("pastaBridge", e => { if (e?.done) bump("pastaBridgeDone"); });
    K.on("snailWords", e => { if (e?.done) bump("snailWordsDone"); });
    K.on("holdLine", e => { if (e?.done) bump("holdLineDone"); });
    K.on("eveningDuet", e => { if (e?.done) bump("eveningDuetDone"); });
    K.on("adoboNight", e => { if (e?.done) bump("adoboNightDone"); });
    K.on("lastSprint", e => { if (e?.done) bump("lastSprintDone"); });
    K.on("greaseHand", e => { if (e?.done) bump("greaseHandDone"); });
    K.on("shortSleeve", e => { if (e?.done) bump("shortSleeveDone"); });
    K.on("nightCarer", e => { if (e?.done) bump("nightCarerDone"); });
    K.on("nameCall", e => { if (e?.done) bump("nameCallDone"); });
    K.on("raiseHand", e => { if (e?.done) bump("raiseHandDone"); });
    K.on("debtList", e => { if (e?.done) bump("debtListDone"); });
    K.on("tavlaTea", e => { if (e?.done) bump("tavlaTeaDone"); });
    K.on("noDebut", e => { if (e?.done) bump("noDebutDone"); });
    K.on("twelveYears", e => { if (e?.done) bump("twelveYearsDone"); });
    K.on("sirenMorning", e => { if (e?.done) bump("sirenMorningDone"); });
    K.on("featherWeight", e => { if (e?.done) bump("featherWeightDone"); });
    K.on("halfMoon", e => { if (e?.done) bump("halfMoonDone"); });
    K.on("fiveCard", e => { if (e?.done) bump("fiveCardDone"); });
    K.on("hedgeHome", e => { if (e?.done) bump("hedgeHomeDone"); });
    K.on("talkBoard", e => { if (e?.done) bump("talkBoardDone"); });
    K.on("sorryLetter", e => { if (e?.done) bump("sorryLetterDone"); });
    K.on("thirdPeriod", e => { if (e?.done) bump("thirdPeriodDone"); });
    K.on("lastList", e => { if (e?.done) bump("lastListDone"); });
    K.on("lastBet", e => { if (e?.done) bump("lastBetDone"); });
    K.on("threeStroll", e => { if (e?.done) bump("threeStrollDone"); });
    K.on("cradleYear", e => { if (e?.done) bump("cradleYearDone"); });
    K.on("eyeLevel", e => { if (e?.done) bump("eyeLevelDone"); });
    K.on("twoName", e => { if (e?.done) bump("twoNameDone"); });
    K.on("lateWalk", e => { if (e?.done) bump("lateWalkDone"); });
    K.on("oneThing", e => { if (e?.done) bump("oneThingDone"); });
    K.on("twoBrush", e => { if (e?.done) bump("twoBrushDone"); });
    K.on("frameFaces", e => { if (e?.done) bump("frameFacesDone"); });
    K.on("commaCafe", e => { if (e?.done) bump("commaCafeDone"); });
    K.on("songHello", e => { if (e?.done) bump("songHelloDone"); });
    K.on("seaBetween", e => { if (e?.done) bump("seaBetweenDone"); });
    K.on("pipetteHand", e => { if (e?.done) bump("pipetteHandDone"); });
    K.on("fifteenGram", e => { if (e?.done) bump("fifteenGramDone"); });
    K.on("buzzVoice", e => { if (e?.done) bump("buzzVoiceDone"); });
    K.on("acornWord", e => { if (e?.done) bump("acornWordDone"); });
    K.on("tenChecks", e => { if (e?.done) bump("tenChecksDone"); });
    K.on("eightFinger", e => { if (e?.done) bump("eightFingerDone"); });
    K.on("lowFloor", e => { if (e?.done) bump("lowFloorDone"); });
    K.on("silverPad", e => { if (e?.done) bump("silverPadDone"); });
    K.on("obokLap", e => { if (e?.done) bump("obokLapDone"); });
    K.on("thidaWord", e => { if (e?.done) bump("thidaWordDone"); });
    K.on("raccoonBoard", e => { if (e?.done) bump("raccoonBoardDone"); });
    K.on("newWall", e => { if (e?.done) bump("newWallDone"); });
    K.on("carerKid", e => { if (e?.done) bump("carerKidDone"); });
    K.on("oneStop", e => { if (e?.done) bump("oneStopDone"); });
    K.on("oneLegBreak", e => { if (e?.done) bump("oneLegBreakDone"); });
    K.on("hatDay", e => { if (e?.done) bump("hatDayDone"); });
    K.on("shakySeal", e => { if (e?.done) bump("shakySealDone"); });
    K.on("keyReturn", e => { if (e?.done) bump("keyReturnDone"); });
    K.on("dadBraid", e => { if (e?.done) bump("dadBraidDone"); });
    K.on("sameColor", e => { if (e?.done) bump("sameColorDone"); });
    K.on("midnightCharge", e => { if (e?.done) bump("midnightChargeDone"); });
    K.on("goryeoRoots", e => { if (e?.done) bump("goryeoRootsDone"); });
    K.on("nongma", e => { if (e?.done) bump("nongmaDone"); });
    K.on("soberDay", e => { if (e?.done) bump("soberDayDone"); });
    K.on("swingDad", e => { if (e?.done) bump("swingDadDone"); });
    K.on("yellowPage", e => { if (e?.done) bump("yellowPageDone"); });
    K.on("letterDesk", e => { if (e?.done) bump("letterDeskDone"); });
    K.on("haegeumTic", e => { if (e?.done) bump("haegeumTicDone"); });
    K.on("doorBag", e => { if (e?.done) bump("doorBagDone"); });
    K.on("threeSeconds", e => { if (e?.done) bump("threeSecondsDone"); });
    K.on("lastFarewell", e => { if (e?.done) bump("lastFarewellDone"); });
    K.on("dawnTofu", e => { if (e?.done) bump("dawnTofuDone"); });
    K.on("oldJeogori", e => { if (e?.done) bump("oldJeogoriDone"); });
    K.on("quietHour", e => { if (e?.done) bump("quietHourDone"); });
    K.on("firstMeal", e => { if (e?.done) bump("firstMealDone"); });
    K.on("youngCare", e => { if (e?.done) bump("youngCareDone"); });
    K.on("wormBox", e => { if (e?.done) bump("wormBoxDone"); });
    K.on("shareCab", e => { if (e?.done) bump("shareCabDone"); });
    K.on("handShoe", e => { if (e?.done) bump("handShoeDone"); });
    K.on("ringRing", e => { if (e?.done) bump("ringRingDone"); });
    K.on("blossomWalk", e => { if (e?.done) bump("blossomWalkDone"); });
    K.on("blueLight", e => { if (e?.done) bump("blueLightDone"); });
    K.on("firstErrand", e => { if (e?.done) bump("firstErrandDone"); });
    K.on("aptCast", e => { if (e?.done) bump("aptCastDone"); });
    K.on("railHouse", e => { if (e?.done) bump("railHouseDone"); });
    K.on("benchChess", e => { if (e?.done) bump("benchChessDone"); });
    K.on("alleyPlate", e => { if (e?.done) bump("alleyPlateDone"); });
    K.on("budgetStop", e => { if (e?.done) bump("budgetStopDone"); });
    K.on("failNight", e => { if (e?.done) bump("failNightDone"); });
    K.on("kidClinic", e => { if (e?.done) bump("kidClinicDone"); });
    K.on("memoryShop", e => { if (e?.done) bump("memoryShopDone"); });
    K.on("guideRun", e => { if (e?.done) bump("guideRunDone"); });
    K.on("roomCheck", e => { if (e?.done) bump("roomCheckDone"); });
    K.on("smellMap", e => { if (e?.done) bump("smellMapDone"); });
    K.on("firstPedal", e => { if (e?.done) bump("firstPedalDone"); });
    K.on("roofCoat", e => { if (e?.done) bump("roofCoatDone"); });
    K.on("soloTrain", e => { if (e?.done) bump("soloTrainDone"); });
    K.on("aedMap", e => { if (e?.done) bump("aedMapDone"); });
    K.on("twigHut", e => { if (e?.done) bump("twigHutDone"); });
    K.on("firstContract", e => { if (e?.done) bump("firstContractDone"); });
    K.on("hillRoute", e => { if (e?.done) bump("hillRouteDone"); });
    K.on("toolLib", e => { if (e?.done) bump("toolLibDone"); });
    K.on("dayShop", e => { if (e?.done) bump("dayShopDone"); });
    K.on("hanjiDoor", e => { if (e?.done) bump("hanjiDoorDone"); });
    K.on("sortBoard", e => { if (e?.done) bump("sortBoardDone"); });
    K.on("toadPond", e => { if (e?.done) bump("toadPondDone"); });
    K.on("scamText", e => { if (e?.done) bump("scamTextDone"); });
    K.on("longRope", e => { if (e?.done) bump("longRopeDone"); });
    K.on("puppyWalk", e => { if (e?.done) bump("puppyWalkDone"); });
    K.on("hearingAid", e => { if (e?.done) bump("hearingAidDone"); });
    K.on("steppingStone", e => { if (e?.done) bump("steppingStoneDone"); });
    K.on("liftPause", e => { if (e?.done) bump("liftPauseDone"); });
    K.on("stairPulley", e => { if (e?.done) bump("stairPulleyDone"); });
    K.on("streetMag", e => { if (e?.done) bump("streetMagDone"); });
    K.on("wingCount", e => { if (e?.done) bump("wingCountDone"); });
    K.on("oldWorkbook", e => { if (e?.done) bump("oldWorkbookDone"); });
    K.on("juryBox", e => { if (e?.done) bump("juryBoxDone"); });
    K.on("boardTable", e => { if (e?.done) bump("boardTableDone"); });
    K.on("playDesign", e => { if (e?.done) bump("playDesignDone"); });
    K.on("seedLib", e => { if (e?.done) bump("seedLibDone"); });
    K.on("shareFridge", e => { if (e?.done) bump("shareFridgeDone"); });
    K.on("meterQuilt", e => { if (e?.done) bump("meterQuiltDone"); });
    K.on("stewBattle", e => { if (e?.done) bump("stewBattleDone"); });
    K.on("swingGift", e => { if (e?.done) bump("swingGiftDone"); });
    K.on("plantClinic", e => { if (e?.done) bump("plantClinicDone"); });
    K.on("nightRoute", e => { if (e?.done) bump("nightRouteDone"); });
    K.on("guardRest", e => { if (e?.done) bump("guardRestDone"); });
    K.on("berryFarm", e => { if (e?.done) bump("berryFarmDone"); });
    K.on("plazaSax", e => { if (e?.done) bump("plazaSaxDone"); });
    K.on("uniformSwap", e => { if (e?.done) bump("uniformSwapDone"); });
    K.on("cornStall", e => { if (e?.done) bump("cornStallDone"); });
    K.on("alleyFire", e => { if (e?.done) bump("alleyFireDone"); });
    K.on("rollerNight", e => { if (e?.done) bump("rollerNightDone"); });
    K.on("lakeDuck", e => { if (e?.done) bump("lakeDuckDone"); });
    K.on("morningCart", e => { if (e?.done) bump("morningCartDone"); });
    K.on("woodBoat", e => { if (e?.done) bump("woodBoatDone"); });
    K.on("deerPath", e => { if (e?.done) bump("deerPathDone"); });
    K.on("wheelHoop", e => { if (e?.done) bump("wheelHoopDone"); });
    K.on("dawnLine", e => { if (e?.done) bump("dawnLineDone"); });
    K.on("parkPuzzle", e => { if (e?.done) bump("parkPuzzleDone"); });
    K.on("kestrelNest", e => { if (e?.done) bump("kestrelNestDone"); });
    K.on("brassBand", e => { if (e?.done) bump("brassBandDone"); });
    K.on("skateLot", e => { if (e?.done) bump("skateLotDone"); });
    K.on("granCafe", e => { if (e?.done) bump("granCafeDone"); });
    K.on("sockSeat", e => { if (e?.done) bump("sockSeatDone"); });
    K.on("pepperRoof", e => { if (e?.done) bump("pepperRoofDone"); });
    K.on("cherryMove", e => { if (e?.done) bump("cherryMoveDone"); });
    K.on("banhMi", e => { if (e?.done) bump("banhMiDone"); });
    K.on("alleyChair", e => { if (e?.done) bump("alleyChairDone"); });
    K.on("nightCare", e => { if (e?.done) bump("nightCareDone"); });
    K.on("liftBoard", e => { if (e?.done) bump("liftBoardDone"); });
    K.on("puppetShow", e => { if (e?.done) bump("puppetShowDone"); });
    K.on("rainWatch", e => { if (e?.done) bump("rainWatchDone"); });
    K.on("doorName", e => { if (e?.done) bump("doorNameDone"); });
    K.on("darkHour", e => { if (e?.done) bump("darkHourDone"); });
    K.on("granNote", e => { if (e?.done) bump("granNoteDone"); });
    K.on("lakeVillage", e => { if (e?.done) bump("lakeVillageDone"); });
    K.on("firstRoom", e => { if (e?.done) bump("firstRoomDone"); });
    K.on("lifePhoto", e => { if (e?.done) bump("lifePhotoDone"); });
    K.on("lastClass", e => { if (e?.done) bump("lastClassDone"); });
    K.on("jangDok", e => { if (e?.done) bump("jangDokDone"); });
    K.on("cricketField", e => { if (e?.done) bump("cricketFieldDone"); });
    K.on("tugRope", e => { if (e?.done) bump("tugRopeDone"); });
    K.on("owlBus", e => { if (e?.done) bump("owlBusDone"); });
    K.on("jobCard", e => { if (e?.done) bump("jobCardDone"); });
    K.on("riderRest", e => { if (e?.done) bump("riderRestDone"); });
    K.on("flowerGate", e => { if (e?.done) bump("flowerGateDone"); });
    K.on("alleySound", e => { if (e?.done) bump("alleySoundDone"); });
    K.on("longGreen", e => { if (e?.done) bump("longGreenDone"); });
    K.on("gateBall", e => { if (e?.done) bump("gateBallDone"); });
    K.on("poemWall", e => { if (e?.done) bump("poemWallDone"); });
    K.on("sideGate", e => { if (e?.done) bump("sideGateDone"); });
    K.on("newStop", e => { if (e?.done) bump("newStopDone"); });
    K.on("scrollGift", e => { if (e?.done) bump("scrollGiftDone"); });
    K.on("boxStop", e => { if (e?.done) bump("boxStopDone"); });
    K.on("knifeGrind", e => { if (e?.done) bump("knifeGrindDone"); });
    K.on("priceTag", e => { if (e?.done) bump("priceTagDone"); });
    K.on("openFactory", e => { if (e?.done) bump("openFactoryDone"); });
    K.on("braillePath", e => { if (e?.done) bump("braillePathDone"); });
    K.on("whyBox", e => { if (e?.done) bump("whyBoxDone"); });
    K.on("villageCast", e => { if (e?.done) bump("villageCastDone"); });
    K.on("harmonica", e => { if (e?.done) bump("harmonicaDone"); });
    K.on("rooftopFilm", e => { if (e?.done) bump("rooftopFilmDone"); });
    K.on("phoneBooth", e => { if (e?.done) bump("phoneBoothDone"); });
    K.on("terminalPiano", e => { if (e?.done) bump("terminalPianoDone"); });
    K.on("ginkgo", e => { if (e?.done) bump("ginkgoDone"); });
    K.on("umbrellaBin", e => { if (e?.done) bump("umbrellaBinDone"); });
    K.on("dictation", e => { if (e?.done) bump("dictationDone"); });
    K.on("nightExam", e => { if (e?.done) bump("nightExamDone"); });
    K.on("firstSwim", e => { if (e?.done) bump("firstSwimDone"); });
    K.on("kidPaper", e => { if (e?.done) bump("kidPaperDone"); });
    K.on("cottonQuilt", e => { if (e?.done) bump("cottonQuiltDone"); });
    K.on("touchBook", e => { if (e?.done) bump("touchBookDone"); });
    K.on("bansang", e => { if (e?.done) bump("bansangDone"); });
    K.on("bojagi", e => { if (e?.done) bump("bojagiDone"); });
    K.on("shareBike", e => { if (e?.done) bump("shareBikeDone"); });
    K.on("poomsae", e => { if (e?.done) bump("poomsaeDone"); });
    K.on("handTalk", e => { if (e?.done) bump("handTalkDone"); });
    K.on("recordShop", e => { if (e?.done) bump("recordShopDone"); });
    K.on("oldRadio", e => { if (e?.done) bump("oldRadioDone"); });
    K.on("tramwork", e => { if (e?.done) bump("tramworkDone"); });
    K.on("cellist", e => { if (e?.done && e.went) bump("cellistWent"); });
    K.on("bikeFix", e => setMax("bikeFixed", e?.total || 0));
    K.on("badminton", e => setMax("badWins", e?.wins || 0));
    K.on("clawGame", e => setMax("clawKinds", e?.kinds || 0));
    K.on("bathHouse", e => setMax("bathBest", e?.fresh || 0));
    K.on("teaHouse", e => { if (e?.perfect) bump("teaPerfect"); });
    K.on("museum", e => setMax("museumStamps", e?.stamps || 0));
    K.on("djShow", e => setMax("djBest", e?.listeners || 0));
    K.on("homecoming", e => { if (e?.step === "home") bump("homeTrips"); });
    K.on("meetPlan", e => { if (e?.step === "meet") bump("meetPlanMet"); });
    K.on("gym", e => setMax("gymStreak", e?.streak || 0));
    K.on("climb", e => { if (e?.sent) setMax("climbBest", (e.best ?? -1) + 1); });
    K.on("zooDay", e => { if (e?.step === "done" && e.mate) setMax("zooMood", e.mood || 0); });
    K.on("stationPiano", e => setMax("pianoSongs", e?.songs || 0));
    K.on("timeCapsule", e => { if (e?.step === "open" && e.met) bump("capsuleMet"); });
    K.on("nightOrder", e => { if (e?.step === "eat" && e.n >= 2 && e.liked === e.n) bump("nightOrderAll"); });
    K.on("dormLaundry", e => { if (e?.kind === "done" && e.pick === 1) bump("laundryThanks"); });
    K.on("metroStamp", e => { if (e && e.n >= e.total) bump("metroFull"); });
    K.on("duckGuard", () => bump("duckGuard"));
    K.on("townVisit", e => { if (e?.step === "done") bump("townVisitDone"); });
    K.on("breadFest", e => { if (e?.step === "buy" && e.n === 5) bump("breadFestAll"); });
    K.on("scienceWar", e => { if (e?.step === "play" && e.played && e.win) bump("scienceWarWin"); });
    K.on("umbrellaWalk", e => { if (e?.step === "done" && e.dry) bump("umbrellaDry"); });
    K.on("lostShift", e => { if (e?.step === "done" && e.hits === 5) bump("lostShiftAll"); });
    K.on("gooseTalk", e => { if (e?.step === "done" && e.hits === 4) bump("gooseTalkAll"); });
    K.on("returnSlip", e => { if (e?.step === "done" && e.hits === 4) bump("returnSlipAll"); });
    K.on("talkRun", e => { if (e?.step === "done" && e.ok === 2) bump("talkRunBoth"); });
    K.on("menuProphecy", e => { if (e?.step === "done" && e.hits === 3) bump("menuProphecyAll"); });
    K.on("sleepPlan", e => { if (e?.step === "result" && e.hits === 3) bump("sleepPlanAp"); });
    K.on("hometownDish", e => { if (e?.step === "dinner" && e.hits === 3) bump("hometownDish"); });
    K.on("softGhost", e => { if (e?.step === "read") bump("softGhost"); });
    K.on("swimBreath", e => { if (e?.step === "try" && e.ok) bump("swimBreath"); });
    K.on("noTimetable", e => { if (e?.step === "done") bump("noTimetable"); });
    K.on("favRoute", e => { if (e?.step === "done") bump("favRoute"); });
    K.on("catCensus", e => { if (e?.step === "done" && e.hits === 5) bump("catCensus"); });
    K.on("safetyWalk", e => { if (e?.step === "done") bump("safetyWalk"); });
    K.on("paperPlane", e => { if (e?.step === "throw" && e.best) bump("planeBest"); });
    K.on("nightRound", e => { if (e?.step === "done") bump("nightRound"); });
    K.on("stockDay", e => { if (e?.step === "done") bump("stockDay"); });
    K.on("bugHunt", e => { if (e?.step === "done") bump("bugHunt"); });
    K.on("cueSheet", e => { if (e?.step === "show") bump("cueSheet"); });
    K.on("firstPage", e => { if (e?.step === "drawn") bump("firstPage"); });
    K.on("shelfPhoto", e => { if (e?.step === "shelf") bump("shelfPhoto"); });
    K.on("festPoster", e => { if (e?.step === "found" && e.ok) bump("festPoster"); });
    K.on("taCoffee", e => { if (e?.step === "done") bump("taCoffee"); });
    K.on("pivot18", e => { if (e?.step === "pitch") bump("pivot18"); });
    K.on("bigFish", e => { if (e?.step === "land") bump("bigFish"); });
    K.on("blend", e => { if (e?.step === "made") bump("blendMade"); });
    K.on("thirdStep", e => { if (e?.step === "live" && e.seat === 3) bump("thirdSeat"); });
    K.on("haramTour", e => { if (e?.step === "tour") bump("haramTour"); });
    K.on("filmRoll", e => { if (e?.step === "print") bump("filmPrint"); });
    K.on("meteor", e => setMax("meteorBest", e?.n || 0));
    K.on("bucketStep", e => { if (e?.done) bump("bucketDone"); });
    K.on("busPhoto", e => setMax("busPhotoN", e?.n || 0));
    K.on("countdown", e => { if (e?.timing === 0) bump("countPerfect"); });
    K.on("courseDone", e => { if (e?.all) bump("courseAll"); });
    K.on("bungeo", e => setMax("bungeoKinds", e?.kinds || 0));
    K.on("abroadStep", e => { if (e?.step === "back") bump("abroadBack"); });
    K.on("transitWeek", e => { if (e?.all) bump("transitWeeks"); });
    K.on("kidFound", () => bump("kidFound"));
    K.on("suneung", () => bump("suneung"));
    K.on("petAdopt", e => { if (e?.match) bump("petMatch"); });
    K.on("firstBus", e => setMax("firstBusSeen", e?.n || 0));
    K.on("friendDay", () => bump("friendDay"));
    K.on("outfitHelp", e => { if (e?.score === 3) bump("outfitPerfect"); });
    K.on("endLine", e => setMax("endLineN", e?.n || 0));
    K.on("snowBus", e => setMax("snowBusSeen", e?.n || 0));
    K.on("walletReturned", e => { if (e?.how === "self") bump("walletSelf"); });
    K.on("weekendMeetup", () => bump("weekendMeetup"));
    K.on("missYouKept", e => { if (e?.kept) bump("missKept"); });
    K.on("tutorDone", () => bump("tutorDone"));
    K.on("bowling", e => { if (e?.strikes) bump("bowlStrikes", e.strikes); if (e?.perfect) bump("bowlPerfect"); });
    K.on("campTrip", () => bump("campTrip"));
    K.on("boknal", e => { if (e?.all) bump("bokAll"); });
    K.on("doze", e => { S.c.dozeEnds = Math.max(S.c.dozeEnds || 0, e?.ends || 0); check(); });
    K.on("daeboreum", e => { if (e?.part === "heat" && e.sold) bump("heatSold"); });
    K.on("storyMap", e => { if (e?.n >= 16) bump("storyMap16"); });
    K.on("muralDone", () => bump("muralDone"));
    K.on("busBuddy", e => { if (e?.done) bump("buddyDone"); });
    K.on("bookshopDone", e => { if (e?.saved) bump("bookshopSaved"); });
    K.on("kimjang", e => { if (e && !e.miss) bump("kimjangPerfect"); });
    K.on("parentsVisit", e => { if (e?.full) bump("parentsFull"); });
    K.on("citizenParty", () => bump("citizen"));
    K.on("fountainShow", e => { if (e?.mate && K.fountainShow?.state?.with?.[e.mate] === 1) bump("fountainMates"); });
    K.on("lettersDone", () => bump("lettersDone"));
    K.on("diceCafe", e => { if (e?.yacht) bump("yacht", e.yacht); });
    K.on("photoBooth", e => { if (e?.best) bump("boothBest"); });
    K.on("bffTrip", e => { if (e?.deep) bump("bffDeep"); });
    K.on("cityRace", e => { if (e?.win) bump("raceWin"); });
    K.on("bakeryJob", () => bump("bakeryJob"));
    K.on("busDriverDone", () => bump("driverDone"));
    K.on("sickVisit", () => bump("sickVisit"));
    K.on("lastBus", e => { if (e?.how === "sauna") bump("sauna"); });
    K.on("inviteDone", () => bump("inviteDone"));
    K.on("filmDone", () => bump("filmDone"));
    K.on("bakery", e => { if (e?.cake) bump("bakeCake"); });
    K.on("karaoke", e => { if (e?.score >= 90) bump("karaHi"); });
    K.on("hike", e => { if (e?.ok) bump("hikeTop"); if (e?.ok && e.sunrise) bump("hikeSun"); });
    K.on("pingpong", e => { if (e?.win) bump("pongWin"); });
    K.on("cupid", e => { if (e?.ok) bump("cupidOk"); });
    { const seen = new Set(JSON.parse(localStorage.getItem("kaist.pot.kinds") || "[]")); K.on("plantHarvest", e => { if (!e?.kind || seen.has(e.kind)) return; seen.add(e.kind); try { localStorage.setItem("kaist.pot.kinds", JSON.stringify([...seen])); } catch (x) {} bump("potKinds"); }); }
    K.on("fleaMarket", e => { for (let i = 0; i < (e?.sold || 0); i++) bump("fleaSold"); });
    K.on("advice", e => { if (e?.ok) bump("adviceOk"); });
    K.on("runDone", e => { if (e?.medal === 2) bump("runGold"); });
    K.on("housewarm", e => { if (e?.gift === "dish") bump("hwDish"); });
    K.on("hackathon", e => { if (e?.rank === 1) bump("hackWin"); });
    K.on("cook", e => { if (e?.first) { bump("cookFound"); if (e.farm) bump("cookFarm"); } });
    K.on("bandGig", e => { if (e?.tier >= 3) bump("bandLegend"); });
    K.on("goldenBell", e => { if (e?.bell) bump("goldenBell"); });
    K.on("ladder", e => { if (e?.loser === "me") bump("ladderPaid"); });
    K.on("election", e => { if (e?.win) bump("electionWin"); });
    K.on("trainTrip", () => setMax("trainCities", Object.keys(K.train?.state?.cards || {}).length));
    K.on("happening", () => setMax("happenKinds", Object.keys(K.happenings?.state?.seen || {}).length));
    K.on("majorDone", () => bump("majorDone"));
    K.on("langTest", e => e?.step === "result" && setMax("langLv", e.level || 0));
    K.on("homeTutor", e => e?.step === "exam" && setMax("tutorBest", e.score || 0));
    K.on("bookClub", e => e?.step === "host" && bump("bookHost"));
    K.on("ticketing", e => e?.step === "win" && bump("tixWin"));
    K.on("dormMove", e => e?.step === "done" && !e.left && bump("dormPerfect"));
    K.on("whereAmI", e => e?.step === "found" && e.clues <= 1 && bump("whereOne"));
    K.on("twentyQ", e => e?.step === "win" && e.used <= 4 && bump("tqFast"));
    K.on("santa", e => e?.step === "deliver" && e.score >= 10 && bump("santaPerfect"));
    K.on("cupGrid", e => { if (e?.stars === 2) bump("cgdPerfect"); });
    K.on("diceBox", e => { if (e?.stars === 2) bump("dbxPerfect"); });
    K.on("signShift", e => { if (e?.stars === 2) bump("sgsPerfect"); });
    K.on("botDock", e => { if (e?.stars === 2) bump("bdkPerfect"); });
    K.on("crateClear", e => { if (e?.stars === 2) bump("ccrPerfect"); });
    K.on("stallPlan", e => { if (e?.stars === 2) bump("stpPerfect"); });
    K.on("lightBox", e => { if (e?.stars === 2) bump("lbxPerfect"); });
    K.on("toyTurn", e => { if (e?.stars === 2) bump("ttnPerfect"); });
    K.on("pebblePath", e => { if (e?.stars === 2) bump("pbpPerfect"); });
    K.on("petVan", e => { if (e?.stars === 2) bump("pvnPerfect"); });
    K.on("targetNum", e => { if (e?.stars === 2) bump("tgnPerfect"); });
    K.on("patchQuilt", e => { if (e?.stars === 2) bump("pqtPerfect"); });
    K.on("lockCipher", e => { if (e?.stars === 2) bump("lcpPerfect"); });
    K.on("spongeCube", e => { if (e?.stars === 2) bump("sgcPerfect"); });
    K.on("mirrorHouse", e => { if (e?.stars === 2) bump("mhsPerfect"); });
    K.on("horsePath", e => { if (e?.stars === 2) bump("hspPerfect"); });
    K.on("cableDuct", e => { if (e?.stars === 2) bump("cblPerfect"); });
    K.on("lanternPost", e => { if (e?.stars === 2) bump("lnpPerfect"); });
    K.on("duesBook", e => { if (e?.stars === 2) bump("duePerfect"); });
    K.on("fruitStall", e => { if (e?.stars === 2) bump("frsPerfect"); });
    K.on("starCeiling", e => { if (e?.stars === 2) bump("stcPerfect"); });
    K.on("shutterDots", e => { if (e?.stars === 2) bump("shdPerfect"); });
    K.on("coralTank", e => { if (e?.stars === 2) bump("crtPerfect"); });
    K.on("medalCase", e => { if (e?.stars === 2) bump("mdcPerfect"); });
    K.on("bulbMap", e => { if (e?.stars === 2) bump("blbPerfect"); });
    K.on("blockTray", e => { if (e?.stars === 2) bump("btrPerfect"); });
    K.on("mouseMaze", e => { if (e?.stars === 2) bump("mzPerfect"); });
    K.on("parkDeck", e => { if (e?.stars === 2) bump("pdkPerfect"); });
    K.on("scooterCourse", e => { if (e?.stars === 2) bump("scoPerfect"); });
    K.on("gardenRope", e => { if (e?.stars === 2) bump("grpPerfect"); });
    K.on("playMat", e => { if (e?.stars === 2) bump("pmtPerfect"); });
    K.on("spinTile", e => { if (e?.stars === 2) bump("sptPerfect"); });
    K.on("fleaMat", e => { if (e?.stars === 2) bump("fmtPerfect"); });
    K.on("soilCreek", e => { if (e?.stars === 2) bump("sckPerfect"); });
    K.on("lilyRipple", e => { if (e?.stars === 2) bump("lrpPerfect"); });
    K.on("gutterSlant", e => { if (e?.stars === 2) bump("gtsPerfect"); });
    K.on("magnetBox", e => { if (e?.stars === 2) bump("mgbPerfect"); });
    K.on("sortNet", e => { if (e?.stars === 2) bump("sntPerfect"); });
    K.on("truckGlow", e => { if (e?.stars === 2) bump("tgwPerfect"); });
    K.on("bitMend", e => { if (e?.stars === 2) bump("bmdPerfect"); });
    K.on("fieldDitch", e => { if (e?.stars === 2) bump("fdhPerfect"); });
    K.on("gearBox", e => { if (e?.stars === 2) bump("gbxPerfect"); });
    K.on("bloomPlot", e => { if (e?.stars === 2) bump("bmpPerfect"); });
    K.on("roomRoster", e => { if (e?.stars === 2) bump("rrsPerfect"); });
    K.on("stickMath", e => { if (e?.stars === 2) bump("skmPerfect"); });
    K.on("feedCart", e => { if (e?.stars === 2) bump("fdcPerfect"); });
    K.on("mobileHang", e => { if (e?.stars === 2) bump("mbhPerfect"); });
    K.on("truthCard", e => { if (e?.stars === 2) bump("tcdPerfect"); });
    K.on("puckSlide", e => { if (e?.stars === 2) bump("pckPerfect"); });
    K.on("dominoBox", e => { if (e?.stars === 2) bump("dmbPerfect"); });
    K.on("waffleBite", e => { if (e?.stars === 2) bump("wbtPerfect"); });
    K.on("untangle", e => { if (e?.stars === 2) bump("untPerfect"); });
    K.on("spinShelf", e => { if (e?.stars === 2) bump("sspPerfect"); });
    K.on("ringLock", e => { if (e?.stars === 2) bump("rlkPerfect"); });
    K.on("mealRun", e => { if (e?.stars === 2) bump("mrnPerfect"); });
    K.on("potBot", e => { if (e?.stars === 2) bump("pbtPerfect"); });
    K.on("tteokEnds", e => { if (e?.stars === 2) bump("tkePerfect"); });
    K.on("heavySwap", e => { if (e?.stars === 2) bump("hvsPerfect"); });
    K.on("snowLink", e => { if (e?.stars === 2) bump("snlPerfect"); });
    K.on("sampleTray", e => { if (e?.stars === 2) bump("sttPerfect"); });
    K.on("bookStack", e => { if (e?.stars === 2) bump("bksPerfect"); });
    K.on("pieCut", e => { if (e?.stars === 2) bump("pctPerfect"); });
    K.on("darkExit", e => { if (e?.stars === 2) bump("dxtPerfect"); });
    K.on("dormLeague", e => { if (e?.stars === 2) bump("dlgPerfect"); });
    K.on("lightStrand", e => { if (e?.stars === 2) bump("lgsPerfect"); });
    K.on("carpetTile", e => { if (e?.stars === 2) bump("ctlPerfect"); });
    K.on("shuntYard", e => { if (e?.stars === 2) bump("shyPerfect"); });
    K.on("eqBalance", e => { if (e?.stars === 2) bump("eqbPerfect"); });
    K.on("debateSplit", e => { if (e?.stars === 2) bump("dspPerfect"); });
    K.on("stageCheck", e => { if (e?.stars === 2) bump("stgPerfect"); });
    K.on("winterCamp", e => { if (e?.stars === 2) bump("wcmPerfect"); });
    K.on("wireBond", e => { if (e?.stars === 2) bump("wbdPerfect"); });
    K.on("fairBooths", e => { if (e?.stars === 2) bump("fbtPerfect"); });
    K.on("deadLock", e => { if (e?.stars === 2) bump("dlkPerfect"); });
    K.on("thermoRoom", e => { if (e?.stars === 2) bump("thmPerfect"); });
    K.on("railLight", e => { if (e?.stars === 2) bump("rllPerfect"); });
    K.on("fireLane", e => { if (e?.stars === 2) bump("flnPerfect"); });
    K.on("jointStage", e => { if (e?.stars === 2) bump("jstPerfect"); });
    K.on("trailSplit", e => { if (e?.stars === 2) bump("trlPerfect"); });
    K.on("lockerSpot", e => { if (e?.stars === 2) bump("lkrPerfect"); });
    K.on("seatLedger", e => { if (e?.stars === 2) bump("stlgPerfect"); });
    K.on("kmapCover", e => { if (e?.stars === 2) bump("kmpPerfect"); });
    K.on("plotSplit", e => { if (e?.stars === 2) bump("pltPerfect"); });
    K.on("readMerge", e => { if (e?.stars === 2) bump("rdmPerfect"); });
    K.on("cartSplit", e => { if (e?.stars === 2) bump("cspPerfect"); });
    K.on("markerPanel", e => { if (e?.stars === 2) bump("mkpPerfect"); });
    K.on("ineqGrid", e => { if (e?.stars === 2) bump("igdPerfect"); });
    K.on("shipPlan", e => { if (e?.stars === 2) bump("shpPerfect"); });
    K.on("passPlan", e => { if (e?.stars === 2) bump("ppnPerfect"); });
    K.on("numberShade", e => { if (e?.stars === 2) bump("nshPerfect"); });
    K.on("stallMap", e => { if (e?.stars === 2) bump("stmPerfect"); });
    K.on("labMove", e => { if (e?.stars === 2) bump("lbmPerfect"); });
    K.on("expoVan", e => { if (e?.stars === 2) bump("evnPerfect"); });
    K.on("dumplingRun", e => { if (e?.stars === 2) bump("dmpPerfect"); });
    K.on("blockTown", e => { if (e?.stars === 2) bump("btnPerfect"); });
    K.on("dropTest", e => { if (e?.stars === 2) bump("dtsPerfect"); });
    K.on("gardenHose", e => { if (e?.stars === 2) bump("ghsPerfect"); });
    K.on("gpuPack", e => { if (e?.stars === 2) bump("gpkPerfect"); });
    K.on("pegJump", e => { if (e?.stars === 2) bump("pgjPerfect"); });
    K.on("rnaFold", e => { if (e?.stars === 2) bump("rnfPerfect"); });
    K.on("sandBag", e => { if (e?.stars === 2) bump("fgdPerfect"); });
    K.on("taAssign", e => { if (e?.stars === 2) bump("asgPerfect"); });
    K.on("careVisit", e => { if (e?.stars === 2) bump("cvPerfect"); });
    K.on("dicing", e => { if (e?.stars === 2) bump("dcPerfect"); });
    K.on("guardPost", e => { if (e?.stars === 2) bump("gpPerfect"); });
    K.on("bindery", e => { if (e?.stars === 2) bump("bdyPerfect"); });
    K.on("muralWalk", e => { if (e?.stars === 2) bump("mwPerfect"); });
    K.on("downLink", e => { if (e?.stars === 2) bump("dlPerfect"); });
    K.on("choirPhoto", e => { if (e?.stars === 2) bump("chpPerfect"); });
    K.on("seqAlign", e => { if (e?.stars === 2) bump("saPerfect"); });
    K.on("stampRoute", e => { if (e?.stars === 2) bump("srPerfect"); });
    K.on("proctorSeat", e => { if (e?.stars === 2) bump("psPerfect"); });
    K.on("busCharge", e => { if (e?.stars === 2) bump("bcPerfect"); });
    K.on("dueBoard", e => { if (e?.stars === 2) bump("dqPerfect"); });
    K.on("stepBridge", e => { if (e?.stars === 2) bump("sbPerfect"); });
    K.on("bitGrid", e => { if (e?.stars === 2) bump("bgPerfect"); });
    K.on("outingGuide", e => { if (e?.stars === 2) bump("ogPerfect"); });
    K.on("doublePark", e => { if (e?.stars === 2) bump("dpPerfect"); });
    K.on("alleyLamp", e => { if (e?.stars === 2) bump("alPerfect"); });
    K.on("inkFlood", e => { if (e?.stars === 2) bump("ikPerfect"); });
    K.on("peerMatch", e => { if (e?.stars === 2) bump("pmPerfect"); });
    K.on("toolBench", e => { if (e?.stars === 2) bump("tbPerfect"); });
    K.on("ferryCross", e => { if (e?.stars === 2) bump("fcPerfect"); });
    K.on("fiberNet", e => { if (e?.stars === 2) bump("fnPerfect"); });
    K.on("mathKids", e => { if (e?.stars === 2) bump("mkPerfect"); });
    K.on("coursePlan", e => { if (e?.stars === 2) bump("cpPerfect"); });
    K.on("flyerRoute", e => { if (e?.stars === 2) bump("frPerfect"); });
    K.on("roomBook", e => { if (e?.stars === 2) bump("rbPerfect"); });
    K.on("saltSort", e => { if (e?.stars === 2) bump("sltPerfect"); });
    K.on("huffZip", e => { if (e?.stars === 2) bump("hzPerfect"); });
    K.on("tentPlot", e => { if (e?.stars === 2) bump("tpPerfect"); });
    K.on("sweepRoute", e => { if (e?.stars === 2) bump("swPerfect"); });
    K.on("boxPush", e => { if (e?.stars === 2) bump("bpPerfect"); });
    K.on("bazaarChange", e => { if (e?.stars === 2) bump("bzPerfect"); });
    K.on("slideToy", e => { if (e?.stars === 2) bump("stPerfect"); });
    K.on("pourLab", e => { if (e?.stars === 2) bump("plPerfect"); });
    K.on("lightsOut", e => { if (e?.stars === 2) bump("loPerfect"); });
    K.on("dotsBox", e => { if (e?.stars === 2) bump("dbPerfect"); });
    K.on("washRun", e => { if (e?.stars === 2) bump("wrPerfect"); });
    K.on("rampMap", e => { if (e?.stars === 2) bump("rmPerfect"); });
    K.on("shelfSort", e => { if (e?.stars === 2) bump("ssPerfect"); });
    K.on("oldSafe", e => { if (e?.stars === 2) bump("osPerfect"); });
    K.on("sangaji", e => { if (e?.stars === 3) bump("sgPerfect"); });
    K.on("centerSlots", e => { if (e?.stars === 2) bump("cslPerfect"); });
    K.on("boxNet", e => { if (e?.stars === 2) bump("bnPerfect"); });
    K.on("kidShuttle", e => { if (e?.stars === 2) bump("ksPerfect"); });
    K.on("banquetOrder", e => { if (e?.stars === 2) bump("bqPerfect"); });
    K.on("wifiPlan", e => { if (e?.stars === 2) bump("wfPerfect"); });
    K.on("truckLoad", e => { if (e?.stars === 2) bump("tlPerfect"); });
    K.on("hangShow", e => { if (e?.stars === 2) bump("hsPerfect"); });
    K.on("pcrPrimer", e => { if (e?.stars === 4) bump("pcPerfect"); });
    K.on("foodBank", e => { if (e?.stars === 2) bump("fbPerfect"); });
    K.on("logicGate", e => { if (e?.stars === 3) bump("lgPerfect"); });
    K.on("robotArm", e => { if (e?.stars === 3) bump("raPerfect"); });
    K.on("quakeFind", e => { if (e?.stars === 4) bump("qfPerfect"); });
    K.on("rankVote", e => { if (e?.stars === 4) bump("rvPerfect"); });
    K.on("streamBugs", e => { if (e?.stars === 3) bump("sbugPerfect"); });
    K.on("cipherNight", e => { if (e?.stars === 3) bump("cnPerfect"); });
    K.on("groupSlot", e => { if (e?.stars === 2) bump("gsPerfect"); });
    K.on("thinning", e => { if (e?.stars === 4) bump("thPerfect"); });
    K.on("counterBal", e => { if (e?.stars === 4) bump("cbPerfect"); });
    K.on("pvArray", e => { if (e?.stars === 4) bump("pvPerfect"); });
    K.on("centrifuge", e => { if (e?.stars === 6) bump("cfPerfect"); });
    K.on("abTest", e => { if (e?.right === 4) bump("abPerfect"); });
    K.on("mediate", e => { if (e?.stars === 4) bump("mediatePerfect"); });
    K.on("orienteer", e => { if (e?.stars === 4) bump("orPerfect"); });
    K.on("lineBalance", e => { if (e?.stars === 3) bump("linePerfect"); });
    K.on("langBuddy", e => { if (e?.done) bump("langBuddyDone"); });
    K.on("scopeBuild", e => { if (e?.stars === 3) bump("scopePerfect"); });
    K.on("marketLunch", e => { if (e?.stars === 3) bump("marketPerfect"); });
    K.on("chipTest", e => { if (e?.right === 3) bump("chipPerfect"); });
    K.on("turtleBug", e => { if (e?.stars === 3) bump("turtlePerfect"); });
    K.on("inkNote", e => { if (e?.right === 3) bump("inkPerfect"); });
    K.on("journalClub", e => { if (e?.right === 3) bump("jcPerfect"); });
    K.on("roomMatch", e => { if (e?.stars === 3) bump("roomPerfect"); });
    K.on("anchovyBox", e => { if ((e?.solved || 0) >= 3) bump("anchovyHard"); });
    K.on("maker3d", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("makerStar"); });
    K.on("folkGames", e => { if (e?.win) bump("folkWin"); });
    K.on("lunchRush", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("rushStar"); });
    K.on("malbeot", e => { if (e?.done) bump("malbeotDone"); });
    K.on("mineral", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("mineralStar"); });
    K.on("liarGame", e => { for (let i = 0; i < (e?.wins || 0); i++) bump("liarWin"); });
    K.on("spectro", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("spectroStar"); });
    K.on("florist", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("floristStar"); });
    K.on("janggi", e => { for (let i = 0; i < (e?.solved || 0); i++) bump("janggiSolve"); });
    K.on("pipeFix", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("pipeStar"); });
    K.on("flyCross", e => { for (let i = 0; i < (e?.stars || 0); i++) bump("flyStar"); });
    K.on("stoneSkip", e => { if (e?.best >= 11) bump("skipTen"); });
    K.on("playlist", e => { if (e?.stars === 3) bump("playlistTop"); });
    K.on("sikhye", e => { if (e?.stars === e?.of) bump("sikhyePerfect"); });
    K.on("kenken", e => { if (e?.star) bump("kenkenStar"); });
    K.on("samul", e => { if (e?.best >= 10) bump("samulTen"); });
    K.on("lockerCode", e => { if (e?.ok && e.tries <= 5) bump("lockerFast"); });
    K.on("terminalDesk", e => { if (e?.star) bump("deskStar"); });
    K.on("laserMaze", e => { if (e?.star) bump("laserStar"); });
    K.on("seatPlan", e => { if (e?.stars === 3) bump("seatPerfect"); });
    K.on("ledCanopy", e => { if (e?.star) bump("canopyStar"); });
    K.on("geiger", e => { if (e?.star) bump("geigerStar"); });
    K.on("waterFilter", e => { if (e?.star) bump("filterStar"); });
    K.on("pancakeSort", e => { if (e?.stars === 9) bump("pancakePerfect"); });
    K.on("titration", e => { if (e?.pts === 3) bump("titrPerfect"); });
    K.on("waterRocket", e => { if (e?.bull) bump("rocketBull"); });
    K.on("ledBadge", e => { if (e?.pts === 10) bump("ledPerfect"); });
    K.on("paperBridge", e => { if ((e?.kg || 0) >= 2) bump("bridge2kg"); });
    K.on("eggDrop", e => { if (e?.rank === 1) bump("eggWin"); });
    K.on("tashuFix", e => { if (e && e.ok === e.of) bump("tashuPerfect"); });
    K.on("busLine", e => { if (e?.first) bump("busLines"); });
    K.on("jegi", e => { if ((e?.score || 0) > 30) bump("jegiHigh"); });
    K.on("volleyScore", e => { if (e && e.right === e.of) bump("volleyPerfect"); });
    K.on("midpoint", e => { if (e?.fair) bump("fairMeets"); });
    K.on("snowShovel", () => bump("snowDays"));
    K.on("sweetPotato", e => { if (e?.profit >= 20000) bump("potatoRich"); });
    K.on("friendPitch", e => { if (e && e.got * 3 >= e.best * 2) bump("pitchGood"); });
    K.on("choir", e => { if (e?.concert) bump("choirConcert"); });
    K.on("woodshop", e => { if (e?.perfect) bump("woodPerfect"); });
    K.on("jokgu", e => { if (e?.win) bump("jokguWin"); });
    K.on("cityReply", e => { if (e?.n) setMax("cityReply", e.n); });
    K.on("windowBingo", e => { if (e?.full) setMax("bingoFull", 1); });
    K.on("waterStation", e => { if (e?.rate >= 90) setMax("water90", 1); });
    K.on("magicShow", e => { if (e?.hits >= 3) setMax("magicAll", 1); });
    K.on("droneShot", e => { if (e?.clean >= 3 && e?.safe) setMax("droneAce", 1); });
    K.on("briquette", e => { if (e?.ok) bump("coalOk"); });
    K.on("prompter", e => { if (e?.hits >= 3) setMax("promptAll", 1); });
    K.on("repairCafe", e => { if (e?.fixed >= 4) setMax("fixAll", 1); });
    K.on("clothSwap", e => { if (e?.happy >= 5) setMax("swapAll", 1); });
    K.on("festMC", e => { if (e?.energy >= 80) setMax("mcLegend", 1); });
    K.on("seatSave", e => setMax("seatBest", e?.score || 0));
    K.on("grill", e => { if (!e?.burnt) setMax("grillAll", e?.good || 0); });
    K.on("campusTour", e => setMax("tourBest", e?.score || 0));
    K.on("bikePath", e => { if (e?.mate && e.together === 6 && !e.fee) setMax("sideBySide", 1); });
    K.on("seniorGrad", e => { if (e?.flowerOk && e.mem >= 2) setMax("gradBouquet", 1); });
    K.on("urpConf", e => { if (e?.award) setMax("confAward", 1); });
    K.on("dormFridge", e => { if (e?.happy >= 4 && !e.upset) setMax("fridgeAll", 1); });
    K.on("routeHearing", e => setMax("hearingBest", e?.amended || 0));
    K.on("kioskClass", e => { if (e?.grad) setMax("kioskGrad", K.kioskClass?.state?.grads || 0); });
    K.on("archery", e => { if (e?.hits === 5) setMax("molgi", 1); });
    K.on("gapYear", e => { if (e?.stage === "decide" && e.good) setMax("gapGood", 1); });
    K.on("clubRecruit", () => setMax("recruitTotal", K.clubRecruit?.state?.total || 0));
    K.on("profMail", e => { if (e?.up) setMax("mailUp", 1); });
    K.on("stoneTower", e => { if (!e?.fell && e.n >= 7) setMax("stoneSeven", 1); });
    K.on("foodBooth", e => { if (e?.profit >= 100000) setMax("boothRich", 1); });
    K.on("jacket", e => { if (e?.stage === "arrive" && e.n > 0 && e.fit === e.n) setMax("jacketAll", 1); });
    K.on("drive", e => { if (e?.wrong === 0) setMax("drivePerfect", 1); });
    K.on("license", e => { if (e?.stage === "road" && e.ok) setMax("licensed", 1); });
    K.on("haircut", e => setMax("hairBest", e?.score || 0));
    K.on("birding", () => setMax("birdKinds", Object.keys(K.birding?.state?.got || {}).length));
    K.on("officeHours", e => { if (e?.kind === "specific" || e?.kind === "curious") bump("officeGood"); });
    K.on("candle", e => { if (e?.step === "give" && e.score >= 10) bump("candlePerfect"); });
    K.on("snowball", e => { if (e?.hits >= 10) bump("snowPerfect"); });
    K.on("kayak", e => { if (e && !e.hits) bump("kayakClean"); });
    K.on("hoops", e => { if (e?.win) bump("hoopsWin"); });
    K.on("printRush", e => { if (e?.step === "done" && !e.late) bump("printOnTime"); });
    K.on("baekiljang", e => { if (e?.prize === 3) bump("poetWin"); });
    K.on("gyeryong", e => { if (e?.seen === 4 && e.back) bump("gyeryongFull"); });
    K.on("hotpackGive", () => bump("hotpackGive"));
    K.on("coldCheck", () => bump("hotpackGive"));
    K.on("fireDrill", e => e?.step === "done" && e.ok && bump("drillGood"));
    K.on("codexNew", e => setMax("codexN", e?.n || 0));
    K.on("nbbang", e => e?.step === "sent" && e.fair && setMax("nbbangFair", K.nbbang?.state?.fair || 0));
    K.on("elliVisit", e => e?.step === "done" && setMax("elliVisitDone", 1));
    K.on("elliCall", e => e?.ok && setMax("elliOk", K.elliCall?.state?.ok || 0));
    K.on("langExBye", e => { if (!e?.missed) bump("langExBye"); });
    K.on("mt", () => bump("mt"));
    K.on("scholarship", e => { if (e?.amt >= 50000) bump("scholarFull"); });
    K.on("cityCase", () => bump("cityCase"));
    K.on("secondhand", e => setMax("resaleTemp", Math.floor(e?.temp || 0)));
    K.on("hometownVisit", e => { if (e?.done) bump("hometownDone"); });
    K.on("sportsTrophy", () => bump("sportsTrophy"));
    K.on("volunteer", e => setMax("volHours", e?.total || 0));
    K.on("escapeDone", e => { if (e?.out && e.clues >= 6) bump("escapePerfect"); });
    K.on("tashuRide", () => setMax("tashuKm", Math.floor(K.tashu?.state?.km || 0)));
    K.on("busRally", e => { if (e?.medal === "gold") bump("busRallyGold"); });
    K.on("teamProject", e => { if (/^A/.test(e?.grade || "")) bump("teamA"); });
    K.on("giftBack", () => bump("giftBack"));
    K.on("sosDone", () => bump("sosDone"));
    K.on("friendWeb", () => bump("friendWeb"));
    K.on("cardNew", () => setMax("cards", Object.keys(K.cards?.state?.got || {}).length));
    K.on("cardDuel", () => setMax("cardWin", K.cards?.state?.win || 0));
    K.on("noteDelivered", () => bump("noteDelivered"));
    K.on("gathering", () => { bump("gathering"); setMax("gatherPairs", Object.keys(K.gathering?.state?.met || {}).length); });
    K.on("menteeEnd", () => bump("menteeEnd"));
    K.on("escort", () => { bump("escort"); setMax("escortM", K.escort?.state?.m || 0); });
    K.on("cityFest", () => setMax("cityFest", Object.keys(K.cityFest?.state?.stamps || {}).length));
    K.on("spatResolved", e => { if (e?.how === 0) bump("spatFair"); });
    K.on("roommateChapter", e => { if (e?.ch === 5) bump("roomEnd"); });
    K.on("clubRank", e => { if (e?.rank === 3) bump("clubPres"); });
    K.on("exam", e => { if (e?.kind !== "mock") bump("examReal"); if (e?.kind !== "mock" && e?.grade === "A+") bump("examTop"); });
    K.on("textHelp", () => bump("textHelp"));
    K.on("passDone", () => setMax("passDone", 1));
    K.on("marketBuy", () => bump("marketBuy"));
    K.on("foodStamp", e => { if (e?.first) bump("foodStamp"); });
    K.on("tourDone", e => { if (e?.first) bump("tourDone"); });
    K.on("viewStamp", e => { if (e?.first) bump("views"); });
    K.on("taxiJob", () => bump("taxiJob"));
    K.on("bikeRide", () => bump("bike"));
    K.on("shopVisit", e => { if (e?.first) bump("shops"); });
    K.on("birthdayWish", () => bump("bday"));
    K.on("rivalDuel", e => { if (e?.win) bump("rivalWin"); });
    K.on("rivalFriend", () => setMax("rivalFriend", 1));
    K.on("townfolk", e => { if (e?.step === "done") bump("townDone"); });
    K.on("fishCatch", () => bump("fish"));
    K.on("fishMiss", () => bump("fishMiss"));
    K.on("legend", () => bump("legend"));
    K.on("askWay", e => { if (e?.ok) bump("askway"); });
    K.on("lostReturn", () => bump("lost"));
    K.on("busk", e => { bump("busk"); if ((e?.crowd || 0) >= 8) bump("crowd8"); const h = hour(); if (h >= 2 && h < 5) bump("dawnBusk"); if ((e?.hits || 0) <= 2) bump("flop"); });
    K.on("lecture", e => { bump("lecture"); bump(e?.ok ? "lectureOk" : "lectureNo"); if (K.lectures?.state?.grads?.length) setMax("grad", K.lectures.state.grads.length); });
    K.on("sitcomEnd", e => { if (e?.fresh) bump("sitcom"); });
    K.on("radioRead", () => bump("radio"));
    K.on("mysterySolved", () => bump("mystery"));
    K.on("worldEvent", e => { bump("wev"); if (e?.kind === "signup" && e.score >= 50) bump("signup50"); if (e?.kind === "storm") bump("storm"); });
    K.on("photoContest", e => { if ((e?.score || 0) >= 90) bump("photo90"); });
    K.on("stargaze", () => bump("star"));
    K.on("quirk", () => bump("quirk"));
    K.on("bingoLine", () => bump("bingo"));
    K.on("dailyComplete", () => bump("daily"));
    K.on("levelup", e => setMax("level", e?.level || 0));
    K.on("labGame", () => setMax("labStamp", Object.keys(K.labgames?.state?.stamp || {}).length));
    K.on("regularLevel", () => { const R2 = K.regulars; if (R2) setMax("regFriends", R2.list().filter(i => R2.level(i) >= 3).length); });
    K.on("regularMeal", () => setMax("meals", K.regulars?.state?.meals || 0));
    K.on("statUp", () => { const Sk = K.skills; if (Sk) setMax("allStat3", ["int", "str", "cha", "art"].every(k => Sk.statLv(k) >= 3) ? 1 : 0); });
    K.on("skillLearn", () => setMax("skills", Object.keys(K.skills?.state?.learned || {}).length));
    K.on("storyChapter", () => bump("story"));
    K.on("boardDone", () => bump("board"));
    K.on("souvenir", () => setMax("souv", Object.keys(K.bag?.state?.souv || {}).length));
    K.on("bagEquip", () => setMax("gearFull", Object.keys(K.bag?.state?.eq || {}).length >= 3 ? 1 : 0));
    K.on("bondLevel", () => { const B = K.bonds, ids = Object.keys(K.specials?.state?.met || {}); if (!B) return; setMax("friends", ids.filter(i => B.level(i) >= 1).length); setMax("bestf", ids.filter(i => B.level(i) >= 3).length); setMax("relKnown", B.edges().filter((_, i) => B.known(i)).length); });
    K.on("outingDone", () => setMax("outing", Object.keys(K.outings?.state?.done || {}).length));
    K.on("busRide", () => setMax("busTown", Object.keys(K.transit?.state?.seen || {}).length));
    K.on("gig", e => { bump("gig"); setMax("gigWon", K.gigs?.state?.total || 0); });
    K.on("rallyDone", e => { if (e?.first) { bump("rally"); setMax("rallyAll", Object.keys(K.rally?.state?.done || {}).length); } });
    if (R) setTimeout(() => { setMax("level", R.levelOf?.(R.state.xp) || 0); check(true); }, 0);
    // HUD 칭호 자리
    const nameOf = id => { const t = T.find(x => x[0] === id); if (t) return P(t[2]); const sm = id?.startsWith("sem:") && K.semester?.titles?.()[+id.slice(4)]; return sm || null; };
    if (R && R.titleOf && !R._titlesWrapped) {
      const orig = R.titleOf; R._titlesWrapped = true;
      R.titleOf = lv => (S.eq && nameOf(S.eq)) || orig(lv);
    }
    function equip(id) {
      if (id && !(S.got[id] || (id.startsWith("sem:") && nameOf(id)))) return false;
      S.eq = id || null; save();
      K.emit("xp", { n: 0, why: "title" }); // HUD 다시 그리기
      return true;
    }
    function list() {
      const out = T.map(t => ({ id: t[0], tier: t[1], name: P(t[2]), how: t[3] ? P(t[3]) : null, hidden: !!t[6], got: !!S.got[t[0]], n: Math.min(S.c[t[4]] || 0, t[5]), goal: t[5] }));
      (K.semester?.titles?.() || []).forEach((n, i) => out.push({ id: "sem:" + i, tier: "r", name: n, how: L("학기 도장판", "Semester card"), got: true, n: 1, goal: 1 }));
      return out;
    }
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#titles .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#titles ul{list-style:none;padding:0;margin:6px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#titles li{padding:7px 10px;border-radius:10px;background:#1d2a3e;font-size:13px;display:flex;flex-direction:column;gap:3px}#titles li.no{opacity:.5}#titles li.eq{outline:2px solid #f6c453}#titles li b{font-size:14px}#titles li small{color:#9fb3c8}#titles li button{align-self:flex-start;font-size:12px;padding:2px 8px}@media (max-width:560px){#titles ul{grid-template-columns:minmax(0,1fr)}}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "titles"; dialog.setAttribute("aria-labelledby", "titles-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const all = list(), got = all.filter(x => x.got).length;
      const h = el("h2", null, "🏷️ " + L("칭호 도감", "Titles")); h.id = "titles-title";
      const parts = [h, el("p", "sub", L(`모은 칭호 ${got}/${all.length}. 하나를 고르면 내 정보 칭호 자리에 보여요. 숨은 칭호는 조건이 안 보여요.`, `Titles ${got}/${all.length}. Pick one to show it on your profile. Hidden titles keep their conditions secret.`))];
      const top = el("div", "row"); top.append(btn(L("레벨 칭호로 되돌리기", "Use level title"), () => { equip(null); open(); })); parts.push(top);
      const ul = el("ul");
      for (const x of all.sort((a, b) => (b.got - a.got))) {
        const li = el("li", (x.got ? "" : "no") + (S.eq === x.id ? " eq" : ""));
        const nm = el("b", null, x.got || !x.hidden ? x.name : "❔ " + L("숨은 칭호", "Hidden title")); nm.style.color = TIER[x.tier].col; li.append(nm);
        li.append(el("small", null, `${P(TIER[x.tier].n)}. ` + (x.got ? (x.how || L("숨은 조건", "Hidden condition")) : x.hidden ? "???" : `${x.how} (${x.n}/${x.goal})`)));
        if (x.got) li.append(btn(S.eq === x.id ? L("✔️ 달고 있음", "✔️ Equipped") : L("달기", "Equip"), () => { equip(x.id); open(); }));
        ul.append(li);
      }
      parts.push(ul);
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("titles", "🏷️", L("칭호", "Titles"), () => open());
    try { K.dock?.assign?.("titles", "me"); } catch (e) {}
    K.titles = { open: () => open(), list, equip, count: k => S.c[k] || 0, get state() { return S; } };
  });
})();
