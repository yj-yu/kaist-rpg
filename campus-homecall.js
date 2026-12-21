/* campus-homecall.js: 📞 일요일 저녁 집 전화. 일요일 19~22시에 엄마한테서 전화가 온다(한 주 한 번, 알림과 목표판 줄).
   - 세 물음: 밥은 잘 먹니(라면으로 버틴다고 하면 이틀 뒤 반찬 택배 mom_banchan 둘), 이번 주에 뭐 했니(그 주에 실제로 한 일 가운데 최대 셋, 없으면 "공부만"), 힘든 건 없니(엄마는 어떠냐고 되물으면 엄마가 반가워함).
   - 그 주에 한 일은 이벤트로 센다: 버스나 지하철, 친구와 가까워짐, 시험, 시내 이야기, 화분, 팟캐스트, 방 청소, 알바.
   - 끝나면 기분(fun, social) +, XP.
   이벤트 homeCall {week, topic, ramen, askBack}
   API: KRPG.homeCall = {open(), ring(), answer(stage, k), topics(), live(), state}  저장 "kaist.homecall.v1"  끄기 ?homecall=0, 시험 ?homecallany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]homecall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.homecall.v1", ANY = /[?&]homecallany=1\b/.test(location.search);
  // 그 주 한 일: [이름, 이벤트들, 판정, 말하기, 엄마 반응]
  const DID = [
    ["transit", ["busRide"], e => e?.mode !== "taxi", ["버스랑 지하철 타고 대전 여기저기 다녔어", "I rode buses and the subway all over Daejeon"], ["\"벌써 대전 사람 다 됐네. 차 조심하고.\"", "\"Already a local. Watch out for cars.\""]],
    ["friends", ["bondLevel"], () => true, ["친구랑 더 친해졌어", "Got closer with a friend"], ["\"친구 잘 사귀는 게 제일이야. 언제 한번 데려와.\"", "\"Good friends are everything. Bring them home sometime.\""]],
    ["exam", ["exam"], () => true, ["시험 봤어", "Took an exam"], ["\"잘 봤든 못 봤든 밥은 먹고 해.\"", "\"Good or bad, eat something.\""]],
    ["story", ["addressLine", "uglyTomato", "emptyLeash", "afterBell", "plusOne", "welcomeSign", "halfSsam", "hundredDays", "livingCharge", "fourWords", "lastRow", "cartLane", "fiveThirty", "comingDay", "seatKept", "nineBench", "pastaBridge", "snailWords", "holdLine", "eveningDuet", "adoboNight", "lastSprint", "greaseHand", "shortSleeve", "nightCarer", "nameCall", "raiseHand", "debtList", "tavlaTea", "noDebut", "twelveYears", "sirenMorning", "featherWeight", "halfMoon", "fiveCard", "hedgeHome", "talkBoard", "sorryLetter", "thirdPeriod", "lastList", "lastBet", "threeStroll", "cradleYear", "eyeLevel", "twoName", "lateWalk", "oneThing", "twoBrush", "frameFaces", "commaCafe", "songHello", "seaBetween", "pipetteHand", "fifteenGram", "buzzVoice", "acornWord", "tenChecks", "eightFinger", "lowFloor", "silverPad", "obokLap", "thidaWord", "raccoonBoard", "newWall", "carerKid", "oneStop", "oneLegBreak", "hatDay", "shakySeal", "keyReturn", "dadBraid", "sameColor", "midnightCharge", "goryeoRoots", "nongma", "soberDay", "swingDad", "yellowPage", "letterDesk", "haegeumTic", "doorBag", "threeSeconds", "lastFarewell", "dawnTofu", "oldJeogori", "quietHour", "firstMeal", "youngCare", "wormBox", "shareCab", "handShoe", "ringRing", "blossomWalk", "blueLight", "firstErrand", "aptCast", "railHouse", "benchChess", "alleyPlate", "budgetStop", "failNight", "kidClinic", "memoryShop", "guideRun", "roomCheck", "smellMap", "firstPedal", "roofCoat", "soloTrain", "aedMap", "twigHut", "firstContract", "hillRoute", "toolLib", "dayShop", "hanjiDoor", "sortBoard", "toadPond", "scamText", "longRope", "puppyWalk", "hearingAid", "steppingStone", "liftPause", "stairPulley", "streetMag", "wingCount", "oldWorkbook", "juryBox", "boardTable", "playDesign", "seedLib", "shareFridge", "meterQuilt", "stewBattle", "swingGift", "plantClinic", "nightRoute", "guardRest", "berryFarm", "plazaSax", "uniformSwap", "cornStall", "alleyFire", "rollerNight", "lakeDuck", "morningCart", "woodBoat", "deerPath", "wheelHoop", "dawnLine", "parkPuzzle", "kestrelNest", "brassBand", "skateLot", "granCafe", "sockSeat", "pepperRoof", "cherryMove", "banhMi", "alleyChair", "nightCare", "liftBoard", "puppetShow", "rainWatch", "doorName", "darkHour", "granNote", "lakeVillage", "firstRoom", "lifePhoto", "lastClass", "jangDok", "cricketField", "tugRope", "owlBus", "jobCard", "riderRest", "flowerGate", "alleySound", "longGreen", "gateBall", "poemWall", "sideGate", "newStop", "scrollGift", "boxStop", "knifeGrind", "priceTag", "openFactory", "braillePath", "whyBox", "villageCast", "harmonica", "rooftopFilm", "phoneBooth", "terminalPiano", "ginkgo", "umbrellaBin", "dictation", "nightExam", "firstSwim", "kidPaper", "cottonQuilt", "touchBook", "bansang", "bojagi", "shareBike", "poomsae", "handTalk", "recordShop", "tramwork", "expoPass", "oldSeeds", "bookBus", "blinkLight", "footBath", "cinemaSign", "canteen", "watchShop", "morningClub", "rooftopBees", "laundrySuit", "oilMill", "shoeBooth", "postcards", "oldRadio", "pingClub", "lastRoute", "recital", "nightGuard", "kiteMaker", "cellist"], e => e?.done, ["시내에서 만난 분을 도와 드렸어", "I helped someone I met downtown"], ["\"우리 애가 그런 것도 하고. 엄마가 자랑할 데가 없네.\"", "\"Look at you. I have no one to brag to about this.\""]],
    ["plant", ["windowPlant"], e => e?.act === "stage", ["방에서 키우는 화분이 컸어", "The plant in my room grew"], ["\"너 어릴 때 선인장도 말려 죽였잖아. 사진 보내 봐.\"", "\"You killed a cactus as a kid. Send me a picture.\""]],
    ["podcast", ["podcast"], () => true, ["친구랑 팟캐스트 녹음했어", "Recorded a podcast with a friend"], ["\"그게 뭔데? 링크 보내, 아빠랑 들어 볼게.\"", "\"What's that? Send the link, Dad and I will listen.\""]],
    ["chores", ["chores"], () => true, ["룸메이트랑 방 청소 나눠서 했어", "Split the room cleaning with my roommate"], ["\"집에선 안 하던 걸. 룸메이트한테 잘해.\"", "\"You never did that at home. Be nice to your roommate.\""]],
    ["sibling", ["siblingVisit"], e => !e?.missed, ["지우 데리고 대전 구경시켜 줬어", "Showed Jiwoo around Daejeon"], ["\"걔가 집에 와서 하루 종일 네 얘기만 하더라.\"", "\"Jiwoo came home and talked about you all day.\""]],
    ["tutor", ["siblingTutor"], e => e?.ok, ["지우 숙제 봐 줬어", "Helped Jiwoo with homework"], ["\"그래서 걔가 요즘 수학 시간에 안 잔대. 고맙다.\"", "\"So that's why Jiwoo stays awake in math now. Thank you.\""]],
    ["santa", ["santa"], e => e?.step === "deliver", ["아동센터에서 산타 했어", "Played Santa at a children's center"], ["\"우리 애가 산타를 다 하네. 사진 있으면 보내 줘.\"", "\"My kid, playing Santa. Send me a photo if you have one.\""]],
    ["dormmove", ["dormMove"], e => e?.step === "done", ["기숙사 방 옮겼어", "Moved dorm rooms"], ["\"새 방은 볕 잘 들어? 이불 한 번 털어서 깔아.\"", "\"Does the new room get sun? Shake out the duvet before you lay it.\""]],
    ["ticket", ["ticketing"], e => e?.step === "show", ["친구랑 공연 보고 왔어", "Went to a concert with a friend"], ["\"재밌었겠다. 그래도 귀 조심해, 스피커 앞에 서지 말고.\"", "\"Sounds fun. Mind your ears, don't stand by the speakers.\""]],
    ["petsit", ["petSit"], e => e?.step === "visit", ["친구 고양이 밥 주러 다녔어", "Fed a friend's cat"], ["\"남의 집 열쇠 맡는 건 믿는다는 뜻이야. 잘했네.\"", "\"Holding someone's house key means they trust you. Good on you.\""]],
    ["bookclub", ["bookClub"], e => e?.step === "meet", ["동네 독서 모임 나갔어", "Went to a neighborhood book club"], ["\"책 읽는 친구들 사귀었구나. 엄마도 다 읽으면 그 책 좀 보내 줘.\"", "\"Making friends who read, good. Send me that book when you're done.\""]],
    ["hometutor", ["homeTutor"], e => e?.step === "lesson", ["과외 시작했어", "Started tutoring"], ["\"남 가르치다 보면 너도 공부가 된다. 저녁은 꼭 먹고 가.\"", "\"Teaching others teaches you too. Eat dinner before you go.\""]],
    ["langtest", ["langTest"], e => e?.step === "enter", ["어학 시험 봤어", "Took a language test"], ["\"아침 일찍 고생했네. 결과 나오면 엄마한테 제일 먼저 말해.\"", "\"Early morning, well done. Tell me first when the results come out.\""]],
    ["room", ["roomHunt"], () => true, ["친구 자취방 보러 같이 다녔어", "Went room hunting with a friend"], ["\"너도 나중에 방 구할 때 수압이랑 곰팡이부터 봐. 엄마 말 들어.\"", "\"When you look for a place, check water pressure and mold first. Listen to your mom.\""]],
    ["dano", ["dano"], e => e?.part === "ssireum", ["단옷날에 친구랑 씨름했어", "Wrestled a friend on Dano"], ["\"허리 조심해라. 할아버지가 젊을 때 마을 씨름 장사였던 거 알지?\"", "\"Mind your back. You know Grandpa was the village ssireum champ, right?\""]],
    ["seehome", ["seeHome"], () => true, ["밤에 친구 동네까지 바래다줬어", "Saw a friend home late at night"], ["\"착하네. 근데 너는 어떻게 왔어? 늦게 다니지 마.\"", "\"Sweet of you. But how did YOU get back? Don't stay out so late.\""]],
    ["wake", ["wakeCall"], e => e?.ok, ["시험날 친구 모닝콜 해 줬어", "Gave a friend a wake-up call on exam day"], ["\"너는 알람 잘 듣고 다니지? 엄마가 전화해 줄까?\"", "\"And you hear your own alarm, right? Want me to call you?\""]],
    ["books", ["bookPass"], e => e?.ok, ["후배한테 책 물려줬어", "Gave my old textbook to a junior"], ["\"잘했네. 너도 선배들한테 책 많이 얻었잖아.\"", "\"Good. You got plenty of books from your seniors too.\""]],
    ["babyak", ["babyak"], () => true, ["후배 밥 사 줬어", "Treated a freshman to a meal"], ["\"네가 벌써 선배라니. 근데 너 밥 사 줄 돈은 있어?\"", "\"You, a sunbae already? Do you even have money for that?\""]],
    ["peaks", ["peak"], e => e?.ok, ["대전 산 정상 올라가서 도장 찍었어", "Climbed a Daejeon mountain and got the summit stamp"], ["\"무릎 조심하고. 내려올 때가 더 위험하다.\"", "\"Mind your knees. Coming down is the dangerous part.\""]],
    ["sugang", ["sugang"], e => e?.got?.length === 3, ["수강신청 세 과목 다 잡았어", "Got all three courses in registration"], ["\"그게 그렇게 어렵다며? 손 빠르네.\"", "\"I hear that's hard. Quick fingers!\""]],
    ["typhoon", ["typhoonNight"], () => true, ["태풍 날 기숙사에서 친구들이랑 있었어", "Rode out the typhoon in the dorm with friends"], ["\"창문은 잘 닫았고? 다친 데 없으면 됐다.\"", "\"Windows shut tight? As long as no one got hurt.\""]],
    ["cupGrid", ["cupGrid"], () => true, ["기숙사 새내기 환영회 준비 알바했어", "I worked a shift setting up the dorm freshman welcome party"], ["\"단 거 너무 많이 먹지 말고\"", "\"Don't eat too many sweets\""]],
    ["diceBox", ["diceBox"], () => true, ["경로당에서 어르신들이랑 숫자판 놀이했어", "I played a number box game with the elders at a senior center"], ["\"할머니한테도 그 놀이 가르쳐 드려\"", "\"Teach that game to Grandma too\""]],
    ["signShift", ["signShift"], () => true, ["기숙사 축제 글자판 고치는 알바했어", "I worked a shift fixing the dorm festival sign"], ["\"사다리 탈 땐 꼭 누구 잡아 달라고 해\"", "\"Always have someone hold the ladder\""]],
    ["botDock", ["botDock"], () => true, ["과학관에서 아이들한테 로봇 시범 보였어", "I ran robot demos for kids at a science museum"], ["\"너도 어릴 때 그 과학관 좋아했잖아\"", "\"You loved that science museum as a kid\""]],
    ["crateClear", ["crateClear"], () => true, ["학교 식당 창고 정리 알바했어", "I worked a shift clearing the campus dining storeroom"], ["\"무거운 건 허리 말고 다리로 들어\"", "\"Lift with your legs, not your back\""]],
    ["stallPlan", ["stallPlan"], () => true, ["대전역 시장 야시장 매대 자리 나누는 거 도왔어", "I helped lay out stalls at the Daejeon Station night market"], ["\"시장 가면 떡볶이 하나 사 먹고 와\"", "\"Grab some tteokbokki while you're at the market\""]],
    ["lightBox", ["lightBox"], () => true, ["기숙사 과학 부스에서 숨은 구슬 찾기 시범 보였어", "I demoed a hidden marble game at a dorm science booth"], ["\"너 어릴 때 과학관 가면 안 나오려고 했잖아\"", "\"As a kid you never wanted to leave the science museum\""]],
    ["toyTurn", ["toyTurn"], () => true, ["장난감 도서관에서 반납 장난감 정리했어", "I sorted returned toys at a toy library"], ["\"네 어릴 때 장난감도 아직 창고에 있어\"", "\"Your childhood toys are still in the storeroom\""]],
    ["pebblePath", ["pebblePath"], () => true, ["기숙사 안뜰에 자갈 정원 깔았어", "I laid a pebble garden in the dorm courtyard"], ["\"허리 조심해, 쪼그려 앉아 일하면 금방 아파\"", "\"Mind your back. Squatting all day wears you out\""]],
    ["petVan", ["petVan"], () => true, ["입양 행사에서 쉼터 동물들 승합차로 옮겼어", "I drove shelter animals to an adoption fair"], ["\"사진 있으면 보내 봐, 한 마리 데려올까\"", "\"Send photos. Maybe we adopt one\""]],
    ["targetNum", ["targetNum"], () => true, ["기숙사 보드게임 밤에서 숫자 카드 판을 진행했어", "I ran the number card table at the dorm board game night"], ["\"명절에 사촌들이랑 해 봐\"", "\"Try it with your cousins at the holidays\""]],
    ["patchQuilt", ["patchQuilt"], () => true, ["복지관 조각보 교실에서 천 고르는 걸 도왔어", "I helped choose fabrics at a welfare center patchwork class"], ["\"집에 있는 자투리 천도 갖다 드려\"", "\"Bring them our leftover fabric scraps too\""]],
    ["lockCipher", ["lockCipher"], () => true, ["기숙사 사물함 비밀번호를 기호 덧셈으로 풀었어", "I cracked dorm locker codes written as symbol sums"], ["\"그 머리로 우리 집 현관 비번도 바꿔 줘\"", "\"Use that brain to change our door code too\""]],
    ["spongeCube", ["spongeCube"], () => true, ["어린이 물감 놀이터 바닥 닦는 봉사를 했어", "I cleaned the floor at a kids' paint playground"], ["\"네 방바닥도 그렇게 좀 닦아\"", "\"Clean your own floor like that too\""]],
    ["mirrorHouse", ["mirrorHouse"], () => true, ["기숙사 축제 거울방 꾸미는 알바를 했어", "I set up a mirror room for the dorm festival"], ["\"무서운 거 잘 못 보면서\"", "\"You, who can't even watch scary movies?\""]],
    ["horsePath", ["horsePath"], () => true, ["경로당 장기 교실에서 마 길 번호표 만드는 봉사를 했어", "I made horse path sheets for a senior center janggi class"], ["\"할아버지 장기 상대 좀 해 드려\"", "\"Play a round of janggi with your grandpa sometime\""]],
    ["cableDuct", ["cableDuct"], () => true, ["학교 fMRI 센터 바닥에 케이블 덕트 까는 알바를 했어", "I laid cable ducts on the floor at the campus fMRI center"], ["\"뇌 사진도 찍어 봤어?\"", "\"Did you get a brain scan too?\""]],
    ["lanternPost", ["lanternPost"], () => true, ["유성 온천거리 등불 행렬 길 잇는 봉사를 했어", "I volunteered linking a lantern parade route on the Yuseong spa street"], ["\"사진 찍었으면 보내 줘\"", "\"Send pictures if you took any\""]],
    ["duesBook", ["duesBook"], () => true, ["기숙사 자치회 회비 장부 맞추는 알바를 했어", "I balanced the dorm council dues book"], ["\"우리 집 가계부도 한번 봐 줘\"", "\"Take a look at our household budget too\""]],
    ["fruitStall", ["fruitStall"], () => true, ["노은 시장에서 과일 좌판 놓는 봉사를 했어", "I volunteered setting up fruit stalls at the Noeun market"], ["\"좋은 사과 고르는 법도 배워 와\"", "\"Learn how to pick good apples while you're there\""]],
    ["starCeiling", ["starCeiling"], () => true, ["학교 로비 천장에 별 조명 다는 알바를 했어", "I hung star lights on a campus lobby ceiling"], ["\"우리 집 천장에도 하나 달아 줘\"", "\"Hang one on our ceiling too\""]],
    ["shutterDots", ["shutterDots"], () => true, ["대전역 시장 가게 셔터에 그림 칠하는 봉사를 했어", "I painted dot art on shop shutters at the station market"], ["\"사진 찍어서 보내, 액자에 넣게\"", "\"Send a photo, I'll frame it\""]],
    ["coralTank", ["coralTank"], () => true, ["학교 실험관에서 산호 수조 물 맞추는 알바를 했어", "I set water levels in coral tanks at a campus lab"], ["\"집 어항 물도 좀 갈아 줘\"", "\"Come change our fish tank water too\""]],
    ["medalCase", ["medalCase"], () => true, ["동네 운동회 메달 진열장 정리하는 봉사를 했어", "I rearranged a neighborhood sports day medal case"], ["\"너 어릴 때 운동회 달리기 기억나?\"", "\"Remember your sports day races as a kid?\""]],
    ["bulbMap", ["bulbMap"], () => true, ["학교 화단에 묻힌 튤립 구근 자리를 찾는 알바를 했어", "I mapped buried tulip bulbs in a campus flower bed"], ["\"봄에 꽃 피면 사진 보내\"", "\"Send a photo when they bloom\""]],
    ["blockTray", ["blockTray"], () => true, ["동네 어린이집에서 색 블록 정리하는 봉사를 했어", "I sorted color blocks at a neighborhood daycare"], ["\"너 어릴 때 블록 맨날 입에 넣었는데\"", "\"You used to put blocks in your mouth\""]],
    ["mouseMaze", ["mouseMaze"], () => true, ["학교 동물센터에서 생쥐 놀이 터널 바꿔 주는 알바를 했어", "I rearranged mouse play tunnels at the campus animal center"], ["\"쥐 무서워하던 애가 웬일이니\"", "\"Weren't you scared of mice?\""]],
    ["parkDeck", ["parkDeck"], () => true, ["동네 쉼터 공원에 평상 놓는 봉사를 했어", "I laid wooden platforms at a neighborhood rest park"], ["\"허리 조심하고, 무거운 건 둘이 들어\"", "\"Mind your back, lift the heavy ones together\""]],
    ["scooterCourse", ["scooterCourse"], () => true, ["동네 아이들 킥보드 교실 코스 그리는 봉사를 했어", "I chalked a scooter course for a kids' class"], ["\"헬멧은 꼭 씌웠지?\"", "\"Helmets on everyone, right?\""]],
    ["gardenRope", ["gardenRope"], () => true, ["학교 정원에 화단 울타리 치는 알바를 했어", "I roped off flower beds in a campus garden"], ["\"우리 텃밭도 좀 둘러 줘\"", "\"Come rope off our vegetable patch too\""]],
    ["playMat", ["playMat"], () => true, ["아파트 놀이터에 매트 까는 봉사를 했어", "I laid playground mats at an apartment complex"], ["\"너 어릴 때 놀이터 생각난다\"", "\"Reminds me of you at the playground as a kid\""]],
    ["spinTile", ["spinTile"], () => true, ["학교 디자인센터에서 타일 무늬 칠하는 알바를 했어", "I colored tile patterns at the campus design center"], ["\"우리 욕실 타일도 좀 골라 줘\"", "\"Help us pick bathroom tiles then\""]],
    ["fleaMat", ["fleaMat"], () => true, ["동네 벼룩시장 자리 잡는 봉사를 했어", "I laid out a neighborhood flea market"], ["\"쓸데없는 거 사 오진 않았지?\"", "\"You didn't buy junk, did you?\""]],
    ["soilCreek", ["soilCreek"], () => true, ["학교 원심기 실험실에서 흙 모형 채우는 알바를 했어", "I filled soil models at a campus centrifuge lab"], ["\"흙장난으로 돈도 버네\"", "\"Getting paid to play in the dirt, huh\""]],
    ["lilyRipple", ["lilyRipple"], () => true, ["동네 공원 연못에 수련 화분 띄우는 봉사를 했어", "I floated lily pots at a neighborhood park pond"], ["\"여름에 사진 보내 줘\"", "\"Send me a photo in summer\""]],
    ["gutterSlant", ["gutterSlant"], () => true, ["학교 연구센터 옥상에서 빗물 홈통 놓는 알바를 했어", "I laid rain gutters on a campus research roof"], ["\"높은 데선 조심해라\"", "\"Be careful up high\""]],
    ["magnetBox", ["magnetBox"], () => true, ["동네 도서관 어린이 자석 교실에서 봉사했어", "I volunteered at a library kids' magnet class"], ["\"애들 보는 게 제일 힘든데 대견하다\"", "\"Looking after kids is the hardest job. Proud of you\""]],
    ["sortNet", ["sortNet"], () => true, ["학교 회로 실습실에서 정렬 회로 꽂는 알바를 했어", "I built sorting circuits at a campus lab"], ["\"전기 만질 땐 조심하고\"", "\"Be careful around electricity\""]],
    ["truckGlow", ["truckGlow"], () => true, ["동네 야시장에서 푸드트럭 자리 잡는 봉사를 했어", "I helped park food trucks at a neighborhood night market"], ["\"맛있는 거 사 먹었어?\"", "\"Did you at least eat something good?\""]],
    ["bitMend", ["bitMend"], () => true, ["학교 모뎀 시험실에서 비트 고치는 알바를 했어", "I fixed flipped bits at a campus modem lab"], ["\"그래서 우리 집 와이파이는 왜 끊기니\"", "\"So why does our home wifi keep dropping?\""]],
    ["fieldDitch", ["fieldDitch"], () => true, ["주말농장에서 물길 파는 봉사를 했어", "I dug irrigation ditches at an allotment garden"], ["\"할아버지 논에 물 대던 거랑 똑같네\"", "\"Just like watering Grandpa's rice paddy\""]],
    ["gearBox", ["gearBox"], () => true, ["자동차 실험동에서 기어 조립 알바를 했어", "I assembled gearboxes at the automotive lab"], ["\"손가락 조심해\"", "\"Watch your fingers\""]],
    ["bloomPlot", ["bloomPlot"], () => true, ["아파트 단지 꽃밭 심기 봉사를 했어", "I helped plant flower beds at an apartment complex"], ["\"우리 베란다 화분도 좀 봐 줘\"", "\"Come look at our balcony plants too\""]],
    ["roomRoster", ["roomRoster"], () => true, ["교직원 숙소에서 택배 명단 정리 알바를 했어", "I sorted the parcel roster at the staff housing"], ["\"우리 집 택배도 좀 찾아 줘\"", "\"Find our missing parcel too, then\""]],
    ["stickMath", ["stickMath"], () => true, ["동네 어린이 도서관에서 수학 놀이 봉사를 했어", "I volunteered for math play at a children's library"], ["\"너 어릴 때 수학 싫어했잖아\"", "\"You used to hate math as a kid\""]],
    ["feedCart", ["feedCart"], () => true, ["학교 동물센터에서 사료 보급 알바를 했어", "I did a feed run shift at the campus animal center"], ["\"손은 잘 씻고 다녀\"", "\"Make sure you wash your hands\""]],
    ["mobileHang", ["mobileHang"], () => true, ["동네 나눔터에서 아기 모빌 만들기를 도왔어", "I helped make baby mobiles at a neighborhood center"], ["\"네 침대 위에도 모빌 있었는데\"", "\"You had a mobile over your crib too\""]],
    ["truthCard", ["truthCard"], () => true, ["기숙사 층 모임에서 게임 진행을 맡았어", "I hosted the game at our dorm floor meeting"], ["\"사람들 앞에서 말 잘했어?\"", "\"Did you speak up well in front of everyone?\""]],
    ["puckSlide", ["puckSlide"], () => true, ["동네 빙상장에서 아이들 하키 교실 도우미를 했어", "I helped at a kids' hockey class at a neighborhood rink"], ["\"넘어지지는 않았고?\"", "\"You didn't fall, did you?\""]],
    ["dominoBox", ["dominoBox"], () => true, ["기숙사 보드게임 대여함 정리 알바를 했어", "I sorted the dorm board game locker for a shift"], ["\"집에 있는 바둑알도 좀 세 줘\"", "\"Come count the go stones at home too\""]],
    ["waffleBite", ["waffleBite"], () => true, ["동네 나눔터에서 꼬마들이랑 와플 놀이를 했어", "I played a waffle game with kids at a neighborhood center"], ["\"너 어릴 때도 지면 울었는데\"", "\"You used to cry when you lost, too\""]],
    ["untangle", ["untangle"], () => true, ["기숙사 통신실 케이블 정리 알바를 했어", "I untangled the cables in a dorm network room"], ["\"집 공유기 선도 좀 봐 줘\"", "\"Come look at our router cables too\""]],
    ["spinShelf", ["spinShelf"], () => true, ["중앙시장 나눔 장터에서 진열 봉사를 했어", "I set up displays at the Central Market sharing stall"], ["\"시장 가면 과일 좀 사 와\"", "\"Grab some fruit while you're at the market\""]],
    ["ringLock", ["ringLock"], () => true, ["기숙사 분실물 사물함 고리 자물쇠를 풀었어", "I opened an old ring puzzle lock on the dorm lost-and-found"], ["\"할아버지가 그런 거 잘 푸셨는데\"", "\"Your grandpa used to be great at those\""]],
    ["mealRun", ["mealRun"], () => true, ["복지관에서 어르신 도시락 배달 봉사를 했어", "I delivered meals to seniors from a welfare center"], ["\"너 밥은 제때 먹고 다니니?\"", "\"Are you eating on time yourself?\""]],
    ["potBot", ["potBot"], () => true, ["기숙사 화단 물 주는 로봇 길을 짜는 알바를 했어", "I programmed a garden watering robot at the dorm"], ["\"집 화분에도 물 좀 주러 와\"", "\"Come water the plants at home too\""]],
    ["tteokEnds", ["tteokEnds"], () => true, ["경로당 할머니랑 떡 집기 놀이를 했어", "I played a rice cake game with a grandma at the senior center"], ["\"우리 엄마한테도 전화 좀 드려라\"", "\"Give your grandma a call too\""]],
    ["heavySwap", ["heavySwap"], () => true, ["기숙사 짐 보관실 상자 정리 알바를 했어", "I sorted boxes in the dorm storage room"], ["\"허리 조심해, 파스 보내 줄까?\"", "\"Watch your back. Want me to send pain patches?\""]],
    ["snowLink", ["snowLink"], () => true, ["유성 주민센터에서 눈길 골목 샛길 정하는 봉사를 했어", "I helped plan snowy alley shortcuts at a Yuseong community center"], ["\"우리 동네도 눈 오면 큰일인데\"", "\"Our street is a mess when it snows too\""]],
    ["sampleTray", ["sampleTray"], () => true, ["연구원에서 시료 트레이에 라벨 붙이는 알바를 했어", "I labeled sample trays at a research institute"], ["\"벌써 연구원이네\"", "\"A researcher already!\""]],
    ["bookStack", ["bookStack"], () => true, ["동네 작은도서관에서 반납 책 정리 봉사를 했어", "I sorted returned books at a community library"], ["\"네 방 책장부터 정리하지\"", "\"Maybe start with your own bookshelf\""]],
    ["pieCut", ["pieCut"], () => true, ["기숙사 생일 파티에서 파이 나누는 알바를 했어", "I cut pies at a dorm birthday party"], ["\"설에 떡 썰 때 불러야겠네\"", "\"We\'re calling you for the holiday rice cakes\""]],
    ["darkExit", ["darkExit"], () => true, ["원도심 건물 야간 개방에서 정전 대피 안내를 했어", "I guided an evacuation during a blackout at a downtown heritage building"], ["\"집에 손전등 배터리 있나 봐야겠다\"", "\"I should check our flashlight batteries\""]],
    ["dormLeague", ["dormLeague"], () => true, ["기숙사 층별 풋살 리그 일정을 짜는 알바를 했어", "I scheduled the dorm floor futsal league"], ["\"너는 뛰지는 않고?\"", "\"And you don\'t play?\""]],
    ["lightStrand", ["lightStrand"], () => true, ["도안 호수공원에 겨울 전구 다는 봉사를 했어", "I helped string winter lights at Doan Lake Park"], ["\"사진 찍어서 보내 봐\"", "\"Send me a photo\""]],
    ["carpetTile", ["carpetTile"], () => true, ["새 건물 라운지 카펫 까는 알바를 했어", "I laid carpet tiles in a new building lounge"], ["\"집 장판도 좀 깔아 주라\"", "\"Come redo our floor too\""]],
    ["shuntYard", ["shuntYard"], () => true, ["대전조차장 철도 체험의 날 봉사를 했어", "I volunteered at the Daejeon rail yard open day"], ["\"어릴 때 기차만 보면 안 떨어지더니\"", "\"You never left the trains alone as a kid\""]],
    ["eqBalance", ["eqBalance"], () => true, ["일반화학 예습지 정답 맞추는 알바를 했어", "I worked out answer keys for the general chem prelab"], ["\"엄마는 화학이 제일 싫었는데\"", "\"Chemistry was always my least favorite\""]],
    ["debateSplit", ["debateSplit"], () => true, ["엑스포 과학공원 청소년 토론 대회 봉사를 했어", "I volunteered at a youth debate at Expo Science Park"], ["\"너도 말로는 안 지잖아\"", "\"You never lose an argument either\""]],
    ["stageCheck", ["stageCheck"], () => true, ["노천극장 버스킹 음향 점검 알바를 했어", "I worked sound checks for busking at the outdoor theater"], ["\"추운데 공연은 무슨, 따뜻하게 입어\"", "\"Concerts in this cold? Bundle up\""]],
    ["winterCamp", ["winterCamp"], () => true, ["노은 지역아동센터 겨울 교실 선생님 모으는 봉사를 했어", "I helped line up winter class teachers at the Noeun kids' center"], ["\"너 어릴 때 방학 숙제 생각난다\"", "\"Reminds me of your vacation homework days\""]],
    ["wireBond", ["wireBond"], () => true, ["나노종합기술원에서 칩에 금선 붙이는 알바를 했어", "I worked bonding gold wires onto chips at the NanoFab"], ["\"금이면 좀 떼어 오지\"", "\"Gold? Bring a bit home\""]],
    ["fairBooths", ["fairBooths"], () => true, ["중앙시장 연말 나눔 장터 준비 봉사를 했어", "I helped plan the Central Market year-end charity fair"], ["\"시장 가면 붕어빵 사 먹고 와라\"", "\"Grab some fish-shaped buns while you're at the market\""]],
    ["deadLock", ["deadLock"], () => true, ["운영체제 실습 서버 멈춘 걸 풀어 주는 조교 알바를 했어", "I worked as a TA unfreezing the OS lab server"], ["\"그거 우리 집 공유기도 고칠 수 있냐\"", "\"So can you fix our home router too?\""]],
    ["thermoRoom", ["thermoRoom"], () => true, ["가양동 경로당에서 난방 기록 정리하는 봉사를 했어", "I helped a Gayang senior center sort out its heating logs"], ["\"할머니 댁 보일러도 좀 봐 드려라\"", "\"Check Grandma's boiler while you're at it\""]],
    ["railLight", ["railLight"], () => true, ["디자인학과 졸업 전시 조명 맞추는 알바를 했어", "I worked setting up lights for a design grad show"], ["\"전시 사진 좀 보내 봐\"", "\"Send me photos of the show\""]],
    ["fireLane", ["fireLane"], () => true, ["보문산 의용소방대 훈련 봉사를 했어", "I volunteered at a Bomunsan fire brigade drill"], ["\"위험한 데는 가지 마라\"", "\"Stay away from the dangerous parts\""]],
    ["jointStage", ["jointStage"], () => true, ["동아리 합동 무대 팀 짜는 알바를 했어", "I worked building joint club stage teams"], ["\"공연하면 영상 꼭 보내\"", "\"Send me a video of the show\""]],
    ["trailSplit", ["trailSplit"], () => true, ["냇가 둘레길 쓰레기 줍는 봉사를 했어", "I volunteered picking up litter along a stream trail"], ["\"네 방 쓰레기도 좀 그렇게 치워라\"", "\"Clean your room like that too\""]],
    ["lockerSpot", ["lockerSpot"], () => true, ["기숙사 택배 보관함 자리 잡는 알바를 했어", "I worked placing parcel lockers in the dorm"], ["\"택배 좀 그만 시켜라\"", "\"Maybe order fewer parcels\""]],
    ["seatLedger", ["seatLedger"], () => true, ["소극장에서 젖은 예매 장부를 되살리는 봉사를 했어", "I volunteered restoring a soaked ticket ledger at a small theater"], ["\"연극 보면 나도 좀 데려가\"", "\"Take me along to a play sometime\""]],
    ["kmapCover", ["kmapCover"], () => true, ["논리 회로 실습 조교 알바를 했어", "I worked as a logic circuits lab TA"], ["\"그럼 집에 고장 난 리모컨도 좀 봐라\"", "\"Then fix the broken remote at home\""]],
    ["plotSplit", ["plotSplit"], () => true, ["동네 주민 텃밭을 나눠 주는 봉사를 했어", "I volunteered dividing a neighborhood community garden"], ["\"그럼 내년엔 우리 집 마당도 좀 갈아라\"", "\"Then come dig our yard next year\""]],
    ["readMerge", ["readMerge"], () => true, ["유전체 실습 조교 알바를 했어. DNA 조각을 이어 붙이는 거야", "I worked as a genomics lab TA, piecing DNA reads together"], ["\"그럼 우리 집안 내력도 좀 읽어 봐라\"", "\"Then read our family history while you are at it\""]],
    ["cartSplit", ["cartSplit"], () => true, ["장터에서 어르신들 장바구니 배달 봉사를 했어", "I volunteered carting seniors' shopping home from the market"], ["\"할머니 댁에도 좀 그렇게 와 봐라\"", "\"Come visit Grandma like that too\""]],
    ["markerPanel", ["markerPanel"], () => true, ["생명과학과 미생물 실습 조교 알바를 했어", "I worked as a microbiology lab TA"], ["\"손은 꼭 씻고 밥 먹어라\"", "\"Wash your hands before you eat\""]],
    ["ineqGrid", ["ineqGrid"], () => true, ["과학관에서 아이들한테 숫자 퍼즐 가르치는 봉사를 했어", "I volunteered teaching number puzzles to kids at a science museum"], ["\"네가 어릴 땐 숙제도 안 했잖아\"", "\"You never even did your homework as a kid\""]],
    ["shipPlan", ["shipPlan"], () => true, ["학과 물류 실습 조교 알바를 했어", "I worked as a logistics lab TA"], ["\"그럼 이번 명절 선물은 네가 싸게 보내 봐.\"", "\"Then you can ship the holiday gifts cheaply this year.\""]],
    ["passPlan", ["passPlan"], () => true, ["역에서 학생들 교통비 아끼는 법을 알려 주는 봉사를 했어", "I volunteered helping students save on subway fares"], ["\"너는 정작 택시 타지?\"", "\"And yet you take taxis, right?\""]],
    ["numberShade", ["numberShade"], () => true, ["학과에서 퍼즐 엽서 미리 풀어 보는 알바를 했어", "I test-solved puzzle postcards for a department"], ["\"한 장 보내 줘. 아빠도 풀어 보게.\"", "\"Send one home. Dad wants to try.\""]],
    ["stallMap", ["stallMap"], () => true, ["장터 상인회에서 천막 지도 다시 그리는 봉사를 했어", "I volunteered redrawing a market tent map"], ["\"장날 가면 호떡 하나 사 먹어.\"", "\"Grab a hotteok when you go on market day.\""]],
    ["labMove", ["labMove"], () => true, ["연구실 이사 때 장비 자리 정하는 알바를 했어", "I planned the equipment layout for a lab move"], ["\"우리 집 가구 배치도 좀 봐 줘.\"", "\"Come rearrange our furniture too.\""]],
    ["expoVan", ["expoVan"], () => true, ["엑스포 행사장 셔틀 배차표 짜는 알바를 했어", "I planned the shuttle schedule at an Expo event"], ["\"너는 어릴 때부터 줄 세우는 건 잘했지.\"", "\"You were always good at lining things up.\""]],
    ["dumplingRun", ["dumplingRun"], () => true, ["기숙사에서 시험 기간 야식 나눠 주는 알바를 했어", "I worked handing out finals-week snacks in the dorm"], ["\"남 챙기느라 너는 굶지 말고.\"", "\"Don\'t go hungry yourself while feeding everyone.\""]],
    ["blockTown", ["blockTown"], () => true, ["도서관에서 아이들 블록 놀이 봉사를 했어", "I volunteered at kids' block play in a library"], ["\"너 어릴 때도 블록 무너지면 울었는데.\"", "\"You used to cry when your blocks fell over.\""]],
    ["dropTest", ["dropTest"], () => true, ["재료 시험실에서 시편 떨어뜨리는 알바를 했어", "I worked a shift dropping test specimens in a materials lab"], ["\"뭘 떨어뜨려도 너는 다치지 마라.\"", "\"Drop whatever you like, just don\'t get hurt.\""]],
    ["gardenHose", ["gardenHose"], () => true, ["마을 텃밭에서 호스 까는 봉사를 했어", "I volunteered laying hose at a community garden"], ["\"상추 얻어 오면 쌈 싸 먹자.\"", "\"Bring home some lettuce and we\'ll make wraps.\""]],
    ["gpuPack", ["gpuPack"], () => true, ["연구소 서버에 학습 작업 나눠 싣는 알바를 했어", "I worked a shift packing training jobs onto lab servers"], ["\"컴퓨터 일이면 집 공유기도 좀 봐 줘.\"", "\"If it\'s computer work, take a look at our router too.\""]],
    ["pegJump", ["pegJump"], () => true, ["경로당에서 할아버지랑 바둑알 놀이 봉사를 했어", "I volunteered playing a peg game with a grandpa at a seniors' center"], ["\"잘했네. 할아버지 집에 가면 너도 한 판 해 드려.\"", "\"Good for you. Play a round with your own grandpa next visit.\""]],
    ["rnaFold", ["rnaFold"], () => true, ["연구실에서 RNA 접히는 모양 맞추는 알바를 했어", "I worked a shift figuring out how RNA folds"], ["\"뭔지 몰라도 머리 쓰는 일이네. 밥 잘 챙겨 먹어.\"", "\"No idea what that is, but it sounds brainy. Eat well.\""]],
    ["sandBag", ["sandBag"], () => true, ["장마 대비 모래주머니 쌓는 봉사를 했어", "I stacked sandbags before the monsoon as a volunteer"], ["\"허리 조심해. 파스 보내 줄까?\"", "\"Mind your back. Want me to send patches?\""]],
    ["taAssign", ["taAssign"], () => true, ["학과 사무실에서 조교 배정표 짜는 알바를 했어", "I worked a shift building a TA assignment sheet"], ["\"벌써 조교 걱정하는 학년이 됐어?\"", "\"Already old enough to worry about TAs?\""]],
    ["careVisit", ["careVisit"], () => true, ["동네 어르신들께 반찬 들고 안부 방문 다녀왔어", "I visited seniors in a neighborhood with side dishes"], ["\"할머니한테도 전화 좀 드려.\"", "\"Call your grandma too.\""]],
    ["dicing", ["dicing"], () => true, ["반도체 시편을 칩으로 자르는 알바를 했어", "I worked a shift dicing semiconductor coupons into chips"], ["\"손 다치지 않게 조심해.\"", "\"Careful with your hands.\""]],
    ["guardPost", ["guardPost"], () => true, ["동네 안심 귀갓길 지킴이 자리 정하는 봉사를 했어", "I helped place safe-walk guards in a neighborhood"], ["\"너도 밤늦게 다닐 땐 큰길로 와.\"", "\"You stick to the main roads at night too.\""]],
    ["bindery", ["bindery"], () => true, ["도서관에서 잡지 합본 제본 알바를 했어", "I worked a magazine binding shift at the library"], ["\"책 냄새 맡으면서 돈도 벌고 좋네.\"", "\"Getting paid to smell books, nice.\""]],
    ["muralWalk", ["muralWalk"], () => true, ["동네 벽화 골목 산책 지도 만드는 봉사를 했어", "I made a mural alley walk map as a volunteer"], ["\"사진 찍으면 보내 줘. 엄마도 가 보게.\"", "\"Send photos. I want to go too.\""]],
    ["downLink", ["downLink"], () => true, ["인공위성 교신 데이터 복구하는 알바를 했어", "I worked a shift recovering satellite downlink data"], ["\"우리 애가 우주랑 통화를 하네.\"", "\"Our kid is on the phone with space.\""]],
    ["choirPhoto", ["choirPhoto"], () => true, ["동네 어린이 합창단 단체 사진 줄을 세워 줬어", "I lined up a kids' choir for their group photo"], ["\"너 어릴 때 사진 찍을 때마다 눈 감았잖아.\"", "\"You closed your eyes in every photo as a kid.\""]],
    ["seqAlign", ["seqAlign"], () => true, ["연구센터에서 유전자 서열 맞추는 알바를 했어", "I worked a shift lining up gene sequences at a research center"], ["\"그게 무슨 말인지 몰라도 대단하네.\"", "\"No idea what that means, but impressive.\""]],
    ["stampRoute", ["stampRoute"], () => true, ["동네 축제 스탬프 투어 길 짜는 봉사를 했어", "I planned a stamp tour route for a neighborhood festival"], ["\"너 어릴 때 도장 다 모은다고 한나절 걸었잖아.\"", "\"You walked half a day collecting every stamp as a kid.\""]],
    ["proctorSeat", ["proctorSeat"], () => true, ["학사팀에서 시험 감독 자리 정하는 알바를 했어", "I helped place exam proctors at the academic office"], ["\"감독 자리 말고 네 시험 자리도 챙겨.\"", "\"Mind your own exam seat too, not just the proctors'.\""]],
    ["busCharge", ["busCharge"], () => true, ["새벽에 전기 마을버스 충전 계획 짜는 알바를 했어", "I planned e-shuttle charging on a dawn shift"], ["\"새벽 알바는 몸 상해. 잠은 꼭 자.\"", "\"Dawn shifts wear you down. Get your sleep.\""]],
    ["dueBoard", ["dueBoard"], () => true, ["선배 스타트업에서 외주 일정 짜는 알바를 했어", "I scheduled jobs for a senior's startup"], ["\"창업은 나중에, 졸업 먼저.\"", "\"Startups later, graduation first.\""]],
    ["stepBridge", ["stepBridge"], () => true, ["호수공원 습지에 나무 데크 놓는 봉사를 했어", "I laid wooden decks in a lake park wetland"], ["\"물가에서 미끄러지지 않게 조심해.\"", "\"Careful not to slip by the water.\""]],
    ["bitGrid", ["bitGrid"], () => true, ["연구센터에서 메모리 칩 시험 패턴 짜는 알바를 했어", "I wrote memory chip test patterns at a research center"], ["\"주말에도 연구실이야? 밥은 먹고 해.\"", "\"At the lab on weekends too? Eat something.\""]],
    ["outingGuide", ["outingGuide"], () => true, ["경로당 어르신들 나들이 길동무를 했어", "I guided seniors from a senior hall on an outing"], ["\"할머니 할아버지 생각나서 그랬지? 잘했다.\"", "\"Thinking of your grandparents? Good on you.\""]],
    ["doublePark", ["doublePark"], () => true, ["교직원회관 주차장에서 이중 주차 빼는 알바를 했어", "I untangled double parking at the faculty club lot"], ["\"면허도 없는 애가 차를 밀었다고?\"", "\"You pushed cars around without even a license?\""]],
    ["alleyLamp", ["alleyLamp"], () => true, ["동네 골목에 정원등 다는 봉사를 했어", "I hung solar lamps in a neighborhood alley"], ["\"너도 밤늦게 다닐 땐 밝은 길로 다녀.\"", "\"Stick to lit streets when you're out late, too.\""]],
    ["inkFlood", ["inkFlood"], () => true, ["디자인과 마블링 체험에서 조교를 했어", "I was a TA at the design department's marbling workshop"], ["\"그 종이 하나 집에 보내 줘. 액자 하게.\"", "\"Send one of those prints home. We'll frame it.\""]],
    ["peerMatch", ["peerMatch"], () => true, ["청소년 문화의집에서 멘토링 짝을 지어 주는 봉사를 했어", "I matched mentors and kids at a youth center"], ["\"남 짝 지어 주는 재주가 있었네.\"", "\"So you have a knack for matching people.\""]],
    ["toolBench", ["toolBench"], () => true, ["학교 실습동 공구실에서 알바했어", "I worked the tool desk at the campus machine shop"], ["\"손 다치지 않게 장갑 꼭 끼고.\"", "\"Wear gloves, don't hurt your hands.\""]],
    ["ferryCross", ["ferryCross"], () => true, ["대청호에서 나룻배 저어 주는 봉사를 했어", "I rowed a ferry boat as a volunteer at Daecheong Lake"], ["\"물가에선 구명조끼 꼭 입어라.\"", "\"Always wear a life jacket near the water.\""]],
    ["fiberNet", ["fiberNet"], () => true, ["학교 기계실에서 광케이블 도면을 도왔어", "I helped design the campus fiber layout"], ["\"인터넷 빨라지면 엄마한테 영상 통화 자주 해.\"", "\"When the internet gets faster, video call Mom more.\""]],
    ["mathKids", ["mathKids"], () => true, ["지역아동센터에서 아이들이랑 수학 놀이를 했어", "I played math games with kids at a community center"], ["\"너 어릴 때 구구단 외우던 거 생각난다.\"", "\"Reminds me of you learning your times tables.\""]],
    ["coursePlan", ["coursePlan"], () => true, ["학사 상담실에서 새내기 수강 계획을 도와줬어", "I helped freshmen plan their courses at the advising office"], ["\"벌써 후배를 챙기는구나. 너 졸업은 제때 하고?\"", "\"Already looking after juniors. Are you graduating on time yourself?\""]],
    ["flyerRoute", ["flyerRoute"], () => true, ["대전역 중앙시장에서 전단지 돌리는 알바를 했어", "I handed out flyers at Daejeon Central Market"], ["\"시장 가면 떡 좀 사 와라.\"", "\"Pick up some rice cakes if you go to the market.\""]],
    ["roomBook", ["roomBook"], () => true, ["학과 행정실에서 세미나실 예약표 짜는 조교를 했어", "I built the seminar room schedule at a department office"], ["\"사람들 사이 조율하는 일, 그게 제일 어렵다.\"", "\"Coordinating people is the hardest job there is.\""]],
    ["saltSort", ["saltSort"], () => true, ["유성 입욕 소금 공방에서 병 정리 알바를 했어", "I sorted salt jars at a bath salt workshop in Yuseong"], ["\"그 소금 하나 사 와라. 엄마 족욕하게.\"", "\"Bring some of that salt home. Mom wants a foot bath.\""]],
    ["huffZip", ["huffZip"], () => true, ["코딩 동아리 압축 챌린지에 나갔어", "I entered the coding club compression challenge"], ["\"무슨 말인지 모르겠지만 잘했다.\"", "\"No idea what that means, but well done.\""]],
    ["tentPlot", ["tentPlot"], () => true, ["갑천 캠핑장에서 텐트 자리 배정 알바를 했어", "I assigned tent plots at the Gapcheon campsite"], ["\"우리도 언제 한번 캠핑 가자.\"", "\"We should go camping together sometime.\""]],
    ["sweepRoute", ["sweepRoute"], () => true, ["새벽에 학교 시설팀 청소차를 몰았어", "I drove the campus sweeper at dawn"], ["\"새벽에 일어나긴 하는구나. 운전 조심해.\"", "\"So you can wake up early. Drive safe.\""]],
    ["boxPush", ["boxPush"], () => true, ["둔산동 이삿짐 창고에서 상자 정리 알바를 했어", "I arranged boxes at a moving warehouse in Dunsan"], ["\"허리 조심해라. 무릎 굽히고 들어.\"", "\"Mind your back. Bend your knees when you lift.\""]],
    ["bazaarChange", ["bazaarChange"], () => true, ["나눔 바자회에서 거스름 봉사를 했어", "I volunteered at a charity bazaar counter"], ["\"돈 만지는 일은 꼼꼼해야 한다.\"", "\"Handling money takes care.\""]],
    ["slideToy", ["slideToy"], () => true, ["월평동 장난감 수리점에서 퍼즐 맞추는 알바를 했어", "I reset puzzles at a toy repair shop in Wolpyeong"], ["\"너 어릴 때 그런 퍼즐 다 뜯어서 맞췄잖아.\"", "\"You used to pull those puzzles apart and rebuild them as a kid.\""]],
    ["pourLab", ["pourLab"], () => true, ["화학과 조교실에서 용액 준비 알바를 했어", "I did a solution prep job in the chemistry TA room"], ["\"약품 만질 땐 장갑 꼭 껴라.\"", "\"Always wear gloves around chemicals.\""]],
    ["lightsOut", ["lightsOut"], () => true, ["과학관에서 아이들한테 전구 퍼즐 설명했어", "I explained a light puzzle to kids at the science museum"], ["\"너 어릴 때도 과학관 가면 안 나오려고 했는데.\"", "\"You never wanted to leave the science museum when you were little.\""]],
    ["dotsBox", ["dotsBox"], () => true, ["기숙사 휴게실에서 친구랑 땅따먹기를 했어", "I played dots and boxes with a friend in the dorm lounge"], ["\"그거 엄마 학교 다닐 때도 했던 건데. 공부는 하고 노는 거지?\"", "\"I played that in school too. You're studying as well, right?\""]],
    ["washRun", ["washRun"], () => true, ["빨래방 대행 알바를 했어", "I did a laundromat run job"], ["\"그럼 다음에 오면 이불 빨래 좀 부탁하자.\"", "\"Then you can do the duvets when you come home.\""]],
    ["rampMap", ["rampMap"], () => true, ["휠체어로 다닐 수 있는 동네 길 지도를 만들었어", "I helped map wheelchair-friendly streets"], ["\"좋은 일 했네. 할머니 댁 가는 길도 한번 봐 줘.\"", "\"Good work. Look at the way to Grandma's place sometime too.\""]],
    ["shelfSort", ["shelfSort"], () => true, ["노은 도서관에서 서가 정리 봉사를 했어", "I volunteered shelving books at the Noeun library"], ["\"네 방 책장부터 정리하지 그러니.\"", "\"How about starting with your own bookshelf?\""]],
    ["oldSafe", ["oldSafe"], () => true, ["시장 할머니 옛 금고를 숫자 야구로 열었어", "I cracked an old safe at the market with number baseball"], ["\"그 재주로 우리 집 자전거 자물쇠 번호도 찾아 줘.\"", "\"Use that skill to find our bike lock code too.\""]],
    ["sangaji", ["sangaji"], () => true, ["경로당 할아버지랑 산가지 놀이를 했어", "I played sangaji with a grandpa at a seniors' center"], ["\"우리 아버지도 그거 잘하셨는데. 할아버지께 인사 잘 드려라.\"", "\"My dad was good at that too. Say hello to the grandpa for me.\""]],
    ["centerSlots", ["centerSlots"], () => true, ["주민센터 동아리 요일표를 짰어", "I made the club schedule at a community center"], ["\"우리 동네 노래교실도 요일 좀 바꿔 달라고 해야겠다.\"", "\"Our neighborhood singing class needs its day changed too.\""]],
    ["boxNet", ["boxNet"], () => true, ["디자인센터에서 상자 전개도를 검수했어", "I checked box nets at the Design Center"], ["\"그럼 이번 명절 선물 상자도 네가 접어라.\"", "\"Then you can fold the holiday gift boxes this year.\""]],
    ["kidShuttle", ["kidShuttle"], () => true, ["학원 차에 동승 보호자로 탔어", "I rode an academy van as the kids' escort"], ["\"너 어릴 때 학원 차 기다리며 울던 거 기억나니?\"", "\"Remember crying while you waited for the academy van as a kid?\""]],
    ["banquetOrder", ["banquetOrder"], () => true, ["교수회관 행사 순서를 내가 짰어", "I planned the program for an event at the Faculty Club"], ["\"그럼 할머니 팔순 잔치 순서도 네가 짜라.\"", "\"Then you plan Grandma's eightieth birthday party.\""]],
    ["wifiPlan", ["wifiPlan"], () => true, ["새 건물에 와이파이 공유기 자리를 잡았어", "I planned where the Wi-Fi routers go in a new building"], ["\"그럼 우리 집 안방 와이파이 안 터지는 것도 고쳐 줄 수 있니?\"", "\"So can you fix the dead Wi-Fi in our bedroom too?\""]],
    ["truckLoad", ["truckLoad"], () => true, ["금요일 밤에 물류센터에서 택배 싣는 알바를 했어", "I loaded parcel trucks at a depot on Friday night"], ["\"밤일은 몸 상한다. 밥은 꼭 챙겨 먹고 해.\"", "\"Night work wears you down. Eat properly before you go.\""]],
    ["hangShow", ["hangShow"], () => true, ["미술관 쉬는 날 그림 거는 알바를 했어", "I hung paintings at the museum on its closed day"], ["\"우리 집 거실 액자도 좀 다시 걸어 줄래?\"", "\"Could you rehang the frames in our living room too?\""]],
    ["pcrPrimer", ["pcrPrimer"], () => true, ["유전자 늘리는 실험에서 프라이머를 골랐어", "I picked primers for a DNA copying experiment"], ["\"코로나 검사할 때 그 PCR? 우리 애가 그걸 한다니.\"", "\"The PCR from the COVID tests? My kid does that now.\""]],
    ["foodBank", ["foodBank"], () => true, ["푸드뱅크에서 꾸러미 나누는 봉사했어", "I volunteered packing boxes at a food bank"], ["\"잘했다. 너도 밥은 꼭 챙겨 먹고.\"", "\"Good for you. And make sure you eat too.\""]],
    ["logicGate", ["logicGate"], () => true, ["논리 회로 실습 도우미 했어", "I helped in a logic circuit lab"], ["\"엄마는 그런 거 하나도 모르겠다. 그래도 네가 재밌다니 좋다.\"", "\"I don't understand a bit of that. But I'm glad you enjoy it.\""]],
    ["robotArm", ["robotArm"], () => true, ["로봇 팔 실습 조교 했어", "I assisted in a robot arm lab"], ["\"로봇이 설거지도 해 주면 좋겠다. 그거 좀 만들어 와.\"", "\"Wish a robot would do the dishes. Go build that.\""]],
    ["quakeFind", ["quakeFind"], () => true, ["지진 관측소에서 진앙 찾는 법 배웠어", "I learned to locate earthquakes at a seismic station"], ["\"지진 나면 책상 밑부터 들어가는 거 알지? 그게 먼저야.\"", "\"You know to get under a desk first in a quake, right? That comes first.\""]],
    ["rankVote", ["rankVote"], () => true, ["동아리 연합 투표 개표를 도왔어", "I helped count the club council vote"], ["\"공정하게 셌지? 그런 일 맡기는 건 믿는다는 거야.\"", "\"You counted fairly, right? Being trusted with that means something.\""]],
    ["streamBugs", ["streamBugs"], () => true, ["대전천에서 물속 생물 조사 봉사했어", "I volunteered on a stream survey on Daejeoncheon"], ["\"벌레를? 손은 비누로 두 번 씻어라.\"", "\"Bugs? Wash your hands twice with soap.\""]],
    ["cipherNight", ["cipherNight"], () => true, ["보안 동아리에서 옛날 암호 푸는 걸 배웠어", "I learned to break old ciphers at the security club"], ["\"그럼 엄마 휴대폰 비밀번호도 풀 수 있어? 아, 하지 마.\"", "\"So you could crack my phone password? Actually, don't.\""]],
    ["groupSlot", ["groupSlot"], () => true, ["친구들 모임 시간을 내가 잡았어", "I set up a meetup time for my friends"], ["\"그런 건 너 어릴 때부터 잘했지. 반장 체질이야.\"", "\"You were always good at that. A natural class rep.\""]],
    ["thinning", ["thinning"], () => true, ["보문산에서 숲 가꾸기 조사 봉사했어", "I volunteered on a forest survey on Bomunsan"], ["\"산에 갔으면 진드기 조심하고, 옷 털고 들어가.\"", "\"If you were in the hills, watch for ticks and shake your clothes out.\""]],
    ["counterBal", ["counterBal"], () => true, ["뇌 영상 실험 순서표 짜는 일 도왔어", "I helped design the order tables for a brain-scan study"], ["\"뇌를 찍는다고? 네 뇌도 한번 찍어 봐라, 뭐 들었나.\"", "\"They photograph brains? Get yours scanned, see what's in there.\""]],
    ["pvArray", ["pvArray"], () => true, ["학교 옥상 태양광 배선 설계를 도왔어", "I helped design rooftop solar wiring for campus"], ["\"우리 집 옥상에도 하나 놓을까? 전기세 좀 줄게.\"", "\"Should we put some on our roof too? Cut the power bill a bit.\""]],
    ["centrifuge", ["centrifuge"], () => true, ["흙을 원심기로 돌리는 실험 보조했어", "I assisted with spinning soil models in a centrifuge"], ["\"흙을 돌려? 빨래도 아니고. 아무튼 안 다치게 해.\"", "\"Spinning dirt? It's not laundry. Anyway, stay safe.\""]],
    ["abTest", ["abTest"], () => true, ["앱 실험 결과 읽는 알바 했어", "I did a job reading app experiment results"], ["\"그게 무슨 일인지 모르겠지만, 돈 받았으면 됐다.\"", "\"No idea what that is, but if you got paid, good.\""]],
    ["mediate", ["mediate"], () => true, ["동네 이웃 싸움 조정하는 모임에서 봉사했어", "I volunteered at a group that mediates neighbor disputes"], ["\"그럼 다음 명절에 큰아빠랑 작은아빠 좀 말려 줘라.\"", "\"Then come mediate between your uncles next holiday.\""]],
    ["orienteer", ["orienteer"], () => true, ["일요일 아침에 러닝 크루랑 호수공원 뛰었어", "I ran around the lake park with a running crew Sunday morning"], ["\"일요일 아침에 일어났다고? 대학 가더니 사람 됐네.\"", "\"You got up early on a Sunday? College changed you.\""]],
    ["lineBalance", ["lineBalance"], () => true, ["산업공학 실습에서 조립 라인을 짜 봤어", "I designed an assembly line in an industrial engineering lab"], ["\"우리 집 설거지 순서도 좀 짜 줘라. 매일 싸운다.\"", "\"Plan the dishwashing order at home too. We argue every day.\""]],
    ["langBuddy", ["langBuddy"], () => true, ["유학생 친구 은행이랑 병원 같이 가 줬어", "I helped an international student with the bank and clinic"], ["\"잘했네. 타지에서 혼자면 얼마나 막막하겠어. 너도 처음 갔을 때 그랬잖아.\"", "\"Good for you. Being alone somewhere new is hard. You felt that way when you first left too.\""]],
    ["scopeBuild", ["scopeBuild"], () => true, ["천문 동아리에서 망원경으로 토성 봤어", "I saw Saturn through a telescope with the astronomy club"], ["\"우리 동네선 별이 잘 안 보이는데. 거긴 하늘이 맑구나.\"", "\"We barely see stars around here. Your sky must be clear.\""]],
    ["marketLunch", ["marketLunch"], () => true, ["노은 시장에서 경로당 어르신들 점심거리 장 봤어", "I shopped for a senior center's lunch at the Noeun market"], ["\"장 볼 줄 알면 다 컸네. 집에 올 때 시장 들러서 와.\"", "\"If you can shop for groceries, you're all grown up. Stop by the market on your way home.\""]],
    ["chipTest", ["chipTest"], () => true, ["반도체동에서 칩 고장 찾는 알바 했어", "I did a chip fault-finding job in the semiconductor building"], ["\"그럼 집 전자레인지 고장 난 것도 좀 봐 줄 수 있어?\"", "\"So can you look at our broken microwave?\""]],
    ["turtleBug", ["turtleBug"], () => true, ["동네 어린이 코딩 교실에서 도우미 했어", "I helped at a neighborhood kids' coding class"], ["\"네가 쌤이라니. 어릴 때 숙제 하기 싫다고 울던 애가.\"", "\"You, a teacher. The kid who used to cry over homework.\""]],
    ["inkNote", ["inkNote"], () => true, ["연구실 냉장고 쪽지를 잉크로 누가 썼는지 찾았어", "I figured out who wrote the lab fridge notes from the ink"], ["\"그 실력으로 냉장고 반찬통 주인도 좀 찾아 줘라.\"", "\"Use that skill to find who owns the containers in our fridge.\""]],
    ["journalClub", ["journalClub"], () => true, ["과학 기사 허점 찾는 모임 다녀왔어", "I went to a club that finds flaws in science articles"], ["\"그럼 내가 보내 준 그 건강 기사도 한번 봐 줘.\"", "\"Then take a look at that health article I sent you.\""]],
    ["roomMatch", ["roomMatch"], () => true, ["층장으로 신입생 방 배정했어", "I matched rooms for the new students as floor rep"], ["\"네 룸메는 누가 정해 줬는데? 그분한테 고맙다고 해.\"", "\"Who matched you with your roommate? Thank them.\""]],
    ["anchovyBox", ["anchovyBox"], () => true, ["중앙시장 건어물 가게에서 양팔 저울로 상자 찾았어", "I found the odd box with a balance scale at a market shop"], ["\"멸치 좋은 거면 한 박스 보내 줘라. 육수 낼 때 쓰게.\"", "\"If the anchovies are good, send a box. For soup stock.\""]],
    ["maker3d", ["maker3d"], () => true, ["메이커 스페이스에서 3D 프린터 당번 했어", "I did 3D printer duty at a makerspace"], ["\"그걸로 리모컨 뚜껑도 만들 수 있니? 잃어버렸거든.\"", "\"Can you make a remote control cover with it? I lost ours.\""]],
    ["folkGames", ["folkGames"], () => true, ["공원에서 투호랑 딱지치기 했어", "I played tuho and ddakji at a park"], ["\"너 어릴 때 딱지 따 오면 할아버지가 그렇게 좋아하셨는데.\"", "\"Grandpa loved it when you won ddakji as a kid.\""]],
    ["lunchRush", ["lunchRush"], () => true, ["시장 김밥집에서 점심 알바했어", "I worked the lunch rush at a market gimbap shop"], ["\"그럼 명절에 김밥은 네가 썰어라.\"", "\"Then you're slicing the gimbap at the holidays.\""]],
    ["malbeot", ["malbeot"], () => true, ["송촌 할머니 댁에 말벗 봉사 다녀왔어", "I visited a grandmother in Songchon as a companion volunteer"], ["\"잘했다. 외할머니한테도 전화 한 통 드려라.\"", "\"Good for you. Give your grandma a call too.\""]],
    ["mineral", ["mineral"], () => true, ["돌 긁어서 무슨 광물인지 맞히는 실험 했어", "I identified minerals by scratching them"], ["\"집 화단 돌도 한번 봐 줘라. 아빠가 옥이라고 우기셔.\"", "\"Check the rocks in our garden then. Dad insists one is jade.\""]],
    ["liarGame", ["liarGame"], () => true, ["기숙사에서 친구들이랑 라이어 게임 했어", "I played the liar game with friends in the dorm"], ["\"너 거짓말하면 귀 빨개지는 거 친구들도 알아?\"", "\"Do your friends know your ears go red when you lie?\""]],
    ["spectro", ["spectro"], () => true, ["불꽃 색으로 원소 맞히는 실험 했어", "I identified elements from flame colors"], ["\"그럼 가스레인지 불이 파란 건 왜야?\"", "\"Then why is the gas stove flame blue?\""]],
    ["florist", ["florist"], () => true, ["꽃집에서 알바했어. 꽃말 외우는 중", "I worked at a flower shop. Learning what flowers mean"], ["\"어버이날엔 네가 묶은 걸로 받아야겠다.\"", "\"Then on Parents' Day I want one you tied yourself.\""]],
    ["janggi", ["janggi"], () => true, ["공원에서 어르신이랑 장기 박보 풀었어", "I solved janggi puzzles with an elder at the park"], ["\"아빠가 좋아하겠네. 명절에 한 판 둬 드려.\"", "\"Dad would love that. Play Dad a game over the holidays.\""]],
    ["pipeFix", ["pipeFix"], () => true, ["동네 할머니 댁 수도관 고치는 봉사 했어", "I volunteered fixing pipes at a grandmother's house"], ["\"착하다. 우리 집 싱크대도 좀 봐 줄래? 물이 잘 안 내려가.\"", "\"That's my kid. Can you look at our sink too? It drains slowly.\""]],
    ["flyCross", ["flyCross"], () => true, ["초파리 교배로 유전자형 맞히는 실험 했어", "I worked out genotypes with fruit fly crosses"], ["\"엄마 쌍꺼풀은 누구 닮은 건지 알 수 있어?\"", "\"So can you tell who I got my double eyelids from?\""]],
    ["stoneSkip", ["stoneSkip"], () => true, ["갑천에서 물수제비 떴어", "I skipped stones on the Gapcheon"], ["\"너 어릴 때 냇가에서 세 번 튀기고 엄청 좋아했는데.\"", "\"When you were little, three skips at the creek made your whole day.\""]],
    ["playlist", ["playlist"], () => true, ["친구한테 노래 골라 줬어", "I made a playlist for a friend"], ["\"엄마 것도 하나 만들어 줘. 요즘 걷기 할 때 들을 게 없어.\"", "\"Make one for me too. I have nothing to listen to on my walks.\""]],
    ["sikhye", ["sikhye"], () => true, ["시장 할머니 식혜 나누는 거 도와드렸어", "I helped a market grandmother share out sikhye"], ["\"잘했네. 엄마 식혜는 언제 먹으러 올 거야?\"", "\"Good for you. When are you coming home for my sikhye?\""]],
    ["kenken", ["kenken"], () => true, ["수학 카페에서 숫자 퍼즐 풀었어", "I solved number puzzles at the math cafe"], ["\"아빠한테 하나 보내 봐. 신문 퍼즐 다 풀고 심심해하셔.\"", "\"Send one to your dad. Dad's finished every newspaper puzzle and is bored.\""]],
    ["samul", ["samul"], () => true, ["동네 문화센터에서 사물놀이 배웠어", "I learned samul nori at a community center"], ["\"할아버지가 꽹과리 치셨던 거 알아? 피는 못 속인다.\"", "\"Did you know Grandpa played the kkwaenggwari? It runs in the family.\""]],
    ["lockerCode", ["lockerCode"], e => e?.ok, ["친구 사물함 번호를 추리해서 열어 줬어", "I deduced a friend's locker code and opened it"], ["\"너 어릴 때 엄마 자전거 자물쇠도 그렇게 열었지. 기억나?\"", "\"You opened my bike lock like that when you were little. Remember?\""]],
    ["terminalDesk", ["terminalDesk"], () => true, ["터미널 안내 창구에서 알바했어", "I worked a shift at the bus terminal info desk"], ["\"그럼 이제 집 오는 버스는 네가 제일 잘 알겠네. 언제 올 거야?\"", "\"Then you know the bus home better than anyone. When are you coming?\""]],
    ["laserMaze", ["laserMaze"], () => true, ["거울로 레이저 길 내는 실험 했어", "I steered a laser with mirrors in lab"], ["\"눈은 괜찮고? 보안경 꼭 써.\"", "\"Are your eyes okay? Always wear the goggles.\""]],
    ["seatPlan", ["seatPlan"], () => true, ["친구 넷 불러서 저녁 모임 열었어", "I hosted dinner for four friends"], ["\"네가 모임을 열었다고? 다 컸네. 밥은 다들 맛있게 먹었고?\"", "\"You hosted? All grown up. Did everyone eat well?\""]],
    ["ledCanopy", ["ledCanopy"], () => true, ["은행동 LED 천장 그림 고치는 일 도왔어", "I helped fix the pictures on the Eunhaeng-dong LED canopy"], ["\"그 큰 화면? 다음에 엄마 가면 네가 켠 거 보여 줘.\"", "\"That huge screen? Show me yours when I visit.\""]],
    ["geiger", ["geiger"], () => true, ["계수기로 숨은 선원 찾는 실습 했어", "I did a lab finding a hidden source with a Geiger counter"], ["\"괜찮은 거지? 아주 약한 거라고? 그래도 손 잘 씻어.\"", "\"You're fine, right? Very weak, you said? Wash your hands anyway.\""]],
    ["waterFilter", ["waterFilter"], () => true, ["페트병으로 흙탕물 거르는 실습 했어", "I made a bottle filter for muddy water"], ["\"그래서 그 물 마셨어? 마시지 마.\"", "\"Did you drink it? Don't drink it.\""]],
    ["pancakeSort", ["pancakeSort"], () => true, ["팬케이크 뒤집기로 알고리즘 문제 풀었어", "I solved an algorithm puzzle with pancake flips"], ["\"그거 먹는 거니 푸는 거니? 둘 다면 좋겠다.\"", "\"Is that for eating or solving? Hopefully both.\""]],
    ["titration", ["titration"], () => true, ["화학 실험실에서 적정 실험 해 봤어", "I did a titration at the chemistry lab"], ["\"엄마도 고등학교 때 그거 했다. 분홍색 나오면 끝이지? 아직 기억나네.\"", "\"I did that in high school. You stop when it turns pink, right? Still remember.\""]],
    ["waterRocket", ["waterRocket"], () => true, ["물로켓 쏘는 대회 나갔어", "I entered a water rocket contest"], ["\"대학 가서 페트병 쏘는구나. 재밌으면 됐다. 감기 조심하고.\"", "\"College and you're launching bottles. If it's fun, that's enough. Don't catch a cold.\""]],
    ["ledBadge", ["ledBadge"], () => true, ["납땜해서 LED 배지 만들었어", "I soldered an LED badge"], ["\"납땜? 손 데지 마라. 그거 아빠 라디오도 좀 고쳐 줄 수 있냐?\"", "\"Soldering? Don't burn your hands. Think you could fix Dad's radio too?\""]],
    ["paperBridge", ["paperBridge"], () => true, ["종이로 다리 만들어서 2킬로 버텼어", "I built a paper bridge that held two kilos"], ["\"종이로? 우리 집 선반보다 낫네. 방학에 와서 선반이나 고쳐.\"", "\"From paper? Better than our shelf. Come fix it over break.\""]],
    ["eggDrop", ["eggDrop"], () => true, ["과학의 날에 초등학생들이랑 달걀 낙하 대회 나갔어", "I did an egg drop contest with elementary kids for Science Day"], ["\"너 어릴 때 냉장고 달걀로 그거 한다고 다 깨 먹었잖아. 이제 남의 애들 가르치네.\"", "\"You broke every egg in the fridge trying that as a kid. Now you're teaching other people's kids.\""]],
    ["tashuFix", ["tashuFix"], () => true, ["새벽에 공영자전거 옮기는 알바 했어", "I did a dawn shift moving public bikes around"], ["\"새벽 여섯 시? 너 학교 다닐 땐 일곱 시에도 못 일어났잖아.\"", "\"Six a.m.? You couldn't get up at seven back in school.\""]],
    ["jegi", ["jegi"], () => true, ["공원에서 어르신들이랑 제기 찼어", "I kicked jegi with elders in the park"], ["\"외할아버지가 제기 하나는 동네 일등이셨다. 그 피가 어디 가니.\"", "\"Your grandpa was the best jegi kicker in the village. It runs in the family.\""]],
    ["volleyScore", ["volleyScore"], () => true, ["동네 배구 대회에서 기록원 봉사했어", "I volunteered as a scorer at a neighborhood volleyball match"], ["\"너 어릴 때 엄마 배구 하는 데 따라와서 공 줍던 거 기억나? 이제 기록까지 하네.\"", "\"Remember tagging along to my volleyball games as a kid, chasing balls? Now you're keeping score.\""]],
    ["midpoint", ["midpoint"], () => true, ["친구 셋이랑 중간쯤 동네에서 만났어", "I met three friends halfway across town"], ["\"사람 모으는 것도 재주다. 버스에서 졸지 말고.\"", "\"Getting people together is a skill too. Don't doze off on the bus.\""]],
    ["snowShovel", ["snowShovel"], () => true, ["눈 온 날 동네 어르신 집 앞 눈 치웠어", "I cleared snow outside older neighbors' homes"], ["\"잘했다. 우리 동네 할머니들 생각나네. 허리 조심하고.\"", "\"Good on you. Reminds me of the grannies here. Watch your back.\""]],
    ["sweetPotato", ["sweetPotato"], () => true, ["유성에서 군고구마 장사 해 봤어", "I ran a sweet potato stall in Yuseong"], ["\"장사가 쉬운 줄 알았지? 남은 거 있으면 택배로 보내.\"", "\"Thought selling was easy? Mail me any leftovers.\""]],
    ["friendPitch", ["friendPitch"], () => true, ["친구 발표 연습 들어 줬어", "I helped a friend rehearse a talk"], ["\"남 얘기 잘 들어 주는 건 아빠 닮았네. 네 발표 때도 누가 들어 줘?\"", "\"You listen well, like your dad. Does someone listen to your talks too?\""]],
    ["choir", ["choir"], () => true, ["동네 합창단에서 알토 해", "I sing alto in a neighborhood choir"], ["\"너 유치원 발표회 때 노래하다 운 거 기억나? 공연하면 영상 찍어 보내.\"", "\"Remember crying mid-song at your kindergarten recital? Send me a video of the concert.\""]],
    ["woodshop", ["woodshop"], () => true, ["목공 공방에서 가구 만들었어", "I built furniture at a woodshop"], ["\"할아버지가 목수셨던 거 알지? 피는 못 속인다더니.\"", "\"You know Grandpa was a carpenter, right? It runs in the family.\""]],
    ["jokgu", ["jokgu"], () => true, ["학과 사람들이랑 족구 했어", "I played jokgu with my department"], ["\"아빠가 군대에서 족구 에이스였던 거 알아? 명절에 한 판 하자.\"", "\"Did you know Dad was a jokgu ace in the army? Let's play over the holidays.\""]],
    ["waterStation", ["waterStation"], () => true, ["마라톤 급수대 봉사했어", "I volunteered at a marathon water station"], ["\"다음엔 너도 뛰어 봐. 10킬로부터.\"", "\"Next time, run it yourself. Start with the 10K.\""]],
    ["magicShow", ["magicShow"], () => true, ["역 광장에서 카드 마술 공연했어", "I did a card magic show at the station plaza"], ["\"설 때 와서 할머니한테도 보여 드려. 엄청 좋아하시겠다.\"", "\"Show Grandma when you're home for New Year. Grandma will love it.\""]],
    ["droneShot", ["droneShot"], () => true, ["갑천에서 드론으로 사진 찍었어", "I took drone photos at Gapcheon"], ["\"그거 위험한 거 아니지? 사진은 가족방에 올려 줘.\"", "\"That's not dangerous, right? Post the photos in the family chat.\""]],
    ["briquette", ["briquette"], () => true, ["연탄 나눔 봉사 다녀왔어", "I helped deliver coal briquettes"], ["\"옛날엔 우리 집도 연탄 땠는데. 장갑 꼭 끼고, 허리 조심해.\"", "\"We used briquettes too, back in the day. Wear gloves and mind your back.\""]],
    ["prompter", ["prompter"], () => true, ["동네 연극에서 대사 알려 주는 일 했어", "I was the prompter for a community play"], ["\"너 어릴 때 학예회에서 대사 까먹고 울었던 거 기억나? 이젠 알려 주는 쪽이네.\"", "\"Remember crying at the school play when you forgot your line? Now you're the one helping.\""]],
    ["repairCafe", ["repairCafe"], () => true, ["동네 수리 카페에서 물건 고쳤어", "I fixed things at a neighborhood repair café"], ["\"집에 안 되는 믹서기 있는데, 명절에 오면 좀 봐 줘.\"", "\"Our blender is broken. Take a look when you're home for the holidays.\""]],
    ["clothSwap", ["clothSwap"], () => true, ["옷 바꿔 입기 장터 다녀왔어", "I went to a clothing swap"], ["\"그 옷장 정리 좀 하라니까, 잘했네. 내 옷도 보내 줄까?\"", "\"I kept telling you to clear that closet. Good. Want some of mine too?\""]],
    ["festMC", ["festMC"], () => true, ["축제 장기자랑 사회 봤어", "I MC'd the festival talent show"], ["\"우리 애가 마이크를? 영상 있으면 보내 봐.\"", "\"You, on the mic? Send me a video if there is one.\""]],
    ["seatSave", ["seatSave"], e => e?.met >= 1, ["시험 전날 친구들 도서관 자리 맡아 줬어", "Saved library seats for friends before the exam"], ["\"아침 일곱 시에? 네가? 엄마는 못 믿겠다.\"", "\"At seven in the morning? You? I don't believe it.\""]],
    ["grill", ["grill"], e => e?.good >= 2, ["친구들이랑 고기 먹으러 갔는데 내가 다 구웠어", "Went for BBQ with friends and I did all the grilling"], ["\"집에선 집게 한 번 안 잡더니.\"", "\"At home you never touch the tongs.\""]],
    ["campusTour", ["campusTour"], () => true, ["견학 온 고등학생들한테 학교 안내했어", "Showed visiting high schoolers around campus"], ["\"네가 안내를? 몇 년 전엔 네가 견학 가던 쪽이었는데.\"", "\"You, the guide? A few years ago you were the one on the field trip.\""]],
    ["bikePath", ["bikePath"], () => true, ["타슈 타고 갑천 따라 11km 달렸어", "Rode 11 km along the Gapcheon on a Tashu"], ["\"11킬로? 다리 괜찮아? 스트레칭은 했고?\"", "\"Eleven kilometers? Are your legs okay? Did you stretch?\""]],
    ["seniorGrad", ["seniorGrad"], () => true, ["친한 선배 졸업식에 꽃 들고 갔어", "Took flowers to a close senior's graduation"], ["\"벌써 네가 꽃을 들고 가는 쪽이구나.\"", "\"So now you're the one bringing the flowers.\""]],
    ["urpConf", ["urpConf"], e => e?.score >= 6, ["학술대회에서 포스터 발표했어", "Presented a poster at a conference"], ["\"학술대회? 엄마가 친구들한테 자랑해도 돼?\"", "\"A conference? Can I brag to my friends?\""]],
    ["dormFridge", ["dormFridge"], e => e?.sorted >= 5, ["층 냉장고 대청소 했어. 두 달 된 케이크가 나왔어", "Cleaned out the floor fridge. Found a two-month-old cake"], ["\"그러니까 집 냉장고도 좀 열어 보고 살아.\"", "\"See? Now you know how I feel about the fridge at home.\""]],
    ["routeHearing", ["routeHearing"], e => e?.amended >= 1, ["시청 공청회에서 버스 노선 얘기하고 왔어", "Spoke about bus routes at a city hall hearing"], ["\"네가? 마이크 잡고? 떨리진 않았고?\"", "\"You? With a mic? Weren't you nervous?\""]],
    ["kioskClass", ["kioskClass"], e => e?.ok, ["복지관에서 어르신들 키오스크 쓰는 거 도와드렸어", "Helped older folks with kiosks at the community center"], ["\"그럼 다음에 엄마도 기차표 끊는 거 알려 줘.\"", "\"Then teach me how to book train tickets next time.\""]],
    ["archery", ["archery"], e => e?.hits >= 2, ["활터에서 국궁 쏴 봤어", "Tried traditional archery at a range"], ["\"활을? 우리 애가 별걸 다 해 보네.\"", "\"Archery? You're trying everything out there.\""]],
    ["gapyear", ["gapYear"], e => e?.stage === "decide", ["친구가 휴학할까 고민해서 이야기 들어 줬어", "A friend was thinking about a leave, so I listened"], ["\"잘했다. 그럴 땐 들어 주는 게 제일이야.\"", "\"Good. Listening is the best thing you can do.\""]],
    ["recruit", ["clubRecruit"], e => e?.n >= 3, ["동아리 박람회에서 신입 부원 모았어", "Recruited new members at the club fair"], ["\"벌써 선배 노릇을 하네.\"", "\"Already acting like a senior.\""]],
    ["mail", ["profMail"], e => e?.up, ["교수님께 메일 드렸더니 학점이 정정됐어", "Emailed my professor and my grade got corrected"], ["\"예의 바르게 썼지? 잘했다.\"", "\"You wrote politely, right? Well done.\""]],
    ["stone", ["stoneTower"], e => !e?.fell, ["상소동 숲에서 돌탑 쌓고 소원 빌었어", "Stacked a stone tower in the Sangso forest and made a wish"], ["\"무슨 소원? 엄마 건강도 빌었지?\"", "\"What wish? Did you wish for Mom's health too?\""]],
    ["booth", ["foodBooth"], e => e?.sold > 0, ["축제 때 학과 부스에서 파전 부쳤어", "Flipped pancakes at the department booth during the festival"], ["\"우리 애가 전을? 집에 오면 한 장 부쳐 봐.\"", "\"You made pancakes? Make me one when you're home.\""]],
    ["jacket", ["jacket"], e => e?.stage === "arrive", ["과잠 단체 주문 내가 맡아서 했어", "I ran the department jacket order"], ["\"우리 애가 총무를? 돈 계산 꼼꼼히 했지?\"", "\"You were the treasurer? You kept the money straight, right?\""]],
    ["drive", ["drive"], e => e?.safe !== 0, ["친구랑 차 빌려서 드라이브 갔어", "Rented a car and went for a drive with a friend"], ["\"벌써? 천천히 다녀. 졸리면 꼭 쉬었다 가고.\"", "\"Already? Take it slow. Rest if you get sleepy.\""]],
    ["license", ["license"], e => e?.stage === "road" && e?.ok, ["운전면허 땄어!", "I got my driver's license!"], ["\"축하해! 근데 당분간은 아빠 차 말고 버스 타.\"", "\"Congrats! But stick to the bus for a while, not Dad's car.\""]],
    ["cold", ["myCold"], e => e?.stage === "start", ["감기 걸렸었어. 이제 좀 괜찮아", "I had a cold. Feeling a bit better now"], ["\"약은 밥 먹고 먹었지? 엄마가 생강차 부칠게.\"", "\"You took the medicine after eating, right? I'll mail you ginger tea.\""]],
    ["hair", ["haircut"], e => e?.score >= 3, ["머리 잘랐어. 이번엔 마음에 들어", "Got a haircut. I actually like it this time"], ["\"사진 찍어 보내 봐. 엄마가 봐 줄게.\"", "\"Send a photo. Let me see.\""]],
    ["birds", ["birding"], e => e?.ok, ["아침에 갑천에서 새 구경했어", "Went birdwatching by the river in the morning"], ["\"그 동네 물가에 새가 그렇게 많대? 다음에 사진 좀 보내 봐.\"", "\"Lots of birds by the water there? Send me a photo next time.\""]],
    ["office", ["officeHours"], e => e?.kind === "specific" || e?.kind === "curious", ["교수님 찾아가서 질문했어", "Went to office hours and asked a question"], ["\"모르는 건 물어보는 게 제일이야. 잘했네.\"", "\"Asking is always best when you don't know. Good job.\""]],
    ["candle", ["candle"], e => e?.step === "give", ["친구 주려고 향초를 직접 만들었어", "Made a candle myself as a gift for a friend"], ["\"손재주는 누구 닮았나 몰라. 엄마 것도 하나 만들어 줘.\"", "\"Wonder where you got those hands. Make one for me too.\""]],
    ["snowball", ["snowball"], () => true, ["눈 와서 친구들이랑 눈싸움했어", "It snowed, so we had a snowball fight"], ["\"감기 걸린다. 젖은 양말은 바로 갈아 신어.\"", "\"You'll catch a cold. Change those wet socks right away.\""]],
    ["kayak", ["kayak"], () => true, ["갑천에서 카약 탔어", "Went kayaking on the Gapcheon"], ["\"구명조끼는 입었지? 물가에선 장난치지 마.\"", "\"You wore a life vest, right? No messing around by the water.\""]],
    ["hoops", ["hoops"], () => true, ["저녁에 농구장에서 모르는 사람들이랑 농구 했어", "Played pickup basketball with strangers in the evening"], ["\"발목 조심해라. 파스는 있니?\"", "\"Mind your ankles. Do you have pain patches?\""]],
    ["print", ["printRush"], e => e?.step === "done" && !e.late, ["과제 마감 직전에 프린터 고쳐서 냈어", "Fixed a printer and handed in an assignment just in time"], ["\"그러게 전날 미리 해 두라니까. 그래도 냈으니 됐다.\"", "\"Do it the night before, I keep saying. Still, you made it.\""]],
    ["poem", ["baekiljang"], () => true, ["수목원 백일장에 나가서 시 썼어", "Entered the arboretum writing contest with a poem"], ["\"우리 애가 시를? 그거 사진 찍어서 보내 봐.\"", "\"You wrote a poem? Take a picture and send it to me.\""]],
    ["gyeryong", ["gyeryong"], () => true, ["주말에 계룡산 단풍 보러 갔다 왔어", "Went up Gyeryongsan for the fall colors this weekend"], ["\"동학사 쪽? 거기 도토리묵 맛있는데. 무릎 조심하고.\"", "\"Donghaksa side? Their acorn jelly is good. Mind your knees.\""]],
    ["hotpack", ["coldCheck", "hotpackGive"], () => true, ["한파라서 핫팩 챙겨 다니다가 하나 나눠 줬어", "Gave away a hand warmer in the cold snap"], ["\"착하네. 너도 내복 꼭 입어.\"", "\"Sweet of you. Wear your long johns too.\""]],
    ["heat", ["heatCheck"], () => true, ["더운 날 동네 어르신께 물 갖다 드렸어", "Brought water to a neighbor on a scorching day"], ["\"잘했다. 너도 물 많이 마시고.\"", "\"Good on you. Drink plenty yourself.\""]],
    ["sejong", ["sejongTrip"], () => true, ["BRT 타고 세종 다녀왔어", "Took the BRT to Sejong for the day"], ["\"세종까지? 거기 호수공원 넓다더라.\"", "\"All the way to Sejong? I hear the lake park is huge.\""]],
    ["yearparty", ["yearParty"], e => !e?.missed, ["친구들 송년회 총무 했어", "I hosted my friends' year-end party"], ["\"총무까지? 돈 계산은 꼼꼼히 했지?\"", "\"You were the host? Did you keep the accounts straight?\""]],
    ["momgift", ["momGift"], () => true, ["엄마 생일 선물 부쳤어", "I mailed your birthday present"], ["\"뭘 그런 걸 보내. 근데 뭔데? 미리 말해 주면 안 돼?\"", "\"You didn't have to. But what is it? Can't you tell me early?\""]],
    ["route", ["routeContest"], e => e?.step === "result", ["시청 버스 노선 공모전에서 상 받았어", "Won an award in the city bus route contest"], ["\"우리 애가 대전 버스 노선을 짰다고? 동네방네 자랑해야겠다.\"", "\"My kid designed a Daejeon bus route? I'm telling the whole neighborhood.\""]],
    ["job", ["gig", "partTime"], () => true, ["알바 했어", "Worked a part-time shift"], ["\"용돈 부족하면 말해. 무리하지 말고.\"", "\"Tell me if you need money. Don't overdo it.\""]]
  ];
  let S = { week: -1, did: {}, wk: -1, cur: null, n: 0, parcel: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, did: o.did || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    setTimeout(() => { const I = K.bag?.ITEMS; if (I && !I.mom_banchan) I.mom_banchan = { ic: "🥡", n: ["엄마 반찬통", "Mom's side-dish container"], price: 0, hp: 50, d: ["집에서 싸 온 반찬. 체력 50 회복.", "Side dishes from home. Restores 50 energy."] }; }, 0);
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, week = () => Math.floor(d() / 7);
    const wd = () => K.clock?.calendar?.weekday ?? (d() % 7);
    const roll = () => { if (S.wk !== week()) { S.wk = week(); S.did = {}; save(); } };
    for (const [k, evs, ok] of DID) for (const ev of evs) K.on(ev, e => { if (!ok(e)) return; roll(); S.did[k] = (S.did[k] || 0) + 1; save(); });
    const topics = () => { roll(); return DID.filter(x => S.did[x[0]]).sort((a, b) => S.did[b[0]] - S.did[a[0]]).slice(0, 3).map(x => x[0]); };
    const live = () => !!S.cur && S.cur.week === week();
    function ring() {
      if (S.week === week() || live()) return null;
      S.cur = { week: week(), stage: 0, ramen: false, topic: null, askBack: false }; save();
      K.toast?.(L("📞 집에서 전화가 왔다. 엄마다.", "📞 A call from home. It's Mom."), true);
      K.refreshGoals?.();
      return S.cur;
    }
    function answer(stage, k) {
      const c = S.cur; if (!live() || c.stage !== stage) return null;
      if (stage === 0) { c.ramen = k === "ramen"; }
      else if (stage === 1) { if (k !== "study" && !topics().includes(k)) return null; c.topic = k; }
      else if (stage === 2) { c.askBack = k === "you"; }
      c.stage++; save();
      if (c.stage < 3) return { next: c.stage };
      S.week = week(); S.n++; S.cur = null;
      if (c.ramen) S.parcel = d() + 2;
      save();
      K.life?.add?.("social", 10); K.life?.add?.("fun", c.askBack ? 12 : 6);
      K.rpg?.addXP?.(15 + (c.askBack ? 10 : 0), L("집 전화", "Call from home"));
      K.emit("homeCall", { week: c.week, topic: c.topic, ramen: c.ramen, askBack: c.askBack });
      K.refreshGoals?.();
      return { end: c };
    }
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 5) return; tick = 0;
      if (S.parcel >= 0 && d() >= S.parcel) {
        S.parcel = -1; save();
        const I = K.bag?.ITEMS; if (I && !I.mom_banchan) I.mom_banchan = { ic: "🥡", n: ["엄마 반찬통", "Mom's side-dish container"], price: 0, hp: 50, d: ["집에서 싸 온 반찬. 체력 50 회복.", "Side dishes from home. Restores 50 energy."] };
        K.bag?.add?.("mom_banchan", 2);
        K.toast?.(L("📦 엄마가 반찬 택배를 보냈다. \"라면 그만 먹어.\" 가방에 반찬통 둘.", "📦 Mom sent a box of side dishes. \"Stop eating ramen.\" Two containers in your bag."), true);
      }
      if (!ANY && (wd() !== 0 || h() < 19 || h() >= 22 || S.week === week() || live())) return;
      if (ANY) return;
      ring();
    });
    (K.goalHooks = K.goalHooks || []).push(() => live() ? { ic: "📞", color: "#d98c5f", t: L("엄마 전화", "Mom's calling"), m: L("일요일 저녁, 받아 보자", "Sunday evening, pick up"), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "homecall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📞 엄마", "📞 Mom")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const opt = (parts, label, k, fn) => { const b = btn(label, fn); b.dataset.k = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left;white-space:normal"; parts.push(b); };
    function open(msg) {
      const parts = []; if (msg) { const p = el("div"); p.id = "homecall-say"; for (const m of [].concat(msg)) p.append(el("p", "say", m)); parts.push(p); }
      if (!live()) { if (!msg) parts.push(el("p", null, L("일요일 저녁이면 집에서 전화가 와요.", "Home calls on Sunday evenings."))); return frame(parts); }
      const c = S.cur;
      if (c.stage === 0) {
        parts.push(el("p", null, L("\"밥은 잘 먹고 다니니?\"", "\"Are you eating properly?\"")));
        opt(parts, L("\"응, 학식 잘 나와.\"", "\"Yeah, the cafeteria's good.\""), "meal", () => { answer(0, "meal"); open(L("\"다행이다. 고기반찬 나오면 두 번 받아.\"", "\"Good. Get seconds when there's meat.\"")); });
        opt(parts, L("\"사실 라면으로 버텨.\"", "\"Honestly, mostly ramen.\""), "ramen", () => { answer(0, "ramen"); open(L("\"뭐? 엄마가 반찬 보낼게. 거절 금지.\"", "\"What? I'm sending side dishes. No arguing.\"")); });
        opt(parts, L("\"가끔 해 먹기도 해.\"", "\"I cook sometimes.\""), "cook", () => { answer(0, "cook"); open(L("\"네가? 사진 찍어서 보내 봐. 증거.\"", "\"You? Send a photo. Proof.\"")); });
        return frame(parts);
      }
      if (c.stage === 1) {
        parts.push(el("p", null, L("\"이번 주엔 뭐 했어?\"", "\"What did you do this week?\"")));
        for (const k of topics()) { const x = DID.find(y => y[0] === k); opt(parts, `"${P(x[3])}"`, k, () => { answer(1, k); open(L("엄마: ", "Mom: ") + P(x[4])); }); }
        opt(parts, L("\"그냥 공부했지 뭐.\"", "\"Just studied, you know.\""), "study", () => { answer(1, "study"); open(L("엄마: \"그래, 그게 제일이지. 근데 가끔은 놀기도 해.\"", "Mom: \"That's the main thing. But play a little sometimes too.\"")); });
        return frame(parts);
      }
      parts.push(el("p", null, L("\"힘든 건 없고?\"", "\"Anything hard lately?\"")));
      opt(parts, L("\"괜찮아, 걱정 마.\"", "\"I'm fine, don't worry.\""), "fine", () => { answer(2, "fine"); open([L("\"그래. 무슨 일 있으면 바로 전화해.\" 전화가 끊긴다.", "\"Okay. Call me right away if anything happens.\" The call ends.")]); });
      opt(parts, L("\"사실 좀 지쳐.\"", "\"Honestly, I'm a bit worn out.\""), "tired", () => { answer(2, "tired"); open([L("\"그럴 땐 일찍 자. 다 잘하려고 하지 마.\" 한참 이야기를 들어 준다.", "\"Then sleep early. Don't try to do everything perfectly.\" Mom listens for a long while.")]); });
      opt(parts, L("\"엄마는 요즘 어때?\"", "\"How about you, Mom?\""), "you", () => { answer(2, "you"); open([L("\"나? 웬일이래.\" 엄마 목소리가 밝아진다. 동네 수영장 다닌 이야기가 이십 분 이어진다.", "\"Me? Well, look who's asking.\" Mom's voice brightens. Twenty minutes about the new swimming class follow.")]); });
      frame(parts);
    }
    K.homeCall = { open, ring, answer, topics, live, get state() { return S; } };
  });
})();
