/* campus-semester.js: 학기 도장판. 관악 RPG semester-pass.js(배틀패스 무료 트랙)를 KAIST에 맞게 작게 다시 썼다. 결제나 유료 트랙은 없다.
   - 학기 = 게임 28일(K.clock.day / 28). 학기마다 20단계, 단계마다 100점.
   - 점수는 이미 하던 일에서: 특수 인물 대화, 낚시, 괴담, 사진, 분실물, 길 안내, 축제, 별보기, 보물찾기, 역할 이야기, 오늘의 KAIST, 빙고 줄, 캠퍼스 사건, 시트콤, 라디오, 새 건물 발견, 레벨업.
   - 학기 주제(넷이 돌아감)에 맞는 일은 1.5배. 하루 400점까지(같은 일만 반복하는 것 막기).
   - 단계 보상: 단계마다 30 XP, 5단계마다 칭호(학기 주제별). 놓쳐도 손해 없음, 받은 칭호는 남는다.
   저장 localStorage "kaist.semester.v1" {sem, pts, tier, day, today, titles:[{sem,id}]}
   API: KRPG.semester = {open, add(kind, n), sem(), theme(), state, KINDS}  끄기: ?semester=0 */
(function () {
  "use strict";
  if (/[?&]semester=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.semester.v1", TIERS = 20, PER = 100, SEM = 28, DAY_CAP = 400, TIER_XP = 30;
  // 이벤트 → 점수 종류
  const KINDS = {
    talk: { ev: "specialTalk", pts: 10, ic: "🗣️", n: ["특수 인물과 대화", "Talk to special people"] },
    chat: { ev: "pedTalk", pts: 4, ic: "💬", n: ["보행자와 대화", "Chat with passersby"] },
    fish: { ev: "fishCatch", pts: 15, ic: "🎣", n: ["낚시", "Fishing"] },
    legend: { ev: "legend", pts: 20, ic: "👻", n: ["괴담", "Legends"] },
    photo: { ev: "photoContest", pts: 20, ic: "📸", n: ["사진 공모전", "Photo contest"] },
    lost: { ev: "lostReturn", pts: 25, ic: "🧺", n: ["분실물 돌려주기", "Return lost items"] },
    askway: { ev: "askWay", ok: e => e?.ok, pts: 15, ic: "❓", n: ["길 안내", "Give directions"] },
    festival: { ev: "festivalPlay", pts: 15, ic: "🎪", n: ["축제 놀이", "Festival games"] },
    star: { ev: "stargaze", pts: 15, ic: "🔭", n: ["별보기", "Stargazing"] },
    clue: { ev: "cluehunt", pts: 20, ic: "🗺️", n: ["보물찾기", "Treasure hunt"] },
    role: { ev: "roleStory", pts: 25, ic: "🎭", n: ["역할 이야기", "Role story"] },
    daily: { ev: "dailyComplete", pts: 60, ic: "📅", n: ["오늘의 KAIST 완료", "Finish today's KAIST"] },
    bingo: { ev: "bingoLine", pts: 50, ic: "🎯", n: ["빙고 한 줄", "Bingo line"] },
    mystery: { ev: "mysterySolved", pts: 80, ic: "🔎", n: ["캠퍼스 사건 해결", "Solve the campus case"] },
    sitcom: { ev: "sitcomEnd", ok: e => e?.fresh, pts: 15, ic: "🎬", n: ["시트콤 새 결말", "New sitcom ending"] },
    radio: { ev: "radioRead", pts: 10, ic: "📻", n: ["라디오 사연", "Radio letter"] },
    visit: { ev: "visit", ok: e => e?.first, pts: 15, ic: "🏛️", n: ["새 건물 발견", "Discover a building"] },
    busk: { ev: "busk", pts: 20, ic: "🎸", n: ["버스킹", "Busking"] },
    worldev: { ev: "worldEvent", pts: 25, ic: "⏰", n: ["월드 이벤트", "World event"] },
    chosung: { ev: "chosungRight", pts: 6, ic: "🔤", n: ["초성 퀴즈 정답", "Name quiz answer"] },
    quiz: { ev: "lectureQuiz", pts: 40, ic: "📝", n: ["주간 쪽지시험", "Weekly quiz"] },
    rally: { ev: "rallyDone", pts: 50, ic: "🏁", n: ["스탬프 랠리 완주", "Finish a stamp rally"] },
    lab: { ev: "labGame", ok: e => e?.pass, pts: 15, ic: "🧑‍🔬", n: ["연구실 놀이 통과", "Pass a lab game"] },
    story: { ev: "storyChapter", pts: 80, ic: "🌟", n: ["메인 이야기 한 장", "Main story chapter"] },
    board: { ev: "boardDone", pts: 25, ic: "📋", n: ["의뢰 해결", "Complete a request"] },
    regular: { ev: "regularLevel", pts: 20, ic: "🧑‍🤝‍🧑", n: ["단골 얼굴과 더 친해지기", "Get closer to a regular"] },
    meal: { ev: "regularMeal", pts: 15, ic: "🍚", n: ["친구와 밥", "Meal with a friend"] },
    souvenir: { ev: "souvenir", ok: e => e?.first, pts: 15, ic: "🛍️", n: ["새 기념품", "New souvenir"] },
    townfolk: { ev: "townfolk", pts: 20, ic: "🏘️", n: ["대전 동네 이웃 돕기", "Help a Daejeon neighbor"] },
    busScene: { ev: "busScene", pts: 8, ic: "🚌", n: ["버스에서 생긴 일", "Bus moments"] },
    rival: { ev: "rivalDuel", pts: 15, ic: "😼", n: ["라이벌 대결", "Rival duels"] },
    bday: { ev: "birthdayWish", pts: 25, ic: "🎂", n: ["생일 축하", "Birthday wishes"] },
    shop: { ev: "shopAction", pts: 3, ic: "🏪", n: ["동네 가게 이용", "Use local shops"] },
    bike: { ev: "bikeRide", pts: 8, ic: "🚲", n: ["공공자전거 타기", "Ride the bike share"] },
    taxi: { ev: "taxiJob", pts: 12, ic: "🚕", n: ["택시 기사 알바", "Taxi driver job"] },
    view: { ev: "viewStamp", pts: 20, ic: "🏔️", n: ["전망 명소 오르기", "Climb to a viewpoint"] },
    tour: { ev: "tourStop", pts: 10, ic: "🎫", n: ["시티 투어 정류장", "City tour stops"] },
    food: { ev: "foodStamp", pts: 10, ic: "🍲", n: ["동네 음식 맛보기", "Taste local food"] },
    market: { ev: "marketBuy", pts: 6, ic: "🧺", n: ["장날, 야시장 장보기", "Shop at markets"] },
    baseball: { ev: "baseball", pts: 20, ic: "⚾", n: ["야구 직관", "Ballpark visits"] },
    cats: { ev: "catPet", pts: 4, ic: "🐈", n: ["급식소 고양이 쓰다듬기", "Petting station cats"] },
    surprise: { ev: "surpriseParty", pts: 25, ic: "🎉", n: ["깜짝 생일 파티", "Surprise parties"] },
    firstsnow: { ev: "firstSnow", pts: 10, ic: "❄️", n: ["첫눈 약속", "First-snow promise"] },
    rainy: { ev: "rainyPajeon", pts: 5, ic: "☔", n: ["비 오는 날 전", "Rainy-day pancakes"] },
    snowman: { ev: "snowman", pts: 5, ic: "⛄", n: ["눈사람", "Snowmen"] },
    holidays: { ev: "holiday", pts: 10, ic: "🎉", n: ["기념일", "Holidays"] },
    seasonwalk: { ev: "seasonWalk", pts: 10, ic: "🌸", n: ["철 산책", "Seasonal walks"] },
    omok: { ev: "omok", pts: 5, ic: "⚫", n: ["족욕장 오목", "Foot-bath omok"] },
    terminal: { ev: "terminalBye", pts: 10, ic: "🧳", n: ["터미널 배웅", "Terminal send-offs"] },
    sundayfc: { ev: "sundayFC", pts: 10, ic: "⚽", n: ["조기축구 승부차기", "Sunday football shootout"] },
    pickup: { ev: "pickup", pts: 10, ic: "🌙", n: ["막차 놓친 친구", "Late-night pickups"] },
    farm: { ev: "farm", pts: 4, ic: "🥬", n: ["주말 텃밭", "Weekend garden"] },
    skate: { ev: "skate", pts: 5, ic: "⛸️", n: ["빙상장", "Ice rink"] },
    arbo: { ev: "arboretum", pts: 5, ic: "🌷", n: ["수목원 꽃 사진", "Arboretum photos"] },
    cheer: { ev: "cheer", pts: 8, ic: "📣", n: ["친구 응원", "Cheering friends"] },
    mock: { ev: "mockInterview", pts: 8, ic: "💼", n: ["친구 모의 면접", "Mock interviews"] },
    scifest: { ev: "sciFest", pts: 10, ic: "🧪", n: ["과학 축제 부스", "Science festival booth"] },
    football: { ev: "football", pts: 8, ic: "⚽", n: ["축구 직관", "Football matches"] },
    pottery: { ev: "pottery", pts: 8, ic: "🏺", n: ["도자기 공방", "Pottery studio"] },
    observatory: { ev: "observatory", pts: 8, ic: "🔭", n: ["천문대 관측", "Observatory nights"] },
    movie: { ev: "movie", pts: 6, ic: "🎬", n: ["영화 보기", "Movies"] },
    blood: { ev: "blood", pts: 10, ic: "🩸", n: ["헌혈", "Blood donation"] },
    barefoot: { ev: "barefoot", pts: 8, ic: "🦶", n: ["계족산 맨발 걷기", "Barefoot clay trail"] },
    taste: { ev: "taste", pts: 6, ic: "🍲", n: ["대전의 맛 도장", "Daejeon taste stamps"] },
    seollal: { ev: "seollal", pts: 10, ic: "🧧", n: ["설날 윷놀이", "New Year yut nori"] },
    examcare: { ev: "examCare", pts: 5, ic: "🍙", n: ["시험 전날 야식", "Exam-eve snacks"] },
    doublebook: { ev: "doubleBook", pts: 5, ic: "📆", n: ["겹친 약속 풀기", "Double-booked evenings"] },
    homedinner: { ev: "homeDinner", pts: 10, ic: "🍚", n: ["친구네 저녁", "Dinner at a friend's"] },
    zerofest: { ev: "zeroFest", pts: 15, ic: "🕛", n: ["대전 0시 축제", "Daejeon Midnight Festival"] },
    robopilot: { ev: "roboPilot", pts: 10, ic: "📦", n: ["로봇 시범 운행", "Robot pilot runs"] },
    intern: { ev: "intern", pts: 10, ic: "🤖", n: ["로봇 회사 인턴", "Robotics internship"] },
    uam: { ev: "uamTour", pts: 10, ic: "🏯", n: ["우암사적공원 해설", "Uam park guiding"] },
    brush: { ev: "brush", pts: 10, ic: "🖌️", n: ["붓글씨 교실", "Calligraphy class"] },
    studio: { ev: "studioDone", pts: 20, ic: "🏺", n: ["공방 전시회", "Studio show"] },
    studyroom: { ev: "tutorDone", pts: 20, ic: "📐", n: ["공부방 수학 봉사", "Study-room tutoring"] },
    friendday: { ev: "friendDay", pts: 5, ic: "🎉", n: ["우정 기념일", "Friendship anniversary"] },
    outfit: { ev: "outfitHelp", pts: 5, ic: "👗", n: ["친구 옷 골라 주기", "Outfit help"] },
    endline: { ev: "endLine", pts: 10, ic: "🎲", n: ["종점 여행", "End-of-the-line trip"] },
    yearcards: { ev: "yearCard", pts: 5, ic: "🎍", n: ["연말 이웃 인사", "Year-end cards"] },
    citysong: { ev: "songLive", pts: 30, ic: "🎧", n: ["친구의 도시 노래", "A friend's city song"] },
    friendrun: { ev: "runRace", pts: 30, ic: "🏅", n: ["친구의 10km 도전", "A friend's 10K"] },
    popup: { ev: "popupOpen", pts: 30, ic: "☕", n: ["친구의 팝업 카페", "A friend's pop-up cafe"] },
    knit: { ev: "knitGift", pts: 15, ic: "🧣", n: ["손뜨개 목도리", "Hand-knit scarf"] },
    hotpot: { ev: "hotpot", pts: 10, ic: "🍲", n: ["기숙사 전골 모임", "Dorm hotpot night"] },
    sled: { ev: "sled", pts: 5, ic: "🛷", n: ["눈썰매장", "Sled hill"] },
    memorialday: { ev: "memorialDay", pts: 1, ic: "🇰🇷", n: ["국경일과 현충일", "National days"] },
    lend: { ev: "lend", ok: e => e?.act === "lend", pts: 1, ic: "🤲", n: ["빌려주기", "Lending"] },
    routecontest: { ev: "routeContest", ok: e => e?.step === "result", pts: 3, ic: "🗺️", n: ["노선 공모전", "Route contest"] },
    peaks: { ev: "peak", pts: 2, ic: "🏔️", n: ["대전 산 정상", "Daejeon summit"], ok: e => e?.ok },
    yearparty: { ev: "yearParty", pts: 3, ic: "🥂", n: ["송년회 총무", "Year-end party host"], ok: e => !e?.missed },
    sejong: { ev: "sejongTrip", pts: 2, ic: "🚌", n: ["세종 당일치기", "Sejong day trip"] },
    jangtae: { ev: "jangtae", pts: 2, ic: "🌲", n: ["장태산 숲", "Jangtaesan forest"] },
    skypark: { ev: "skyPark", pts: 2, ic: "🌃", n: ["하늘공원 야경", "Sky park night view"] },
    momgift: { ev: "momBirthday", ok: e => e?.score >= 2, pts: 2, ic: "🎂", n: ["엄마 생일", "Mom's birthday"] },
    interview: { ev: "interview", pts: 2, ic: "📰", n: ["학보 인터뷰", "Newspaper interview"] },
    juniorday: { ev: "juniorDay", ok: e => !e?.missed, pts: 2, ic: "🎟️", n: ["후배의 날", "A junior's big day"] },
    profilePic: { ev: "profilePic", ok: e => e?.grade >= 1, pts: 1, ic: "📸", n: ["프로필 사진", "Profile pics"] },
    roomHunt: { ev: "roomHunt", ok: e => e?.ok, pts: 1, ic: "🏠", n: ["방 보러 가기", "Room hunting"] },
    dano: { ev: "dano", ok: e => e?.part !== "hair", pts: 1, ic: "🪭", n: ["단옷날", "Dano Day"] },
    seeHome: { ev: "seeHome", ok: e => e?.ok, pts: 1, ic: "🌙", n: ["바래다주기", "Seeing friends home"] },
    wakeCall: { ev: "wakeCall", ok: e => e?.ok, pts: 1, ic: "📞", n: ["모닝콜", "Wake-up calls"] },
    bookPass: { ev: "bookPass", ok: e => e?.ok, pts: 1, ic: "📚", n: ["책 물려주기", "Books passed down"] },
    babyak: { ev: "babyak", ok: e => e?.score >= 2, pts: 1, ic: "🍚", n: ["밥약", "Sunbae meals"] },
    siblingtutor: { ev: "siblingTutor", ok: e => e?.ok, pts: 1, ic: "✏️", n: ["동생 숙제", "Sibling's homework"] },
    siblingvisit: { ev: "siblingVisit", ok: e => !e?.missed, pts: 3, ic: "🧳", n: ["동생 대전 구경", "Sibling's Daejeon visit"] },
    homecall: { ev: "homeCall", pts: 1, ic: "📞", n: ["집 전화", "Call from home"] },
    chores: { ev: "chores", ok: e => e?.fair, pts: 1, ic: "🧹", n: ["방 청소 나누기", "Shared cleaning"] },
    matchfriends: { ev: "matchFriends", ok: e => e?.linked, pts: 2, ic: "🔗", n: ["친구 이어 주기", "Introduced friends"] },
    routeadvice: { ev: "routeAdvice", ok: e => e?.ok, pts: 1, ic: "🗺️", n: ["길 알려 주기", "Giving directions"] },
    stationquiz: { ev: "stationQuiz", ok: e => e?.score >= 4, pts: 1, ic: "🚇", n: ["다음 역 맞히기", "Next-station quiz"] },
    rootpark: { ev: "rootPark", pts: 1, ic: "🌳", n: ["뿌리공원", "Ppuri Park"] },
    fogdoodle: { ev: "fogDoodle", ok: e => e?.act === "reply", pts: 1, ic: "🌫️", n: ["김서림 낙서 답장", "Foggy window reply"] },
    misread: { ev: "misread", ok: e => e?.ok, pts: 2, ic: "🥶", n: ["오해 풀기", "Cleared the air"] },
    podcast: { ev: "podcast", pts: 2, ic: "🎙️", n: ["팟캐스트 녹음", "Podcast episode"] },
    windowplant: { ev: "windowPlant", ok: e => e?.act === "stage" || e?.act === "share", pts: 1, ic: "🪴", n: ["창가 화분", "Windowsill plant"] },
    summernight: { ev: "summerNight", pts: 1, ic: "🍉", n: ["열대야", "Tropical night"] },
    lostcard: { ev: "lostCard", ok: e => e?.step === "found", pts: 2, ic: "🪪", n: ["학생증 되찾기", "Found my student ID"] },
    picnic: { ev: "picnic", pts: 2, ic: "🧺", n: ["도시락 소풍", "Lunchbox picnic"] },
    friendrace: { ev: "friendRace", ok: e => e?.step === "vote", pts: 3, ic: "⚖️", n: ["두 친구의 선거", "Two friends' election"] },
    exhibit: { ev: "exhibit", ok: e => e?.step === "open", pts: 4, ic: "🖼️", n: ["골목 갤러리 사진전", "Alley gallery photo show"] },
    comiccafe: { ev: "comicCafe", pts: 1, ic: "📚", n: ["만화카페", "Comic cafe"] },
    stoppetition: { ev: "stopPetition", ok: e => e?.step === "built", pts: 4, ic: "🪑", n: ["정류장 의자", "Bus stop bench"] },
    billiards: { ev: "billiards", pts: 1, ic: "🎱", n: ["노은 당구장", "Noeun billiards"] },
    citytour: { ev: "cityTour", ok: e => e?.stops >= 2, pts: 2, ic: "🚌", n: ["대전 시티투어", "Daejeon City Tour"] },
    wedding: { ev: "wedding", ok: e => e?.went, pts: 3, ic: "💐", n: ["친구 사촌 결혼식", "Friend's cousin's wedding"] },
    nextdoor: { ev: "nextDoor", ok: e => e?.done, pts: 3, ic: "🚪", n: ["옆방 이야기", "Next door story"] },
    kitemaker: { ev: "kiteMaker", ok: e => e?.done, pts: 3, ic: "🪁", n: ["연 할아버지", "The kite maker"] },
    nightguard: { ev: "nightGuard", ok: e => e?.done, pts: 3, ic: "📷", n: ["경비 아저씨의 밤 사진", "The night guard's photos"] },
    recital: { ev: "recital", ok: e => e?.done, pts: 3, ic: "🎹", n: ["서준이의 발표회", "Seojun's recital"] },
    lastroute: { ev: "lastRoute", ok: e => e?.done, pts: 3, ic: "📮", n: ["집배원의 마지막 달", "The carrier's last month"] },
    pingclub: { ev: "pingClub", ok: e => e?.done, pts: 3, ic: "🏓", n: ["송촌 탁구 할머니", "Songchon table tennis"] },
    oldSeeds: { ev: "oldSeeds", ok: e => e?.done, pts: 3, ic: "🫘", n: ["서른 해 묵은 씨앗", "The thirty-year seeds"] },
    bookBus: { ev: "bookBus", ok: e => e?.done, pts: 3, ic: "🚐", n: ["이동 도서관 버스", "The library bus"] },
    blinkLight: { ev: "blinkLight", ok: e => e?.done, pts: 3, ic: "🪔", n: ["베란다 불빛 신호", "Balcony light signals"] },
    footBath: { ev: "footBath", ok: e => e?.done, pts: 3, ic: "🩴", n: ["족욕장 완주", "The foot bath race"] },
    cinemaSign: { ev: "cinemaSign", ok: e => e?.done, pts: 3, ic: "🪜", n: ["극장 간판", "The cinema sign"] },
    canteen: { ev: "canteen", ok: e => e?.done, pts: 3, ic: "🍛", n: ["공단 식당", "The industrial canteen"] },
    watchShop: { ev: "watchShop", ok: e => e?.done, pts: 3, ic: "🕰️", n: ["지하상가 시계방", "The arcade watch shop"] },
    morningClub: { ev: "morningClub", ok: e => e?.done, pts: 3, ic: "🤸", n: ["약수터 체조 모임", "The spring-side club"] },
    rooftopBees: { ev: "rooftopBees", ok: e => e?.done, pts: 3, ic: "🐝", n: ["노은 옥상 꿀벌", "The Noeun rooftop bees"] },
    laundrySuit: { ev: "laundrySuit", ok: e => e?.done, pts: 3, ic: "👔", n: ["가양동 세탁소", "The Gayang laundry"] },
    oilMill: { ev: "oilMill", ok: e => e?.done, pts: 3, ic: "🫙", n: ["송촌 방앗간", "The Songchon mill"] },
    shoeBooth: { ev: "shoeBooth", ok: e => e?.done, pts: 3, ic: "👞", n: ["시청역 구두 수선 부스", "The City Hall shoe booth"] },
    postcards: { ev: "postcards", ok: e => e?.done, pts: 3, ic: "✉️", n: ["부치지 못한 엽서", "The unsent postcard"] },
    expopass: { ev: "expoPass", ok: e => e?.done, pts: 3, ic: "🎫", n: ["1993년 엑스포 여권", "The 1993 Expo passport"] },
    oldradio: { ev: "oldRadio", ok: e => e?.done, pts: 3, ic: "📻", n: ["박사님의 라디오", "Dr. Jeong's radio"] },
    tramwork: { ev: "tramwork", ok: e => e?.done, pts: 3, ic: "🚧", n: ["공사장 옆 떡집", "Rice cake shop by the construction"] },
    cellist: { ev: "cellist", ok: e => e?.done && e.went, pts: 3, ic: "🎻", n: ["첼로 연주회", "Cello concert"] },
    bikefix: { ev: "bikeFix", pts: 1, ic: "🔧", n: ["자전거 수리", "Bike repair"] },
    badminton: { ev: "badminton", pts: 2, ic: "🏸", n: ["갑천 배드민턴", "Riverside badminton"] },
    clawgame: { ev: "clawGame", ok: e => e?.got, pts: 1, ic: "🧸", n: ["인형뽑기", "Claw machine"] },
    bathhouse: { ev: "bathHouse", pts: 1, ic: "♨️", n: ["동네 목욕탕", "Bathhouse"] },
    teahouse: { ev: "teaHouse", pts: 1, ic: "🍵", n: ["찻집 우리기", "Tea brewing"] },
    museum: { ev: "museum", pts: 1, ic: "🔭", n: ["과학관", "Science museum"] },
    djbooth: { ev: "djShow", pts: 2, ic: "🎙️", n: ["밤 라디오 진행", "Night radio host"] },
    homecoming: { ev: "homecoming", ok: e => e?.step === "home", pts: 3, ic: "🧳", n: ["명절 귀성", "Holiday trip home"] },
    meetplan: { ev: "meetPlan", pts: 3, ic: "📆", n: ["주말 약속", "Weekend meetup"], ok: e => e?.step === "meet" },
    gym: { ev: "gym", pts: 1, ic: "🏋️", n: ["헬스장", "Gym"] },
    climbing: { ev: "climb", pts: 1, ic: "🧗", n: ["클라이밍", "Climbing"] },
    zooday: { ev: "zooDay", ok: e => e?.step === "done", pts: 2, ic: "🦒", n: ["동물원 나들이", "Zoo day"] },
    stationpiano: { ev: "stationPiano", pts: 1, ic: "🎹", n: ["역 피아노", "Station piano"] },
    timecapsule: { ev: "timeCapsule", pts: 2, ic: "⏳", n: ["타임캡슐", "Time capsule"] },
    nightorder: { ev: "nightOrder", pts: 1, ic: "🍗", n: ["기숙사 야식", "Dorm late-night snack"] },
    townvisit: { ev: "townVisit", pts: 2, ic: "🚌", n: ["이웃의 캠퍼스 나들이", "A neighbor's campus visit"] },
    breadfest: { ev: "breadFest", pts: 1, ic: "🥐", n: ["대전 빵축제", "Daejeon bread festival"] },
    sciencewar: { ev: "scienceWar", pts: 2, ic: "🏆", n: ["학생대제전", "Science War"] },
    umbrellawalk: { ev: "umbrellaWalk", pts: 2, ic: "☂️", n: ["우산 같이 쓰기", "Sharing an umbrella"] },
    lostshift: { ev: "lostShift", pts: 2, ic: "🧺", n: ["분실물 창구 당번", "Lost-and-found shift"] },
    goosetalk: { ev: "gooseTalk", pts: 2, ic: "🪿", n: ["거위말 첫걸음", "Goose-speak 101"] },
    returnslip: { ev: "returnSlip", pts: 2, ic: "📮", n: ["책 속에 두고 간 것", "Left between the pages"] },
    talkrun: { ev: "talkRun", pts: 2, ic: "👟", n: ["이야기 5km", "The talking 5K"] },
    menuprophecy: { ev: "menuProphecy", pts: 2, ic: "🔮", n: ["이번엔 내가 예언", "My turn to prophesy"] },
    sleepplan: { ev: "sleepPlan", pts: 2, ic: "🌙", n: ["연금술사의 잠 계획", "The alchemist's sleep plan"] },
    hometowndish: { ev: "hometownDish", pts: 2, ic: "🍜", n: ["버디의 고향 국수", "Buddy's hometown noodles"] },
    softghost: { ev: "softGhost", pts: 2, ic: "👻", n: ["안 무서운 괴담", "Not-scary ghost story"] },
    swimbreath: { ev: "swimBreath", pts: 2, ic: "🏊", n: ["물속 숨쉬기", "Breathing in water"] },
    notimetable: { ev: "noTimetable", pts: 2, ic: "🚌", n: ["배차표 없는 날", "No-timetable day"] },
    favroute: { ev: "favRoute", pts: 2, ic: "🚩", n: ["길잡이가 좋아하는 길", "The guide's favorite path"] },
    catcensus: { ev: "catCensus", pts: 2, ic: "📜", n: ["고양이 명부 다시 쓰기", "Cat roster"] },
    safetywalk: { ev: "safetyWalk", pts: 2, ic: "🥽", n: ["같이 도는 안전 점검", "Safety walk together"] },
    paperplane: { ev: "paperPlane", pts: 2, ic: "✈️", n: ["풍동 종이비행기", "Wind tunnel paper plane"] },
    nightround: { ev: "nightRound", pts: 2, ic: "🔑", n: ["밤 복도 순찰", "Night hallway round"] },
    stockday: { ev: "stockDay", pts: 2, ic: "📋", n: ["창고 재고 조사", "Warehouse stock check"] },
    bughunt: { ev: "bugHunt", pts: 2, ic: "🐞", n: ["친구가 버그 찾아 줌", "A friend found the bugs"] },
    cuesheet: { ev: "cueSheet", pts: 2, ic: "🎭", n: ["조명 큐 시트", "Lighting cue sheet"] },
    firstpage: { ev: "firstPage", pts: 2, ic: "✏️", n: ["새 스케치북 첫 장", "First page"] },
    shelfphoto: { ev: "shelfPhoto", pts: 2, ic: "🐾", n: ["진열장 맨 앞자리", "Front of the shelf"] },
    festposter: { ev: "festPoster", pts: 2, ic: "🎪", n: ["포스터 속 내 이름", "My name in the poster"] },
    tacoffee: { ev: "taCoffee", pts: 1, ic: "🎫", n: ["조교 선배의 커피", "The TA's coffee"] },
    pivot18: { ev: "pivot18", pts: 2, ic: "💡", n: ["열여덟 번째 피벗", "The eighteenth pivot"] },
    bigfish: { ev: "bigFish", pts: 2, ic: "🐟", n: ["갑천 큰 놈", "The big one"] },
    blend: { ev: "blend", pts: 2, ic: "☕", n: ["내 이름 블렌드", "My own blend"] },
    thirdstep: { ev: "thirdStep", pts: 3, ic: "🎸", n: ["세 번째 계단", "Third Step"] },
    haramtour: { ev: "haramTour", pts: 3, ic: "🐣", n: ["하람의 첫 안내", "Haram's first tour"] },
    filmroll: { ev: "filmRoll", pts: 2, ic: "🎞️", n: ["필름 한 롤", "A roll of film"] },
    satpass: { ev: "satPass", pts: 3, ic: "🛰️", n: ["위성 지나가는 밤", "Satellite pass"] },
    meteor: { ev: "meteor", pts: 5, ic: "☄️", n: ["유성우 보는 밤", "Meteor shower night"] },
    bucket: { ev: "bucketStep", pts: 3, ic: "🎓", n: ["선배 졸업 버킷리스트", "Senior's bucket list"] },
    busphoto: { ev: "busPhoto", pts: 2, ic: "📷", n: ["창밖 사진", "Window photo"] },
    countdown: { ev: "countdown", pts: 5, ic: "🎆", n: ["새해 카운트다운", "New Year countdown"] },
    course: { ev: "courseDone", pts: 5, ic: "🧭", n: ["나들이 코스", "Outing route"] },
    bungeo: { ev: "bungeo", pts: 3, ic: "🐟", n: ["붕어빵 노점 찾기", "Bun stall hunt"] },
    abroad: { ev: "abroadStep", pts: 3, ic: "✈️", n: ["교환학생 친구", "Friend abroad"] },
    xmaseve: { ev: "xmasEve", pts: 5, ic: "🎄", n: ["크리스마스이브 원도심", "Christmas Eve downtown"] },
    plog: { ev: "plog", pts: 5, ic: "🗑️", n: ["갑천 줍깅", "Gapcheon plogging"] },
    dogwalk: { ev: "dogWalk", pts: 5, ic: "🐕", n: ["강아지 산책 알바", "Dog-walking gig"] },
    camping: { ev: "campTrip", pts: 10, ic: "🏕️", n: ["호숫가 캠핑", "Lakeside camping"] },
    docent: { ev: "docentDone", pts: 20, ic: "🖼️", n: ["미술관 도슨트", "Museum docent"] },
    lakeconcert: { ev: "concertDone", pts: 20, ic: "🎻", n: ["호숫가 음악회", "Lakeside concert"] },
    auction: { ev: "auctionDone", pts: 20, ic: "🍎", n: ["새벽 경매 이야기", "Dawn auction story"] },
    recipebook: { ev: "recipeDone", pts: 20, ic: "📓", n: ["반찬 공책 이야기", "Side-dish notebook story"] },
    puffer: { ev: "puffDone", pts: 20, ic: "🍿", n: ["뻥튀기 물려주기", "Puffed-rice handover"] },
    familyshop: { ev: "familyShop", pts: 10, ic: "🏪", n: ["친구네 가게 돕기", "Friend's family shop"] },
    diary: { ev: "diaryWrite", pts: 3, ic: "📔", n: ["교환일기 한 쪽", "Exchange diary page"] },
    undermall: { ev: "underMall", pts: 4, ic: "🧭", n: ["지하상가 길 안내", "Underground mall guide"] },
    storytime: { ev: "storytimeDone", pts: 20, ic: "🧸", n: ["그림책 시간", "Storytime"] },
    bookshop: { ev: "bookshopDone", pts: 20, ic: "📚", n: ["헌책방 낭독의 밤", "Bookshop reading night"] },
    kimjang: { ev: "kimjang", pts: 10, ic: "🥬", n: ["김장 품앗이", "Kimchi-making help"] },
    parents: { ev: "parentsVisit", pts: 15, ic: "👨‍👩‍👧", n: ["부모님 대전 나들이", "Parents' visits"] },
    citizen: { ev: "citizenParty", pts: 60, ic: "🏙️", n: ["명예 대전 시민", "Honorary Daejeon citizen"] },
    fountain: { ev: "fountainShow", pts: 3, ic: "⛲", n: ["엑스포 음악분수", "Music fountain shows"] },
    letters: { ev: "lettersDone", pts: 40, ic: "✉️", n: ["다리 밑 편지", "The bridge letters"] },
    dice: { ev: "diceCafe", pts: 4, ic: "🎲", n: ["보드게임 카페", "Board game cafe"] },
    booth: { ev: "photoBooth", pts: 4, ic: "📷", n: ["네 컷 사진", "Photo booth strips"] },
    bff: { ev: "bffTrip", pts: 20, ic: "💛", n: ["절친 기념 여행", "Best-friend trips"] },
    cityrace: { ev: "cityRace", pts: 5, ic: "🏁", n: ["한결과 시내 경주", "City races with Hangyeol"] },
    bakejob: { ev: "bakeryJob", pts: 5, ic: "🧑‍🍳", n: ["빵집 아침 알바", "Bakery morning shifts"] },
    driver: { ev: "busDriverDone", pts: 40, ic: "🚌", n: ["오 기사님의 마지막 운행", "Driver Oh's last shift"] },
    sick: { ev: "sickVisit", pts: 6, ic: "🤒", n: ["병문안", "Sick visits"] },
    lastbus: { ev: "lastBus", pts: 3, ic: "🌙", n: ["막차 놓친 밤", "Missed last buses"] },
    invite: { ev: "inviteDone", pts: 4, ic: "📨", n: ["친구 초대 응하기", "Accepted invites"] },
    film: { ev: "filmDone", pts: 40, ic: "🎞️", n: ["서른 해 묵은 필름", "The thirty-year-old film"] },
    bakery: { ev: "bakery", pts: 5, ic: "🥐", n: ["빵집 원정", "Bakery runs"] },
    kara: { ev: "karaoke", pts: 3, ic: "🎤", n: ["노래방 곡", "Karaoke songs"] },
    hike: { ev: "hike", pts: 8, ic: "⛰️", n: ["보문산 산행", "Bomunsan hikes"] },
    pong: { ev: "pingpong", pts: 3, ic: "🏓", n: ["탁구", "Ping-pong"] },
    lostdog: { ev: "lostDogFound", pts: 40, ic: "🐕", n: ["콩이를 찾아서", "Found Kong-i"] },
    cupid: { ev: "cupid", pts: 15, ic: "💘", n: ["다리 놓아 주기", "Matchmaking"] },
    pot: { ev: "plantHarvest", pts: 10, ic: "🌱", n: ["화분 수확", "Pot harvests"] },
    patrol: { ev: "patrol", pts: 6, ic: "🔦", n: ["야간 순찰", "Night patrols"] },
    gukbap: { ev: "gukbapDone", pts: 40, ic: "🍲", n: ["역전 국밥집 살리기", "Saved the soup shop"] },
    flea: { ev: "fleaMarket", pts: 10, ic: "🧺", n: ["일요 플리마켓", "Sunday flea markets"] },
    advice: { ev: "advice", pts: 6, ic: "💭", n: ["고민 상담", "Heart-to-hearts"] },
    run: { ev: "runDone", pts: 4, ic: "🏃", n: ["캠퍼스 러닝", "Campus runs"] },
    housewarm: { ev: "housewarm", pts: 12, ic: "🏠", n: ["친구 집들이", "Housewarmings"] },
    move: { ev: "moving", pts: 15, ic: "📦", n: ["친구 이사 돕기", "Moving help"] },
    hack: { ev: "hackathon", pts: 25, ic: "💻", n: ["주말 해커톤", "Weekend hackathons"] },
    cook: { ev: "cook", pts: 3, ic: "🍳", n: ["기숙사 요리", "Dorm cooking"] },
    band: { ev: "bandGig", pts: 25, ic: "🎸", n: ["밴드 공연", "Band gigs"] },
    bell: { ev: "goldenBell", pts: 15, ic: "🔔", n: ["골든벨 도전", "Golden Bell quizzes"] },
    ladder: { ev: "ladder", pts: 6, ic: "🍗", n: ["야식 사다리", "Late-night ladders"] },
    election: { ev: "election", pts: 30, ic: "🗳️", n: ["학생회 선거", "Council elections"] },
    train: { ev: "trainTrip", pts: 20, ic: "🚆", n: ["기차 당일치기", "Train day trips"] },
    happen: { ev: "happening", pts: 5, ic: "⚡", n: ["돌발 상황", "Campus happenings"] },
    major: { ev: "majorStep", pts: 10, ic: "🎓", n: ["전공 과제", "Major tasks"] },
    lockerCode: { ev: "lockerCode", ok: e => e.ok, pts: 2, ic: "🔓", n: ["친구 사물함 열어 주기", "Opening a friend's locker"] },
    terminalDesk: { ev: "terminalDesk", ok: () => true, pts: 2, ic: "🚍", n: ["터미널 안내 창구 알바", "Terminal info desk shift"] },
    laserMaze: { ev: "laserMaze", ok: () => true, pts: 2, ic: "🪞", n: ["레이저 거울 미로", "Laser mirror maze"] },
    seatPlan: { ev: "seatPlan", ok: () => true, pts: 2, ic: "🍽️", n: ["원탁 저녁 열기", "Hosting a round-table dinner"] },
    ledCanopy: { ev: "ledCanopy", ok: () => true, pts: 2, ic: "🔆", n: ["LED 천장 거리 일손", "LED canopy street gig"] },
    geiger: { ev: "geiger", ok: () => true, pts: 2, ic: "📟", n: ["계수기 실습", "Geiger counter lab"] },
    waterFilter: { ev: "waterFilter", ok: () => true, pts: 2, ic: "🪣", n: ["물 거르기 실습", "Water filter lab"] },
    pancakeSort: { ev: "pancakeSort", ok: () => true, pts: 2, ic: "🔃", n: ["팬케이크 정렬의 밤", "Pancake sorting night"] },
    titration: { ev: "titration", ok: () => true, pts: 2, ic: "⚗️", n: ["화학과 열린 실험실", "Chemistry open lab"] },
    waterRocket: { ev: "waterRocket", ok: () => true, pts: 2, ic: "💦", n: ["물로켓 대회", "Water rocket contest"] },
    ledBadge: { ev: "ledBadge", ok: () => true, pts: 2, ic: "🔋", n: ["납땜의 밤", "Soldering night"] },
    paperBridge: { ev: "paperBridge", ok: () => true, pts: 2, ic: "🌉", n: ["종이 다리 대회", "Paper bridge contest"] },
    eggDrop: { ev: "eggDrop", ok: () => true, pts: 3, ic: "🪂", n: ["달걀 낙하 대회", "Egg drop contest"] },
    tashuFix: { ev: "tashuFix", ok: () => true, pts: 2, ic: "🛻", n: ["타슈 재배치 알바", "Bike rebalancing shift"] },
    jegi: { ev: "jegi", ok: () => true, pts: 2, ic: "🎐", n: ["공원 제기차기", "Jegi in the park"] },
    volleyScore: { ev: "volleyScore", ok: () => true, pts: 2, ic: "🔢", n: ["동네 배구 기록원", "Volleyball scorer"] },
    midpoint: { ev: "midpoint", ok: () => true, pts: 2, ic: "📌", n: ["중간에서 만나", "Meet in the middle"] },
    snowShovel: { ev: "snowShovel", ok: () => true, pts: 2, ic: "🪏", n: ["비탈 마을 눈 치우기", "Hillside snow clearing"] },
    sweetPotato: { ev: "sweetPotato", ok: e => e?.profit > 0, pts: 2, ic: "🍠", n: ["군고구마 노점", "Sweet potato stall"] },
    friendPitch: { ev: "friendPitch", ok: () => true, pts: 2, ic: "📊", n: ["친구 발표 들어 주기", "Friend's practice talk"] },
    choir: { ev: "choir", ok: e => e?.pts >= 8, pts: 2, ic: "🎵", n: ["동네 합창단", "Neighborhood choir"] },
    woodshop: { ev: "woodshop", ok: () => true, pts: 2, ic: "🪚", n: ["목공 공방", "Woodshop"] },
    jokgu: { ev: "jokgu", ok: e => !!e?.win, pts: 2, ic: "🦶", n: ["학과 족구 승리", "Department jokgu win"] },
    windowBingo: { ev: "windowBingo", ok: e => !!e?.line, pts: 1, ic: "🪟", n: ["창밖 빙고 줄", "Window bingo line"] },
    waterStation: { ev: "waterStation", ok: e => e?.rate >= 80, pts: 3, ic: "🥤", n: ["마라톤 급수대", "Marathon water station"] },
    magicShow: { ev: "magicShow", ok: e => e?.hits >= 2, pts: 2, ic: "🃏", n: ["카드 마술 공연", "Card magic show"] },
    droneShot: { ev: "droneShot", ok: e => !!e?.safe && e?.photos >= 2, pts: 2, ic: "🚁", n: ["드론 사진", "Drone photos"] },
    briquette: { ev: "briquette", ok: e => !!e?.ok, pts: 3, ic: "🧱", n: ["연탄 나눔", "Briquette delivery"] },
    prompter: { ev: "prompter", ok: e => e?.hits >= 2, pts: 2, ic: "🎭", n: ["동네 극단 프롬프터", "Theater prompter"] },
    repairCafe: { ev: "repairCafe", ok: e => e?.fixed >= 2, pts: 2, ic: "🛠️", n: ["수리 카페", "Repair café"] },
    clothSwap: { ev: "clothSwap", ok: e => e?.happy >= 3, pts: 2, ic: "👕", n: ["옷 바꿔 입기 장터", "Clothing swap"] },
    festMC: { ev: "festMC", ok: e => e?.energy >= 60, pts: 3, ic: "🎤", n: ["축제 장기자랑 사회", "Festival talent show MC"] },
    seatSave: { ev: "seatSave", ok: e => e?.met >= 1, pts: 2, ic: "🪑", n: ["시험 전날 도서관 자리 맡기", "Saving library seats before exams"] },
    grill: { ev: "grill", ok: e => e?.good >= 3 && !e.burnt, pts: 2, ic: "🥓", n: ["고깃집 굽기 담당", "BBQ grill duty"] },
    campusTour: { ev: "campusTour", ok: e => e?.score >= 5, pts: 2, ic: "🚩", n: ["고등학생 캠퍼스 안내", "High school campus tour"] },
    bikePath: { ev: "bikePath", ok: e => !e?.fee, pts: 2, ic: "🚲", n: ["갑천 자전거길 1시간 안에", "Gapcheon bike path under an hour"] },
    seniorGrad: { ev: "seniorGrad", pts: 3, ic: "💐", n: ["선배 졸업식", "Senior's graduation"] },
    urpConf: { ev: "urpConf", ok: e => e?.score >= 6, pts: 3, ic: "🪧", n: ["학술대회 포스터 세션", "Conference poster session"] },
    dormFridge: { ev: "dormFridge", ok: e => !e?.upset, pts: 2, ic: "🧊", n: ["공용 냉장고 정리", "Shared fridge cleanup"] },
    routeHearing: { ev: "routeHearing", ok: e => e?.amended >= 1, pts: 3, ic: "🚏", n: ["노선 공청회 발언", "Spoke at the route hearing"] },
    kioskClass: { ev: "kioskClass", ok: e => e?.ok, pts: 3, ic: "📲", n: ["복지관 키오스크 교실", "Kiosk class"] },
    archery: { ev: "archery", ok: e => e?.hits >= 3, pts: 2, ic: "🏹", n: ["국궁 체험", "Korean archery"] },
    gapYear: { ev: "gapYear", ok: e => e?.stage === "decide" && e.good, pts: 3, ic: "🤔", n: ["친구 고민 들어 주기", "Hearing a friend out"] },
    clubRecruit: { ev: "clubRecruit", ok: e => e?.n >= 4, pts: 2, ic: "📣", n: ["동아리 신입 모집", "Club recruiting"] },
    profMail: { ev: "profMail", ok: e => e?.score >= 8, pts: 2, ic: "✉️", n: ["교수님께 정중한 메일", "Polite email to a professor"] },
    stoneTower: { ev: "stoneTower", ok: e => !e?.fell && e.n >= 4, pts: 2, ic: "🪨", n: ["돌탑 쌓기", "Stone tower"] },
    foodBooth: { ev: "foodBooth", ok: e => e?.profit > 0, pts: 3, ic: "🍢", n: ["축제 학과 부스", "Festival food booth"] },
    jacket: { ev: "jacket", ok: e => e?.stage === "arrive" && e.fit >= 4, pts: 3, ic: "🧥", n: ["과잠 총무", "Jacket organizer"] },
    drive: { ev: "drive", ok: e => e?.safe !== 0, pts: 2, ic: "🚙", n: ["주말 드라이브", "Weekend drive"] },
    license: { ev: "license", ok: e => e?.ok && e.stage !== "practice", pts: 3, ic: "🚗", n: ["운전면허 시험 합격", "Driving test passed"] },
    haircut: { ev: "haircut", ok: e => e?.score >= 3, pts: 2, ic: "💇", n: ["단골 미용실", "Your salon"] },
    birding: { ev: "birding", ok: e => e?.ok, pts: 2, ic: "🐦", n: ["하천 탐조", "Birdwatching"] },
    officeHours: { ev: "officeHours", ok: e => e?.kind === "specific" || e?.kind === "curious", pts: 2, ic: "🚪", n: ["교수님 면담", "Office hours"] },
    candle: { ev: "candle", ok: e => e?.step === "give", pts: 2, ic: "🕯️", n: ["손수 만든 향초 선물", "Handmade candle gift"] },
    snowball: { ev: "snowball", pts: 2, ic: "❄️", n: ["눈싸움", "Snowball fight"] },
    kayak: { ev: "kayak", pts: 2, ic: "🛶", n: ["갑천 카약", "Gapcheon kayak"] },
    hoops: { ev: "hoops", ok: e => e?.win, pts: 2, ic: "🏀", n: ["3대3 농구 승리", "3-on-3 win"] },
    printRush: { ev: "printRush", ok: e => e?.step === "done" && !e.late, pts: 1, ic: "🖨️", n: ["마감 직전 인쇄", "Last-minute printing"] },
    baekiljang: { ev: "baekiljang", pts: 3, ic: "✍️", n: ["시민 백일장", "Citizens' writing contest"] },
    gyeryong: { ev: "gyeryong", ok: e => e?.seen >= 2, pts: 3, ic: "🍁", n: ["계룡산 단풍 산행", "Gyeryongsan foliage hike"] },
    coldCheck: { ev: "coldCheck", ok: e => e?.id, pts: 2, ic: "🧤", n: ["한파 날 이웃 안부", "Cold-day neighbor check"] },
    fireDrill: { ev: "fireDrill", ok: e => e?.step === "done" && e.sec <= 90, pts: 2, ic: "🚨", n: ["화재 대피 훈련", "Fire drill"] },
    santa: { ev: "santa", ok: e => e?.step === "deliver", pts: 5, ic: "🎅", n: ["산타 대행 봉사", "Stand-in Santa"] },
    twentyQ: { ev: "twentyQ", ok: e => e?.step === "win", pts: 2, ic: "❓", n: ["문자 스무고개", "Twenty questions by text"] },
    whereAmI: { ev: "whereAmI", ok: e => e?.step === "found", pts: 3, ic: "📍", n: ["나 어디게 찾기", "Where-am-I hunt"] },
    dormMove: { ev: "dormMove", ok: e => e?.step === "done", pts: 3, ic: "📦", n: ["기숙사 방 옮기기", "Dorm room move"] },
    ticketing: { ev: "ticketing", ok: e => e?.step === "show", pts: 4, ic: "🎸", n: ["친구와 공연", "Concert with a friend"] },
    petSit: { ev: "petSit", ok: e => e?.step === "visit", pts: 2, ic: "🐾", n: ["친구 고양이 돌보기", "Cat-sitting"] },
    bookClub: { ev: "bookClub", ok: e => e?.step === "meet" && e.read, pts: 3, ic: "📖", n: ["독서 모임", "Book club"] },
    homeTutor: { ev: "homeTutor", ok: e => e?.step === "lesson", pts: 3, ic: "✏️", n: ["시내 과외", "Home tutoring"] },
    langTest: { ev: "langTest", ok: e => e?.step === "enter", pts: 4, ic: "📝", n: ["어학 시험", "Language test"] },
    nbbang: { ev: "nbbang", ok: e => e?.step === "sent" && e.fair, pts: 1, ic: "💸", n: ["공정한 N빵", "Fair splits"] },
    elliVisit: { ev: "elliVisit", ok: e => e?.step === "done", pts: 6, ic: "✈️", n: ["엘리와 대전 하루", "Elli's Daejeon day"] },
    elliCall: { ev: "elliCall", ok: e => e?.ok, pts: 2, ic: "🌍", n: ["엘리와 통화", "Calls with Elli"] },
    langex: { ev: "langEx", pts: 8, ic: "🌍", n: ["언어 교환", "Language exchanges"] },
    mt: { ev: "mt", pts: 30, ic: "🏕️", n: ["MT", "MT trips"] },
    scholar: { ev: "scholarship", pts: 30, ic: "🏅", n: ["장학금", "Scholarships"] },
    citycase: { ev: "cityCase", pts: 25, ic: "🔍", n: ["시내 사건 해결", "City cases solved"] },
    resale: { ev: "secondhand", pts: 8, ic: "🥕", n: ["중고 직거래", "Secondhand deals"] },
    hometown: { ev: "hometownVisit", pts: 15, ic: "🚆", n: ["고향 친구 만남", "Hometown friend visits"] },
    sports: { ev: "sportsDay", pts: 20, ic: "🏅", n: ["학과 리그 경기", "League matches"] },
    volunteer: { ev: "volunteer", pts: 20, ic: "🤲", n: ["봉사 활동", "Volunteer visits"] },
    escape: { ev: "escapeDone", pts: 12, ic: "🗝️", n: ["방탈출 미궁 도전", "Escape maze runs"] },
    tashu: { ev: "tashuRide", pts: 8, ic: "🚲", n: ["타슈로 동네 가기", "Tashu bike trips"] },
    urp: { ev: "urpShift", pts: 6, ic: "🔬", n: ["학부연구생 출근", "URP lab shifts"] },
    study: { ev: "studyGroup", pts: 10, ic: "📖", n: ["스터디 모임", "Study groups"] },
    room: { ev: "roomVisit", pts: 8, ic: "🛏️", n: ["내 방에 친구 초대", "Friends over to your room"] },
    busrally: { ev: "busRally", pts: 25, ic: "🏁", n: ["대중교통 랠리 완주", "Transit rallies finished"] },
    team: { ev: "teamProject", pts: 30, ic: "👥", n: ["팀 프로젝트 발표", "Team project presentations"] },
    books: { ev: "bookRead", pts: 20, ic: "📚", n: ["도서관 책 읽기", "Library books read"] },
    courier: { ev: "courierDone", pts: 15, ic: "📦", n: ["시내 배달 알바", "City courier jobs"] },
    sos: { ev: "sosDone", pts: 25, ic: "🆘", n: ["친구 SOS 달려가기", "Answering friend SOS"] },
    friendweb: { ev: "friendWeb", pts: 30, ic: "🫂", n: ["이어 준 인연", "Friendships you started"] },
    cards: { ev: "cardDuel", pts: 8, ic: "🃏", n: ["인물 카드 대결", "Card duels"] },
    noteerrand: { ev: "noteDelivered", pts: 10, ic: "✉️", n: ["쪽지 심부름", "Note deliveries"] },
    gathering: { ev: "gathering", pts: 25, ic: "🍻", n: ["친구 모임", "Friends' gatherings"] },
    mentee: { ev: "mentee", pts: 15, ic: "🐣", n: ["후배 고민 상담", "Mentoring a freshman"] },
    escort: { ev: "escort", pts: 15, ic: "🚶", n: ["친구와 같이 걷기", "Walks with friends"] },
    cityfest: { ev: "cityFest", pts: 30, ic: "🎪", n: ["동네 주말 축제", "Neighborhood weekend fests"] },
    townvisit: { ev: "townVisit", pts: 15, ic: "🏘️", n: ["캠퍼스에 온 이웃 맞이", "Welcoming neighbors on campus"] },
    spat: { ev: "spatResolved", pts: 25, ic: "⚔️", n: ["다툼 중재", "Mediating fights"] },
    townintro: { ev: "townfolkIntro", pts: 30, ic: "🏘️", n: ["이웃에게 친구 소개", "Introducing friends to neighbors"] },
    roommate: { ev: "roommateNight", pts: 10, ic: "🛏️", n: ["룸메이트와 밤 이야기", "Night talks with your roommate"] },
    club: { ev: "clubMeet", pts: 20, ic: "🎪", n: ["동아리 모임", "Club meetings"] },
    clubmt: { ev: "clubMT", pts: 40, ic: "🚌", n: ["동아리 MT", "Club retreats"] },
    exam: { ev: "exam", pts: 25, ic: "📝", n: ["시험과 모의고사", "Exams and practice tests"] },
    texthelp: { ev: "textHelp", pts: 15, ic: "💌", n: ["문자 부탁 들어주기", "Favors asked by text"] },
    weekend: { ev: "weekendMeet", pts: 15, ic: "🌤️", n: ["주말 시내 만남", "Weekend meetups in town"] },
    hangout: { ev: "hangout", pts: 30, ic: "📅", n: ["단짝과 시내 약속", "Hang out in the city"] },
    bond: { ev: "bondLevel", pts: 30, ic: "🤝", n: ["우정 단계 오르기", "Deepen a friendship"] },
    outing: { ev: "outingDone", ok: e => e?.first, pts: 60, ic: "🗺️", n: ["나들이 이야기 완료", "Finish an outing story"] },
    bus: { ev: "busRide", ok: e => e?.first, pts: 25, ic: "🚌", n: ["새 동네 가 보기", "Visit a new neighborhood"] },
    gig: { ev: "gig", pts: 12, ic: "💼", n: ["알바", "Part-time job"] },
    lecture: { ev: "lecture", pts: 15, ic: "🎓", n: ["강의 듣기", "Attend a lecture"] },
    level: { ev: "levelup", pts: 30, ic: "⬆️", n: ["레벨업", "Level up"] }
  };
  const THEMES = [
    { id: "people", ic: "🤝", n: ["사람 냄새 나는 학기", "A Semester of People"], fav: ["talk", "chat", "askway", "lost", "radio", "chosung", "bond", "hangout", "townfolk", "regular", "meal"],
      titles: [["인사 잘하는 새내기", "Friendly Freshman"], ["캠퍼스 마당발", "Campus Connector"], ["모두의 선배", "Everyone's Senior"], ["사람 냄새 나는 카이스트인", "The People Person"]] },
    { id: "nature", ic: "🌿", n: ["연못과 별의 학기", "A Semester of Ponds and Stars"], fav: ["fish", "star", "photo", "visit", "rally", "bus", "outing", "souvenir", "board"],
      titles: [["연못가 산책러", "Pondside Stroller"], ["밤하늘 관찰자", "Night Sky Watcher"], ["캠퍼스 사진가", "Campus Photographer"], ["연못과 별의 주인", "Keeper of Ponds and Stars"]] },
    { id: "mystery", ic: "🕵️", n: ["수수께끼의 학기", "A Semester of Mysteries"], fav: ["legend", "clue", "mystery", "sitcom", "worldev"],
      titles: [["소문 수집가", "Rumor Collector"], ["괴담 탐정", "Legend Detective"], ["캠퍼스 명탐정", "Campus Sleuth"], ["수수께끼 해결사", "Mystery Solver"]] },
    { id: "fest", ic: "🎪", n: ["축제와 도전의 학기", "A Semester of Fests and Challenges"], fav: ["festival", "daily", "bingo", "role", "level", "lecture", "busk", "gig", "lab"],
      titles: [["축제 구경꾼", "Festival Goer"], ["도전 중독", "Challenge Addict"], ["빙고 장인", "Bingo Artisan"], ["축제의 주인공", "Star of the Festival"]] }
  ];
  let S = { sem: -1, pts: 0, tier: 0, day: -1, today: 0, titles: [], log: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, titles: Array.isArray(s.titles) ? s.titles : [], log: s.log || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const semNo = () => Math.floor(day() / SEM);
  const theme = (s = semNo()) => THEMES[((s % THEMES.length) + THEMES.length) % THEMES.length];

  K.onBuilt(function () {
    function sync() {
      const s = semNo();
      if (S.sem !== s) { S.sem = s; S.pts = 0; S.tier = 0; S.log = {}; }
      const d = day(); if (S.day !== d) { S.day = d; S.today = 0; }
    }
    function add(kind, n = 1) {
      const k = KINDS[kind]; if (!k) return 0;
      sync();
      if (S.tier >= TIERS) return 0;
      const th = theme(), mult = th.fav.includes(kind) ? 1.5 : 1;
      let got = Math.round(k.pts * n * mult); got = Math.max(0, Math.min(got, DAY_CAP - S.today));
      if (!got) { save(); return 0; }
      S.today += got; S.pts += got; S.log[kind] = (S.log[kind] || 0) + got;
      while (S.tier < TIERS && S.pts >= (S.tier + 1) * PER) {
        S.tier++;
        K.rpg?.addXP?.(TIER_XP, L("학기 도장판", "Semester card"));
        if (S.tier % 5 === 0) {
          const t = th.titles[S.tier / 5 - 1];
          if (!S.titles.some(x => x.sem === S.sem && x.tier === S.tier)) S.titles.push({ sem: S.sem, theme: th.id, tier: S.tier });
          K.toast?.("🎫 " + L(`학기 도장판 ${S.tier}단계! 칭호 '${P(t)}'`, `Semester card tier ${S.tier}! Title '${P(t)}'`), true);
        } else K.toast?.("🎫 " + L(`학기 도장판 ${S.tier}단계`, `Semester card tier ${S.tier}`));
        K.emit("semesterTier", { tier: S.tier });
      }
      save(); K.refreshGoals?.();
      return got;
    }
    for (const [id, k] of Object.entries(KINDS)) K.on(k.ev, e => { if (k.ok && !k.ok(e)) return; add(id); });
    const titleOf = x => { const th = THEMES.find(t => t.id === x.theme); return th ? P(th.titles[x.tier / 5 - 1]) : ""; };
    // 목표판: 다음 단계까지
    (K.goalHooks = K.goalHooks || []).push(() => { sync(); if (S.tier >= TIERS || !S.pts) return null; const th = theme(); return { later: true, ic: "🎫", color: "#d17a3d", t: L(`학기 도장판 ${S.tier}/${TIERS}`, `Semester card ${S.tier}/${TIERS}`), m: L(`다음 단계까지 ${(S.tier + 1) * PER - S.pts}점, 주제 ${th.ic}`, `${(S.tier + 1) * PER - S.pts} pts to next, theme ${th.ic}`), go: () => open() }; });
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#semester .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#semester .bar{height:10px;border-radius:6px;background:#1d2a3e;overflow:hidden;margin:6px 0 10px}#semester .bar i{display:block;height:100%;background:linear-gradient(90deg,#f6c453,#d17a3d)}"
      + "#semester .tiers{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin:8px 0}#semester .tiers span{text-align:center;font-size:12px;padding:5px 0;border-radius:7px;background:#1d2a3e;color:#9fb3c8}#semester .tiers span.on{background:#f6c453;color:#1a1a1a;font-weight:700}#semester .tiers span.big{outline:1px solid #f6c453}"
      + "#semester ul{list-style:none;padding:0;margin:6px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}#semester li{padding:6px 9px;border-radius:9px;background:#1d2a3e;font-size:13px;display:flex;justify-content:space-between;gap:6px}#semester li.fav{outline:1px solid #f6c453}@media (max-width:560px){#semester ul{grid-template-columns:minmax(0,1fr)}#semester .tiers{grid-template-columns:repeat(5,minmax(0,1fr))}}";
    document.head.append(css);
    function open() {
      sync(); save();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "semester"; dialog.setAttribute("aria-labelledby", "semester-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const th = theme(), left = SEM - (day() % SEM);
      const h = el("h2", null, "🎫 " + L("학기 도장판", "Semester Card")); h.id = "semester-title";
      const parts = [h, el("p", "sub", L(`이번 학기 주제: ${th.ic} ${P(th.n)}. 학기 끝까지 ${left}일. 오늘 ${S.today}/${DAY_CAP}점.`, `This semester: ${th.ic} ${P(th.n)}. ${left} days left. Today ${S.today}/${DAY_CAP} pts.`))];
      const cur = S.tier >= TIERS ? 1 : (S.pts - S.tier * PER) / PER, bar = el("div", "bar"), fill = el("i"); fill.style.width = Math.round(cur * 100) + "%"; bar.append(fill);
      parts.push(el("p", null, L(`${S.tier}단계 / ${TIERS}  (${S.pts}점)`, `Tier ${S.tier} / ${TIERS}  (${S.pts} pts)`)), bar);
      const g = el("div", "tiers");
      for (let i = 1; i <= TIERS; i++) { const s = el("span", (i <= S.tier ? "on" : "") + (i % 5 ? "" : " big"), i % 5 ? String(i) : "🏅" + i); s.title = i % 5 ? `+${TIER_XP} XP` : P(th.titles[i / 5 - 1]); g.append(s); }
      parts.push(g, el("p", "sub", L(`단계마다 ${TIER_XP} XP, 5단계마다 칭호. 금색 테두리는 이번 학기 주제라 1.5배예요.`, `${TIER_XP} XP per tier, a title every 5 tiers. Gold outline = this semester's theme, 1.5x points.`)));
      const ul = el("ul");
      for (const [id, k] of Object.entries(KINDS)) {
        const li = el("li", th.fav.includes(id) ? "fav" : "");
        li.append(el("span", null, k.ic + " " + P(k.n)), el("span", null, `${th.fav.includes(id) ? Math.round(k.pts * 1.5) : k.pts}` + L("점", " pts")));
        ul.append(li);
      }
      parts.push(ul);
      if (S.titles.length) parts.push(el("p", "sub", L("받은 칭호: ", "Titles earned: ") + S.titles.map(titleOf).join(", ")));
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0;
    }
    if (K.addButton) K.addButton("semester", "🎫", L("학기 도장판", "Semester card"), () => open());
    try { K.dock?.assign?.("semester", "me"); } catch (e) {}
    K.semester = { open: () => open(), add, sem: semNo, theme: () => theme().id, titles: () => S.titles.map(titleOf), KINDS: Object.keys(KINDS), DEF: KINDS, get state() { sync(); return S; } };
  });
})();
