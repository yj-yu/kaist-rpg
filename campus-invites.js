/* campus-invites.js: 📨 친구의 놀자는 연락. 하루 한 번쯤(9~20시) 우정 1단계 이상 친구가 같이 하자고 연락한다:
   노래방, 빵집, 보문산, 탁구, 네 컷 사진, 보드게임 카페, 영화, 황톳길, 맛집, 천문대, 도자기 공방, 축구, 빙상장, 볼링, 캠핑, 눈썰매, 전골 가운데 그날 할 수 있는 것.
   - 기한(그날 끝, 빵집은 다음 날 아침까지) 안에 그 친구와 그 활동을 하면 우정 +4, XP 30, 고맙다는 말. 못 가도 벌은 없다("다음에 또 가자").
   - 목표판에 한 줄(장소로 안내). 한 번에 초대 하나.
   이벤트 invite {id, kind}, inviteDone {id, kind}
   API: KRPG.invites = {make(id, kind), cur, KINDS, state}  저장 "kaist.invites.v1"  끄기 ?invites=0, 시험 ?invitenow=1(곧바로 하나) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]invites=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.invites.v1", NOW = /[?&]invitenow=1\b/.test(location.search);
  let S = { cur: null, last: -1, done: 0, n: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // kind: [아이콘, 활동 이름, 초대 말, 고맙다는 말, 장소(동네 id 또는 건물 코드)]
  const KINDS = {
    karaoke: ["🎤", ["노래방", "karaoke"], ["오늘 저녁 유성 노래방 콜? 나 목 풀어 놨어", "Yuseong karaoke tonight? My voice is warmed up"], ["어제 노래방 최고였다. 내 탬버린 실력 봤지?", "Karaoke was the best. You saw my tambourine skills, right?"], "yuseong-center"],
    bakery: ["🥐", ["빵집", "the bakery"], ["달빛제과 같이 줄 설래? 혼자 서면 너무 길어", "Want to line up at Dalbit Bakery together? It's too long alone"], ["빵 봉투 들고 걷는 게 이렇게 행복할 일이야?", "Who knew carrying a bag of bread could feel this good?"], "daeheung-eunhaeng-seonhwa"],
    hike: ["⛰️", ["보문산", "Bomunsan"], ["보문산 가자! 정상에서 김밥 먹는 게 내 꿈이야", "Let's climb Bomunsan! Eating gimbap at the top is my dream"], ["다리는 아픈데 기분은 좋아. 또 가자", "My legs hurt but I feel great. Let's go again"], "junggu-south"],
    booth: ["📷", ["네 컷 사진", "the photo booth"], ["둔산 가서 네 컷 찍자. 포즈는 내가 정할게", "Let's do the Dunsan photo booth. I'll pick the poses"], ["사진 잘 나왔다. 프로필 사진 바꿨어", "The photos came out great. Changed my profile pic"], "dunsan-tanbang"],
    dice: ["🎲", ["보드게임 카페", "the board game cafe"], ["월평 보드게임 카페 갈래? 주사위 운 시험해 보자", "Board game cafe in Wolpyeong? Let's test our dice luck"], ["다음 판은 내가 다섯 같음 낸다. 두고 봐", "Next time I'm rolling five of a kind. Just watch"], "wolpyeong-galma"],
    fountain: ["⛲", ["음악분수", "the music fountain"], ["오늘 밤 엑스포 다리 분수쇼 보러 갈래? 8시나 9시에 한대", "Want to see the Expo bridge fountain show tonight? 8 or 9 p.m."], ["분수 마지막에 제일 높이 솟을 때 소름 돋았어", "Got chills when the last jet went highest"], "doryong-sinseong"],
    tashu: ["🚲", ["갑천 야경 타슈", "a night Tashu ride"], ["오늘 밤 타슈 타고 갑천 따라 달리자. 다리 불빛 예뻐", "Night Tashu ride along the Gapcheon tonight? The bridge lights are pretty"], ["밤바람 최고였다. 다리 위에서 찍은 사진 보낼게", "That night breeze was perfect. Sending you the bridge photo"], "kaist"],
    movie: ["🎬", ["영화", "a movie"], ["둔산 영화관 갈래? 팝콘은 내가 살게", "Movie in Dunsan? Popcorn's on me"], ["영화 끝나고 수다 떤 게 영화보다 재밌었어", "Chatting after was even better than the movie"], "dunsan-tanbang"],
    barefoot: ["🦶", ["계족산 황톳길", "the clay trail"], ["주말에 계족산 황톳길 맨발로 걸을래? 발이 시원하대", "Barefoot on the Gyejoksan clay trail this weekend? Supposed to feel great"], ["발바닥이 아직도 개운해. 또 가자", "My soles still feel fresh. Let's go again"], "daedeok-songchon"],
    soccer: ["⚽", ["축구 직관", "a football match"], ["오늘 노은에서 홈경기 한대! 서포터석 가 볼래?", "Home match in Noeun today! Want to try the supporters' end?"], ["응원가 아직도 흥얼거리는 중", "Still humming the chants"], "noeun"],
    farm: ["🥬", ["텃밭", "the garden"], ["네 텃밭 구경 가도 돼? 수확할 때 나도 불러 줘", "Can I see your garden plot? Call me when it's harvest time"], ["흙 만지니까 머리가 맑아졌어", "Touching soil cleared my head"], "junggu-south"],
    arbo: ["🌷", ["수목원", "the arboretum"], ["수목원 꽃 피었대. 사진 찍어 줄게, 가자", "Flowers are out at the arboretum. I'll take your photo, let's go"], ["네가 찍어 준 사진 프로필로 했어", "Made your photo my profile pic"], "dunsan-tanbang"],
    clay: ["🏺", ["도자기 공방", "the pottery studio"], ["가양동 공방에서 물레 돌려 보자. 서로 컵 만들어 주기 어때?", "Let's try the wheel at the Gayang studio. Make each other a cup?"], ["내 컵 좀 기울었는데 매일 쓸 거야", "My cup leans a bit but I'm using it every day"], "yongjeon-gayang"],
    stars: ["🔭", ["천문대", "the observatory"], ["오늘 밤 맑대. 신성동 천문대 가서 망원경 보자", "Clear skies tonight. Let's hit the Sinseong observatory telescopes"], ["어제 본 거 아직도 눈에 선해. 우주 넓다", "Still seeing it when I close my eyes. Space is big"], "doryong-sinseong"],
    taste: ["🍲", ["대전 맛집", "a Daejeon eatery"], ["오늘 대전 맛집 하나 도장 깨러 가자. 배 비워 와", "Let's knock out one Daejeon taste stamp today. Come hungry"], ["거기 또 가고 싶다. 국물 생각난다", "I want to go back. Still thinking about that broth"], "station-market"],
    skate: ["⛸️", ["빙상장", "the ice rink"], ["탄방 빙상장 갈래? 나 넘어지면 꼭 잡아 줘", "Ice rink in Tanbang? Promise you'll catch me if I fall"], ["엉덩이는 아픈데 또 가고 싶어", "My backside hurts, but I want to go again"], "dunsan-tanbang"],
    roots: ["🌳", ["뿌리공원", "Ppuri Park"], ["뿌리공원 갈래? 서로 성씨 비석 누가 먼저 찾나 내기", "Ppuri Park? Race to find each other's surname stones"], ["다음엔 우리 엄마 쪽 성씨도 찾아보자", "Next time let's find my mom's side's name too"], "junggu-south"],
    zoo: ["🦒", ["동물원", "the zoo"], ["보문산 아래 동물원 갈래? 기린 먹이 주는 시간 맞춰서", "Zoo below Bomunsan? Let's time it for giraffe feeding"], ["다음엔 내가 좋아하는 코스로 짜 볼게", "Next time I'll plan the route around what I like"], "junggu-south"],
    climb: ["🧗", ["클라이밍", "climbing"], ["관평 클라이밍장 가자. 베타 알려 줄게", "Climbing gym in Gwanpyeong? I'll give you beta"], ["팔이 아직 후들거려. 다음엔 한 등급 위로", "My arms are still shaking. One grade up next time"], "gwanpyeong-jeonmin"],
    bath: ["♨️", ["목욕탕", "the bathhouse"], ["송촌 목욕탕 가서 등 밀어 줄래? 바나나우유 내가 살게", "Bathhouse in Songchon? Scrub my back and the banana milk's on me"], ["다음엔 사우나 오래 버티기 내기하자", "Next time, sauna endurance contest"], "daedeok-songchon"],
    tea: ["🍵", ["찻집", "the tea house"], ["월평 찻집에서 차 우리는 거 해 볼래? 내가 손님 할게", "Want to try brewing at the Wolpyeong tea house? I'll be your guest"], ["네가 우린 차 또 마시고 싶어", "I want your tea again"], "wolpyeong-galma"],
    lab: ["🔭", ["과학관", "the science museum"], ["도룡 과학관 가자. 헬륨 목소리 해 보고 싶어", "Science museum in Doryong? I want to try the helium voice thing"], ["도장 다 모을 때까지 또 가자", "Let's go back until we get all the stamps"], "doryong-sinseong"],
    bowl: ["🎳", ["볼링", "bowling"], ["용전 볼링장 한 게임 어때? 진 사람이 음료수", "A game at the Yongjeon bowling alley? Loser buys drinks"], ["네 공 휘는 거 어떻게 하는 거야. 다음에 알려 줘", "How do you make the ball curve like that? Teach me next time"], "yongjeon-gayang"],
    peak: ["🏔️", ["산 정상 도장", "a summit stamp"], ["주말 아침에 산 하나 오를래? 리본 색은 네가 외워.", "Climb a mountain this weekend morning? You memorize the ribbon color."], ["정상에서 먹은 김밥이 제일 맛있었어", "The gimbap at the summit was the best"], "daedeok-songchon"],
    sejong: ["🚌", ["세종 당일치기", "a Sejong day trip"], ["오늘 BRT 타고 세종 갈래? 순서는 네가 짜.", "BRT to Sejong today? You plan the route."], ["세종 호수공원 바람 또 맞고 싶다", "I miss the wind at Sejong Lake Park"], "noeun"],
    maple: ["🍁", ["계룡산 단풍", "Gyeryongsan foliage"], ["이번 주말 계룡산 단풍 보러 갈래? 동학사 버스 유성에서 타.", "Gyeryongsan foliage this weekend? We catch the Donghaksa bus in Yuseong."], ["삼불봉에서 본 능선 아직도 눈에 선해", "I can still see that ridge from Sambulbong"], "yuseong-center"],
    magic: ["🃏", ["마술 공연", "Magic show"], ["금요일 밤에 노은역에서 마술 공연하는데 바람잡이 해 줄래?", "Doing a magic show at Noeun Station Friday night. Be my shill?"], ["다음 공연도 맨 앞줄 부탁해", "Front row at the next show too, please"], "noeun"],
    drone: ["🚁", ["드론 사진", "Drone photos"], ["일요일에 갑천 가서 드론 띄울래? 바람은 네가 봐 줘.", "Fly a drone at Gapcheon Sunday? You spot the wind."], ["다음엔 내가 조종해 볼게", "I'll fly it next time"], "doan-gwanjeo"],
    coal: ["🧱", ["연탄 나눔", "Briquette delivery"], ["토요일 아침에 대동 연탄 나눔 갈래? 버려도 되는 옷 입고 와.", "Briquette delivery in Daedong Saturday morning? Wear old clothes."], ["다음 겨울에도 같이 줄 서자", "Let's line up together next winter too"], "station-market"],
    fix: ["🛠️", ["수리 카페", "Repair café"], ["일요일에 관평 수리 카페 같이 갈래? 점검은 내가 도울게.", "Repair café in Gwanpyeong on Sunday? I'll help with the checks."], ["다음 달에도 공구 챙겨 갈게", "I'll bring tools next month too"], "gwanpyeong-jeonmin"],
    swap: ["👕", ["옷 바꿔 입기 장터", "Clothing swap"], ["토요일에 은행동 옷 장터 갈래? 내 옷 좀 골라 줘.", "Clothing swap in Eunhaeng-dong Saturday? Pick something for me."], ["네가 골라 준 옷 잘 입을게", "I'll wear what you picked"], "daeheung-eunhaeng-seonhwa"],
    grill: ["🥓", ["유성 고깃집", "BBQ in Yuseong"], ["금요일 저녁에 유성에서 고기 먹을래? 굽는 건 네가 잘하잖아.", "BBQ in Yuseong Friday night? You're the better griller anyway."], ["다음에도 집게는 너한테 맡길게", "The tongs are yours next time too"], "yuseong-center"],
    bike: ["🚲", ["갑천 자전거길", "the Gapcheon bike path"], ["주말에 타슈 빌려서 갑천 따라 도안까지 달려 볼래?", "Want to rent Tashus this weekend and ride the Gapcheon to Doan?"], ["다음엔 습지에서 더 쉬자", "Longer break at the wetland next time"], "doryong-sinseong"],
    archery: ["🏹", ["활터 국궁", "archery at the range"], ["주말에 활터 가서 국궁 쏴 볼래? 누가 더 맞히나 내기.", "Want to try Korean archery this weekend? Bet on who hits more."], ["다음엔 내가 몰기 한다", "Next time I'm getting all five"], "yongjeon-gayang"],
    stone: ["🪨", ["상소동 돌탑", "stone towers at Sangso"], ["상소동 산림욕장 가서 돌탑 쌓을래? 소원 하나씩 빌자.", "Want to stack stone towers at the Sangso forest? One wish each."], ["우리 탑 아직 서 있을 거야", "Our tower must still be standing"], "station-market"],
    drive: ["🚙", ["나눔카 드라이브", "a car-share drive"], ["너 면허 땄다며? 이번 주말에 나눔카 빌려서 바람 쐬러 가자. 길 안내는 내가 할게.", "You got your license, right? Let's rent a car-share this weekend. I'll navigate."], ["다음엔 내가 표지판 더 잘 볼게", "I'll read the signs better next time"], "kaist"],
    birding: ["🐦", ["갑천 탐조", "birdwatching by the river"], ["내일 아침 일찍 관평천 가서 새 볼래? 쌍안경 하나 있어.", "Birdwatching at Gwanpyeongcheon early tomorrow? I have binoculars."], ["그 새 이름 맞힌 거 아직도 뿌듯해", "Still proud we named that bird"], "gwanpyeong-jeonmin"],
    cupgrid: ["🧁", ["환영회 탁자", "Party tables"], ["내일 오후에 성실관 환영회 탁자 차리기 같이 하자.", "Join me tomorrow afternoon setting tables for the N17 welcome party?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    dicebox: ["⚅", ["숫자판 놀이", "Number box"], ["내일 오후에 중구 경로당 숫자판 놀이 봉사 같이 가자.", "Join me tomorrow afternoon running the number box game at a Jung-gu senior center?"], ["다음엔 한 번에", "First try next time"], "junggu-south"],
    signshift: ["🔠", ["축제 글자판", "Festival sign"], ["내일 오후에 여울관 축제 글자판 알바 같이 하자.", "Join me tomorrow afternoon fixing the W4-1 festival sign?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    botdock: ["🕹️", ["로봇 체험", "Robot demo"], ["내일 오전에 도룡동 과학관 로봇 체험 봉사 같이 가자.", "Join me tomorrow morning running robot demos at the Doryong science museum?"], ["다음엔 한 번에", "First try next time"], "doryong-sinseong"],
    crateclear: ["🧋", ["창고 정리", "Storeroom"], ["내일 오후에 계룡관 창고 정리 알바 같이 하자.", "Join me tomorrow afternoon clearing the E20 storeroom?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    stallplan: ["🍤", ["야시장 매대", "Night market stalls"], ["내일 저녁에 중앙시장 야시장 매대 나누기 봉사 같이 가자.", "Join me tomorrow evening laying out stalls at the central night market?"], ["다음엔 한 번에", "First try next time"], "station-market"],
    lightbox: ["🧿", ["숨은 구슬", "Hidden marbles"], ["내일 오후에 갈릴레이관 과학 부스 알바 같이 하자.", "Join me tomorrow afternoon at the W3 science booth?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    toyturn: ["🎠", ["장난감 도서관", "Toy library"], ["내일 오후에 용전 장난감 도서관 봉사 같이 가자.", "Join me tomorrow afternoon at the Yongjeon toy library?"], ["다음엔 한 번에", "First try next time"], "yongjeon-gayang"],
    pebblepath: ["⚪", ["자갈 정원", "Pebble garden"], ["내일 오전에 아름관 안뜰 자갈 정원 알바 같이 하자.", "Join me tomorrow morning laying the N19 pebble garden?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    petvan: ["🦮", ["입양 행사", "Adoption fair"], ["내일 오후에 둔산 입양 행사 승합차 봉사 같이 가자.", "Join me tomorrow afternoon driving animals to the Dunsan adoption fair?"], ["다음엔 한 번에", "First try next time"], "dunsan-tanbang"],
    targetnum: ["🔟", ["숫자 카드", "Number cards"], ["내일 저녁에 진리관 보드게임 밤 숫자 카드 같이 진행하자.", "Join me tomorrow evening running number cards at the Jinri hall board game night?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    patchquilt: ["🔶", ["조각보", "Patchwork"], ["내일 오전에 송촌 복지관 조각보 교실 같이 가자.", "Join me tomorrow morning at the Songchon patchwork class?"], ["다음엔 한 번에", "First try next time"], "daedeok-songchon"],
    lockcipher: ["🔣", ["사물함 기호 덧셈", "Locker cipher"], ["내일 저녁에 지혜관 사물함 비밀번호 같이 풀자.", "Join me tomorrow evening cracking Jihye hall locker codes?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    spongecube: ["🧽", ["물감 놀이터", "Paint playground"], ["내일 오후에 갈마 물감 놀이터 바닥 같이 닦자.", "Join me tomorrow afternoon cleaning the Galma paint playground?"], ["다음엔 한 번에", "First try next time"], "wolpyeong-galma"],
    mirrorhouse: ["🧛", ["거울방", "Mirror room"], ["내일 저녁에 나눔관 축제 거울방 같이 꾸미자.", "Join me tomorrow evening setting up the Nanum hall festival mirror room?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    horsepath: ["🐴", ["마 길 번호표", "Horse path sheet"], ["내일 오전에 경로당 장기 교실 마 길 번호표 같이 만들자.", "Join me tomorrow morning making horse path sheets for the senior center janggi class?"], ["다음엔 한 번에", "First try next time"], "junggu-south"],
    cableduct: ["🩻", ["케이블 덕트", "Cable ducts"], ["내일 오후에 fMRI 센터 바닥 덕트 같이 깔자.", "Join me tomorrow afternoon laying floor ducts at the fMRI center?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    lanternpost: ["↗️", ["등불 행렬 길", "Lantern route"], ["내일 저녁에 유성 온천거리 등불 길 같이 잇자.", "Join me tomorrow evening linking the lantern route on the Yuseong spa street?"], ["다음엔 한 번에", "First try next time"], "yuseong-center"],
    duesbook: ["🖊️", ["회비 장부", "Dues book"], ["내일 저녁에 신뢰관 회비 장부 같이 맞추자.", "Join me tomorrow evening balancing the Sinroe hall dues book?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    fruitstall: ["🍏", ["과일 좌판", "Fruit stall"], ["내일 오전에 노은 시장 과일 좌판 같이 놓자.", "Join me tomorrow morning setting up fruit stalls at the Noeun market?"], ["다음엔 한 번에", "First try next time"], "noeun"],
    starceiling: ["⭐", ["천장 별 조명", "Ceiling stars"], ["내일 오전에 메타융합관2 천장 별 조명 같이 달자.", "Join me tomorrow morning hanging ceiling stars at Meta hall 2?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    shutterdots: ["🔵", ["셔터 그림", "Shutter art"], ["내일 오후에 중앙시장 셔터 그림 같이 칠하자.", "Join me tomorrow afternoon painting shutter art at the central market?"], ["다음엔 한 번에", "First try next time"], "station-market"],
    coraltank: ["🪸", ["산호 수조", "Coral tanks"], ["내일 오전에 궁리실험관 산호 수조 같이 맞추자.", "Join me tomorrow morning setting the coral tanks at the Gungni lab?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    medalcase: ["🥇", ["메달 봉사", "Medal case"], ["내일 오전에 관평 전민 메달 진열장 같이 정리하자.", "Join me tomorrow morning arranging the medal case in Gwanpyeong Jeonmin?"], ["다음엔 한 번에", "First try next time"], "gwanpyeong-jeonmin"],
    bulbmap: ["🧅", ["구근 지도", "Bulb map"], ["내일 오후에 세종관 화단 구근 지도 같이 그리자.", "Join me tomorrow afternoon mapping bulbs at the Sejong hall bed?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    blocktray: ["🟨", ["블록 봉사", "Block trays"], ["내일 오전에 도안 관저 어린이집 블록 정리 같이 하자.", "Join me tomorrow morning sorting blocks at a Doan Gwanjeo daycare?"], ["다음엔 한 번에", "First try next time"], "doan-gwanjeo"],
    mousemaze: ["🐭", ["생쥐 터널", "Mouse tunnels"], ["내일 오후에 동물센터 생쥐 터널 같이 바꾸자.", "Join me tomorrow afternoon rearranging mouse tunnels at the animal center?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    parkdeck: ["🏞️", ["평상 봉사", "Park platforms"], ["내일 오전에 송촌동 공원 평상 같이 놓자.", "Join me tomorrow morning laying platforms at a Songchon park?"], ["다음엔 한 번에", "First try next time"], "daedeok-songchon"],
    scootercourse: ["🛴", ["킥보드 교실", "Scooter class"], ["내일 오후에 대흥동 킥보드 교실 코스 같이 그리자.", "Join me tomorrow afternoon chalking a scooter course in Daeheung?"], ["다음엔 한 번에", "First try next time"], "daeheung-eunhaeng-seonhwa"],
    gardenrope: ["🏵️", ["울타리 알바", "Fence shift"], ["내일 오후에 교수회관 정원 울타리 같이 치자.", "Join me tomorrow afternoon roping off the faculty club garden?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    playmat: ["🛝", ["놀이터 봉사", "Playground mats"], ["내일 저녁에 갈마동 놀이터 매트 같이 깔자.", "Join me tomorrow evening laying mats at a Galma playground?"], ["다음엔 한 번에", "First try next time"], "wolpyeong-galma"],
    spintile: ["☯️", ["타일 알바", "Tile shift"], ["내일 오후에 디자인센터 대칭 타일 알바 같이 하자.", "Join me tomorrow afternoon coloring tile patterns at the design center?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    fleamat: ["🪆", ["벼룩시장 봉사", "Flea market"], ["내일 오후에 유등천 둔치 벼룩시장 자리 같이 잡자.", "Join me tomorrow afternoon laying out the Yudeungcheon flea market?"], ["다음엔 한 번에", "First try next time"], "junggu-south"],
    soilcreek: ["🏜️", ["지반 모형 알바", "Soil model shift"], ["내일 오후에 지오센트리퓨지 실험동 흙 모형 알바 같이 하자.", "Join me tomorrow afternoon filling soil models at the W16 centrifuge lab?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    lilyripple: ["🐸", ["연못 봉사", "Pond lilies"], ["내일 오전에 가양동 공원 연못 수련 화분 같이 달자.", "Join me tomorrow morning tagging lily pots at the Gayang park pond?"], ["다음엔 한 번에", "First try next time"], "yongjeon-gayang"],
    gutterslant: ["🌧️", ["홈통 알바", "Gutter shift"], ["내일 오후에 에너지환경연구센터 옥상 홈통 알바 같이 하자.", "Join me tomorrow afternoon laying gutters on the N28 roof?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    magnetbox: ["🔴", ["자석 교실 봉사", "Magnet class"], ["내일 오후에 노은 도서관 어린이 자석 교실 같이 가자.", "Join me tomorrow afternoon at the Noeun library kids' magnet class?"], ["다음엔 한 번에", "First try next time"], "noeun"],
    sortnet: ["⏬", ["회로 알바", "Circuit shift"], ["내일 오전에 IT융합 빌딩 정렬 회로 알바 같이 하자.", "Join me tomorrow morning building sorting circuits at N1?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    truckglow: ["🌯", ["야시장 봉사", "Night market"], ["내일 저녁에 관평동 공원 푸드트럭 야시장 자리 잡기 같이 가자.", "Join me tomorrow evening placing trucks at the Gwanpyeong night market?"], ["다음엔 한 번에", "First try next time"], "gwanpyeong-jeonmin"],
    bitmend: ["📠", ["모뎀 알바", "Modem shift"], ["내일 오전에 정보전자공학동 모뎀 시험 알바 같이 하자.", "Join me tomorrow morning for the E3 modem test shift?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    fieldditch: ["🥒", ["물길 봉사", "Allotment ditches"], ["내일 아침에 유성천 주말농장 물길 같이 파러 가자.", "Join me tomorrow morning digging ditches at the Yuseongcheon allotments?"], ["다음엔 한 번에", "First try next time"], "yuseong-center"],
    gearbox: ["🏎️", ["감속기 알바", "Gearbox shift"], ["내일 오후에 자동차 실험동 감속기 조립 같이 하자.", "Help me assemble gearboxes at the automotive lab tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    bloomplot: ["🪻", ["꽃밭 봉사", "Flower beds"], ["내일 오후에 송촌 단지 꽃밭 모종 심기 같이 가자.", "Join me tomorrow afternoon planting flower beds in Songchon?"], ["다음엔 한 번에", "First try next time"], "daedeok-songchon"],
    roomroster: ["🏡", ["명단 정리 알바", "Roster shift"], ["내일 저녁에 교직원 숙소 택배 명단 같이 맞혀 보자.", "Help me solve the staff housing parcel roster tomorrow evening?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    stickmath: ["➕", ["막대 셈 봉사", "Stick math"], ["내일 오후에 대흥동 어린이 도서관 수학 놀이 봉사 같이 가자.", "Join me tomorrow afternoon for math play at the Daeheung children's library?"], ["다음엔 아이들보다 먼저", "Beat the kids next time"], "daeheung-eunhaeng-seonhwa"],
    feedcart: ["🐁", ["사료 보급 알바", "Feed shift"], ["내일 오전에 동물센터 사료 수레 같이 밀자.", "Help me push the animal center feed cart tomorrow morning?"], ["다음엔 지름길로", "Shortcut next time"], "kaist"],
    mobilehang: ["🐋", ["모빌 봉사", "Mobile volunteering"], ["내일 오전에 관저 나눔터 아기 모빌 만들기 같이 가자.", "Join me tomorrow morning making baby mobiles in Gwanjeo?"], ["다음엔 한 번에 수평", "Level on the first try next time"], "doan-gwanjeo"],
    truthcard: ["😇", ["층 모임 게임", "Floor game night"], ["내일 밤 희망관 층 모임 진실 카드 게임 같이 하자. 내가 진행이야.", "Come to the W4-4 floor game night tomorrow? I'm hosting the truth card game."], ["다음엔 안 속기", "Not fooled next time"], "kaist"],
    puckslide: ["🏒", ["하키 교실 봉사", "Hockey class"], ["내일 오후에 관평 빙상장 어린이 하키 교실 도우미 같이 가자.", "Join me tomorrow afternoon helping at the kids' hockey class in Gwanpyeong?"], ["다음엔 덜 미끄러지기", "Less slipping next time"], "gwanpyeong-jeonmin"],
    dominobox: ["🎴", ["대여함 정리 알바", "Locker shift"], ["내일 밤에 나눔관 보드게임 대여함 정리 같이 하자.", "Join me tomorrow night sorting the W7 board game locker?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    wafflebite: ["🧇", ["와플 놀이 봉사", "Waffle game"], ["내일 오후에 노은 나눔터에서 꼬마랑 와플 놀이 봉사 같이 가자.", "Join me tomorrow afternoon for the waffle game with the kids in Noeun?"], ["다음엔 안 매운 쪽", "Not the spicy side next time"], "noeun"],
    untangle: ["🕸️", ["케이블 알바", "Cable shift"], ["내일 오후에 소망관 통신실 케이블 정리 같이 하자.", "Join me tomorrow afternoon untangling cables in the N16 network room?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    spinshelf: ["🍑", ["장터 진열 봉사", "Market display"], ["내일 오전에 중앙시장 나눔 장터 진열 봉사 같이 가자.", "Join me tomorrow morning setting up the Central Market sharing stall?"], ["다음엔 덜 돌리기", "Fewer turns next time"], "station-market"],
    ringlock: ["➰", ["사물함 알바", "Locker shift"], ["내일 오후에 다솜관 분실물 사물함 고리 자물쇠 풀러 같이 가자.", "Join me tomorrow afternoon opening the W4-3 lost-and-found ring locks?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    mealrun: ["⏲️", ["도시락 배달 봉사", "Meal delivery"], ["내일 점심에 둔산 복지관 도시락 배달 봉사 같이 가자.", "Join me tomorrow at lunch delivering meals from the Dunsan welfare center?"], ["다음엔 하나도 안 식게", "Nothing cold next time"], "dunsan-tanbang"],
    potbot: ["🌼", ["화단 로봇 알바", "Garden robot shift"], ["내일 오전에 나들관 화단 로봇 길 짜기 알바 같이 가자.", "Join me tomorrow morning routing the W4-2 garden robot?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    tteokends: ["🥮", ["경로당 봉사", "Senior center"], ["내일 오후에 송촌 경로당 말벗 봉사 같이 가자.", "Join me tomorrow afternoon visiting the Songchon senior center?"], ["다음엔 할머니 이기기", "Beat Grandma next time"], "daedeok-songchon"],
    heavyswap: ["💪", ["보관실 알바", "Storage shift"], ["내일 오후에 신뢰관 짐 보관실 정리 알바 같이 가자.", "Join me tomorrow afternoon sorting the N20 storage room?"], ["다음엔 허리 덜 쓰기", "Easier on the back next time"], "kaist"],
    snowlink: ["🛣️", ["골목 샛길 봉사", "Alley shortcuts"], ["내일 오전에 유성 주민센터 골목 눈길 샛길 봉사 같이 가자.", "Join me tomorrow morning planning snowy alley shortcuts in Yuseong?"], ["다음엔 샛길 하나 덜", "One fewer shortcut next time"], "yuseong-center"],
    sampletray: ["🥼", ["시료 라벨 알바", "Sample labeling"], ["내일 오후에 기초과학연구원 시료 트레이 라벨 알바 같이 가자.", "Join me tomorrow afternoon labeling sample trays at E22?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    bookstack: ["📙", ["도서관 봉사", "Library volunteering"], ["내일 오전에 갈마 작은도서관 책 수레 정리 봉사 같이 가자.", "Join me tomorrow morning sorting book carts at the Galma library?"], ["다음엔 덜 옮기기", "Fewer moves next time"], "wolpyeong-galma"],
    piecut: ["🥧", ["파이 나누기 알바", "Pie cutting shift"], ["내일 오후에 아름관 생일 파티 파이 나누기 알바 같이 가자.", "Join me tomorrow afternoon cutting pies at the N19 birthday party?"], ["다음엔 단번에", "First try next time"], "kaist"],
    darkexit: ["🪫", ["정전 대피 봉사", "Blackout evacuation"], ["내일 밤에 원도심 근대 건물 야간 개방 대피 안내 봉사 같이 가자.", "Join me tomorrow night guiding the evacuation drill at the downtown heritage night opening?"], ["다음엔 배터리 남기기", "Battery to spare next time"], "daeheung-eunhaeng-seonhwa"],
    dormleague: ["🥅", ["리그 일정 알바", "League scheduling"], ["내일 저녁에 사랑관 풋살 리그 일정 짜는 알바 같이 가자.", "Join me tomorrow evening scheduling the N14 futsal league?"], ["다음엔 밤 하나 덜", "One night fewer next time"], "kaist"],
    lightstrand: ["🎇", ["전구 봉사", "Light stringing"], ["내일 저녁에 도안 호수공원 전구 줄 봉사 같이 가자.", "Join me tomorrow evening stringing lights at Doan Lake Park?"], ["다음엔 단번에", "First try next time"], "doan-gwanjeo"],
    carpettile: ["🟧", ["카펫 깔기 알바", "Carpet tiling shift"], ["내일 오전에 메타융합관 라운지 카펫 깔기 알바 같이 가자.", "Join me tomorrow morning laying carpet in the W13 lounge?"], ["다음엔 단번에", "First try next time"], "kaist"],
    shuntyard: ["🚃", ["철도 체험 봉사", "Railway open day"], ["내일 오후에 대전조차장 철도 체험의 날 봉사 같이 가자.", "Join me tomorrow afternoon at the Daejeon rail yard open day?"], ["다음엔 단번에", "First try next time"], "daedeok-songchon"],
    eqbalance: ["⚛️", ["화학 채점 알바", "Chem grading shift"], ["내일 오후에 자연과학동 화학 예습지 알바 같이 가자.", "Join me tomorrow afternoon for the chem prelab shift in E6?"], ["다음엔 단번에", "First try next time"], "kaist"],
    debatesplit: ["🆚", ["토론 대회 봉사", "Debate volunteering"], ["내일 오후에 엑스포 과학공원 토론 대회 봉사 같이 가자.", "Join me tomorrow afternoon at the Expo Science Park debate?"], ["다음엔 단번에", "First try next time"], "doryong-sinseong"],
    stagecheck: ["🔊", ["음향 점검 알바", "Sound check shift"], ["내일 오후에 노천극장 버스킹 음향 점검 알바 같이 가자.", "Join me tomorrow afternoon for sound checks at the outdoor theater?"], ["다음엔 단번에", "First try next time"], "kaist"],
    wintercamp: ["🏫", ["아동센터 봉사", "Kids' center volunteering"], ["내일 오후에 노은 지역아동센터 겨울 교실 봉사 같이 가자.", "Join me tomorrow afternoon at the Noeun kids' center to plan winter classes?"], ["다음엔 단번에", "First try next time"], "noeun"],
    wirebond: ["〰️", ["금선 본딩 알바", "Wire bonding shift"], ["내일 오전에 나노종합기술원 금선 본딩 알바 같이 가자.", "Join me tomorrow morning for the NanoFab wire bonding shift?"], ["다음엔 단번에", "First try next time"], "kaist"],
    fairbooths: ["🛖", ["나눔 장터 봉사", "Charity fair volunteering"], ["내일 오전에 중앙시장 나눔 장터 준비 봉사 같이 가자.", "Join me tomorrow morning to plan the Central Market charity fair?"], ["다음엔 단번에", "First try next time"], "station-market"],
    deadlock: ["⛓️", ["실습 조교 알바", "Lab TA shift"], ["내일 오후에 운영체제 실습 서버 교착 푸는 알바 같이 가자.", "Join me tomorrow afternoon to unfreeze the OS lab server?"], ["다음엔 단번에", "First try next time"], "kaist"],
    thermoroom: ["🌡️", ["경로당 봉사", "Senior center volunteering"], ["내일 오전에 가양동 경로당 난방 기록 봉사 같이 가자.", "Join me tomorrow morning at the Gayang senior center to fix their heating logs?"], ["다음엔 단번에", "First try next time"], "yongjeon-gayang"],
    raillight: ["🎑", ["전시 조명 알바", "Exhibit lighting shift"], ["내일 오후에 산업디자인학과 졸업 전시 조명 알바 같이 하자.", "Do the design grad show lighting shift with me tomorrow afternoon?"], ["다음엔 레일 최소로", "Fewest rails next time"], "kaist"],
    firelane: ["🚒", ["의용소방대 봉사", "Fire brigade volunteering"], ["내일 오후에 보문산 의용소방대 훈련 봉사 같이 가자.", "Join the Bomunsan fire brigade drill with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "junggu-south"],
    jointstage: ["🫂", ["합동 무대 알바", "Joint stage shift"], ["내일 저녁에 태울관 합동 무대 팀 짜기 알바 같이 하자.", "Do the Taeul Hall joint stage shift with me tomorrow evening?"], ["다음엔 더 큰 팀", "Bigger team next time"], "kaist"],
    trailsplit: ["🚮", ["관평천 정화 봉사", "Stream cleanup"], ["내일 오전에 관평천 둘레길 정화 봉사 같이 가자.", "Help clean up the Gwanpyeong stream trail with me tomorrow morning?"], ["다음엔 같이 끝내기", "Finish together next time"], "gwanpyeong-jeonmin"],
    lockerspot: ["📫", ["택배 보관함 알바", "Parcel locker shift"], ["내일 저녁에 갈릴레이관 택배 보관함 알바 같이 하자.", "Do the Galilei Hall parcel locker shift with me tomorrow evening?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    seatledger: ["🎦", ["소극장 장부 봉사", "Theater ledger volunteering"], ["내일 오후에 대흥동 소극장 장부 봉사 같이 가자.", "Help restore a theater ledger in Daeheung-dong with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "daeheung-eunhaeng-seonhwa"],
    kmapcover: ["🟪", ["논리 회로 실습 조교 알바", "Logic lab TA shift"], ["내일 오전에 미래융합소자동 논리 회로 실습 조교 알바 같이 하자.", "Do the logic lab TA shift with me tomorrow morning?"], ["다음엔 게이트 최소로", "Fewest gates next time"], "kaist"],
    plotsplit: ["🫛", ["텃밭 나누기 봉사", "Garden plot volunteering"], ["내일 오후에 탄방동 주민 텃밭 나누기 봉사 같이 가자.", "Help divide the Tanbang community garden with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "dunsan-tanbang"],
    readmerge: ["🔗", ["유전체 실습 조교 알바", "Genomics lab TA shift"], ["내일 오후에 양분순빌딩 유전체 실습 조교 알바 같이 하자.", "Do the genomics lab TA shift with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    cartsplit: ["🛞", ["장터 배달 봉사", "Market delivery volunteering"], ["내일 오전에 유성 장터 장바구니 배달 봉사 같이 가자.", "Help cart seniors' shopping at the Yuseong market with me tomorrow morning?"], ["다음엔 같이 도착", "Back together next time"], "yuseong-center"],
    markerpanel: ["🧷", ["미생물 실습 조교 알바", "Microbiology lab TA shift"], ["내일 오전에 생명과학과 미생물 실습 조교 알바 같이 하자.", "Do the microbiology lab TA shift with me tomorrow morning?"], ["다음엔 시약 최소로", "Fewest reagents next time"], "kaist"],
    ineqgrid: ["🔺", ["과학관 퍼즐 봉사", "Science museum puzzles"], ["내일 오후에 도룡 과학관 부등호 퍼즐 봉사 같이 가자.", "Help kids with puzzles at the Doryong science museum tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "doryong-sinseong"],
    shipplan: ["🚛", ["물류 실습 조교 알바", "Logistics lab TA shift"], ["내일 오후에 산업및시스템공학과 실습 조교 알바 같이 하자.", "Do the logistics lab TA shift with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    passplan: ["🎫", ["교통 상담 봉사", "Transit desk volunteering"], ["내일 오후에 노은역 교통 상담 봉사 같이 가자.", "Help at the Noeun Station transit desk with me tomorrow afternoon?"], ["다음엔 최저가로", "Cheapest next time"], "noeun"],
    numbershade: ["⬛", ["퍼즐 엽서 검수 알바", "Puzzle postcard checking"], ["내일 오후에 기초과학동 퍼즐 엽서 검수 알바 같이 하자.", "Test-solve puzzle postcards at the Basic Science building with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    stallmap: ["⛱️", ["천막 지도 봉사", "Tent map volunteering"], ["내일 오전에 유성 장터 천막 지도 봉사 같이 가자.", "Help redraw the Yuseong market tent map with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "yuseong-center"],
    labmove: ["🧲", ["연구실 장비 배치 알바", "Lab layout shift"], ["내일 오전에 유레카관 장비 배치 알바 같이 하자.", "Do the lab layout shift at Eureka Hall with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    expovan: ["🚐", ["엑스포 셔틀 배차 알바", "Expo shuttle dispatch shift"], ["내일 아침에 도룡 엑스포 셔틀 배차 알바 같이 하자.", "Do the Expo shuttle dispatch shift with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "doryong-sinseong"],
    dumplingrun: ["🥟", ["기말 야식 나눔 알바", "Finals snack run shift"], ["내일 밤에 세종관 야식 나눔 알바 같이 하자.", "Do the Sejong Hall snack run with me tomorrow night?"], ["다음엔 불평 0", "Zero complaints next time"], "kaist"],
    blocktown: ["🏗️", ["블록 도시 봉사", "Block town volunteering"], ["내일 오후에 노은 작은도서관 블록 놀이 봉사 같이 가자.", "Help with kids' block play at the Noeun little library tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "noeun"],
    droptest: ["🔩", ["시편 낙하 시험 알바", "Specimen drop test shift"], ["내일 오전에 응용공학동 낙하 시험 알바 같이 하자.", "Do the drop test shift at W1 with me tomorrow morning?"], ["다음엔 예산 안에", "On budget next time"], "kaist"],
    gardenhose: ["🚿", ["텃밭 호스 봉사", "Garden hose volunteering"], ["내일 오후에 관평 전민 텃밭 호스 봉사 같이 가자.", "Lay garden hose at Gwanpyeong-Jeonmin with me tomorrow afternoon?"], ["다음엔 최소로", "Minimum next time"], "gwanpyeong-jeonmin"],
    gpupack: ["🖥️", ["GPU 서버 배치 알바", "GPU server packing shift"], ["내일 오전에 KI빌딩 서버 배치 알바 같이 하자.", "Do the GPU packing shift at the KI Building with me tomorrow morning?"], ["다음엔 빈틈 없이", "No gaps next time"], "kaist"],
    pegjump: ["🔘", ["바둑알 놀이 봉사", "Peg game volunteering"], ["내일 오전에 월평 갈마 경로당 바둑알 놀이 봉사 같이 가자.", "Come play the peg game at the Wolpyeong-Galma seniors' center tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "wolpyeong-galma"],
    rnafold: ["🎗️", ["RNA 접힘 알바", "RNA folding shift"], ["내일 오전에 정문술빌딩 RNA 접힘 알바 같이 하자.", "Do the RNA folding shift at E16 with me tomorrow morning?"], ["다음엔 최대로", "Max next time"], "kaist"],
    sandbag: ["🛡️", ["모래주머니 봉사", "Sandbag volunteering"], ["내일 오전에 도안 갑천 모래주머니 봉사 같이 하자.", "Stack sandbags at Doan Gapcheon with me tomorrow morning?"], ["다음엔 최소로", "Minimum next time"], "doan-gwanjeo"],
    taassign: ["🗃️", ["조교 배정 알바", "TA assignment shift"], ["내일 오후에 산업경영학동 조교 배정 알바 같이 하자.", "Do the TA assignment shift at E2 with me tomorrow afternoon?"], ["다음엔 최소로", "Minimum next time"], "kaist"],
    carevisit: ["🫓", ["안부 방문 봉사", "Check-in visit volunteering"], ["내일 오전에 송촌 어르신 안부 방문 길 같이 짜자.", "Plan Songchon senior check-ins with me tomorrow morning?"], ["다음엔 최단으로", "Shortest next time"], "daedeok-songchon"],
    dicing: ["💠", ["웨이퍼 다이싱 알바", "Wafer dicing shift"], ["내일 오후에 LG세미콘홀 다이싱 알바 같이 하자.", "Do the wafer dicing shift at N24 with me tomorrow afternoon?"], ["다음엔 최소로", "Fewest next time"], "kaist"],
    guardpost: ["🧑‍✈️", ["안심 귀갓길 봉사", "Safe-walk volunteering"], ["내일 저녁에 중구 남쪽 안심 귀갓길 지킴이 자리 같이 정하자.", "Place safe-walk guards in south Jung-gu with me tomorrow evening?"], ["다음엔 최소로", "Fewest next time"], "junggu-south"],
    bindery: ["📚", ["합본 제본 알바", "Binding shift"], ["내일 오후에 교양분관 합본 제본 알바 같이 하자.", "Do the binding shift at the library with me tomorrow afternoon?"], ["다음엔 최소로", "Cheapest next time"], "kaist"],
    muralwalk: ["🖼️", ["벽화 골목 봉사", "Mural walk volunteering"], ["내일 오후에 가양동 벽화 골목 지도 같이 만들자.", "Make the Gayang mural walk map with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "yongjeon-gayang"],
    downlink: ["🛰️", ["교신 복구 알바", "Downlink shift"], ["내일 오전에 인공위성연구센터 교신 복구 알바 같이 하자.", "Do the satellite downlink shift at E13 with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    choirphoto: ["🎶", ["합창단 사진 봉사", "Choir photo volunteering"], ["내일 오후에 도룡동 합창단 단체 사진 줄 같이 세우자.", "Help me line up the Doryong choir for their photo tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "doryong-sinseong"],
    seqalign: ["🧬", ["서열 정렬 알바", "Gene alignment shift"], ["내일 오후에 의과학연구센터 서열 정렬 알바 같이 하자.", "Do the gene alignment shift at E7 with me tomorrow afternoon?"], ["다음엔 최고점", "Top score next time"], "kaist"],
    stamproute: ["👣", ["스탬프 투어 봉사", "Stamp tour volunteering"], ["내일 오후에 관평동 축제 스탬프 투어 길 같이 짜자.", "Plan the Gwanpyeong festival stamp tour with me tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "gwanpyeong-jeonmin"],
    proctorseat: ["👁️", ["시험 감독 자리 배치", "Proctor seating"], ["내일 저녁에 창의학습관 감독 자리 배치 알바 같이 하자.", "Help place exam proctors at E11 with me tomorrow evening?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    buscharge: ["🚎", ["마을버스 충전 계획", "E-shuttle charging plan"], ["내일 새벽에 둔산 마을버스 충전 계획 알바 같이 하자.", "Plan e-shuttle charging in Dunsan with me tomorrow at dawn?"], ["다음엔 최저로", "Lowest cost next time"], "dunsan-tanbang"],
    dueboard: ["📥", ["외주 접수 알바", "Startup job intake"], ["내일 오전에 동문창업관 외주 접수 알바 같이 하자.", "Help sort startup job requests at N22 with me tomorrow morning?"], ["다음엔 꽉 채우기", "Fill the week next time"], "kaist"],
    stepbridge: ["🌉", ["습지 데크 봉사", "Wetland deck volunteering"], ["내일 오전에 도안 호수공원 습지 데크 봉사 같이 하자.", "Lay wetland decks at Doan lake park with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "doan-gwanjeo"],
    bitgrid: ["🎛️", ["메모리 시험 패턴 알바", "Memory pattern shift"], ["내일 오전에 N26 메모리 시험 패턴 알바 같이 하자.", "Do the N26 memory pattern shift with me tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "kaist"],
    outingguide: ["🦯", ["어르신 나들이 길동무", "Seniors' outing guide"], ["내일 오전에 대전역 경로당 나들이 길동무 봉사 같이 하자.", "Guide seniors on an outing near Daejeon Station with me tomorrow morning?"], ["다음엔 더 빠르게", "Faster next time"], "station-market"],
    doublepark: ["🅿️", ["이중 주차 빼기 알바", "Double parking shift"], ["내일 아침에 교직원회관 주차 알바 같이 하자.", "Do the faculty club parking shift with me tomorrow morning?"], ["다음엔 더 적게", "Fewer moves next time"], "kaist"],
    alleylamp: ["🏮", ["골목 정원등 봉사", "Alley lamps"], ["내일 저녁에 갈마동 골목 정원등 달기 봉사 같이 하자.", "Hang alley lamps in Galma with me tomorrow evening?"], ["다음엔 한 번에", "First try next time"], "wolpyeong-galma"],
    inkflood: ["🎏", ["마블링 체험 조교", "Marbling workshop TA"], ["내일 오전에 산디동 마블링 체험 조교 같이 하자.", "Be a marbling workshop TA with me tomorrow morning?"], ["다음엔 물감 아끼기", "Save paint next time"], "kaist"],
    peermatch: ["🪢", ["멘토링 짝짓기 봉사", "Mentoring match"], ["내일 오후에 중구 청소년 문화의집 멘토링 짝짓기 봉사 같이 하자.", "Help match mentors at the Jung-gu youth center tomorrow afternoon?"], ["다음엔 한 번에", "First try next time"], "junggu-south"],
    toolbench: ["🧰", ["실습동 공구실 알바", "Machine shop tool desk"], ["내일 오후에 실습동 공구실 알바 같이 하자.", "Work the machine shop tool desk with me tomorrow afternoon?"], ["다음엔 덜 걷기", "Fewer trips next time"], "kaist"],
    ferrycross: ["🚣", ["대청호 나룻배 봉사", "Lake ferry volunteering"], ["내일 오후에 대청호 나루 체험장 나룻배 봉사 같이 하자.", "Row the ferry at Daecheong Lake with me tomorrow afternoon?"], ["다음엔 더 적게", "Fewer trips next time"], "yongjeon-gayang"],
    fibernet: ["🧵", ["광케이블 잇기", "Fiber network"], ["내일 오전에 중앙기계실 광케이블 도면 같이 돕자.", "Help with the fiber plans at the central plant tomorrow morning?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    mathkids: ["➗", ["아동센터 수학 놀이", "Kids' math play"], ["내일 오후에 관평동 아동센터 수학 놀이 봉사 같이 하자.", "Volunteer at the Gwanpyeong kids' math play tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "gwanpyeong-jeonmin"],
    courseplan: ["📑", ["수강 계획 상담", "Course planning"], ["내일 오후에 행정분관 학사 상담 도우미 같이 하자.", "Help at the N2 advising desk with me tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    flyerroute: ["🗞️", ["중앙시장 전단지", "Market flyers"], ["내일 오후에 중앙시장 전단지 알바 같이 하자.", "Hand out flyers at Central Market with me tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "station-market"],
    roombook: ["🛎️", ["세미나실 예약표", "Seminar room schedule"], ["내일 오전에 N4 세미나실 예약표 같이 짜자.", "Help build the N4 room schedule tomorrow morning?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    saltsort: ["🛁", ["입욕 소금 공방", "Bath salt workshop"], ["내일 오후에 유성 입욕 소금 공방 알바 같이 하자.", "Join the Yuseong bath salt workshop job tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "yuseong-center"],
    huffzip: ["🗜️", ["압축 챌린지", "Compression challenge"], ["내일 밤에 새늘동 코딩 동아리 압축 챌린지 같이 나가자.", "Enter the coding club compression challenge with me tomorrow night?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    tentplot: ["⛺", ["캠핑장 텐트 배정", "Campsite tent plots"], ["내일 오전에 갑천 캠핑장 텐트 배정 알바 같이 하자.", "Join the Gapcheon campsite job tomorrow morning?"], ["다음엔 한 번에", "First try next time"], "doan-gwanjeo"],
    sweeproute: ["🚜", ["새벽 길 청소", "Dawn sweep"], ["내일 새벽 여섯 시에 시설팀 청소차 같이 타자. 커피는 내가.", "Ride the facilities sweeper with me at six tomorrow? Coffee's on me."], ["다음엔 가장 짧게", "Shortest route next time"], "kaist"],
    boxpush: ["🗄️", ["이삿짐 창고", "Moving warehouse"], ["내일 오후에 둔산동 이삿짐 창고 알바 같이 하자.", "Join the Dunsan moving warehouse job tomorrow afternoon?"], ["다음엔 별 둘", "Two stars next time"], "dunsan-tanbang"],
    bazaarchange: ["🪙", ["나눔 바자회 거스름", "Charity bazaar change"], ["내일 점심에 인터내셔널센터 나눔 바자회 봉사 같이 하자.", "Volunteer at the International Center bazaar tomorrow at lunch?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    slidetoy: ["🪀", ["장난감 수리점 퍼즐", "Toy shop puzzles"], ["토요일 오후에 월평동 장난감 수리점 퍼즐 정리 같이 하자.", "Reset puzzles at the Wolpyeong toy shop Saturday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "wolpyeong-galma"],
    pourlab: ["🧴", ["화학과 용액 준비", "Chemistry solution prep"], ["내일 오전에 화학과 조교실 용액 준비 같이 하자.", "Help with chemistry solution prep tomorrow morning?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    lightsout: ["🟡", ["과학관 체험 부스", "Science museum booth"], ["일요일 오후에 과학관 체험 부스 봉사 같이 하자.", "Volunteer at the science booth Sunday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "doryong-sinseong"],
    dotsbox: ["🔳", ["휴게실 땅따먹기", "Lounge dots and boxes"], ["내일 밤에 휴게실에서 땅따먹기 한 판 하자. 볼펜은 내가 챙길게.", "Dots and boxes in the lounge tomorrow night? I'll bring the pen."], ["다음 판도 하자", "Rematch soon"], "kaist"],
    washrun: ["🫧", ["빨래방 대행", "Laundromat run"], ["일요일 아침에 가양동 빨래방 대행 알바 같이 하자.", "Laundromat run in Gayang Sunday morning?"], ["다음엔 별 둘", "Two stars next time"], "yongjeon-gayang"],
    rampmap: ["♿", ["무장애 길 지도", "Barrier-free map"], ["토요일 오후에 산성동 무장애 길 지도 봉사 같이 하자.", "Barrier-free mapping in Sanseong Saturday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "junggu-south"],
    shelfsort: ["📗", ["도서관 서가 정리", "Library shelving"], ["일요일 아침에 노은 도서관 서가 정리 봉사 같이 하자.", "Shelving volunteer at the Noeun library Sunday morning?"], ["다음엔 별 둘", "Two stars next time"], "noeun"],
    oldsafe: ["🔒", ["철물점 옛 금고", "The old safe"], ["토요일 오전에 중앙시장 철물점 할머니 금고 같이 열러 가자.", "Help crack the old safe at the market hardware store Saturday morning?"], ["다음엔 여섯 번 안에", "Within six tries next time"], "station-market"],
    sangaji: ["🀄", ["경로당 산가지 놀이", "Sangaji at the seniors' center"], ["목요일 오후에 전민동 경로당 할아버지한테 산가지 배우러 가자.", "Learn sangaji from the grandpa at the Jeonmin seniors' center Thursday afternoon?"], ["다음엔 세 판 다", "All three next time"], "gwanpyeong-jeonmin"],
    centerslots: ["🏢", ["주민센터 동아리 요일", "Community center clubs"], ["월요일 오후에 신성동 주민센터 요일표 짜는 거 같이 하자.", "Plan club nights at the Sinseong community center Monday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "doryong-sinseong"],
    boxnet: ["✂️", ["상자 전개도 검수", "Box net check"], ["목요일 오후에 디자인센터 상자 전개도 검수 같이 하자.", "Check box nets at the Design Center Thursday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    kidshuttle: ["🚸", ["학원 차 동승", "Academy van escort"], ["수요일 오후에 도안 학원 차 동승 알바 같이 하자.", "Ride the Doan academy van as escorts Wednesday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "doan-gwanjeo"],
    banquet: ["🗒️", ["연회장 큐시트", "Banquet cue sheet"], ["금요일 오후에 교수회관 행사 순서 짜는 거 같이 하자.", "Plan an event order at the Faculty Club Friday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    wifiplan: ["📶", ["와이파이 자리 잡기", "Wi-Fi planning"], ["화요일 오후에 메타융합관2 새 층 와이파이 자리 같이 잡자.", "Plan Wi-Fi for the new floor of Meta-Convergence Hall 2 on Tuesday afternoon?"], ["다음엔 별 둘", "Two stars next time"], "kaist"],
    truckload: ["🚚", ["택배 상차", "Parcel loading"], ["금요일 밤에 용전 물류센터 상차 알바 같이 하자. 둘이면 덜 힘들어.", "Parcel loading at the Yongjeon depot Friday night? Easier with two."], ["다음엔 별 둘", "Two stars next time"], "yongjeon-gayang"],
    hangshow: ["🪝", ["미술관 그림 걸기", "Gallery hanging"], ["월요일 미술관 쉬는 날 그림 거는 알바 같이 하자. 둔산이야.", "Hang paintings at the Dunsan museum on Monday, its closed day?"], ["다음엔 별 둘", "Two stars next time"], "dunsan-tanbang"],
    pcrprimer: ["🧫", ["PCR 프라이머 고르기", "PCR primer picking"], ["목요일 오전에 바이오및뇌공학과 PCR 실험 보조 같이 하자.", "PCR lab help in bio and brain engineering Thursday morning?"], ["다음엔 별 넷", "Four stars next time"], "kaist"],
    foodbank: ["🥫", ["푸드뱅크 꾸러미 나누기", "Food bank packing"], ["수요일 오전에 노은 푸드뱅크 봉사 같이 가자.", "Food bank volunteering in Noeun Wednesday morning?"], ["다음엔 최고 점수로", "Best split next time"], "noeun"],
    logicgate: ["🔀", ["논리 회로 실습", "Logic circuit lab"], ["월요일 오후에 정보전자공학동 논리 회로 실습 도우미 같이 하자.", "Logic circuit lab helper Monday afternoon?"], ["다음엔 별 셋", "Three stars next time"], "kaist"],
    robotarm: ["🦾", ["로봇 팔 실습 조교", "Robot arm lab assistant"], ["금요일 오후에 기계공학과 로봇 팔 실습 조교 같이 하자.", "Robot arm lab assistant gig Friday afternoon?"], ["다음엔 최소 수로", "Fewest moves next time"], "kaist"],
    quakefind: ["🌋", ["지진 진앙 찾기", "Find the epicenter"], ["화요일 오후에 관평 연구단지 지진 관측소 시민 교실 같이 가자. 진앙 찾는 거래.", "Seismic station class in Gwanpyeong Tuesday afternoon? We find epicenters."], ["다음엔 별 넷", "Four stars next time"], "gwanpyeong-jeonmin"],
    rankvote: ["🗂️", ["순위 투표 개표", "Ranked-vote count"], ["목요일 저녁에 학생회관 개표 도우미 같이 하자. 순위 투표래.", "Help count a ranked vote at the student center Thursday evening?"], ["다음엔 실수 없이", "No mistakes next time"], "kaist"],
    streambugs: ["🪲", ["대전천 물속 생물 조사", "Daejeoncheon stream survey"], ["토요일 아침에 대전천 물속 생물 조사 봉사 같이 가자. 뜰채로 뜨는 거래.", "Stream survey on Daejeoncheon Saturday morning? We get to use nets."], ["다음엔 별 셋", "Three stars next time"], "station-market"],
    ciphernight: ["🏴", ["보안 동아리 암호 입문 밤", "Security club cipher night"], ["수요일 저녁에 IT융합빌딩 암호 입문 밤 같이 가자. 플래그 찾는 거래.", "Cipher night at the ITC building Wednesday evening? We hunt flags."], ["다음엔 세 문제 다 한 번에", "All three first try next time"], "kaist"],
    thinning: ["🌲", ["보문산 숲 가꾸기 조사", "Bomunsan forest survey"], ["일요일 오후에 보문산 숲 가꾸기 조사 봉사 같이 가자. 나무에 끈 다는 거래.", "Forest survey volunteering on Bomunsan Sunday afternoon? We tie ribbons on trees."], ["다음엔 별 넷", "Four stars next time"], "junggu-south"],
    counterbal: ["🧠", ["fMRI 실험 순서 짜기", "fMRI order design"], ["금요일 오전에 fMRI 센터 순서표 짜기 같이 하자. 퍼즐 같대.", "Order-table job at the fMRI center Friday morning? Supposedly it's like a puzzle."], ["다음엔 별 넷", "Four stars next time"], "kaist"],
    pvarray: ["☀️", ["옥상 태양광 배선", "Rooftop solar wiring"], ["토요일 오전에 N28 태양광 배선 설계 알바 같이 하자. 계산 하나 맡아 줘.", "Rooftop solar design gig at N28 Saturday morning? Take one of the calculations."], ["다음엔 별 넷", "Four stars next time"], "kaist"],
    centrifuge: ["🎡", ["지오센트리퓨지 실험 보조", "Geo-centrifuge lab job"], ["월요일 오후에 W16 원심기 실험 보조 같이 하자. 흙 모형 돌리는 거래.", "Geo-centrifuge job at W16 Monday afternoon? We spin soil models."], ["다음엔 별 여섯", "Six stars next time"], "kaist"],
    abtest: ["📈", ["A/B 실험 읽기 알바", "A/B test reading job"], ["화요일 오전에 E2-1 A/B 실험 알바 같이 하자. 앱 실험 숫자 보고 판단하는 거래.", "A/B test job at E2-1 Tuesday morning? We read app experiment numbers and decide."], ["다음엔 넷 다", "All four next time"], "kaist"],
    mediate: ["🕊️", ["이웃 조정 모임", "Neighbor mediation"], ["목요일 저녁에 가양동 이웃 조정 모임 봉사 같이 가자. 이웃끼리 다툰 걸 들어 주는 거래.", "Neighbor mediation at Gayang Thursday evening? We listen and help settle disputes."], ["다음엔 두 건 다 웃으며", "Both cases with smiles next time"], "yongjeon-gayang"],
    orienteer: ["🎽", ["러닝 크루 오리엔티어링", "Running crew orienteering"], ["일요일 아침에 도안 호수공원 러닝 크루 같이 가자. 지도 보고 깃발 찾는 거래.", "Running crew at Doan lake park Sunday morning? We find flags with a map."], ["다음엔 두 코스 다 최단", "Shortest on both courses next time"], "doan-gwanjeo"],
    linebalance: ["🧰", ["라인 밸런싱 실습", "Line balancing lab"], ["수요일 오후에 산업경영학동 라인 밸런싱 실습 같이 가자. 장난감 자동차 조립 라인 짜는 거래.", "Line balancing lab at the Industrial Management building Wednesday afternoon? We design a toy car assembly line."], ["다음엔 셋 다 최소로", "Minimum stations on all three next time"], "kaist"],
    scopebuild: ["🪐", ["천문 동아리 관측", "Astronomy club night"], ["금요일 밤에 N5 옥상 천문 동아리 관측 같이 가자. 망원경 직접 짜서 토성 본대.", "Astronomy club on the N5 roof Friday night? We build the telescope ourselves and look at Saturn."], ["다음엔 고리 틈까지", "The ring gap next time"], "kaist"],
    marketlunch: ["🥦", ["경로당 점심 장보기", "Senior center lunch shopping"], ["화요일 아침에 노은 시장 경로당 장보기 봉사 같이 가자. 둘이면 가게 셋 다 돌 수 있대.", "Senior center shopping at the Noeun market Tuesday morning? With two of us we can hit all three shops."], ["다음엔 예산 더 남기기", "Save more of the budget next time"], "noeun"],
    chiptest: ["🔲", ["칩 검사 알바", "Chip testing job"], ["목요일 오후에 반도체동 칩 검사 알바 같이 하자. 고장 난 선 찾는 거래.", "Chip testing job at the semiconductor building Thursday afternoon? We find the stuck wire."], ["다음엔 셋 다", "All three next time"], "kaist"],
    turtlebug: ["🐢", ["어린이 코딩 교실", "Kids' coding class"], ["토요일 아침에 전민동 어린이 코딩 교실 도우미 같이 갈래? 거북이 그림 고쳐 주는 거래.", "Help at the Jeonmin kids' coding class Saturday morning? We fix turtle drawings."], ["다음엔 셋 다 별", "Three stars next time"], "gwanpyeong-jeonmin"],
    inknote: ["🖋️", ["냉장고 쪽지 주인 찾기", "Fridge note detective"], ["수요일 오후에 W1-3 연구실 가자. 냉장고 쪽지를 잉크로 누가 썼는지 찾는대.", "W1-3 lab Wednesday afternoon? We find who wrote the fridge notes from the ink."], ["다음엔 셋 다 찾기", "All three next time"], "kaist"],
    journalclub: ["🧐", ["과학 기사 허점 찾기", "Science fact-check club"], ["월요일 저녁에 N4 허점 찾기 모임 같이 가자. 과학 기사 읽고 뭐가 빠졌는지 찾는 거래.", "Fact-check club at N4 Monday evening? We read science articles and find what's missing."], ["다음엔 셋 다 짚기", "All three next time"], "kaist"],
    anchovybox: ["🦐", ["건어물 가게 저울", "Market balance scale"], ["금요일 아침에 중앙시장 건어물 가게 같이 가자. 양팔 저울로 상자 찾는 일이래.", "Central market fish shop Friday morning? We find the odd box with a balance scale."], ["다음엔 열두 상자까지", "All the way to twelve boxes next time"], "station-market"],
    maker3d: ["⚙️", ["메이커 스페이스", "Makerspace"], ["토요일에 관평 메이커 스페이스 갈래? 네 부품 하나 뽑아 줄게.", "Makerspace in Gwanpyeong on Saturday? I'll print you a part."], ["다음엔 받침 없이", "No supports next time"], "gwanpyeong-jeonmin"],
    folkgames: ["🪃", ["전통 놀이 마당", "Folk games"], ["일요일에 노은 공원 놀이 마당 가자. 투호, 딱지, 비석치기 내기래.", "Folk games at a Noeun park on Sunday? Tuho, ddakji and biseok, with bets."], ["다음엔 꼬마 대장 이기기", "Beat the kid champ next time"], "noeun"],
    lunchrush: ["🧾", ["김밥집 점심 러시", "Gimbap lunch rush"], ["중구 시장 김밥집 점심 알바 같이 할래? 넌 계산대, 난 포장.", "Want to work the lunch rush at a Jung-gu gimbap shop? You take the register, I'll pack."], ["다음엔 줄 더 빨리", "Faster lines next time"], "junggu-south"],
    mineral: ["💎", ["광물 감정", "Mineral ID"], ["목요일 오전에 신소재과 광물 감정 같이 갈래? 이름표 떨어진 돌 맞히기래.", "Mineral ID at Materials Science Thursday morning? We name rocks that lost their labels."], ["다음엔 셋 다 별로", "Three stars next time"], "kaist"],
    spectro: ["💫", ["분광 맞히기", "Spectrum ID"], ["화요일 오후에 중앙분석센터 불꽃 분광 체험 같이 갈래? 숨은 원소 찾기래.", "Flame spectroscopy at the Central Analysis Center Tuesday afternoon? We find hidden elements."], ["다음엔 셋 다 첫눈에", "All three on the first try next time"], "kaist"],
    janggi: ["♟️", ["공원 박보 장기", "Park janggi puzzles"], ["공원 정자에서 장기 어르신이 박보 내 주신대. 같이 가서 풀어 볼래? 훈수는 조용히.", "An elder at the park pavilion sets janggi puzzles. Want to go try? Whisper any tips."], ["다음엔 세 판 다", "All three next time"], "junggu-south"],
    pipes: ["🪠", ["집수리 봉사", "Home repair volunteering"], ["일요일 아침에 가양동 집수리 봉사 같이 갈래? 할머니 댁 수도관 잇는 거래.", "Home repair volunteering in Gayang Sunday morning? We're fixing a grandmother's pipes."], ["다음엔 두 집 다 한 번에", "Next time, both houses cleanly"], "yongjeon-gayang"],
    fly: ["🧬", ["초파리 실험", "Fruit fly lab"], ["금요일 오전에 생명과학과 초파리 교배 실험 같이 할래? 유전자형 맞히기래.", "Fruit fly lab at Biology Friday morning? We guess genotypes."], ["다음엔 둘 다 한 번에", "Next time, both in one cross"], "kaist"],
    skip: ["🌊", ["갑천 물수제비", "Gapcheon stone skipping"], ["해 질 녘에 갑천 가서 물수제비 뜰래? 납작한 돌 많대.", "Skip stones on the Gapcheon at sunset? Lots of flat stones there."], ["다음엔 열 번 넘기자", "Next time, ten-plus skips"], "wolpyeong-galma"],
    sikhye: ["🍶", ["시장 식혜 나누기", "Market sikhye sharing"], ["토요일 오전에 송촌 시장 식혜 할머니 도와드리러 갈래? 통 세 개로 반반 나누기래.", "Help the sikhye grandmother at Songchon market Saturday morning? Halving with three jugs."], ["다음엔 한 번도 안 헛붓기", "Next time, not one wasted pour"], "daedeok-songchon"],
    mathcafe: ["🧮", ["수학 카페", "Math cafe"], ["월요일 오후에 수리과학과 수학 카페 갈래? 숫자 퍼즐에 커피 공짜래.", "Math cafe at Math Sciences Monday afternoon? Number puzzles and free coffee."], ["다음엔 세 판 다 한 번에", "Next time, all three first try"], "kaist"],
    samul: ["🪘", ["사물놀이 교실", "Samul nori class"], ["수요일 밤에 보문산 아래 문화센터 사물놀이 교실 같이 갈래? 징은 내가 칠게.", "Samul nori class below Bomunsan Wednesday night? I'll take the jing."], ["다음엔 열 박까지 가자", "Next time, all ten beats"], "junggu-south"],
    optics: ["🪞", ["레이저 거울 미로", "Laser mirror maze"], ["목요일 오후에 물리학과 레이저 거울 미로 같이 할래? 거울로 빛길 내는 거래.", "Laser mirror maze at Physics Thursday afternoon? We bend a beam with mirrors."], ["다음엔 첫 쏘기에 다 맞히자", "Next time, every board first shot"], "kaist"],
    canopy: ["🔆", ["LED 천장 거리 일손", "LED canopy street gig"], ["금요일 밤에 은행동 LED 천장 거리 그림 고치는 일 같이 할래? 수고비도 준대.", "Want to help fix the LED canopy pictures in Eunhaeng-dong Friday night? It pays."], ["다음엔 한 번에 다 켜자", "Next time, all three first try"], "daeheung-eunhaeng-seonhwa"],
    geiger: ["📟", ["계수기 실습", "Geiger counter lab"], ["화요일 오전에 원자력과 계수기 실습 같이 갈래? 숨은 선원 찾기래.", "Geiger counter lab at Nuclear Engineering Tuesday morning? We hunt a hidden source."], ["다음엔 세 번 만에 찾자", "Next time, three readings"], "kaist"],
    filter: ["🪣", ["물 거르기 실습", "Water filter lab"], ["금요일 오후에 건설환경 물 거르기 실습 같이 갈래? 흙탕물 맑게 만들기래.", "Water filter lab at Civil and Environmental on Friday afternoon? We make muddy water clear."], ["다음엔 숯을 더 쌓아 보자", "Next time, more charcoal"], "kaist"],
    flip: ["🔃", ["팬케이크 정렬의 밤", "Pancake sorting night"], ["월요일 밤에 알고리즘 동아리 팬케이크 정렬 갈래? 끝나면 진짜 팬케이크 준대.", "Pancake sorting night at the algorithms club Monday? Real pancakes after."], ["다음엔 내가 최소 수로 풀 거야", "Next time I'm getting the minimum"], "kaist"],
    lab2: ["⚗️", ["화학과 열린 실험실", "Chemistry open lab"], ["수요일 오후 화학과 열린 실험실 갈래? 보안경 쓴 네 얼굴 보고 싶다.", "Chemistry open lab Wednesday afternoon? I want to see you in goggles."], ["다음엔 내가 뷰렛 잡을게", "I'll take the burette next time"], "kaist"],
    rocket: ["💦", ["물로켓 대회", "Water rocket contest"], ["토요일 오전에 물로켓 쏘러 갈래? 펌프는 내가 할게. 젖어도 되는 옷 입고 와.", "Water rockets Saturday morning? I'll pump. Wear clothes that can get wet."], ["다음엔 낙하산 단 로켓 만들자", "Next time let's add a parachute"], "kaist"],
    solder: ["🔋", ["납땜의 밤", "Soldering night"], ["화요일 저녁에 전자 동아리 납땜의 밤 갈래? 계산은 네가, 색띠는 내가.", "Soldering night at the electronics club Tuesday? You do the math, I'll read the bands."], ["다음엔 깜빡이는 걸로 만들자", "Let's make a blinking one next time"], "kaist"],
    bridge: ["🌉", ["종이 다리 대회", "Paper bridge contest"], ["목요일에 기계공학동 종이 다리 대회 같이 나갈래? 풀칠은 내가 할게.", "Paper bridge contest at Mech. Eng. on Thursday? I'll handle the glue."], ["다음엔 I자로만 만들어 보자", "Next time let's go all I-beams"], "kaist"],
    jegi: ["🎐", ["둔산 공원 제기차기", "Jegi in the Dunsan park"], ["일요일 아침에 공원 제기 모임 가 볼래? 진 사람이 식혜 사기.", "Sunday morning jegi in the park? Loser buys sikhye."], ["다음 주엔 헐랭이 연습해 올게", "I'll practice the free-leg kick for next week"], "dunsan-tanbang"],
    volley: ["🔢", ["동네 배구 대회 기록", "Neighborhood volleyball scoring"], ["토요일에 배구 기록원 한대. 옆에서 서브 순서 같이 세 줄래?", "I'm scoring volleyball Saturday. Sit next to me and count the serve order?"], ["다음엔 직접 뛰어 보자", "Let's play next time"], "junggu-south"],
    potato: ["🍠", ["유성 군고구마 노점", "Yuseong sweet potato stall"], ["주말 저녁에 군고구마 팔아 볼래? 호객은 내가 할게.", "Want to sell sweet potatoes this weekend evening? I'll do the shouting."], ["다음 주는 더 많이 사 가자", "Let's buy more next week"], "yuseong-center"],
    choir: ["🎵", ["갈마 동네 합창단", "Galma neighborhood choir"], ["목요일 저녁에 동네 합창단 같이 갈래? 옆에서 흥얼거려 줘.", "Neighborhood choir Thursday evening? Hum along next to me."], ["다음 주도 옆자리 맡아 둘게", "I'll save you the seat next to me next week"], "wolpyeong-galma"],
    wood: ["🪚", ["도안 목공 공방", "Doan woodshop"], ["토요일에 목공 공방 갈래? 줄자 들어 줄 사람 필요해.", "Woodshop Saturday? I need someone to hold the tape measure."], ["다음엔 의자 만들자", "Let's make a chair next time"], "doan-gwanjeo"],
    jokgu: ["🦶", ["학과 족구", "Department jokgu"], ["수요일에 족구 할래? 너랑 같은 팀 하고 싶어.", "Jokgu Wednesday? I want you on my team."], ["다음 주 복수전도 같은 팀이다", "Same team for next week's rematch"], "kaist"],
    hoops: ["🏀", ["3대3 농구", "a 3-on-3 game"], ["저녁에 농구장 갈래? 모르는 팀이랑 한 판 붙자.", "Court tonight? Let's take on some strangers at 3-on-3."], ["그 마지막 패스 아직도 생각나", "Still thinking about that last pass"], "kaist"],
    kayak: ["🛶", ["갑천 카약", "Gapcheon kayak"], ["주말에 갑천 카약 탈래? 2인승으로.", "Gapcheon kayak this weekend? Tandem."], ["카약에서 젖은 바지 아직 안 말랐어", "My pants from the kayak still aren't dry"], "doan-gwanjeo"],
    forest: ["🌲", ["장태산 숲", "Jangtaesan forest"], ["주말에 장태산 갈래? 출렁다리 있대.", "Jangtaesan this weekend? There's a suspension bridge."], ["장태산 숲 냄새 아직 옷에 남아 있어", "My clothes still smell like the Jangtaesan forest"], "doan-gwanjeo"],
    sky: ["🌃", ["하늘공원 야경", "the sky park view"], ["오늘 저녁 대동 하늘공원 갈래? 벽화 골목 길 찾기는 네가 해.", "Daedong Sky Park tonight? You navigate the mural alleys."], ["풍차 앞에서 본 불빛 아직도 생각나", "Still thinking about those lights from the windmill"], "station-market"],
    pic: ["🧺", ["도시락 소풍", "a picnic"], ["엑스포 잔디에서 도시락 먹자. 나 좋아하는 거 기억하지?", "Picnic on the Expo lawn? You remember what I like, right?"], ["다음엔 내가 싸 올게. 네 입맛 적어 둠", "I'll pack next time. I wrote down what you like"], "doryong-sinseong"],
    cue: ["🎱", ["당구", "billiards"], ["노은 당구장 한 게임? 진 사람이 짜장면", "A game at the Noeun billiards hall? Loser buys noodles"], ["다음엔 각도 재는 법 좀 알려 줘", "Teach me how you read the angles next time"], "noeun"],
    comic: ["📚", ["만화카페", "the comic cafe"], ["은행동 만화카페 가자. 스포 금지 약속하고", "Comic cafe in Eunhaeng-dong? Promise no spoilers"], ["네가 추천한 거 다음에 이어 볼게", "I'll keep reading the one you recommended"], "daeheung-eunhaeng-seonhwa"],
    shuttle: ["🏸", ["배드민턴", "badminton"], ["갑천 둔치 동호회에 복식 자리 났대. 짝 할래?", "The riverside badminton club needs a doubles pair. Partner up?"], ["다음엔 스매시 받는 법 알려 줄게", "Next time I'll show you how to return a smash"], "doan-gwanjeo"],
    sled: ["🛷", ["눈썰매", "sledding"], ["대덕 눈썰매장 가자! 지는 사람이 어묵 사기", "Sled hill in Daedeok! Loser buys the fish cakes"], ["다음엔 내가 이긴다. 자세 연습해 올 거야", "I'm winning next time. I'll practice my posture"], "daedeok-songchon"],
    count: ["🎆", ["새해 카운트다운", "the New Year countdown"], ["올해 마지막 밤에 엑스포 다리에서 같이 새해 셀래?", "Want to count in the new year at the Expo bridge on the last night of the year?"], ["너랑 새해 맞아서 좋았다. 올해도 잘 부탁해", "Glad I rang in the new year with you. Take care of me this year too"], "doryong-sinseong"],
    xmas: ["🎄", ["크리스마스이브", "Christmas Eve"], ["이브 저녁에 원도심 불빛 보러 갈래? 트리 앞에서 캐럴 공연도 한대", "Want to see the downtown lights on Christmas Eve? There's a carol show by the tree"], ["이브에 같이 걸어서 좋았어. 내년에도 가자", "Loved walking together on Christmas Eve. Let's go again next year"], "daeheung-eunhaeng-seonhwa"],
    plog: ["🗑️", ["갑천 줍깅", "plogging"], ["토요일 아침에 갑천 줍깅 같이 할래? 뛰면서 쓰레기 줍는 거", "Plogging on the Gapcheon Saturday morning? We jog and pick up litter"], ["봉투 채우면서 뛰니까 시간 가는 줄 몰랐어", "Filling bags while jogging, time just flew"], "wolpyeong-galma"],
    pot: ["🍲", ["전골", "hotpot"], ["이번 주에 기숙사에서 전골 해 먹을래? 장은 역전시장에서 같이 보자", "Hotpot in the dorm this week? Let's shop at the station market together"], ["냄비 하나에 다 같이 먹으니까 더 맛있더라", "It tastes better when we all eat from one pot"], "station-market"],
    camp: ["🏕️", ["캠핑", "camping"], ["오늘 대덕 물가 캠핑장 가자! 침낭은 네가 챙겨 줘", "Camping by the water in Daedeok today! You bring the sleeping bags"], ["모닥불 냄새가 아직 머리에 남아 있어. 또 가자", "My hair still smells like campfire. Let's go again"], "daedeok-songchon"],
    pingpong: ["🏓", ["탁구", "ping-pong"], ["스포츠 컴플렉스 탁구 한 판? 지는 사람이 음료수", "Ping-pong at the sports complex? Loser buys drinks"], ["다음엔 진짜 안 봐준다", "Next time I'm not going easy on you"], "N3"]
  };
  const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 1;
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const avail = () => {
      const x = h(), out = [];
      if (K.karaoke && x < 20) out.push("karaoke");
      if (K.bakery && (x < 17)) out.push("bakery");
      if (K.hike && x < 12 && (wd() === 0 || wd() === 6)) out.push("hike");
      if (K.pingpong) out.push("pingpong");
      if (K.photoBooth && x < 21) out.push("booth");
      if (K.tashu && x >= 16 && x < 22) out.push("tashu");
      if (K.fountainShow && x < 20 && (wd() === 5 || wd() === 6 || wd() === 0)) out.push("fountain");
      if (K.diceCafe && x >= 10) out.push("dice");
      if (K.movie && x >= 10) out.push("movie");
      if (K.barefoot && x >= 9 && x < 14 && (wd() === 0 || wd() === 6) && K.weather?.kind !== "rain") out.push("barefoot");
      if (K.tastes && x >= 11 && x < 19) out.push("taste");
      if (K.pottery && x >= 10 && x < 17) out.push("clay");
      if (K.farm?.ready?.() && x >= 7 && x < 17) out.push("farm");
      if (K.arboretum && x >= 9 && x < 16 && (K.arboretum.blooming?.() || []).length) out.push("arbo");
      if (K.football && x >= 9 && x < 18 && (wd() === 0 || wd() === 6) && (K.clock?.calendar?.month ?? 5) >= 3 && (K.clock?.calendar?.month ?? 5) <= 11) out.push("soccer");
      if (K.skating && x >= 10 && x < 18) out.push("skate");
      if (K.rootPark && x >= 10 && x < 16 && K.rootPark.state.sur && K.rootPark.state.day !== d()) out.push("roots");
      if (K.zooDay && x >= 10 && x < 16 && K.zooDay.state.day !== d()) out.push("zoo");
      if (K.climbing && x >= 12 && x < 21 && K.climbing.state.day !== d()) out.push("climb");
      if (K.bathHouse && x >= 6 && x < 18 && K.bathHouse.state.day !== d()) out.push("bath");
      if (K.teaHouse && x >= 13 && x < 18 && K.teaHouse.state.day !== d()) out.push("tea");
      if (K.scienceMuseum && x >= 10 && x < 16 && wd() !== 1 && K.scienceMuseum.state.day !== d()) out.push("lab");
      if (K.bowling && x >= 12 && x < 21 && K.bowling.state.day !== d()) out.push("bowl");
      if (K.camping?.season?.() && wd() === 6 && x >= 9 && x < 18) out.push("camp");
      if (K.peaks && x >= 7 && x < 11 && (wd() === 0 || wd() === 6) && !/rain|snow/.test(K.weather?.kind || "")) out.push("peak");
      if (K.sejong && x >= 8 && x < 12 && K.sejong.state.day !== d()) out.push("sejong");
      if (K.gyeryong?.season?.() && x >= 7 && x < 10 && (wd() === 0 || wd() === 6) && K.gyeryong.state.day !== d()) out.push("maple");
      if (K.magic && x >= 14 && x < 20 && wd() === 5 && K.magic.state.week !== Math.floor(d() / 7)) out.push("magic");
      if (K.drone && x >= 8 && x < 14 && wd() === 0 && K.drone.state.week !== Math.floor(d() / 7)) out.push("drone");
      if (K.briquette && x >= 7 && x < 12 && wd() === 6 && [12, 1, 2].includes(K.clock?.calendar?.month) && K.briquette.state.week !== Math.floor(d() / 7)) out.push("coal");
      if (K.repairCafe && x >= 9 && x < 15 && wd() === 0 && (K.clock?.calendar?.date || 0) >= 8 && (K.clock?.calendar?.date || 0) <= 14 && K.repairCafe.state.key !== `${K.clock?.calendar?.year}-${K.clock?.calendar?.month}`) out.push("fix");
      if (K.clothSwap && x >= 9 && x < 15 && wd() === 6 && (K.clock?.calendar?.date || 9) <= 7 && !K.clothSwap.state.key?.startsWith?.(`${K.clock?.calendar?.year}-${K.clock?.calendar?.month}`)) out.push("swap");
      if (K.grill && x >= 15 && x < 21 && (wd() === 5 || wd() === 6) && K.grill.state.week !== Math.floor(d() / 7)) out.push("grill");
      if (K.bikePath && x >= 9 && x < 16 && (wd() === 0 || wd() === 6) && K.bikePath.state.day !== d()) out.push("bike");
      if (K.archery && x >= 10 && x < 16 && (wd() === 0 || wd() === 6) && K.archery.state.day !== d()) out.push("archery");
      if (K.stoneTower && x >= 9 && x < 15 && K.stoneTower.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("stone");
      if (K.drive && K.license?.state?.road != null && x >= 9 && x < 17 && (wd() === 0 || wd() === 6) && K.drive.state.week !== Math.floor(d() / 7)) out.push("drive");
      if (K.birding && ((x >= 6 && x < 9) || (x >= 16 && x < 19)) && !(K.birding.state.day === d() && K.birding.state.seen >= 2) && !/rain|snow/.test(K.weather?.kind || "")) out.push("birding");
      if (K.cupGrid && x >= 18 && x < 23 && wd() === 5 && K.cupGrid.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("cupgrid");
      if (K.diceBox && x >= 18 && x < 23 && wd() === 4 && K.diceBox.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dicebox");
      if (K.signShift && x >= 18 && x < 23 && wd() === 4 && K.signShift.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("signshift");
      if (K.botDock && x >= 18 && x < 23 && wd() === 6 && K.botDock.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("botdock");
      if (K.crateClear && x >= 18 && x < 23 && wd() === 0 && K.crateClear.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("crateclear");
      if (K.stallPlan && x >= 18 && x < 23 && wd() === 2 && K.stallPlan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stallplan");
      if (K.lightBox && x >= 18 && x < 23 && wd() === 1 && K.lightBox.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lightbox");
      if (K.toyTurn && x >= 18 && x < 23 && wd() === 3 && K.toyTurn.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("toyturn");
      if (K.pebblePath && x >= 18 && x < 23 && wd() === 6 && K.pebblePath.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("pebblepath");
      if (K.petVan && x >= 18 && x < 23 && wd() === 5 && K.petVan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("petvan");
      if (K.targetNum && x >= 18 && x < 23 && wd() === 4 && K.targetNum.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("targetnum");
      if (K.patchQuilt && x >= 18 && x < 23 && wd() === 1 && K.patchQuilt.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("patchquilt");
      if (K.lockCipher && x >= 18 && x < 23 && wd() === 0 && K.lockCipher.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lockcipher");
      if (K.spongeCube && x >= 18 && x < 23 && wd() === 1 && K.spongeCube.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("spongecube");
      if (K.mirrorHouse && x >= 18 && x < 23 && wd() === 3 && K.mirrorHouse.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("mirrorhouse");
      if (K.horsePath && x >= 18 && x < 23 && wd() === 2 && K.horsePath.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("horsepath");
      if (K.cableDuct && x >= 18 && x < 23 && wd() === 0 && K.cableDuct.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("cableduct");
      if (K.lanternPost && x >= 18 && x < 23 && wd() === 1 && K.lanternPost.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lanternpost");
      if (K.duesBook && x >= 18 && x < 23 && wd() === 1 && K.duesBook.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("duesbook");
      if (K.fruitStall && x >= 18 && x < 23 && wd() === 5 && K.fruitStall.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("fruitstall");
      if (K.starCeiling && x >= 18 && x < 23 && wd() === 1 && K.starCeiling.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("starceiling");
      if (K.shutterDots && x >= 18 && x < 23 && wd() === 2 && K.shutterDots.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("shutterdots");
      if (K.coralTank && x >= 18 && x < 23 && wd() === 3 && K.coralTank.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("coraltank");
      if (K.medalCase && x >= 18 && x < 23 && wd() === 4 && K.medalCase.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("medalcase");
      if (K.bulbMap && x >= 18 && x < 23 && wd() === 4 && K.bulbMap.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bulbmap");
      if (K.blockTray && x >= 18 && x < 23 && wd() === 0 && K.blockTray.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("blocktray");
      if (K.mouseMaze && x >= 18 && x < 23 && wd() === 1 && K.mouseMaze.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("mousemaze");
      if (K.parkDeck && x >= 18 && x < 23 && wd() === 3 && K.parkDeck.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("parkdeck");
      if (K.scooterCourse && x >= 18 && x < 23 && wd() === 6 && K.scooterCourse.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("scootercourse");
      if (K.gardenRope && x >= 18 && x < 23 && wd() === 2 && K.gardenRope.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("gardenrope");
      if (K.playMat && x >= 18 && x < 23 && wd() === 0 && K.playMat.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("playmat");
      if (K.spinTile && x >= 18 && x < 23 && wd() === 0 && K.spinTile.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("spintile");
      if (K.fleaMat && x >= 18 && x < 23 && wd() === 1 && K.fleaMat.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("fleamat");
      if (K.soilCreek && x >= 18 && x < 23 && wd() === 5 && K.soilCreek.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("soilcreek");
      if (K.lilyRipple && x >= 18 && x < 23 && wd() === 0 && K.lilyRipple.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lilyripple");
      if (K.gutterSlant && x >= 18 && x < 23 && wd() === 2 && K.gutterSlant.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("gutterslant");
      if (K.magnetBox && x >= 18 && x < 23 && wd() === 3 && K.magnetBox.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("magnetbox");
      if (K.sortNet && x >= 18 && x < 23 && wd() === 4 && K.sortNet.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("sortnet");
      if (K.truckGlow && x >= 18 && x < 23 && wd() === 1 && K.truckGlow.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("truckglow");
      if (K.bitMend && x >= 18 && x < 23 && wd() === 1 && K.bitMend.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bitmend");
      if (K.fieldDitch && x >= 18 && x < 23 && wd() === 2 && K.fieldDitch.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("fieldditch");
      if (K.gearBox && x >= 18 && x < 23 && wd() === 3 && K.gearBox.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("gearbox");
      if (K.bloomPlot && x >= 18 && x < 23 && wd() === 5 && K.bloomPlot.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bloomplot");
      if (K.roomRoster && x >= 18 && x < 23 && wd() === 0 && K.roomRoster.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("roomroster");
      if (K.stickMath && x >= 18 && x < 23 && wd() === 3 && K.stickMath.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stickmath");
      if (K.feedCart && x >= 18 && x < 23 && wd() === 5 && K.feedCart.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("feedcart");
      if (K.mobileHang && x >= 18 && x < 23 && wd() === 4 && K.mobileHang.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("mobilehang");
      if (K.truthCard && x >= 18 && x < 23 && wd() === 3 && K.truthCard.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("truthcard");
      if (K.puckSlide && x >= 18 && x < 23 && wd() === 6 && K.puckSlide.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("puckslide");
      if (K.dominoBox && x >= 18 && x < 23 && wd() === 2 && K.dominoBox.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dominobox");
      if (K.waffleBite && x >= 18 && x < 23 && wd() === 4 && K.waffleBite.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("wafflebite");
      if (K.untangle && x >= 18 && x < 23 && wd() === 1 && K.untangle.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("untangle");
      if (K.spinShelf && x >= 18 && x < 23 && wd() === 5 && K.spinShelf.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("spinshelf");
      if (K.ringLock && x >= 18 && x < 23 && wd() === 6 && K.ringLock.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("ringlock");
      if (K.mealRun && x >= 18 && x < 23 && wd() === 4 && K.mealRun.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("mealrun");
      if (K.potBot && x >= 18 && x < 23 && wd() === 0 && K.potBot.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("potbot");
      if (K.tteokEnds && x >= 18 && x < 23 && wd() === 2 && K.tteokEnds.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("tteokends");
      if (K.heavySwap && x >= 18 && x < 23 && wd() === 4 && K.heavySwap.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("heavyswap");
      if (K.snowLink && x >= 18 && x < 23 && wd() === 0 && K.snowLink.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("snowlink");
      if (K.sampleTray && x >= 18 && x < 23 && wd() === 3 && K.sampleTray.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("sampletray");
      if (K.bookStack && x >= 18 && x < 23 && wd() === 5 && K.bookStack.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bookstack");
      if (K.pieCut && x >= 18 && x < 23 && wd() === 2 && K.pieCut.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("piecut");
      if (K.darkExit && x >= 18 && x < 23 && wd() === 4 && K.darkExit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("darkexit");
      if (K.dormLeague && x >= 18 && x < 23 && wd() === 1 && K.dormLeague.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dormleague");
      if (K.lightStrand && x >= 18 && x < 23 && wd() === 3 && K.lightStrand.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lightstrand");
      if (K.carpetTile && x >= 18 && x < 23 && wd() === 2 && K.carpetTile.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("carpettile");
      if (K.shuntYard && x >= 18 && x < 23 && wd() === 6 && K.shuntYard.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("shuntyard");
      if (K.eqBalance && x >= 18 && x < 23 && wd() === 0 && K.eqBalance.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("eqbalance");
      if (K.debateSplit && x >= 18 && x < 23 && wd() === 3 && K.debateSplit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("debatesplit");
      if (K.stageCheck && x >= 18 && x < 23 && wd() === 5 && K.stageCheck.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stagecheck");
      if (K.winterCamp && x >= 18 && x < 23 && wd() === 0 && K.winterCamp.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("wintercamp");
      if (K.wireBond && x >= 18 && x < 23 && wd() === 4 && K.wireBond.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("wirebond");
      if (K.fairBooths && x >= 18 && x < 23 && wd() === 6 && K.fairBooths.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("fairbooths");
      if (K.deadLock && x >= 18 && x < 23 && wd() === 3 && K.deadLock.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("deadlock");
      if (K.thermoRoom && x >= 18 && x < 23 && wd() === 2 && K.thermoRoom.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("thermoroom");
      if (K.railLight && x >= 18 && x < 23 && wd() === 1 && K.railLight.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("raillight");
      if (K.fireLane && x >= 18 && x < 23 && wd() === 3 && K.fireLane.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("firelane");
      if (K.jointStage && x >= 18 && x < 23 && wd() === 4 && K.jointStage.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("jointstage");
      if (K.trailSplit && x >= 18 && x < 23 && wd() === 5 && K.trailSplit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("trailsplit");
      if (K.lockerSpot && x >= 18 && x < 23 && wd() === 3 && K.lockerSpot.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lockerspot");
      if (K.seatLedger && x >= 18 && x < 23 && wd() === 2 && K.seatLedger.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("seatledger");
      if (K.kmapCover && x >= 18 && x < 23 && wd() === 2 && K.kmapCover.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("kmapcover");
      if (K.plotSplit && x >= 18 && x < 23 && wd() === 1 && K.plotSplit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("plotsplit");
      if (K.readMerge && x >= 18 && x < 23 && wd() === 0 && K.readMerge.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("readmerge");
      if (K.cartSplit && x >= 18 && x < 23 && wd() === 6 && K.cartSplit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("cartsplit");
      if (K.markerPanel && x >= 18 && x < 23 && wd() === 1 && K.markerPanel.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("markerpanel");
      if (K.ineqGrid && x >= 18 && x < 23 && wd() === 4 && K.ineqGrid.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("ineqgrid");
      if (K.shipPlan && x >= 18 && x < 23 && wd() === 2 && K.shipPlan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("shipplan");
      if (K.passPlan && x >= 18 && x < 23 && wd() === 1 && K.passPlan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("passplan");
      if (K.numberShade && x >= 18 && x < 23 && wd() === 4 && K.numberShade.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("numbershade");
      if (K.stallMap && x >= 18 && x < 23 && wd() === 3 && K.stallMap.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stallmap");
      if (K.labMove && x >= 18 && x < 23 && wd() === 0 && K.labMove.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("labmove");
      if (K.expoVan && x >= 18 && x < 23 && wd() === 5 && K.expoVan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("expovan");
      if (K.dumplingRun && x >= 18 && x < 23 && wd() === 1 && K.dumplingRun.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dumplingrun");
      if (K.blockTown && x >= 18 && x < 23 && wd() === 3 && K.blockTown.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("blocktown");
      if (K.dropTest && x >= 18 && x < 23 && wd() === 4 && K.dropTest.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("droptest");
      if (K.gardenHose && x >= 18 && x < 23 && wd() === 0 && K.gardenHose.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("gardenhose");
      if (K.gpuPack && x >= 18 && x < 23 && wd() === 3 && K.gpuPack.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("gpupack");
      if (K.pegJump && x >= 18 && x < 23 && wd() === 2 && K.pegJump.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("pegjump");
      if (K.rnaFold && x >= 18 && x < 23 && wd() === 2 && K.rnaFold.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("rnafold");
      if (K.sandBag && x >= 18 && x < 23 && wd() === 1 && K.sandBag.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("sandbag");
      if (K.taAssign && x >= 18 && x < 23 && wd() === 0 && K.taAssign.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("taassign");
      if (K.careVisit && x >= 18 && x < 23 && wd() === 3 && K.careVisit.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("carevisit");
      if (K.dicing && x >= 18 && x < 23 && wd() === 3 && K.dicing.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dicing");
      if (K.guardPost && x >= 18 && x < 23 && wd() === 0 && K.guardPost.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("guardpost");
      if (K.bindery && x >= 18 && x < 23 && wd() === 4 && K.bindery.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bindery");
      if (K.muralWalk && x >= 18 && x < 23 && wd() === 1 && K.muralWalk.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("muralwalk");
      if (K.downLink && x >= 18 && x < 23 && wd() === 1 && K.downLink.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("downlink");
      if (K.choirPhoto && x >= 18 && x < 23 && wd() === 2 && K.choirPhoto.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("choirphoto");
      if (K.seqAlign && x >= 18 && x < 23 && wd() === 2 && K.seqAlign.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("seqalign");
      if (K.stampRoute && x >= 18 && x < 23 && wd() === 4 && K.stampRoute.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stamproute");
      if (K.proctorSeat && x >= 18 && x < 23 && wd() === 0 && K.proctorSeat.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("proctorseat");
      if (K.busCharge && x >= 18 && x < 23 && wd() === 3 && K.busCharge.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("buscharge");
      if (K.dueBoard && x >= 18 && x < 23 && wd() === 4 && K.dueBoard.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("dueboard");
      if (K.stepBridge && x >= 18 && x < 23 && wd() === 5 && K.stepBridge.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("stepbridge");
      if (K.bitGrid && x >= 18 && x < 23 && wd() === 5 && K.bitGrid.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bitgrid");
      if (K.outingGuide && x >= 18 && x < 23 && wd() === 0 && K.outingGuide.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("outingguide");
      if (K.doublePark && x >= 18 && x < 23 && wd() === 2 && K.doublePark.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("doublepark");
      if (K.alleyLamp && x >= 18 && x < 23 && wd() === 3 && K.alleyLamp.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("alleylamp");
      if (K.inkFlood && x >= 18 && x < 23 && wd() === 0 && K.inkFlood.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("inkflood");
      if (K.peerMatch && x >= 18 && x < 23 && wd() === 4 && K.peerMatch.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("peermatch");
      if (K.toolBench && x >= 18 && x < 23 && wd() === 1 && K.toolBench.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("toolbench");
      if (K.ferryCross && x >= 18 && x < 23 && wd() === 6 && K.ferryCross.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("ferrycross");
      if (K.fiberNet && x >= 18 && x < 23 && wd() === 3 && K.fiberNet.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("fibernet");
      if (K.mathKids && x >= 18 && x < 23 && wd() === 2 && K.mathKids.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("mathkids");
      if (K.coursePlan && x >= 18 && x < 23 && wd() === 4 && K.coursePlan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("courseplan");
      if (K.flyerRoute && x >= 18 && x < 23 && wd() === 1 && K.flyerRoute.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("flyerroute");
      if (K.roomBook && x >= 18 && x < 23 && wd() === 2 && K.roomBook.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("roombook");
      if (K.saltSort && x >= 18 && x < 23 && wd() === 5 && K.saltSort.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("saltsort");
      if (K.huffZip && x >= 18 && x < 23 && wd() === 3 && K.huffZip.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("huffzip");
      if (K.tentPlot && x >= 18 && x < 23 && wd() === 6 && K.tentPlot.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("tentplot");
      if (K.sweepRoute && x >= 18 && x < 23 && wd() === 1 && K.sweepRoute.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("sweeproute");
      if (K.boxPush && x >= 18 && x < 23 && wd() === 2 && K.boxPush.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("boxpush");
      if (K.bazaarChange && x >= 18 && x < 23 && wd() === 4 && K.bazaarChange.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("bazaarchange");
      if (K.slideToy && x >= 18 && x < 23 && wd() === 5 && K.slideToy.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("slidetoy");
      if (K.pourLab && x >= 18 && x < 23 && wd() === 3 && K.pourLab.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("pourlab");
      if (K.lightsOut && x >= 18 && x < 23 && wd() === 6 && K.lightsOut.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("lightsout");
      if (K.dotsBox && x >= 18 && x < 23 && (wd() === 1 || wd() === 2) && K.dotsBox.state.day !== d() + 1) out.push("dotsbox");
      if (K.washRun && x >= 18 && x < 23 && wd() === 6 && K.washRun.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("washrun");
      if (K.rampMap && x >= 18 && x < 23 && wd() === 5 && K.rampMap.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("rampmap");
      if (K.shelfSort && x >= 18 && x < 23 && wd() === 6 && K.shelfSort.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("shelfsort");
      if (K.oldSafe && x >= 18 && x < 23 && wd() === 5 && K.oldSafe.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("oldsafe");
      if (K.sangaji && x >= 18 && x < 23 && wd() === 3 && K.sangaji.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("sangaji");
      if (K.centerSlots && x >= 18 && x < 23 && wd() === 0 && K.centerSlots.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("centerslots");
      if (K.boxNet && x >= 18 && x < 23 && wd() === 3 && K.boxNet.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("boxnet");
      if (K.kidShuttle && x >= 18 && x < 23 && wd() === 2 && K.kidShuttle.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("kidshuttle");
      if (K.banquetOrder && x >= 18 && x < 23 && wd() === 4 && K.banquetOrder.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("banquet");
      if (K.wifiPlan && x >= 18 && x < 23 && wd() === 1 && K.wifiPlan.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("wifiplan");
      if (K.truckLoad && x >= 18 && x < 23 && wd() === 4 && K.truckLoad.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("truckload");
      if (K.hangShow && x >= 18 && x < 23 && wd() === 0 && K.hangShow.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("hangshow");
      if (K.pcrPrimer && x >= 18 && x < 23 && wd() === 3 && K.pcrPrimer.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("pcrprimer");
      if (K.foodBank && x >= 18 && x < 23 && wd() === 2 && K.foodBank.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("foodbank");
      if (K.logicGate && x >= 9 && x < 14 && wd() === 1 && K.logicGate.state.week !== "w" + Math.floor(d() / 7)) out.push("logicgate");
      if (K.robotArm && x >= 9 && x < 13 && wd() === 5 && K.robotArm.state.week !== "w" + Math.floor(d() / 7)) out.push("robotarm");
      if (K.quakeFind && x >= 18 && x < 23 && wd() === 1 && K.quakeFind.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("quakefind");
      if (K.rankVote && x >= 9 && x < 16 && wd() === 4 && K.rankVote.state.week !== "w" + Math.floor(d() / 7)) out.push("rankvote");
      if (K.streamBugs && x >= 18 && x < 23 && wd() === 5 && K.streamBugs.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("streambugs");
      if (K.cipherNight && x >= 9 && x < 17 && wd() === 3 && K.cipherNight.state.week !== "w" + Math.floor(d() / 7)) out.push("ciphernight");
      if (K.thinning && x >= 18 && x < 23 && wd() === 6 && K.thinning.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("thinning");
      if (K.counterBal && x >= 18 && x < 23 && wd() === 4 && K.counterBal.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("counterbal");
      if (K.pvArray && x >= 18 && x < 23 && wd() === 5 && K.pvArray.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("pvarray");
      if (K.centrifuge && x >= 9 && x < 13 && wd() === 1 && K.centrifuge.state.week !== "w" + Math.floor(d() / 7)) out.push("centrifuge");
      if (K.abTest && x >= 7 && x < 10 && wd() === 2 && K.abTest.state.week !== "w" + Math.floor(d() / 7)) out.push("abtest");
      if (K.mediate && x >= 12 && x < 18 && wd() === 4 && K.mediate.state.week !== "w" + Math.floor(d() / 7)) out.push("mediate");
      if (K.orienteer && x >= 19 && x < 23 && wd() === 6 && !/rain|snow/.test(K.weather?.kind || "") && K.orienteer.state.week !== "w" + Math.floor((d() + 1) / 7)) out.push("orienteer");
      if (K.lineBalance && x >= 10 && x < 15 && wd() === 3 && K.lineBalance.state.week !== "w" + Math.floor(d() / 7)) out.push("linebalance");
      if (K.scopeBuild && x >= 15 && x < 20 && wd() === 5 && !/rain|snow/.test(K.weather?.kind || "") && K.scopeBuild.state.week !== "w" + Math.floor(d() / 7)) out.push("scopebuild");
      if (K.marketLunch && x >= 6 && x < 9 && wd() === 2 && K.marketLunch.state.week !== "w" + Math.floor(d() / 7)) out.push("marketlunch");
      if (K.chipTest && x >= 9 && x < 14 && wd() === 4 && K.chipTest.state.week !== "w" + Math.floor(d() / 7)) out.push("chiptest");
      if (K.turtleBug && x >= 6 && x < 10 && wd() === 6 && K.turtleBug.state.week !== "w" + Math.floor(d() / 7)) out.push("turtlebug");
      if (K.inkNote && x >= 8 && x < 13 && wd() === 3 && K.inkNote.state.week !== "w" + Math.floor(d() / 7)) out.push("inknote");
      if (K.journalClub && x >= 12 && x < 18 && wd() === 1 && K.journalClub.state.week !== "w" + Math.floor(d() / 7)) out.push("journalclub");
      if (K.anchovyBox && x >= 7 && x < 11 && wd() === 5 && K.anchovyBox.state.week !== "w" + Math.floor(d() / 7)) out.push("anchovybox");
      if (K.maker3d && x >= 10 && x < 15 && wd() === 6 && K.maker3d.state.week !== "w" + Math.floor(d() / 7)) out.push("maker3d");
      if (K.folkGames && x >= 10 && x < 15 && wd() === 0 && K.folkGames.state.week !== "w" + Math.floor(d() / 7)) out.push("folkgames");
      if (K.lunchRush && x >= 8 && x < 12 && [1, 4].includes(wd()) && K.lunchRush.state.day !== "d" + d()) out.push("lunchrush");
      if (K.mineral && x >= 7 && x < 11 && wd() === 4 && K.mineral.state.week !== "w" + Math.floor(d() / 7)) out.push("mineral");
      if (K.spectro && x >= 10 && x < 15 && wd() === 2 && K.spectro.state.week !== "w" + Math.floor(d() / 7)) out.push("spectro");
      if (K.janggi && x >= 10 && x < 15 && [2, 4, 6].includes(wd()) && K.janggi.state.day !== "d" + d()) out.push("janggi");
      if (K.pipeFix && x >= 6 && x < 12 && wd() === 0 && K.pipeFix.state.week !== "w" + Math.floor(d() / 7)) out.push("pipes");
      if (K.flyCross && x >= 7 && x < 12 && wd() === 5 && K.flyCross.state.week !== "w" + Math.floor(d() / 7)) out.push("fly");
      if (K.stoneSkip && x >= 12 && x < 17 && K.stoneSkip.state.day !== "d" + d()) out.push("skip");
      if (K.sikhye && x >= 7 && x < 12 && wd() === 6 && K.sikhye.state.week !== "w" + Math.floor(d() / 7)) out.push("sikhye");
      if (K.kenken && x >= 9 && x < 15 && wd() === 1 && K.kenken.state.week !== "w" + Math.floor(d() / 7)) out.push("mathcafe");
      if (K.samul && x >= 14 && x < 19 && wd() === 3 && K.samul.state.week !== "w" + Math.floor(d() / 7)) out.push("samul");
      if (K.laserMaze && x >= 9 && x < 15 && wd() === 4 && K.laserMaze.state.week !== "w" + Math.floor(d() / 7)) out.push("optics");
      if (K.ledCanopy && x >= 14 && x < 20 && (wd() === 5 || wd() === 6) && K.ledCanopy.state.week !== "w" + Math.floor(d() / 7)) out.push("canopy");
      if (K.geiger && x >= 7 && x < 12 && wd() === 2 && K.geiger.state.week !== "w" + Math.floor(d() / 7)) out.push("geiger");
      if (K.waterFilter && x >= 10 && x < 16 && wd() === 5 && K.waterFilter.state.week !== "w" + Math.floor(d() / 7)) out.push("filter");
      if (K.pancakeSort && x >= 14 && x < 20 && wd() === 1 && K.pancakeSort.state.week !== "w" + Math.floor(d() / 7)) out.push("flip");
      if (K.titration && x >= 11 && x < 17 && wd() === 3 && K.titration.state.week !== "w" + Math.floor(d() / 7)) out.push("lab2");
      if (K.waterRocket && x >= 8 && x < 12 && wd() === 6 && K.waterRocket.state.week !== "w" + Math.floor(d() / 7)) out.push("rocket");
      if (K.ledBadge && x >= 14 && x < 21 && wd() === 2 && K.ledBadge.state.week !== "w" + Math.floor(d() / 7)) out.push("solder");
      if (K.paperBridge && x >= 12 && x < 18 && wd() === 4 && K.paperBridge.state.week !== "w" + Math.floor(d() / 7)) out.push("bridge");
      if (K.jegi && x >= 7 && x < 11 && wd() === 0 && K.jegi.state.week !== "w" + Math.floor(d() / 7)) out.push("jegi");
      if (K.volleyScore && x >= 8 && x < 14 && wd() === 6 && K.volleyScore.state.day !== d()) out.push("volley");
      if (K.sweetPotato && x >= 11 && x < 17 && [0, 6].includes(wd()) && [12, 1, 2].includes(K.clock?.calendar?.month) && K.sweetPotato.state.key !== "w" + Math.floor(d() / 7)) out.push("potato");
      if (K.choir && x >= 12 && x < 18 && wd() === 4 && K.choir.state.key !== "w" + Math.floor(d() / 7)) out.push("choir");
      if (K.woodshop && x >= 9 && x < 15 && wd() === 6 && K.woodshop.state.key !== "w" + Math.floor(d() / 7)) out.push("wood");
      if (K.jokgu && x >= 10 && x < 16 && wd() === 3 && K.jokgu.state.week !== Math.floor(d() / 7)) out.push("jokgu");
      if (K.hoops && x >= 16 && x < 20 && K.hoops.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("hoops");
      if (K.kayak?.season?.() && x >= 10 && x < 15 && (wd() === 0 || wd() === 6) && K.kayak.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("kayak");
      if (K.jangtae && x >= 9 && x < 14 && (wd() === 0 || wd() === 6) && K.jangtae.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("forest");
      if (K.skyPark && x >= 16 && x < 20 && K.skyPark.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("sky");
      if (K.picnic && x >= 10 && x < 15 && K.picnic.state.day !== d() && !/rain|snow/.test(K.weather?.kind || "")) out.push("pic");
      if (K.billiards && x >= 18 && x < 23 && K.billiards.state.day !== d()) out.push("cue");
      if (K.comicCafe && x >= 11 && x < 21 && K.comicCafe.state.day !== d()) out.push("comic");
      if (K.badminton && ((x >= 6 && x < 8) || (x >= 18 && x < 20)) && K.badminton.state.day !== d()) out.push("shuttle");
      if (K.sled?.season?.() && (wd() === 0 || wd() === 6) && x >= 10 && x < 16 && K.sled.state.day !== d()) out.push("sled");
      if (K.countdown && K.clock?.calendar?.month === 12 && K.clock?.calendar?.date === 31 && x >= 12 && x < 22 && K.countdown.state.year !== K.clock?.calendar?.year) out.push("count");
      if (K.xmasEve && K.clock?.calendar?.month === 12 && K.clock?.calendar?.date === 24 && x >= 12 && x < 21 && K.xmasEve.state.year !== K.clock?.calendar?.year) out.push("xmas");
      if (K.plogging && wd() === 6 && x >= 6 && x < 10 && K.plogging.state.week !== Math.floor(d() / 7)) out.push("plog");
      if (K.hotpot && x >= 9 && x < 18 && K.hotpot.state.week !== Math.floor(d() / 7)) out.push("pot");
      if (K.observatory && x >= 15 && x < 21 && wd() !== 1 && (!K.weather || K.weather.kind === "clear")) out.push("stars");
      return out;
    };
    function make(id, kind) {
      if (S.cur || !KINDS[kind] || !id) return null;
      const until = kind === "bakery" && h() >= 15 ? d() + 1 : d();
      S.cur = { id, kind, until }; S.last = d(); S.n++; save();
      const k = KINDS[kind];
      K.toast?.(`📨 ${emo(id)} ${nm(id)}: "${P(k[2])}"`, true);
      K.emit("invite", { id, kind });
      return S.cur;
    }
    function done(kind, ids) {
      const c = S.cur; if (!c || c.kind !== kind || !ids.includes(c.id)) return;
      S.cur = null; S.done++; save();
      K.bonds?.add?.(c.id, 4, "invite"); K.rpg?.addXP?.(30, L("친구 초대", "Friend's invite"));
      K.toast?.(`${KINDS[kind][0]} ${nm(c.id)}: "${P(KINDS[kind][3])}" ` + L("우정 +4", "+4 friendship"), true);
      K.emit("inviteDone", { id: c.id, kind });
    }
    K.on("karaoke", e => done("karaoke", e?.ids || []));
    K.on("bakery", e => done("bakery", [e?.mate]));
    K.on("hike", e => done("hike", [e?.mate]));
    K.on("pingpong", e => done("pingpong", [e?.id]));
    K.on("photoBooth", e => done("booth", e?.ids || []));
    K.on("diceCafe", e => done("dice", e?.ids || []));
    K.on("movie", e => done("movie", [e?.mate]));
    K.on("barefoot", e => done("barefoot", [e?.mate]));
    K.on("taste", e => done("taste", [e?.mate]));
    K.on("observatory", e => done("stars", [e?.mate]));
    K.on("pottery", e => done("clay", [e?.mate]));
    K.on("arboretum", e => done("arbo", [e?.mate]));
    K.on("farm", e => { if (e?.act === "harvest") done("farm", [e.mate]); });
    K.on("football", e => done("soccer", [e?.mate]));
    K.on("skate", e => done("skate", [e?.mate]));
    K.on("bowling", e => done("bowl", e?.ids || []));
    K.on("picnic", e => done("pic", [e?.mate]));
    K.on("skyPark", e => done("sky", [e?.mate]));
    K.on("jangtae", e => done("forest", [e?.mate]));
    K.on("magicShow", e => { if (e?.friend) done("magic", [e.friend]); });
    K.on("droneShot", e => { if (e?.friend) done("drone", [e.friend]); });
    K.on("briquette", e => { if (e?.friend) done("coal", [e.friend]); });
    K.on("repairCafe", e => { if (e?.friend) done("fix", [e.friend]); });
    K.on("clothSwap", e => { if (e?.friend) done("swap", [e.friend]); });
    K.on("grill", e => { if (e?.mates?.length) done("grill", e.mates); });
    K.on("bikePath", e => { if (e?.mate) done("bike", [e.mate]); });
    K.on("archery", e => { if (e?.mate) done("archery", [e.mate]); });
    K.on("stoneTower", e => { if (e?.mate) done("stone", [e.mate]); });
    K.on("drive", e => { if (e?.id) done("drive", [e.id]); });
    K.on("birding", e => { if (e?.mate) done("birding", [e.mate]); });
    K.on("cupGrid", e => { if (e?.friend) done("cupgrid", [e.friend]); });
    K.on("diceBox", e => { if (e?.friend) done("dicebox", [e.friend]); });
    K.on("signShift", e => { if (e?.friend) done("signshift", [e.friend]); });
    K.on("botDock", e => { if (e?.friend) done("botdock", [e.friend]); });
    K.on("crateClear", e => { if (e?.friend) done("crateclear", [e.friend]); });
    K.on("stallPlan", e => { if (e?.friend) done("stallplan", [e.friend]); });
    K.on("lightBox", e => { if (e?.friend) done("lightbox", [e.friend]); });
    K.on("toyTurn", e => { if (e?.friend) done("toyturn", [e.friend]); });
    K.on("pebblePath", e => { if (e?.friend) done("pebblepath", [e.friend]); });
    K.on("petVan", e => { if (e?.friend) done("petvan", [e.friend]); });
    K.on("targetNum", e => { if (e?.friend) done("targetnum", [e.friend]); });
    K.on("patchQuilt", e => { if (e?.friend) done("patchquilt", [e.friend]); });
    K.on("lockCipher", e => { if (e?.friend) done("lockcipher", [e.friend]); });
    K.on("spongeCube", e => { if (e?.friend) done("spongecube", [e.friend]); });
    K.on("mirrorHouse", e => { if (e?.friend) done("mirrorhouse", [e.friend]); });
    K.on("horsePath", e => { if (e?.friend) done("horsepath", [e.friend]); });
    K.on("cableDuct", e => { if (e?.friend) done("cableduct", [e.friend]); });
    K.on("lanternPost", e => { if (e?.friend) done("lanternpost", [e.friend]); });
    K.on("duesBook", e => { if (e?.friend) done("duesbook", [e.friend]); });
    K.on("fruitStall", e => { if (e?.friend) done("fruitstall", [e.friend]); });
    K.on("starCeiling", e => { if (e?.friend) done("starceiling", [e.friend]); });
    K.on("shutterDots", e => { if (e?.friend) done("shutterdots", [e.friend]); });
    K.on("coralTank", e => { if (e?.friend) done("coraltank", [e.friend]); });
    K.on("medalCase", e => { if (e?.friend) done("medalcase", [e.friend]); });
    K.on("bulbMap", e => { if (e?.friend) done("bulbmap", [e.friend]); });
    K.on("blockTray", e => { if (e?.friend) done("blocktray", [e.friend]); });
    K.on("mouseMaze", e => { if (e?.friend) done("mousemaze", [e.friend]); });
    K.on("parkDeck", e => { if (e?.friend) done("parkdeck", [e.friend]); });
    K.on("scooterCourse", e => { if (e?.friend) done("scootercourse", [e.friend]); });
    K.on("gardenRope", e => { if (e?.friend) done("gardenrope", [e.friend]); });
    K.on("playMat", e => { if (e?.friend) done("playmat", [e.friend]); });
    K.on("spinTile", e => { if (e?.friend) done("spintile", [e.friend]); });
    K.on("fleaMat", e => { if (e?.friend) done("fleamat", [e.friend]); });
    K.on("soilCreek", e => { if (e?.friend) done("soilcreek", [e.friend]); });
    K.on("lilyRipple", e => { if (e?.friend) done("lilyripple", [e.friend]); });
    K.on("gutterSlant", e => { if (e?.friend) done("gutterslant", [e.friend]); });
    K.on("magnetBox", e => { if (e?.friend) done("magnetbox", [e.friend]); });
    K.on("sortNet", e => { if (e?.friend) done("sortnet", [e.friend]); });
    K.on("truckGlow", e => { if (e?.friend) done("truckglow", [e.friend]); });
    K.on("bitMend", e => { if (e?.friend) done("bitmend", [e.friend]); });
    K.on("fieldDitch", e => { if (e?.friend) done("fieldditch", [e.friend]); });
    K.on("gearBox", e => { if (e?.friend) done("gearbox", [e.friend]); });
    K.on("bloomPlot", e => { if (e?.friend) done("bloomplot", [e.friend]); });
    K.on("roomRoster", e => { if (e?.friend) done("roomroster", [e.friend]); });
    K.on("stickMath", e => { if (e?.friend) done("stickmath", [e.friend]); });
    K.on("feedCart", e => { if (e?.friend) done("feedcart", [e.friend]); });
    K.on("mobileHang", e => { if (e?.friend) done("mobilehang", [e.friend]); });
    K.on("truthCard", e => { if (e?.friend) done("truthcard", [e.friend]); });
    K.on("puckSlide", e => { if (e?.friend) done("puckslide", [e.friend]); });
    K.on("dominoBox", e => { if (e?.friend) done("dominobox", [e.friend]); });
    K.on("waffleBite", e => { if (e?.friend) done("wafflebite", [e.friend]); });
    K.on("untangle", e => { if (e?.friend) done("untangle", [e.friend]); });
    K.on("spinShelf", e => { if (e?.friend) done("spinshelf", [e.friend]); });
    K.on("ringLock", e => { if (e?.friend) done("ringlock", [e.friend]); });
    K.on("mealRun", e => { if (e?.friend) done("mealrun", [e.friend]); });
    K.on("potBot", e => { if (e?.friend) done("potbot", [e.friend]); });
    K.on("tteokEnds", e => { if (e?.friend) done("tteokends", [e.friend]); });
    K.on("heavySwap", e => { if (e?.friend) done("heavyswap", [e.friend]); });
    K.on("snowLink", e => { if (e?.friend) done("snowlink", [e.friend]); });
    K.on("sampleTray", e => { if (e?.friend) done("sampletray", [e.friend]); });
    K.on("bookStack", e => { if (e?.friend) done("bookstack", [e.friend]); });
    K.on("pieCut", e => { if (e?.friend) done("piecut", [e.friend]); });
    K.on("darkExit", e => { if (e?.friend) done("darkexit", [e.friend]); });
    K.on("dormLeague", e => { if (e?.friend) done("dormleague", [e.friend]); });
    K.on("lightStrand", e => { if (e?.friend) done("lightstrand", [e.friend]); });
    K.on("carpetTile", e => { if (e?.friend) done("carpettile", [e.friend]); });
    K.on("shuntYard", e => { if (e?.friend) done("shuntyard", [e.friend]); });
    K.on("eqBalance", e => { if (e?.friend) done("eqbalance", [e.friend]); });
    K.on("debateSplit", e => { if (e?.friend) done("debatesplit", [e.friend]); });
    K.on("stageCheck", e => { if (e?.friend) done("stagecheck", [e.friend]); });
    K.on("winterCamp", e => { if (e?.friend) done("wintercamp", [e.friend]); });
    K.on("wireBond", e => { if (e?.friend) done("wirebond", [e.friend]); });
    K.on("fairBooths", e => { if (e?.friend) done("fairbooths", [e.friend]); });
    K.on("deadLock", e => { if (e?.friend) done("deadlock", [e.friend]); });
    K.on("thermoRoom", e => { if (e?.friend) done("thermoroom", [e.friend]); });
    K.on("railLight", e => { if (e?.friend) done("raillight", [e.friend]); });
    K.on("fireLane", e => { if (e?.friend) done("firelane", [e.friend]); });
    K.on("jointStage", e => { if (e?.friend) done("jointstage", [e.friend]); });
    K.on("trailSplit", e => { if (e?.friend) done("trailsplit", [e.friend]); });
    K.on("lockerSpot", e => { if (e?.friend) done("lockerspot", [e.friend]); });
    K.on("seatLedger", e => { if (e?.friend) done("seatledger", [e.friend]); });
    K.on("kmapCover", e => { if (e?.friend) done("kmapcover", [e.friend]); });
    K.on("plotSplit", e => { if (e?.friend) done("plotsplit", [e.friend]); });
    K.on("readMerge", e => { if (e?.friend) done("readmerge", [e.friend]); });
    K.on("cartSplit", e => { if (e?.friend) done("cartsplit", [e.friend]); });
    K.on("markerPanel", e => { if (e?.friend) done("markerpanel", [e.friend]); });
    K.on("ineqGrid", e => { if (e?.friend) done("ineqgrid", [e.friend]); });
    K.on("shipPlan", e => { if (e?.friend) done("shipplan", [e.friend]); });
    K.on("passPlan", e => { if (e?.friend) done("passplan", [e.friend]); });
    K.on("numberShade", e => { if (e?.friend) done("numbershade", [e.friend]); });
    K.on("stallMap", e => { if (e?.friend) done("stallmap", [e.friend]); });
    K.on("labMove", e => { if (e?.friend) done("labmove", [e.friend]); });
    K.on("expoVan", e => { if (e?.friend) done("expovan", [e.friend]); });
    K.on("dumplingRun", e => { if (e?.friend) done("dumplingrun", [e.friend]); });
    K.on("blockTown", e => { if (e?.friend) done("blocktown", [e.friend]); });
    K.on("dropTest", e => { if (e?.friend) done("droptest", [e.friend]); });
    K.on("gardenHose", e => { if (e?.friend) done("gardenhose", [e.friend]); });
    K.on("gpuPack", e => { if (e?.friend) done("gpupack", [e.friend]); });
    K.on("pegJump", e => { if (e?.friend) done("pegjump", [e.friend]); });
    K.on("rnaFold", e => { if (e?.friend) done("rnafold", [e.friend]); });
    K.on("sandBag", e => { if (e?.friend) done("sandbag", [e.friend]); });
    K.on("taAssign", e => { if (e?.friend) done("taassign", [e.friend]); });
    K.on("careVisit", e => { if (e?.friend) done("carevisit", [e.friend]); });
    K.on("dicing", e => { if (e?.friend) done("dicing", [e.friend]); });
    K.on("guardPost", e => { if (e?.friend) done("guardpost", [e.friend]); });
    K.on("bindery", e => { if (e?.friend) done("bindery", [e.friend]); });
    K.on("muralWalk", e => { if (e?.friend) done("muralwalk", [e.friend]); });
    K.on("downLink", e => { if (e?.friend) done("downlink", [e.friend]); });
    K.on("choirPhoto", e => { if (e?.friend) done("choirphoto", [e.friend]); });
    K.on("seqAlign", e => { if (e?.friend) done("seqalign", [e.friend]); });
    K.on("stampRoute", e => { if (e?.friend) done("stamproute", [e.friend]); });
    K.on("proctorSeat", e => { if (e?.friend) done("proctorseat", [e.friend]); });
    K.on("busCharge", e => { if (e?.friend) done("buscharge", [e.friend]); });
    K.on("dueBoard", e => { if (e?.friend) done("dueboard", [e.friend]); });
    K.on("stepBridge", e => { if (e?.friend) done("stepbridge", [e.friend]); });
    K.on("bitGrid", e => { if (e?.friend) done("bitgrid", [e.friend]); });
    K.on("outingGuide", e => { if (e?.friend) done("outingguide", [e.friend]); });
    K.on("doublePark", e => { if (e?.friend) done("doublepark", [e.friend]); });
    K.on("alleyLamp", e => { if (e?.friend) done("alleylamp", [e.friend]); });
    K.on("inkFlood", e => { if (e?.friend) done("inkflood", [e.friend]); });
    K.on("peerMatch", e => { if (e?.friend) done("peermatch", [e.friend]); });
    K.on("toolBench", e => { if (e?.friend) done("toolbench", [e.friend]); });
    K.on("ferryCross", e => { if (e?.friend) done("ferrycross", [e.friend]); });
    K.on("fiberNet", e => { if (e?.friend) done("fibernet", [e.friend]); });
    K.on("mathKids", e => { if (e?.friend) done("mathkids", [e.friend]); });
    K.on("coursePlan", e => { if (e?.friend) done("courseplan", [e.friend]); });
    K.on("flyerRoute", e => { if (e?.friend) done("flyerroute", [e.friend]); });
    K.on("roomBook", e => { if (e?.friend) done("roombook", [e.friend]); });
    K.on("saltSort", e => { if (e?.friend) done("saltsort", [e.friend]); });
    K.on("huffZip", e => { if (e?.friend) done("huffzip", [e.friend]); });
    K.on("tentPlot", e => { if (e?.friend) done("tentplot", [e.friend]); });
    K.on("sweepRoute", e => { if (e?.friend) done("sweeproute", [e.friend]); });
    K.on("boxPush", e => { if (e?.friend) done("boxpush", [e.friend]); });
    K.on("bazaarChange", e => { if (e?.friend) done("bazaarchange", [e.friend]); });
    K.on("slideToy", e => { if (e?.friend) done("slidetoy", [e.friend]); });
    K.on("pourLab", e => { if (e?.friend) done("pourlab", [e.friend]); });
    K.on("lightsOut", e => { if (e?.friend) done("lightsout", [e.friend]); });
    K.on("dotsBox", e => { if (e?.friend) done("dotsbox", [e.friend]); });
    K.on("washRun", e => { if (e?.friend) done("washrun", [e.friend]); });
    K.on("rampMap", e => { if (e?.friend) done("rampmap", [e.friend]); });
    K.on("shelfSort", e => { if (e?.friend) done("shelfsort", [e.friend]); });
    K.on("oldSafe", e => { if (e?.friend) done("oldsafe", [e.friend]); });
    K.on("sangaji", e => { if (e?.friend) done("sangaji", [e.friend]); });
    K.on("centerSlots", e => { if (e?.friend) done("centerslots", [e.friend]); });
    K.on("boxNet", e => { if (e?.friend) done("boxnet", [e.friend]); });
    K.on("kidShuttle", e => { if (e?.friend) done("kidshuttle", [e.friend]); });
    K.on("banquetOrder", e => { if (e?.friend) done("banquet", [e.friend]); });
    K.on("wifiPlan", e => { if (e?.friend) done("wifiplan", [e.friend]); });
    K.on("truckLoad", e => { if (e?.friend) done("truckload", [e.friend]); });
    K.on("hangShow", e => { if (e?.friend) done("hangshow", [e.friend]); });
    K.on("pcrPrimer", e => { if (e?.friend) done("pcrprimer", [e.friend]); });
    K.on("foodBank", e => { if (e?.friend) done("foodbank", [e.friend]); });
    K.on("logicGate", e => { if (e?.friend) done("logicgate", [e.friend]); });
    K.on("robotArm", e => { if (e?.friend) done("robotarm", [e.friend]); });
    K.on("quakeFind", e => { if (e?.friend) done("quakefind", [e.friend]); });
    K.on("rankVote", e => { if (e?.friend) done("rankvote", [e.friend]); });
    K.on("streamBugs", e => { if (e?.friend) done("streambugs", [e.friend]); });
    K.on("cipherNight", e => { if (e?.friend) done("ciphernight", [e.friend]); });
    K.on("thinning", e => { if (e?.friend) done("thinning", [e.friend]); });
    K.on("counterBal", e => { if (e?.friend) done("counterbal", [e.friend]); });
    K.on("pvArray", e => { if (e?.friend) done("pvarray", [e.friend]); });
    K.on("centrifuge", e => { if (e?.friend) done("centrifuge", [e.friend]); });
    K.on("abTest", e => { if (e?.friend) done("abtest", [e.friend]); });
    K.on("mediate", e => { if (e?.friend) done("mediate", [e.friend]); });
    K.on("orienteer", e => { if (e?.friend) done("orienteer", [e.friend]); });
    K.on("lineBalance", e => { if (e?.friend) done("linebalance", [e.friend]); });
    K.on("scopeBuild", e => { if (e?.friend) done("scopebuild", [e.friend]); });
    K.on("marketLunch", e => { if (e?.friend) done("marketlunch", [e.friend]); });
    K.on("chipTest", e => { if (e?.friend) done("chiptest", [e.friend]); });
    K.on("turtleBug", e => { if (e?.friend) done("turtlebug", [e.friend]); });
    K.on("inkNote", e => { if (e?.friend) done("inknote", [e.friend]); });
    K.on("journalClub", e => { if (e?.friend) done("journalclub", [e.friend]); });
    K.on("anchovyBox", e => { if (e?.friend) done("anchovybox", [e.friend]); });
    K.on("maker3d", e => { if (e?.friend) done("maker3d", [e.friend]); });
    K.on("folkGames", e => { if (e?.friend) done("folkgames", [e.friend]); });
    K.on("lunchRush", e => { if (e?.friend) done("lunchrush", [e.friend]); });
    K.on("mineral", e => { if (e?.friend) done("mineral", [e.friend]); });
    K.on("spectro", e => { if (e?.friend) done("spectro", [e.friend]); });
    K.on("janggi", e => { if (e?.friend) done("janggi", [e.friend]); });
    K.on("pipeFix", e => { if (e?.friend) done("pipes", [e.friend]); });
    K.on("flyCross", e => { if (e?.friend) done("fly", [e.friend]); });
    K.on("stoneSkip", e => { if (e?.friend) done("skip", [e.friend]); });
    K.on("sikhye", e => { if (e?.friend) done("sikhye", [e.friend]); });
    K.on("kenken", e => { if (e?.friend) done("mathcafe", [e.friend]); });
    K.on("samul", e => { if (e?.friend) done("samul", [e.friend]); });
    K.on("laserMaze", e => { if (e?.friend) done("optics", [e.friend]); });
    K.on("ledCanopy", e => { if (e?.friend) done("canopy", [e.friend]); });
    K.on("geiger", e => { if (e?.friend) done("geiger", [e.friend]); });
    K.on("waterFilter", e => { if (e?.friend) done("filter", [e.friend]); });
    K.on("pancakeSort", e => { if (e?.friend) done("flip", [e.friend]); });
    K.on("titration", e => { if (e?.friend) done("lab2", [e.friend]); });
    K.on("waterRocket", e => { if (e?.friend) done("rocket", [e.friend]); });
    K.on("ledBadge", e => { if (e?.friend) done("solder", [e.friend]); });
    K.on("paperBridge", e => { if (e?.friend) done("bridge", [e.friend]); });
    K.on("jegi", e => { if (e?.friend) done("jegi", [e.friend]); });
    K.on("volleyScore", e => { if (e?.friend) done("volley", [e.friend]); });
    K.on("sweetPotato", e => { if (e?.friend) done("potato", [e.friend]); });
    K.on("choir", e => { if (e?.friend) done("choir", [e.friend]); });
    K.on("woodshop", e => { if (e?.friend) done("wood", [e.friend]); });
    K.on("jokgu", e => { if (e?.mates?.length) done("jokgu", e.mates); });
    K.on("hoops", e => { if (e?.mates?.length) done("hoops", e.mates); });
    K.on("kayak", e => { if (e?.mate) done("kayak", [e.mate]); });
    K.on("gyeryong", e => { if (e?.mate) done("maple", [e.mate]); });
    K.on("peak", e => { if (e?.mate && e.ok) done("peak", [e.mate]); });
    K.on("sejongTrip", e => { if (e?.mate) done("sejong", [e.mate]); });
    K.on("billiards", e => { if (e?.mate) done("cue", [e.mate]); });
    K.on("comicCafe", e => { if (e?.mate) done("comic", [e.mate]); });
    K.on("badminton", e => { if (e?.mate) done("shuttle", [e.mate]); });
    K.on("rootPark", e => { if (e?.friend) done("roots", [e.friend]); });
    K.on("zooDay", e => { if (e?.step === "done") done("zoo", [e.mate]); });
    K.on("climb", e => done("climb", [e?.mate]));
    K.on("bathHouse", e => done("bath", [e?.mate]));
    K.on("teaHouse", e => done("tea", [e?.mate]));
    K.on("museum", e => done("lab", [e?.mate]));
    K.on("campTrip", e => done("camp", e?.ids || []));
    K.on("sled", e => done("sled", e?.ids || []));
    K.on("hotpot", e => done("pot", e?.ids || []));
    K.on("plog", e => done("plog", e?.ids || []));
    K.on("xmasEve", e => done("xmas", e?.ids || []));
    K.on("countdown", e => done("count", e?.ids || []));
    K.on("fountainShow", e => done("fountain", [e?.mate]));
    // 타슈는 같이 탄 사람이 기록되지 않아, 밤(19~24시)에 타면 초대한 친구와 탄 것으로 친다
    K.on("tashuRide", () => { const c = S.cur; if (c?.kind === "tashu" && h() >= 19) done("tashu", [c.id]); });
    let acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 4000) return; acc = now;
      if (S.cur && d() > S.cur.until) { const c = S.cur; S.cur = null; save(); K.toast?.(`📨 ${nm(c.id)}: ` + L("\"어제 못 갔네. 다음에 또 가자!\"", "\"We missed it yesterday. Next time!\"")); }
      if (S.cur || S.last === d() || K.finale?.active) return;
      const x = h(); if (x < 9 || x >= 20) return;
      if (!NOW && Math.random() > 0.08) return;
      const fs = friends(), ks = avail(); if (!fs.length || !ks.length) return;
      make(fs[Math.floor(Math.random() * fs.length)], ks[Math.floor(Math.random() * ks.length)]);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const c = S.cur; if (!c) return null;
      const k = KINDS[c.kind], t = L(`${nm(c.id)}의 초대: ${k[1][0]}`, `${nm(c.id)}'s invite: ${k[1][1]}`), m = L(`같이 하면 우정 +4` + (c.until > d() ? ", 내일까지" : ", 오늘까지"), `+4 friendship together` + (c.until > d() ? ", until tomorrow" : ", today only"));
      const q = (K.transit?.places?.() || []).find(p => p.id === k[4]);
      if (q) return { ic: k[0], color: "#d08ab0", t, m, x: q.x, z: q.z, place: K.transit?.nameOf?.(k[4]) || k[4] };
      const B = (K.buildings || []).find(b => b?.b?.d === k[4]);
      return B?.c ? { ic: k[0], color: "#d08ab0", t, m, x: B.c[0], z: B.c[1], place: k[4] } : { ic: k[0], color: "#d08ab0", t, m: c.kind === "tashu" ? L("밤 7시 넘어 정류장에서 타슈 타기", "Ride a Tashu from a stop after 7 p.m.") : m, go: () => K.transit?.open?.() };
    });
    K.invites = { make, KINDS, get cur() { return S.cur; }, get state() { return S; } };
  });
})();
