/* campus-storymap.js: 🗺️ 대전 이야기 지도. 📱 휴대폰 앱. 시내 이야기(명예 시민 잔치에 세는 것들)를 동네별로 한눈에.
   - 이야기마다 아이콘, 이름, 동네, 끝냈는지. 시작한 이야기는 '열기', 동네가 정해진 이야기는 '🚌 버스'(노선 창).
   - 끝낸 이야기 8개, 12개, 16개에 한 번씩 보상(XP, 칭호용 이벤트). 16개면 '대전 이야기꾼 수첩'(가방).
   이벤트 storyMap {n}
   API: KRPG.storyMap = {open(), list(), done(), TIERS, state}  저장 "kaist.storymap.v1"  끄기 ?storymap=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]storymap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.storymap.v1", TIERS = [8, 12, 16];
  let S = { got: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { got: o.got || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    // [시민 이야기 id, 아이콘, 이름, 동네 id(없으면 null), 동네 글(동네 id 없을 때), 시작했나, 창 열기]
    const ROWS = () => [
      ["gukbap", "🍲", ["국밥집 솥", "The soup pot"], "station-market", null, () => (K.gukbap?.state?.step || 0) > 0, () => K.gukbap?.open?.()],
      ["lostdog", "🐕", ["콩이 찾기", "Finding Kong-i"], "noeun", null, () => (K.lostDog?.state?.step || 0) > 0, () => K.lostDog?.open?.()],
      ["film", "🎞️", ["옛 필름 사진", "The old film photos"], null, ["여러 동네", "Several districts"], () => !!K.film?.state?.step || !!K.film?.state?.done, () => K.film?.open?.()],
      ["driver", "🚌", ["버스 기사님", "The bus driver"], null, ["버스 안", "On the bus"], () => !!K.busDriver?.state?.done || (K.busDriver?.state?.ch || 0) > 0, null],
      ["letters", "✉️", ["다리 밑 편지", "Letters under the bridge"], null, ["갑천 다리들", "Gapcheon bridges"], () => (K.bridgeLetters?.state?.step || 0) > 0, () => K.bridgeLetters?.open?.()],
      ["buddy", "🧑‍🎓", ["버스 그 사람", "The bus regular"], null, ["버스 안", "On the bus"], () => (K.busBuddy?.state?.step || 0) > 0, () => K.busBuddy?.open?.()],
      ["bookshop", "📚", ["헌책방", "The secondhand bookshop"], "daeheung-eunhaeng-seonhwa", null, () => !!K.bookshop?.state?.ch || !!K.bookshop?.state?.done, () => K.bookshop?.open?.()],
      ["robot", "🤖", ["작은별 로봇", "The Little Star robot"], "daedeok-songchon", null, () => (K.roboPilot?.state?.tries || 0) > 0 || !!K.roboPilot?.state?.done, () => K.roboPilot?.open?.()],
      ["studio", "🏺", ["공방 전시회", "The studio show"], "yongjeon-gayang", null, () => !!K.studioShow?.state?.ch, () => K.studioShow?.open?.()],
      ["uam", "🏯", ["우암 사적공원", "Uam historic park"], "yongjeon-gayang", null, () => !!K.uam?.state?.good, () => K.uam?.open?.()],
      ["otter", "🦦", ["갑천 수달", "Gapcheon otters"], "wolpyeong-galma", null, () => !!K.otter?.state?.ch, () => K.otter?.open?.()],
      ["mural", "🎨", ["골목 벽화", "The alley mural"], "station-market", null, () => !!K.mural?.state?.ch, () => K.mural?.open?.()],
      ["storytime", "🧸", ["그림책 시간", "Storytime"], "gwanpyeong-jeonmin", null, () => !!K.storytime?.state?.ch, () => K.storytime?.open?.()],
      ["puffer", "🍿", ["장날 뻥튀기", "Market-day puffed rice"], "yuseong-center", null, () => !!K.puffer?.state?.ch, () => K.puffer?.open?.()],
      ["recipe", "📓", ["반찬가게 공책", "The side-dish notebook"], "junggu-south", null, () => !!K.recipeBook?.state?.ch, () => K.recipeBook?.open?.()],
      ["auction", "🍎", ["새벽 경매", "The dawn auction"], "noeun", null, () => !!K.auction?.state?.ch, () => K.auction?.open?.()],
      ["cellist", "🎻", ["지하철 첼로 그 사람", "The subway cellist"], null, ["도시철도 안", "On the subway"], () => (K.cellist?.state?.step || 0) > 0, () => K.cellist?.open?.()],
      ["kitemaker", "🪁", ["연 할아버지", "The kite maker"], "junggu-south", null, () => (K.kiteMaker?.state?.step || 0) > 0, () => K.kiteMaker?.open?.()],
      ["nightguard", "📷", ["경비원님의 밤 사진", "The night guard's photos"], "dunsan-tanbang", null, () => (K.nightGuard?.state?.step || 0) > 0, () => K.nightGuard?.open?.()],
      ["recital", "🎹", ["서준이의 발표회", "Seojun's recital"], "wolpyeong-galma", null, () => (K.recital?.state?.step || 0) > 0, () => K.recital?.open?.()],
      ["lastroute", "📮", ["집배원의 마지막 달", "The mail carrier's last month"], "yuseong-center", null, () => (K.lastRoute?.state?.step || 0) > 0, () => K.lastRoute?.open?.()],
      ["pingclub", "🏓", ["송촌 탁구 할머니", "The Songchon table tennis grandma"], "daedeok-songchon", null, () => (K.pingClub?.state?.step || 0) > 0, () => K.pingClub?.open?.()],
      ["oldseeds", "🫘", ["서른 해 묵은 씨앗", "The thirty-year seeds"], "doryong-sinseong", null, () => (K.oldSeeds?.state?.step || 0) > 0, () => K.oldSeeds?.open?.()],
      ["bookbus", "🚐", ["이동 도서관 버스의 마지막 노선", "The library bus's last route"], "doan-gwanjeo", null, () => (K.bookBus?.state?.step || 0) > 0, () => K.bookBus?.open?.()],
      ["blinklight", "🪔", ["건너편 베란다의 불빛 신호", "Signals across the balconies"], "wolpyeong-galma", null, () => (K.blinkLight?.state?.step || 0) > 0, () => K.blinkLight?.open?.()],
      ["footbath", "🩴", ["족욕장의 마지막 완주", "The foot bath grandpa's last race"], "yuseong-center", null, () => (K.footBath?.state?.step || 0) > 0, () => K.footBath?.open?.()],
      ["cinemasign", "🪜", ["극장 간판의 마지막 그림", "The cinema sign's last painting"], "daeheung-eunhaeng-seonhwa", null, () => (K.cinemaSign?.state?.step || 0) > 0, () => K.cinemaSign?.open?.()],
      ["canteen", "🍛", ["공단 식당의 모두의 반찬", "Everyone's side dish at the canteen"], "gwanpyeong-jeonmin", null, () => (K.canteen?.state?.step || 0) > 0, () => K.canteen?.open?.()],
      ["watchshop", "🕰️", ["지하상가 시계방의 제자", "The watchmaker's apprentice"], "station-market", null, () => (K.watchShop?.state?.step || 0) > 0, () => K.watchShop?.open?.()],
      ["morningclub", "🤸", ["약수터 아침 체조 모임", "The spring-side morning club"], "junggu-south", null, () => (K.morningClub?.state?.step || 0) > 0, () => K.morningClub?.open?.()],
      ["rooftopbees", "🐝", ["상가 옥상의 꿀벌", "Bees on the arcade roof"], "noeun", null, () => (K.rooftopBees?.state?.step || 0) > 0, () => K.rooftopBees?.open?.()],
      ["laundrysuit", "👔", ["세탁소의 찾아가지 않은 정장", "The unclaimed suit at the laundry"], "yongjeon-gayang", null, () => (K.laundrySuit?.state?.step || 0) > 0, () => K.laundrySuit?.open?.()],
      ["oilmill", "🫙", ["송촌 방앗간의 마지막 가을", "The Songchon mill's last autumn"], "daedeok-songchon", null, () => (K.oilMill?.state?.step || 0) > 0, () => K.oilMill?.open?.()],
      ["shoebooth", "👞", ["시청역 구두 수선 부스", "The City Hall shoe booth"], "dunsan-tanbang", null, () => (K.shoeBooth?.state?.step || 0) > 0, () => K.shoeBooth?.open?.()],
      ["postcards", "✉️", ["부치지 못한 엽서", "The unsent postcard"], "doryong-sinseong", null, () => (K.postcards?.state?.step || 0) > 0, () => K.postcards?.open?.()],
      ["expopass", "🎫", ["1993년 엑스포 여권", "The 1993 Expo passport"], "doryong-sinseong", null, () => (K.expoPass?.state?.step || 0) > 0, () => K.expoPass?.open?.()],
      ["addressline", "📭", ["주소 한 줄", "One Line of Address"], "station-market", null, () => (K.addressLine?.state?.step || 0) > 0, () => K.addressLine?.open?.()],
      ["uglytomato", "🍅", ["못난이 토마토", "Ugly Tomatoes"], "noeun", null, () => (K.uglyTomato?.state?.step || 0) > 0, () => K.uglyTomato?.open?.()],
      ["emptyleash", "🦴", ["빈 목줄", "The Empty Leash"], "junggu-south", null, () => (K.emptyLeash?.state?.step || 0) > 0, () => K.emptyLeash?.open?.()],
      ["afterbell", "⤴️", ["종 친 뒤", "After the Bell"], "dunsan-tanbang", null, () => (K.afterBell?.state?.step || 0) > 0, () => K.afterBell?.open?.()],
      ["plusone", "🖇️", ["동반 비자", "The Plus One"], "doryong-sinseong", null, () => (K.plusOne?.state?.step || 0) > 0, () => K.plusOne?.open?.()],
      ["welcomesign", "🚼", ["문 앞 종이", "The Sign on the Door"], "doan-gwanjeo", null, () => (K.welcomeSign?.state?.step || 0) > 0, () => K.welcomeSign?.open?.()],
      ["halfssam", "🥗", ["반반 쌈", "Half and Half Wraps"], "daeheung-eunhaeng-seonhwa", null, () => (K.halfSsam?.state?.step || 0) > 0, () => K.halfSsam?.open?.()],
      ["hundreddays", "🚭", ["백일", "The Hundredth Day"], "daedeok-songchon", null, () => (K.hundredDays?.state?.step || 0) > 0, () => K.hundredDays?.open?.()],
      ["livingcharge", "🪄", ["거실 충전기", "The Living Room Charger"], "yuseong-center", null, () => (K.livingCharge?.state?.step || 0) > 0, () => K.livingCharge?.open?.()],
      ["fourwords", "✋", ["네 낱말", "Four Words"], "gwanpyeong-jeonmin", null, () => (K.fourWords?.state?.step || 0) > 0, () => K.fourWords?.open?.()],
      ["lastrow", "⌨️", ["맨 뒷줄 신입생", "The Back Row Freshman"], "yongjeon-gayang", null, () => (K.lastRow?.state?.step || 0) > 0, () => K.lastRow?.open?.()],
      ["cartlane", "🥵", ["수레 길", "The Cart Lane"], "wolpyeong-galma", null, () => (K.cartLane?.state?.step || 0) > 0, () => K.cartLane?.open?.()],
      ["fivethirty", "🥱", ["다섯 시 반 기차", "The Five Thirty Train"], "station-market", null, () => (K.fiveThirty?.state?.step || 0) > 0, () => K.fiveThirty?.open?.()],
      ["comingday", "🍯", ["오는 날", "Coming Day"], "noeun", null, () => (K.comingDay?.state?.step || 0) > 0, () => K.comingDay?.open?.()],
      ["seatkept", "🪅", ["비워 둔 자리", "The Saved Seat"], "junggu-south", null, () => (K.seatKept?.state?.step || 0) > 0, () => K.seatKept?.open?.()],
      ["ninebench", "👔", ["아홉 시의 벤치", "The Nine O'Clock Bench"], "dunsan-tanbang", null, () => (K.nineBench?.state?.step || 0) > 0, () => K.nineBench?.open?.()],
      ["pastabridge", "🍝", ["스파게티 다리", "Spaghetti Bridge"], "doryong-sinseong", null, () => (K.pastaBridge?.state?.step || 0) > 0, () => K.pastaBridge?.open?.()],
      ["snailwords", "🐌", ["달팽이 낱말", "Snail Words"], "doan-gwanjeo", null, () => (K.snailWords?.state?.step || 0) > 0, () => K.snailWords?.open?.()],
      ["holdline", "🔕", ["잠깐만요, 고객님", "One Moment, Please"], "daeheung-eunhaeng-seonhwa", null, () => (K.holdLine?.state?.step || 0) > 0, () => K.holdLine?.open?.()],
      ["eveningduet", "💑", ["저녁 이중창", "Evening Duet"], "daedeok-songchon", null, () => (K.eveningDuet?.state?.step || 0) > 0, () => K.eveningDuet?.open?.()],
      ["adobonight", "🌺", ["아도보 저녁", "Adobo Night"], "yuseong-center", null, () => (K.adoboNight?.state?.step || 0) > 0, () => K.adoboNight?.open?.()],
      ["lastsprint", "🔚", ["마지막 스프린트", "The Last Sprint"], "gwanpyeong-jeonmin", null, () => (K.lastSprint?.state?.step || 0) > 0, () => K.lastSprint?.open?.()],
      ["greasehand", "🛢️", ["기름 묻은 손", "Grease on the Hands"], "yongjeon-gayang", null, () => (K.greaseHand?.state?.step || 0) > 0, () => K.greaseHand?.open?.()],
      ["shortsleeve", "🩳", ["반소매의 여름", "A Short-Sleeve Summer"], "wolpyeong-galma", null, () => (K.shortSleeve?.state?.step || 0) > 0, () => K.shortSleeve?.open?.()],
      ["nightcarer", "🌜", ["새벽 세 시의 간병인", "The 3 A.M. Caregiver"], "station-market", null, () => (K.nightCarer?.state?.step || 0) > 0, () => K.nightCarer?.open?.()],
      ["namecall", "🤝", ["부르는 이름", "What I Call You"], "noeun", null, () => (K.nameCall?.state?.step || 0) > 0, () => K.nameCall?.open?.()],
      ["raisehand", "🦷", ["왼손을 들면 멈춰요", "Raise Your Left Hand to Stop"], "junggu-south", null, () => (K.raiseHand?.state?.step || 0) > 0, () => K.raiseHand?.open?.()],
      ["debtlist", "🐷", ["빚 목록 한 장", "One Page of Debts"], "dunsan-tanbang", null, () => (K.debtList?.state?.step || 0) > 0, () => K.debtList?.open?.()],
      ["tavlatea", "🟤", ["타블라와 튤립 잔", "Tavla and Tulip Glasses"], "doryong-sinseong", null, () => (K.tavlaTea?.state?.step || 0) > 0, () => K.tavlaTea?.open?.()],
      ["nodebut", "🩰", ["데뷔 없는 무대", "A Stage Without a Debut"], "doan-gwanjeo", null, () => (K.noDebut?.state?.step || 0) > 0, () => K.noDebut?.open?.()],
      ["twelveyears", "🔁", ["열두 해의 빈칸", "The Twelve-Year Gap"], "daeheung-eunhaeng-seonhwa", null, () => (K.twelveYears?.state?.step || 0) > 0, () => K.twelveYears?.open?.()],
      ["sirenmorning", "🌄", ["사이렌 다음의 아침", "The Morning After the Siren"], "daedeok-songchon", null, () => (K.sirenMorning?.state?.step || 0) > 0, () => K.sirenMorning?.open?.()],
      ["featherweight", "🪶", ["교정 나이 두 달 반", "Two and a Half Months, Corrected"], "yuseong-center", null, () => (K.featherWeight?.state?.step || 0) > 0, () => K.featherWeight?.open?.()],
      ["halfmoon", "🌗", ["반달의 날", "Half-Moon Day"], "gwanpyeong-jeonmin", null, () => (K.halfMoon?.state?.step || 0) > 0, () => K.halfMoon?.open?.()],
      ["fivecard", "⏱️", ["오 분의 카드", "The Five-Minute Card"], "yongjeon-gayang", null, () => (K.fiveCard?.state?.step || 0) > 0, () => K.fiveCard?.open?.()],
      ["hedgehome", "🦔", ["고슴도치 집", "The Hedgehog House"], "wolpyeong-galma", null, () => (K.hedgeHome?.state?.step || 0) > 0, () => K.hedgeHome?.open?.()],
      ["talkboard", "🗨️", ["내 말은 내가", "I'll Do the Talking"], "station-market", null, () => (K.talkBoard?.state?.step || 0) > 0, () => K.talkBoard?.open?.()],
      ["sorryletter", "📃", ["변명 없는 편지", "A Letter Without Excuses"], "noeun", null, () => (K.sorryLetter?.state?.step || 0) > 0, () => K.sorryLetter?.open?.()],
      ["thirdperiod", "🕒", ["3교시부터", "From Third Period"], "junggu-south", null, () => (K.thirdPeriod?.state?.step || 0) > 0, () => K.thirdPeriod?.open?.()],
      ["lastlist", "🌇", ["세 줄 남은 목록", "Three Lines Left"], "dunsan-tanbang", null, () => (K.lastList?.state?.step || 0) > 0, () => K.lastList?.open?.()],
      ["lastbet", "🎰", ["마지막 판은 없다", "There Is No Last Bet"], "doryong-sinseong", null, () => (K.lastBet?.state?.step || 0) > 0, () => K.lastBet?.open?.()],
      ["threestroll", "🐥", ["아기 셋, 버스 한 대", "Three Babies, One Bus"], "doan-gwanjeo", null, () => (K.threeStroll?.state?.step || 0) > 0, () => K.threeStroll?.open?.()],
      ["cradle", "🥛", ["열아홉의 첫 돌", "A First Birthday at Nineteen"], "daeheung-eunhaeng-seonhwa", null, () => (K.cradleYear?.state?.step || 0) > 0, () => K.cradleYear?.open?.()],
      ["eyelevel", "⚕️", ["눈높이 약국", "The Eye-Level Pharmacy"], "daedeok-songchon", null, () => (K.eyeLevel?.state?.step || 0) > 0, () => K.eyeLevel?.open?.()],
      ["twoname", "🔖", ["두 이름의 봄", "A Spring of Two Names"], "yuseong-center", null, () => (K.twoName?.state?.step || 0) > 0, () => K.twoName?.open?.()],
      ["latewalk", "💞", ["둘레길 두 바퀴", "Two Laps of the Trail"], "gwanpyeong-jeonmin", null, () => (K.lateWalk?.state?.step || 0) > 0, () => K.lateWalk?.open?.()],
      ["onething", "1️⃣", ["하나씩 말해 주세요", "One Thing at a Time"], "yongjeon-gayang", null, () => (K.oneThing?.state?.step || 0) > 0, () => K.oneThing?.open?.()],
      ["twobrush", "🪥", ["두 개의 칫솔", "Two Toothbrushes"], "wolpyeong-galma", null, () => (K.twoBrush?.state?.step || 0) > 0, () => K.twoBrush?.open?.()],
      ["framefaces", "🫥", ["안경테로 기억하는 사람", "Remembered by Their Frames"], "station-market", null, () => (K.frameFaces?.state?.step || 0) > 0, () => K.frameFaces?.open?.()],
      ["commacafe", "⛅", ["쉼표 카페", "Comma Café"], "noeun", null, () => (K.commaCafe?.state?.step || 0) > 0, () => K.commaCafe?.open?.()],
      ["songhello", "💈", ["노래로 하는 인사", "Hello in a Song"], "junggu-south", null, () => (K.songHello?.state?.step || 0) > 0, () => K.songHello?.open?.()],
      ["seabetween", "🐚", ["이틀 사이의 바다", "The Sea Between Sessions"], "dunsan-tanbang", null, () => (K.seaBetween?.state?.step || 0) > 0, () => K.seaBetween?.open?.()],
      ["pipettehand", "🩹", ["피펫 잡는 손", "Hands on the Pipette"], "doryong-sinseong", null, () => (K.pipetteHand?.state?.step || 0) > 0, () => K.pipetteHand?.open?.()],
      ["fifteengram", "🍭", ["열다섯 그램", "Fifteen Grams"], "doan-gwanjeo", null, () => (K.fifteenGram?.state?.step || 0) > 0, () => K.fifteenGram?.open?.()],
      ["buzzvoice", "📯", ["세 켤레 오천 원", "Three Pairs for Five"], "daeheung-eunhaeng-seonhwa", null, () => (K.buzzVoice?.state?.step || 0) > 0, () => K.buzzVoice?.open?.()],
      ["acornword", "🌰", ["보늬의 도토리 병", "Bonui's Acorn Jar"], "daedeok-songchon", null, () => (K.acornWord?.state?.step || 0) > 0, () => K.acornWord?.open?.()],
      ["tenchecks", "🧼", ["열 번의 확인", "Ten Checks"], "yuseong-center", null, () => (K.tenChecks?.state?.step || 0) > 0, () => K.tenChecks?.open?.()],
      ["eightfinger", "🤘", ["여덟 손가락의 코드", "Eight-Finger Chords"], "gwanpyeong-jeonmin", null, () => (K.eightFinger?.state?.step || 0) > 0, () => K.eightFinger?.open?.()],
      ["lowfloor", "🦼", ["마흔 초의 버스", "The Forty-Second Bus"], "yongjeon-gayang", null, () => (K.lowFloor?.state?.step || 0) > 0, () => K.lowFloor?.open?.()],
      ["silverpad", "🎮", ["갈마 경로당 게임단", "The Galma Senior Center Gamers"], "wolpyeong-galma", null, () => (K.silverPad?.state?.step || 0) > 0, () => K.silverPad?.open?.()],
      ["oboklap", "🪇", ["오복 할머니의 첫 랩", "Grandma Obok's First Rap"], "station-market", null, () => (K.obokLap?.state?.step || 0) > 0, () => K.obokLap?.open?.()],
      ["thidaword", "🪷", ["띠다의 두 언어", "Thida's Two Languages"], "noeun", null, () => (K.thidaWord?.state?.step || 0) > 0, () => K.thidaWord?.open?.()],
      ["raccoonboard", "🦝", ["너구리 밤송이의 화이트보드", "Bamsongi's Whiteboard"], "junggu-south", null, () => (K.raccoonBoard?.state?.step || 0) > 0, () => K.raccoonBoard?.open?.()],
      ["newwall", "🧻", ["새 벽지, 두 번째 시작", "New Wallpaper, Second Start"], "dunsan-tanbang", null, () => (K.newWall?.state?.step || 0) > 0, () => K.newWall?.open?.()],
      ["carerkid", "💊", ["열일곱 살의 약 시간표", "A Seventeen-Year-Old's Med Schedule"], "doryong-sinseong", null, () => (K.carerKid?.state?.step || 0) > 0, () => K.carerKid?.open?.()],
      ["onestop", "🫁", ["한 정거장씩", "One Stop at a Time"], "doan-gwanjeo", null, () => (K.oneStop?.state?.step || 0) > 0, () => K.oneStop?.open?.()],
      ["onelegbreak", "🦿", ["한 다리의 프리즈", "The One-Leg Freeze"], "daeheung-eunhaeng-seonhwa", null, () => (K.oneLegBreak?.state?.step || 0) > 0, () => K.oneLegBreak?.open?.()],
      ["hatday", "🧢", ["아린의 모자 도서관", "Arin's Hat Library"], "daedeok-songchon", null, () => (K.hatDay?.state?.step || 0) > 0, () => K.hatDay?.open?.()],
      ["shakyseal", "⭕", ["떨리는 손의 첫 도장", "The First Seal from Shaking Hands"], "yuseong-center", null, () => (K.shakySeal?.state?.step || 0) > 0, () => K.shakySeal?.open?.()],
      ["keyreturn", "💳", ["마지막 운전, 첫 버스", "Last Drive, First Bus"], "gwanpyeong-jeonmin", null, () => (K.keyReturn?.state?.step || 0) > 0, () => K.keyReturn?.open?.()],
      ["dadbraid", "🪮", ["아빠의 세 갈래 머리", "Dad's Three-Strand Braid"], "yongjeon-gayang", null, () => (K.dadBraid?.state?.step || 0) > 0, () => K.dadBraid?.open?.()],
      ["samecolor", "🟢", ["빨강과 초록이 같은 아이", "The Kid for Whom Red and Green Match"], "wolpyeong-galma", null, () => (K.sameColor?.state?.step || 0) > 0, () => K.sameColor?.open?.()],
      ["midnightcharge", "🔌", ["배터리 3퍼센트", "Battery at 3 Percent"], "station-market", null, () => (K.midnightCharge?.state?.step || 0) > 0, () => K.midnightCharge?.open?.()],
      ["goryeoroots", "🫚", ["사샤의 당근 김치", "Sasha's Carrot Kimchi"], "noeun", null, () => (K.goryeoRoots?.state?.step || 0) > 0, () => K.goryeoRoots?.open?.()],
      ["nongma", "🥔", ["금별의 감자 국수", "Geumbyeol's Potato Noodles"], "junggu-south", null, () => (K.nongma?.state?.step || 0) > 0, () => K.nongma?.open?.()],
      ["soberday", "🥤", ["백스무 날째 사장님", "Day One Hundred Twenty"], "dunsan-tanbang", null, () => (K.soberDay?.state?.step || 0) > 0, () => K.soberDay?.open?.()],
      ["swingdad", "🍼", ["그네 옆의 아빠", "The Dad by the Swings"], "doryong-sinseong", null, () => (K.swingDad?.state?.step || 0) > 0, () => K.swingDad?.open?.()],
      ["yellowpage", "🍋", ["노란 종이 위의 글자", "Letters on Yellow Paper"], "doan-gwanjeo", null, () => (K.yellowPage?.state?.step || 0) > 0, () => K.yellowPage?.open?.()],
      ["letterdesk", "📨", ["대신 쓰는 편지", "Letters Written for You"], "daeheung-eunhaeng-seonhwa", null, () => (K.letterDesk?.state?.step || 0) > 0, () => K.letterDesk?.open?.()],
      ["haegeumtic", "🪕", ["흡, 그리고 해금", "Hup, and the Haegeum"], "daedeok-songchon", null, () => (K.haegeumTic?.state?.step || 0) > 0, () => K.haegeumTic?.open?.()],
      ["doorbag", "🍰", ["현관 앞 가방", "The Bag by the Door"], "yuseong-center", null, () => (K.doorBag?.state?.step || 0) > 0, () => K.doorBag?.open?.()],
      ["threeseconds", "⏳", ["기다려 주는 삼 초", "Three Seconds of Waiting"], "gwanpyeong-jeonmin", null, () => (K.threeSeconds?.state?.step || 0) > 0, () => K.threeSeconds?.open?.()],
      ["lastfarewell", "🤍", ["봉수 할아버지의 배웅", "Seeing Grandpa Bongsu Off"], "yongjeon-gayang", null, () => (K.lastFarewell?.state?.step || 0) > 0, () => K.lastFarewell?.open?.()],
      ["dawntofu", "🧈", ["새벽 세 시의 두부", "Tofu at 3 A.M."], "wolpyeong-galma", null, () => (K.dawnTofu?.state?.step || 0) > 0, () => K.dawnTofu?.open?.()],
      ["oldjeogori", "🎀", ["할머니의 연분홍 저고리", "Grandma's Pale Pink Jeogori"], "station-market", null, () => (K.oldJeogori?.state?.step || 0) > 0, () => K.oldJeogori?.open?.()],
      ["quiethour", "🔇", ["화요일 조용한 한 시간", "The Quiet Hour on Tuesdays"], "noeun", null, () => (K.quietHour?.state?.step || 0) > 0, () => K.quietHour?.open?.()],
      ["firstmeal", "🫕", ["일흔여섯의 첫 밥상", "A First Meal at Seventy-Six"], "junggu-south", null, () => (K.firstMeal?.state?.step || 0) > 0, () => K.firstMeal?.open?.()],
      ["youngcare", "🧡", ["열아홉의 약 봉투", "Nineteen, With a Pill Pouch"], "dunsan-tanbang", null, () => (K.youngCare?.state?.step || 0) > 0, () => K.youngCare?.open?.()],
      ["wormbox", "🪱", ["지렁이 상자 아파트", "The Worm Box Apartment"], "doryong-sinseong", null, () => (K.wormBox?.state?.step || 0) > 0, () => K.wormBox?.open?.()],
      ["sharecab", "🚖", ["넷이 타는 택시", "A Taxi for Four"], "doan-gwanjeo", null, () => (K.shareCab?.state?.step || 0) > 0, () => K.shareCab?.open?.()],
      ["handshoe", "🥾", ["한 짝만 높은 신발", "The Shoe With One Higher Heel"], "daeheung-eunhaeng-seonhwa", null, () => (K.handShoe?.state?.step || 0) > 0, () => K.handShoe?.open?.()],
      ["ringring", "📱", ["따르릉이 무서운 알바", "The Part-Timer Afraid of Ringing"], "daedeok-songchon", null, () => (K.ringRing?.state?.step || 0) > 0, () => K.ringRing?.open?.()],
      ["blossomwalk", "💮", ["휠체어 꽃구경", "Blossoms by Wheelchair"], "yuseong-center", null, () => (K.blossomWalk?.state?.step || 0) > 0, () => K.blossomWalk?.open?.()],
      ["bluelight", "💙", ["파란 불빛의 공장", "The Factory of Blue Lights"], "gwanpyeong-jeonmin", null, () => (K.blueLight?.state?.step || 0) > 0, () => K.blueLight?.open?.()],
      ["firsterrand", "🛍️", ["일곱 살의 첫 심부름", "A Seven-Year-Old's First Errand"], "yongjeon-gayang", null, () => (K.firstErrand?.state?.step || 0) > 0, () => K.firstErrand?.open?.()],
      ["aptcast", "🫗", ["서른 개 화분의 여름", "The Summer of Thirty Pots"], "wolpyeong-galma", null, () => (K.aptCast?.state?.step || 0) > 0, () => K.aptCast?.open?.()],
      ["railhouse", "🚂", ["관사촌 마지막 신호등", "The Last Signal Lamp of the Railway Houses"], "station-market", null, () => (K.railHouse?.state?.step || 0) > 0, () => K.railHouse?.open?.()],
      ["benchchess", "🐿️", ["벤치 위의 체스판", "A Chessboard on the Bench"], "noeun", null, () => (K.benchChess?.state?.step || 0) > 0, () => K.benchChess?.open?.()],
      ["alleyplate", "🟥", ["번지가 뛰는 골목", "The Alley Where Numbers Jump"], "junggu-south", null, () => (K.alleyPlate?.state?.step || 0) > 0, () => K.alleyPlate?.open?.()],
      ["budgetstop", "🧃", ["그늘 없는 정류장", "The Stop With No Shade"], "dunsan-tanbang", null, () => (K.budgetStop?.state?.step || 0) > 0, () => K.budgetStop?.open?.()],
      ["failnight", "⚡", ["망한 실험의 밤", "The Night of Failed Experiments"], "doryong-sinseong", null, () => (K.failNight?.state?.step || 0) > 0, () => K.failNight?.open?.()],
      ["kidclinic", "🩺", ["그림 문진표", "The Picture Intake Form"], "doan-gwanjeo", null, () => (K.kidClinic?.state?.step || 0) > 0, () => K.kidClinic?.open?.()],
      ["memoryshop", "💓", ["기억 지킴이 가게", "Memory Keeper Shops"], "daeheung-eunhaeng-seonhwa", null, () => (K.memoryShop?.state?.step || 0) > 0, () => K.memoryShop?.open?.()],
      ["guiderun", "🌬️", ["끈 하나의 달리기", "Running on One Tether"], "daedeok-songchon", null, () => (K.guideRun?.state?.step || 0) > 0, () => K.guideRun?.open?.()],
      ["roomcheck", "🍀", ["운 말고 확인", "Check, Don't Trust Luck"], "yuseong-center", null, () => (K.roomCheck?.state?.step || 0) > 0, () => K.roomCheck?.open?.()],
      ["smellmap", "👃", ["냄새 일기", "The Smell Diary"], "gwanpyeong-jeonmin", null, () => (K.smellMap?.state?.step || 0) > 0, () => K.smellMap?.open?.()],
      ["firstpedal", "🪽", ["예순여덟의 두발자전거", "Two Wheels at Sixty-Eight"], "yongjeon-gayang", null, () => (K.firstPedal?.state?.step || 0) > 0, () => K.firstPedal?.open?.()],
      ["roofcoat", "🏚️", ["여덟 집의 옥상", "The Roof of Eight Homes"], "wolpyeong-galma", null, () => (K.roofCoat?.state?.step || 0) > 0, () => K.roofCoat?.open?.()],
      ["solotrain", "🚄", ["열세 살의 첫 기차", "First Train at Thirteen"], "station-market", null, () => (K.soloTrain?.state?.step || 0) > 0, () => K.soloTrain?.open?.()],
      ["aedmap", "🫀", ["육 분의 지도", "The Six-Minute Map"], "noeun", null, () => (K.aedMap?.state?.step || 0) > 0, () => K.aedMap?.open?.()],
      ["twighut", "🪹", ["숲 유치원 나뭇가지 집", "The Forest Kindergarten Twig House"], "junggu-south", null, () => (K.twigHut?.state?.step || 0) > 0, () => K.twigHut?.open?.()],
      ["firstcontract", "🍡", ["열일곱의 첫 계약서", "A First Contract at Seventeen"], "dunsan-tanbang", null, () => (K.firstContract?.state?.step || 0) > 0, () => K.firstContract?.open?.()],
      ["hillroute", "🛑", ["언덕 위 정류장", "The Stop at the Top of the Hill"], "doryong-sinseong", null, () => (K.hillRoute?.state?.step || 0) > 0, () => K.hillRoute?.open?.()],
      ["toollib", "🔧", ["경비실 옆 공구 도서관", "The Tool Library by the Guard Post"], "doan-gwanjeo", null, () => (K.toolLib?.state?.step || 0) > 0, () => K.toolLib?.open?.()],
      ["dayshop", "🏬", ["빈 가게 일주일", "The One-Week Shop"], "daeheung-eunhaeng-seonhwa", null, () => (K.dayShop?.state?.step || 0) > 0, () => K.dayShop?.open?.()],
      ["hanjidoor", "🌿", ["잎 넣은 창호지 문", "The Leaf-Pressed Paper Doors"], "daedeok-songchon", null, () => (K.hanjiDoor?.state?.step || 0) > 0, () => K.hanjiDoor?.open?.()],
      ["sortboard", "♻️", ["골목 분리수거 그림판", "The Alley Sorting Board"], "yuseong-center", null, () => (K.sortBoard?.state?.step || 0) > 0, () => K.sortBoard?.open?.()],
      ["toadpond", "💚", ["공사장 옆 맹꽁이 웅덩이", "The Toad Pond by the Construction Site"], "gwanpyeong-jeonmin", null, () => (K.toadPond?.state?.step || 0) > 0, () => K.toadPond?.open?.()],
      ["scamtext", "🎣", ["송촌 수상한 문자 상담소", "The Songchon Suspicious Text Clinic"], "daedeok-songchon", null, () => (K.scamText?.state?.step || 0) > 0, () => K.scamText?.open?.()],
      ["longrope", "🤾", ["5학년 2반 긴 줄넘기", "Class 5-2 long rope"], "noeun", null, () => (K.longRope?.state?.step || 0) > 0, () => K.longRope?.open?.()],
      ["puppywalk", "🐕‍🦺", ["예비 안내견 자두의 한 해", "A year with Jadu, guide dog in training"], "daeheung-eunhaeng-seonhwa", null, () => (K.puppyWalk?.state?.step || 0) > 0, () => K.puppyWalk?.open?.()],
      ["hearingaid", "🦻", ["덕순 할머니의 보청기", "Grandma Deoksun's hearing aids"], "yongjeon-gayang", null, () => (K.hearingAid?.state?.step || 0) > 0, () => K.hearingAid?.open?.()],
      ["steppingstone", "🦶", ["유성천 징검다리", "The Yuseong Stream stepping stones"], "yuseong-center", null, () => (K.steppingStone?.state?.step || 0) > 0, () => K.steppingStone?.open?.()],
      ["liftpause", "🔼", ["엘리베이터 없는 삼 주", "Three weeks without an elevator"], "doan-gwanjeo", null, () => (K.liftPause?.state?.step || 0) > 0, () => K.liftPause?.open?.()],
      ["stairpulley", "🧗", ["백열두 계단 도르래", "The 112-step pulley"], "junggu-south", null, () => (K.stairPulley?.state?.step || 0) > 0, () => K.stairPulley?.open?.()],
      ["streetmag", "📕", ["동광장 빨간 조끼", "The red vest on the east plaza"], "station-market", null, () => (K.streetMag?.state?.step || 0) > 0, () => K.streetMag?.open?.()],
      ["wingcount", "🦋", ["신성동 나비 세기", "The Sinseong butterfly count"], "doryong-sinseong", null, () => (K.wingCount?.state?.step || 0) > 0, () => K.wingCount?.open?.()],
      ["oldworkbook", "📘", ["참고서 물림 장터", "The workbook hand-me-down market"], "wolpyeong-galma", null, () => (K.oldWorkbook?.state?.step || 0) > 0, () => K.oldWorkbook?.open?.()],
      ["jurybox", "🧑‍⚖️", ["둔산 배심원 통지서", "The Dunsan jury notice"], "dunsan-tanbang", null, () => (K.juryBox?.state?.step || 0) > 0, () => K.juryBox?.open?.()],
      ["boardtable", "🍱", ["궁동 하숙집 저녁상", "The Gung-dong boarding-house dinner"], "yuseong-center", null, () => (K.boardTable?.state?.step || 0) > 0, () => K.boardTable?.open?.()],
      ["playdesign", "📏", ["아이들이 그린 놀이터", "The playground kids drew"], "gwanpyeong-jeonmin", null, () => (K.playDesign?.state?.step || 0) > 0, () => K.playDesign?.open?.()],
      ["seedlib", "🧄", ["노은 씨앗 도서관", "The Noeun seed library"], "noeun", null, () => (K.seedLib?.state?.step || 0) > 0, () => K.seedLib?.open?.()],
      ["sharefridge", "🥚", ["송촌 나눔 냉장고", "The Songchon share fridge"], "daedeok-songchon", null, () => (K.shareFridge?.state?.step || 0) > 0, () => K.shareFridge?.open?.()],
      ["meterquilt", "🛌", ["선화동 계량기 이불", "The Seonhwa meter blankets"], "daeheung-eunhaeng-seonhwa", null, () => (K.meterQuilt?.state?.step || 0) > 0, () => K.meterQuilt?.open?.()],
      ["stewbattle", "🥘", ["가양동 찌개 대결", "The Gayang stew battle"], "yongjeon-gayang", null, () => (K.stewBattle?.state?.step || 0) > 0, () => K.stewBattle?.open?.()],
      ["swinggift", "🕵️", ["그네 위의 나무 새", "The wooden bird on the swing"], "doan-gwanjeo", null, () => (K.swingGift?.state?.step || 0) > 0, () => K.swingGift?.open?.()],
      ["plantclinic", "🌵", ["토요일 화분 병원", "The Saturday plant clinic"], "doryong-sinseong", null, () => (K.plantClinic?.state?.step || 0) > 0, () => K.plantClinic?.open?.()],
      ["nightroute", "🚏", ["밤 열 시 반 정류장", "The 10:30 p.m. bus stop"], "gwanpyeong-jeonmin", null, () => (K.nightRoute?.state?.step || 0) > 0, () => K.nightRoute?.open?.()],
      ["guardrest", "📺", ["계단 밑 의자 하나", "One chair under the stairs"], "wolpyeong-galma", null, () => (K.guardRest?.state?.step || 0) > 0, () => K.guardRest?.open?.()],
      ["berryfarm", "🫐", ["같이 농장의 블루베리", "Blueberries at Together Farm"], "junggu-south", null, () => (K.berryFarm?.state?.step || 0) > 0, () => K.berryFarm?.open?.()],
      ["plazasax", "🎷", ["한 곡만 부는 색소폰", "The one-song saxophone"], "station-market", null, () => (K.plazaSax?.state?.step || 0) > 0, () => K.plazaSax?.open?.()],
      ["uniformswap", "👕", ["소매가 짧아진 교복", "Uniform sleeves too short"], "dunsan-tanbang", null, () => (K.uniformSwap?.state?.step || 0) > 0, () => K.uniformSwap?.open?.()],
      ["cornstall", "🌽", ["3번 출구 옥수수 솥", "The corn pot at Exit 3"], "noeun", null, () => (K.cornStall?.state?.step || 0) > 0, () => K.cornStall?.open?.()],
      ["alleyfire", "🧯", ["골목 소화기 지도", "The alley extinguisher map"], "daeheung-eunhaeng-seonhwa", null, () => (K.alleyFire?.state?.step || 0) > 0, () => K.alleyFire?.open?.()],
      ["rollernight", "🛼", ["지하 롤러장의 하룻밤", "One night at the basement rink"], "daedeok-songchon", null, () => (K.rollerNight?.state?.step || 0) > 0, () => K.rollerNight?.open?.()],
      ["lakeduck", "🦆", ["호수에 남겨진 흰 오리", "The white ducks left at the lake"], "doan-gwanjeo", null, () => (K.lakeDuck?.state?.step || 0) > 0, () => K.lakeDuck?.open?.()],
      ["morningcart", "🥪", ["아침 여덟 시 수레", "The eight a.m. cart"], "yongjeon-gayang", null, () => (K.morningCart?.state?.step || 0) > 0, () => K.morningCart?.open?.()],
      ["woodboat", "⛵", ["갈마호 진수식", "Launching the Galma"], "wolpyeong-galma", null, () => (K.woodBoat?.state?.step || 0) > 0, () => K.woodBoat?.open?.()],
      ["deerpath", "🦌", ["고라니가 건너는 길", "Where the deer cross"], "doryong-sinseong", null, () => (K.deerPath?.state?.step || 0) > 0, () => K.deerPath?.open?.()],
      ["wheelhoop", "🦽", ["다섯 번째 바퀴", "The fifth wheel"], "junggu-south", null, () => (K.wheelHoop?.state?.step || 0) > 0, () => K.wheelHoop?.open?.()],
      ["dawnline", "🍵", ["새벽 다섯 시의 줄", "The five a.m. line"], "station-market", null, () => (K.dawnLine?.state?.step || 0) > 0, () => K.dawnLine?.open?.()],
      ["parkpuzzle", "🧩", ["공원 정자의 천 조각", "A thousand pieces in the park"], "dunsan-tanbang", null, () => (K.parkPuzzle?.state?.step || 0) > 0, () => K.parkPuzzle?.open?.()],
      ["kestrelnest", "🪺", ["14층 베란다의 황조롱이", "The kestrels on the fourteenth floor"], "gwanpyeong-jeonmin", null, () => (K.kestrelNest?.state?.step || 0) > 0, () => K.kestrelNest?.open?.()],
      ["brassband", "🎺", ["동네 금관 합주단", "The neighborhood brass"], "noeun", null, () => (K.brassBand?.state?.step || 0) > 0, () => K.brassBand?.open?.()],
      ["skatelot", "🛹", ["주말 보드장", "The weekend skate lot"], "yuseong-center", null, () => (K.skateLot?.state?.step || 0) > 0, () => K.skateLot?.open?.()],
      ["grancafe", "👵", ["일흔셋 바리스타", "The seventy-three-year-old barista"], "daeheung-eunhaeng-seonhwa", null, () => (K.granCafe?.state?.step || 0) > 0, () => K.granCafe?.open?.()],
      ["sockseat", "🧦", ["정류장 양말목 방석", "Sock-loop cushions for the bus stops"], "doan-gwanjeo", null, () => (K.sockSeat?.state?.step || 0) > 0, () => K.sockSeat?.open?.()],
      ["pepperroof", "🌶️", ["옥상 고추밭", "The rooftop pepper patch"], "daedeok-songchon", null, () => (K.pepperRoof?.state?.step || 0) > 0, () => K.pepperRoof?.open?.()],
      ["cherrymove", "🌸", ["벚나무 이사", "Moving the cherry trees"], "wolpyeong-galma", null, () => (K.cherryMove?.state?.step || 0) > 0, () => K.cherryMove?.open?.()],
      ["banhmi", "🥖", ["란 사장님의 첫 가게", "Lan's first shop"], "yongjeon-gayang", null, () => (K.banhMi?.state?.step || 0) > 0, () => K.banhMi?.open?.()],
      ["alleychair", "🛋️", ["골목 의자 서른 개", "Thirty chairs in the alley"], "yuseong-center", null, () => (K.alleyChair?.state?.step || 0) > 0, () => K.alleyChair?.open?.()],
      ["nightcare", "🍳", ["밤 열 시의 돌봄방", "The ten o'clock care room"], "gwanpyeong-jeonmin", null, () => (K.nightCare?.state?.step || 0) > 0, () => K.nightCare?.open?.()],
      ["liftboard", "💬", ["엘리베이터 질문판", "The elevator question board"], "noeun", null, () => (K.liftBoard?.state?.step || 0) > 0, () => K.liftBoard?.open?.()],
      ["puppetshow", "🎎", ["다락방 인형극단", "The attic puppet troupe"], "daeheung-eunhaeng-seonhwa", null, () => (K.puppetShow?.state?.step || 0) > 0, () => K.puppetShow?.open?.()],
      ["rainwatch", "⛈️", ["비 오는 밤 연락망", "The rainy-night call chain"], "junggu-south", null, () => (K.rainWatch?.state?.step || 0) > 0, () => K.rainWatch?.open?.()],
      ["doorname", "🪟", ["쪽방 골목의 이름 문패", "Nameplates for the alley rooms"], "station-market", null, () => (K.doorName?.state?.step || 0) > 0, () => K.doorName?.open?.()],
      ["darkhour", "🌌", ["별 보는 한 시간", "The stargazing hour"], "doryong-sinseong", null, () => (K.darkHour?.state?.step || 0) > 0, () => K.darkHour?.open?.()],
      ["grannote", "🫶", ["할머니의 알림장", "Grandma's school notices"], "doan-gwanjeo", null, () => (K.granNote?.state?.step || 0) > 0, () => K.granNote?.open?.()],
      ["lakevillage", "💧", ["물 밑의 마을 지도", "Map of the village under the lake"], "daedeok-songchon", null, () => (K.lakeVillage?.state?.step || 0) > 0, () => K.lakeVillage?.open?.()],
      ["firstroom", "🥄", ["열여덟의 첫 방", "First room at eighteen"], "wolpyeong-galma", null, () => (K.firstRoom?.state?.step || 0) > 0, () => K.firstRoom?.open?.()],
      ["lifephoto", "🧓", ["인생 사진 찍는 날", "Best Photo of Your Life Day"], "yuseong-center", null, () => (K.lifePhoto?.state?.step || 0) > 0, () => K.lifePhoto?.open?.()],
      ["lastclass", "🧑‍🏫", ["마지막 운동회", "The last sports day"], "yongjeon-gayang", null, () => (K.lastClass?.state?.step || 0) > 0, () => K.lastClass?.open?.()],
      ["jangdok", "🧂", ["열두 장독", "Twelve jars"], "noeun", null, () => (K.jangDok?.state?.step || 0) > 0, () => K.jangDok?.open?.()],
      ["cricketfield", "🏏", ["일요일 크리켓", "Sunday cricket"], "gwanpyeong-jeonmin", null, () => (K.cricketField?.state?.step || 0) > 0, () => K.cricketField?.open?.()],
      ["tugrope", "🥁", ["대보름 줄다리기", "The full moon tug-of-war"], "daeheung-eunhaeng-seonhwa", null, () => (K.tugRope?.state?.step || 0) > 0, () => K.tugRope?.open?.()],
      ["owlbus", "🦉", ["올빼미 버스", "The owl bus"], "yuseong-center", null, () => (K.owlBus?.state?.step || 0) > 0, () => K.owlBus?.open?.()],
      ["jobcard", "📇", ["다시 찍는 명함", "Business cards, again"], "noeun", null, () => (K.jobCard?.state?.step || 0) > 0, () => K.jobCard?.open?.()],
      ["riderrest", "🪖", ["라이더 쉼터", "The rider rest stop"], "dunsan-tanbang", null, () => (K.riderRest?.state?.step || 0) > 0, () => K.riderRest?.open?.()],
      ["flowergate", "🌷", ["빈집 앞 꽃밭", "The garden at the empty house"], "station-market", null, () => (K.flowerGate?.state?.step || 0) > 0, () => K.flowerGate?.open?.()],
      ["alleysound", "👂", ["골목 소리 지도", "The alley sound map"], "junggu-south", null, () => (K.alleySound?.state?.step || 0) > 0, () => K.alleySound?.open?.()],
      ["longgreen", "🚦", ["초록불 서른두 초", "Thirty-two seconds of green"], "yongjeon-gayang", null, () => (K.longGreen?.state?.step || 0) > 0, () => K.longGreen?.open?.()],
      ["gateball", "🏑", ["공원 시간표", "The park schedule"], "gwanpyeong-jeonmin", null, () => (K.gateBall?.state?.step || 0) > 0, () => K.gateBall?.open?.()],
      ["poemwall", "✒️", ["늦게 배운 글씨", "Letters learned late"], "dunsan-tanbang", null, () => (K.poemWall?.state?.step || 0) > 0, () => K.poemWall?.open?.()],
      ["sidegate", "🎒", ["담장 쪽문", "The side gate"], "doan-gwanjeo", null, () => (K.sideGate?.state?.step || 0) > 0, () => K.sideGate?.open?.()],
      ["newstop", "🌳", ["정류장 새 이름", "A new name for the stop"], "daedeok-songchon", null, () => (K.newStop?.state?.step || 0) > 0, () => K.newStop?.open?.()],
      ["scrollgift", "㊗️", ["한 글자씩 족자", "One character each"], "wolpyeong-galma", null, () => (K.scrollGift?.state?.step || 0) > 0, () => K.scrollGift?.open?.()],
      ["boxstop", "🦺", ["박스 정거장", "The box stop"], "daeheung-eunhaeng-seonhwa", null, () => (K.boxStop?.state?.step || 0) > 0, () => K.boxStop?.open?.()],
      ["knifegrind", "🔪", ["장날 칼갈이", "The market-day knife sharpener"], "yuseong-center", null, () => (K.knifeGrind?.state?.step || 0) > 0, () => K.knifeGrind?.open?.()],
      ["pricetag", "🍐", ["칠판 가격표", "The chalkboard price tags"], "station-market", null, () => (K.priceTag?.state?.step || 0) > 0, () => K.priceTag?.open?.()],
      ["openfactory", "🏭", ["열린 공장의 날", "Open factory day"], "gwanpyeong-jeonmin", null, () => (K.openFactory?.state?.step || 0) > 0, () => K.openFactory?.open?.()],
      ["braillepath", "🫱", ["노란 길 되찾기", "Reclaiming the yellow line"], "dunsan-tanbang", null, () => (K.braillePath?.state?.step || 0) > 0, () => K.braillePath?.open?.()],
      ["whybox", "❔", ["왜요 우체통", "The Why? Mailbox"], "doryong-sinseong", null, () => (K.whyBox?.state?.step || 0) > 0, () => K.whyBox?.open?.()],
      ["villagecast", "📢", ["우리 단지 방송", "Our complex broadcast"], "doan-gwanjeo", null, () => (K.villageCast?.state?.step || 0) > 0, () => K.villageCast?.open?.()],
      ["harmonica", "🪗", ["숲속 하모니카", "Harmonicas in the forest"], "junggu-south", null, () => (K.harmonica?.state?.step || 0) > 0, () => K.harmonica?.open?.()],
      ["rooftopfilm", "📽️", ["옥상 영화의 밤", "Rooftop movie night"], "daedeok-songchon", null, () => (K.rooftopFilm?.state?.step || 0) > 0, () => K.rooftopFilm?.open?.()],
      ["phonebooth", "☎️", ["공중전화 부스 책방", "The phone booth library"], "wolpyeong-galma", null, () => (K.phoneBooth?.state?.step || 0) > 0, () => K.phoneBooth?.open?.()],
      ["terminalpiano", "🎼", ["대합실 피아노", "The waiting hall piano"], "yongjeon-gayang", null, () => (K.terminalPiano?.state?.step || 0) > 0, () => K.terminalPiano?.open?.()],
      ["ginkgo", "🍂", ["은행나무 골목의 가을", "Autumn in the ginkgo lane"], "daeheung-eunhaeng-seonhwa", null, () => (K.ginkgo?.state?.step || 0) > 0, () => K.ginkgo?.open?.()],
      ["umbrellabin", "🌂", ["돌아오는 우산", "The umbrellas that come back"], "noeun", null, () => (K.umbrellaBin?.state?.step || 0) > 0, () => K.umbrellaBin?.open?.()],
      ["dictation", "🐔", ["니나의 받아쓰기", "Nina's dictation test"], "doryong-sinseong", null, () => (K.dictation?.state?.step || 0) > 0, () => K.dictation?.open?.()],
      ["nightexam", "🧾", ["새벽 두 시의 수학", "Math at 2 a.m."], "yongjeon-gayang", null, () => (K.nightExam?.state?.step || 0) > 0, () => K.nightExam?.open?.()],
      ["firstswim", "🛟", ["일흔둘의 첫 수영", "First swim at seventy-two"], "doan-gwanjeo", null, () => (K.firstSwim?.state?.step || 0) > 0, () => K.firstSwim?.open?.()],
      ["kidpaper", "🖍️", ["우리 동네 어린이 신문", "Our neighborhood kids' paper"], "gwanpyeong-jeonmin", null, () => (K.kidPaper?.state?.step || 0) > 0, () => K.kidPaper?.open?.()],
      ["cottonquilt", "☁️", ["할머니 솜이불", "Grandma's cotton quilt"], "station-market", null, () => (K.cottonQuilt?.state?.step || 0) > 0, () => K.cottonQuilt?.open?.()],
      ["touchbook", "🐰", ["손으로 읽는 그림책", "The picture book you read by touch"], "junggu-south", null, () => (K.touchBook?.state?.step || 0) > 0, () => K.touchBook?.open?.()],
      ["bansang", "🔉", ["쿵쿵 소리의 범인", "The culprit behind the thumping"], "dunsan-tanbang", null, () => (K.bansang?.state?.step || 0) > 0, () => K.bansang?.open?.()],
      ["bojagi", "🪡", ["장날 보자기", "Market-day bojagi"], "yuseong-center", null, () => (K.bojagi?.state?.step || 0) > 0, () => K.bojagi?.open?.()],
      ["sharebike", "🚵", ["나눔 자전거", "The shared bikes"], "wolpyeong-galma", null, () => (K.shareBike?.state?.step || 0) > 0, () => K.shareBike?.open?.()],
      ["poomsae", "🥋", ["하람이의 첫 품새", "Haram's first form"], "daedeok-songchon", null, () => (K.poomsae?.state?.step || 0) > 0, () => K.poomsae?.open?.()],
      ["handtalk", "🤟", ["손으로 하는 주문", "Ordering by hand"], "noeun", null, () => (K.handTalk?.state?.step || 0) > 0, () => K.handTalk?.open?.()],
      ["recordshop", "📀", ["레코드 가게의 마지막 신청곡", "The record shop's last request"], "daeheung-eunhaeng-seonhwa", null, () => (K.recordShop?.state?.step || 0) > 0, () => K.recordShop?.open?.()],
      ["oldradio", "📻", ["박사님의 라디오", "Dr. Jeong's radio"], "gwanpyeong-jeonmin", null, () => (K.oldRadio?.state?.step || 0) > 0, () => K.oldRadio?.open?.()],
      ["tramwork", "🚧", ["공사장 옆 떡집", "The rice cake shop by the construction"], "doan-gwanjeo", null, () => (K.tramwork?.state?.step || 0) > 0, () => K.tramwork?.open?.()],
      ["docent", "🖼️", ["미술관 도슨트", "The museum docent"], "dunsan-tanbang", null, () => !!K.docent?.state?.ch, () => K.docent?.open?.()],
      ["concert", "🎻", ["호숫가 음악회", "The lakeside concert"], "doan-gwanjeo", null, () => !!K.lakeConcert?.state?.ch, () => K.lakeConcert?.open?.()],
      ["taste", "🍜", ["맛 도장 여덟", "Eight taste stamps"], null, ["여러 동네", "Several districts"], () => Object.keys(K.tastes?.state?.got || {}).length > 0, () => K.tastes?.open?.()],
      ["blood", "🩸", ["헌혈 세 번", "Three blood donations"], null, ["헌혈의 집", "Blood donation center"], () => (K.blood?.state?.n || 0) > 0, () => K.blood?.open?.()],
      ["bakery", "🥐", ["빵집 알바 다섯 번", "Five bakery shifts"], "daeheung-eunhaeng-seonhwa", null, () => (K.bakeryJob?.state?.shifts || 0) > 0, () => K.bakeryJob?.open?.()]
    ];
    const doneIds = () => K.citizen?.stories?.() || [];
    function list() {
      const dn = new Set(doneIds());
      return ROWS().map(r => { let st = false; try { st = !!r[5](); } catch (e) {} return { id: r[0], ic: r[1], n: r[2], hood: r[3], where: r[4], done: dn.has(r[0]), started: st || dn.has(r[0]), open: r[6] }; });
    }
    const done = () => list().filter(r => r.done).length;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.story_notebook) K.bag.ITEMS.story_notebook = { ic: "📒", n: ["대전 이야기꾼 수첩", "Daejeon storyteller's notebook"], price: 0, buff: 15, d: ["시내 이야기 열여섯을 적은 수첩. 넘겨 보면 10분 동안 XP +15%.", "A notebook of sixteen city stories. Flip through it for +15% XP for 10 min."] }; };
    setTimeout(reg, 0);
    function award() {
      const n = done();
      for (const t of TIERS) {
        if (n >= t && !S.got[t]) {
          S.got[t] = 1; save();
          K.rpg?.addXP?.(t * 15, L("대전 이야기 지도", "Daejeon story map"));
          if (t === 16) { reg(); K.bag?.add?.("story_notebook", 1); }
          K.toast?.(L(`🗺️ 시내 이야기 ${t}개를 끝냈어요!${t === 16 ? " 📒 이야기꾼 수첩을 받았어요." : ""}`, `🗺️ ${t} city stories finished!${t === 16 ? " 📒 You got the storyteller's notebook." : ""}`));
          K.emit("storyMap", { n: t });
        }
      }
    }
    setInterval(() => { try { award(); } catch (e) {} }, 5000);
    // 화면
    let dialog = null;
    function open() {
      award();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "storymap"; document.body.append(dialog); }
      const rows = list(), n = rows.filter(r => r.done).length, next = TIERS.find(t => n < t);
      const parts = [el("h2", null, L("🗺️ 대전 이야기 지도", "🗺️ Daejeon story map")), el("p", "sub", next ? L(`끝낸 이야기 ${n}/${rows.length}. 다음 보상까지 ${next - n}개.`, `${n}/${rows.length} stories finished. ${next - n} more to the next reward.`) : L(`끝낸 이야기 ${n}/${rows.length}. 모든 보상을 받았어요.`, `${n}/${rows.length} stories finished. All rewards collected.`))];
      const byHood = {};
      for (const r of rows) { const k = r.hood ? (K.transit?.nameOf?.(r.hood) || r.hood) : P(r.where); (byHood[k] = byHood[k] || []).push(r); }
      for (const k of Object.keys(byHood).sort()) {
        parts.push(el("h3", null, `📍 ${k}`));
        for (const r of byHood[k]) {
          const row = el("div", "fact"); row.dataset.story = r.id; row.style.cssText = "display:flex;gap:6px;align-items:center;justify-content:space-between";
          row.append(el("span", null, `${r.done ? "✅" : r.started ? "⏳" : "▫️"} ${r.ic} ${P(r.n)}`));
          if (!r.done && r.started && r.open) row.append(btn(L("열기", "Open"), () => { dialog.close(); r.open(); }));
          else if (!r.done && r.hood && K.transit?.open) row.append(btn(L("🚌 버스", "🚌 Bus"), () => { dialog.close(); K.transit.open(); }));
          parts.push(row);
        }
      }
      const c = el("div", "row"); c.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(c);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.storyMap = { open, list, done, award, TIERS, get state() { return S; } };
  });
})();
