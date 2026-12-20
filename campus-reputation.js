/* 캠퍼스 평판: 여러 관계 활동을 한 줄 점수로 모아 단계(6)로 보여 준다. 단계가 오르면 XP와 작은 혜택.
   점수 = 특수 인물 우정 점수 합 / 5 + 얻은 칭호 x3 + 관계 활동 횟수 x2(모임, 같이 걷기, 쪽지, SOS, 이어 준 인연, 멘토링, 선물 받기, 찾아온 친구, 약속, 다툼 중재, 문자 부탁, 카드 대결)
   단계 혜택(K.bag.bonus로 합산): 2단계 버스 요금 -5%, 3단계 가게 -5%와 요금 -10%, 4단계 선물 우정 +1, 5단계 XP +3%.
   이벤트 repTier {tier}
   API: KRPG.reputation = {score(), tier(), bonus(key), TIERS, state}  저장 localStorage "kaist.reputation.v1" {acts, tier} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]reputation=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.reputation.v1";
  let S = { acts: 0, tier: 0 };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const TIERS = [
    [0, "🌱", ["처음 보는 얼굴", "A New Face"]],
    [40, "🙂", ["아는 얼굴", "A Familiar Face"]],
    [100, "😊", ["인기인", "Well Liked"]],
    [200, "🤝", ["캠퍼스 마당발", "Campus Connector"]],
    [350, "🌟", ["캠퍼스 셀럽", "Campus Celebrity"]],
    [550, "👑", ["살아 있는 전설", "A Living Legend"]]
  ];
  const PERK = [{}, { fare: .05 }, { fare: .1, shop: .05 }, { fare: .1, shop: .05, bond: 1 }, { fare: .1, shop: .05, bond: 1 }, { fare: .1, shop: .05, bond: 1, xp: .03 }];
  const PERK_TXT = [["", ""], ["버스 요금 -5%", "Bus fare -5%"], ["가게 -5%, 버스 요금 -10%", "Shops -5%, bus fare -10%"], ["선물 우정 +1", "Gifts +1 friendship"], ["단골들이 먼저 인사해요", "Regulars greet you first"], ["XP +3%", "XP +3%"]];
  const ACTS = ["cupGrid", "diceBox", "signShift", "botDock", "crateClear", "stallPlan", "lightBox", "toyTurn", "pebblePath", "petVan", "targetNum", "patchQuilt", "lockCipher", "spongeCube", "mirrorHouse", "horsePath", "cableDuct", "lanternPost", "duesBook", "fruitStall", "starCeiling", "shutterDots", "coralTank", "medalCase", "bulbMap", "blockTray", "mouseMaze", "parkDeck", "scooterCourse", "gardenRope", "playMat", "spinTile", "fleaMat", "soilCreek", "lilyRipple", "gutterSlant", "magnetBox", "sortNet", "truckGlow", "bitMend", "fieldDitch", "gearBox", "bloomPlot", "roomRoster", "stickMath", "feedCart", "mobileHang", "truthCard", "puckSlide", "dominoBox", "waffleBite", "untangle", "spinShelf", "ringLock", "mealRun", "potBot", "tteokEnds", "heavySwap", "snowLink", "sampleTray", "bookStack", "pieCut", "darkExit", "dormLeague", "lightStrand", "carpetTile", "shuntYard", "eqBalance", "debateSplit", "stageCheck", "winterCamp", "wireBond", "fairBooths", "deadLock", "thermoRoom", "railLight", "fireLane", "jointStage", "trailSplit", "lockerSpot", "seatLedger", "kmapCover", "plotSplit", "readMerge", "cartSplit", "markerPanel", "ineqGrid", "shipPlan", "passPlan", "numberShade", "stallMap", "labMove", "expoVan", "dumplingRun", "blockTown", "dropTest", "gardenHose", "gpuPack", "pegJump", "rnaFold", "sandBag", "taAssign", "careVisit", "dicing", "guardPost", "bindery", "muralWalk", "downLink", "choirPhoto", "seqAlign", "stampRoute", "proctorSeat", "busCharge", "dueBoard", "stepBridge", "bitGrid", "outingGuide", "doublePark", "alleyLamp", "inkFlood", "peerMatch", "toolBench", "ferryCross", "fiberNet", "mathKids", "coursePlan", "flyerRoute", "roomBook", "saltSort", "huffZip", "tentPlot", "sweepRoute", "boxPush", "bazaarChange", "slideToy", "pourLab", "lightsOut", "dotsBox", "washRun", "rampMap", "shelfSort", "oldSafe", "sangaji", "centerSlots", "boxNet", "kidShuttle", "banquetOrder", "wifiPlan", "truckLoad", "hangShow", "pcrPrimer", "foodBank", "logicGate", "robotArm", "quakeFind", "rankVote", "streamBugs", "cipherNight", "groupSlot", "thinning", "counterBal", "pvArray", "centrifuge", "abTest", "mediate", "orienteer", "lineBalance", "langBuddy", "scopeBuild", "marketLunch", "chipTest", "turtleBug", "inkNote", "journalClub", "roomMatch", "anchovyBox", "maker3d", "folkGames", "lunchRush", "malbeot", "mineral", "liarGame", "spectro", "florist", "janggi", "pipeFix", "flyCross", "stoneSkip", "playlist", "sikhye", "kenken", "samul", "lockerCode", "terminalDesk", "laserMaze", "seatPlan", "ledCanopy", "geiger", "waterFilter", "pancakeSort", "titration", "waterRocket", "ledBadge", "paperBridge", "eggDrop", "tashuFix", "jegi", "volleyScore", "midpoint", "snowShovel", "sweetPotato", "friendPitch", "choir", "woodshop", "jokgu", "waterStation", "magicShow", "droneShot", "briquette", "prompter", "repairCafe", "clothSwap", "festMC", "seatSave", "grill", "oldSeeds", "bookBus", "blinkLight", "footBath", "cinemaSign", "canteen", "watchShop", "morningClub", "rooftopBees", "laundrySuit", "oilMill", "shoeBooth", "postcards", "campusTour", "bikePath", "seniorGrad", "urpConf", "dormFridge", "routeHearing", "kioskClass", "santa", "whereAmI", "ticketing", "petSit", "bookClub", "homeTutor", "profilePic", "roomHunt", "dano", "seeHome", "wakeCall", "bookPass", "expoPass", "peak", "sugang", "typhoonNight", "candyDay", "heatCheck", "sejongTrip", "yearParty", "jangtae", "liftWay", "lend", "skyPark", "momBirthday", "interview", "juniorDay", "babyak", "siblingTutor", "siblingVisit", "homeCall", "kiteMaker", "nightGuard", "recital", "lastRoute", "pingClub", "oldRadio", "recordShop", "handTalk", "poomsae", "shareBike", "bojagi", "bansang", "touchBook", "cottonQuilt", "kidPaper", "firstSwim", "nightExam", "dictation", "umbrellaBin", "ginkgo", "terminalPiano", "phoneBooth", "rooftopFilm", "harmonica", "villageCast", "whyBox", "braillePath", "openFactory", "priceTag", "knifeGrind", "boxStop", "scrollGift", "newStop", "sideGate", "poemWall", "chores", "matchFriends", "routeAdvice", "stationQuiz", "rootPark", "fogDoodle", "misread", "podcast", "windowPlant", "tramwork", "summerNight", "picnic", "friendRace", "exhibit", "comicCafe", "stopPetition", "billiards", "cityTour", "wedding", "badminton", "clawGame", "nextDoor", "cellist", "bikeFix", "bathHouse", "teaHouse", "museum", "djShow", "homecoming", "meetPlan", "gym", "climb", "zooDay", "stationPiano", "timeCapsule", "nightOrder", "townVisit", "breadFest", "scienceWar", "umbrellaWalk", "lostShift", "gooseTalk", "returnSlip", "talkRun", "menuProphecy", "sleepPlan", "hometownDish", "softGhost", "swimBreath", "noTimetable", "favRoute", "catCensus", "safetyWalk", "paperPlane", "nightRound", "stockDay", "bugHunt", "cueSheet", "firstPage", "shelfPhoto", "festPoster", "taCoffee", "pivot18", "bigFish", "blend", "thirdStep", "haramTour", "filmRoll", "satPass", "meteor", "bucketStep", "busPhotoShare", "countdown", "courseDone", "bungeo", "abroadStep", "xmasEve", "plog", "outfitHelp", "endLine", "yearCard", "songLive", "runRace", "popupOpen", "knitGift", "hotpot", "kidFound", "suneung", "petAdopt", "walletReturned", "weekendMeetup", "tutorStep", "bowling", "campTrip", "gathering", "escort", "noteDelivered", "sosDone", "friendWeb", "mentee", "giftBack", "dropBy", "hangout", "spatResolved", "textHelp", "cardDuel", "reconcile", "meetupJoin", "teamProject", "bookTalk", "roomVisit", "studyGroup", "baseball", "cityAsk", "volunteer", "sportsDay", "hometownVisit", "scholarTreat", "mt", "langEx", "happening", "electionDebate", "ladder", "bandGig", "surpriseParty", "cookShare", "hackathon", "moving", "housewarm", "advice", "gukbapDone", "cupid", "lostDogFound", "karaoke", "bakery", "filmDone", "inviteDone", "sickVisit", "bffTrip", "diceCafe", "lettersDone", "citizenParty", "parentsVisit", "kimjang", "bookshopDone", "brush", "uamTour", "sundayFC", "terminalBye", "seasonWalk", "holiday", "bagGift", "rainyPajeon", "firstSnow", "zeroFest", "homeDinner", "doubleBook", "examCare", "pickup", "taste", "barefoot", "blood", "movie", "observatory", "pottery", "football", "studioDone", "storytimeDone", "underMall", "diaryDone", "familyShop", "puffDone", "recipeDone", "auctionDone", "concertDone", "docentDone", "otterDone", "muralDone", "hoodParty", "newYearSun", "sticks", "halloween", "dongji", "cheer", "hoodMeet", "sciFest", "mockInterview", "arboretum", "farm", "skate"];
  K.onBuilt(() => {
    const bondSum = () => Object.values(K.bonds?.state?.pts || {}).reduce((a, b) => a + (+b || 0), 0);
    const titles = () => Object.keys(K.titles?.state?.got || {}).length;
    const score = () => Math.round(bondSum() / 5 + titles() * 3 + S.acts * 2);
    const tierOf = s => { let t = 0; TIERS.forEach((x, i) => { if (s >= x[0]) t = i; }); return t; };
    const tier = () => S.tier;
    const bonus = key => PERK[S.tier]?.[key] || 0;
    function check(silent) {
      const t = tierOf(score()); if (t <= S.tier) return;
      S.tier = t; save(); if (silent) return;
      const T = TIERS[t], xp = 50 * t;
      K.rpg?.addXP?.(xp, L("캠퍼스 평판", "Campus reputation"));
      K.toast?.(`${T[1]} ` + L(`평판이 올랐어요: ${T[2][0]}! +${xp} XP, ${PERK_TXT[t][0]}`, `Reputation up: ${T[2][1]}! +${xp} XP, ${PERK_TXT[t][1]}`), true);
      K.emit("repTier", { tier: t });
    }
    for (const ev of ACTS) K.on(ev, () => { S.acts++; save(); check(); });
    K.on("bondPts", () => check());
    setTimeout(() => check(true), 3000);
    const P = v => L(v[0], v[1]);
    K.reputation = { score, tier, bonus, TIERS, label: () => `${TIERS[S.tier][1]} ${P(TIERS[S.tier][2])}`, next: () => TIERS[S.tier + 1]?.[0] ?? null, perk: () => P(PERK_TXT[S.tier]), get state() { return S; } };
  });
})();
