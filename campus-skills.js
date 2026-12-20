/* campus-skills.js: 📊 능력치와 스킬. 하는 일에 따라 네 능력치가 자라고, 레벨업으로 받은 스킬 포인트로 스킬을 배운다.
   - 🧠 지력(강의, 쪽지시험, 연구실 놀이, 초성 퀴즈, 알바), 💪 체력(낚시, 랠리, 나들이, 걸은 거리), 💬 매력(대화, 선물, 밥 약속, 길 안내), 🎨 감성(사진, 별, 버스킹, 괴담, 라디오, 기념품).
     능력치 단계 = floor(sqrt(점수 / 10)).
   - 스킬 포인트 = 레벨 - 1 - 쓴 포인트. 스킬 12개(가지마다 셋), 배우려면 그 능력치 단계(1, 3, 6)가 필요하다.
   - 효과는 bonus(key)로 낸다. K.bag.bonus가 이것을 더한다(xp, gig, bond, fare, shop). regen(체력 회복)과 fam(단골 친숙도)은 여기서 직접.
   저장 localStorage "kaist.skills.v1" {st:{int,str,cha,art}, learned:{}, walk}
   이벤트 "statUp" {k, lv}, "skillLearn" {id}.  API: KRPG.skills = {open, stat(k), statLv(k), points(), learn(id), has(id), bonus(key), SKILLS, state}  끄기: ?skills=0 */
(function () {
  "use strict";
  if (/[?&]skills=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.skills.v1";
  let S = { st: { int: 0, str: 0, cha: 0, art: 0 }, learned: {}, walk: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, st: { ...S.st, ...(s.st || {}) }, learned: s.learned || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const STATS = { int: ["🧠", ["지력", "Intellect"], "#6fb3d1"], str: ["💪", ["체력", "Stamina"], "#e07a5f"], cha: ["💬", ["매력", "Charm"], "#f2cc8f"], art: ["🎨", ["감성", "Sensibility"], "#b388eb"] };
  const GAIN = {
    rainyPajeon: ["cha", 2], snowman: ["art", 2], firstSnow: ["cha", 3], bagGift: ["cha", 1], holiday: ["cha", 4], seasonWalk: ["cha", 3], omok: ["int", 2], terminalBye: ["cha", 3], sundayFC: ["str", 3], brush: ["art", 3], uamTour: ["int", 3], intern: ["int", 3], roboPilot: ["int", 3], zeroFest: ["cha", 3], homeDinner: ["cha", 4], doubleBook: ["cha", 2], rainbow: ["art", 1], examCare: ["cha", 2], seollal: ["cha", 2], taste: ["cha", 1], barefoot: ["str", 2], blood: ["cha", 2], movie: ["art", 1], observatory: ["int", 2], pottery: ["art", 3], football: ["str", 1], otterDone: ["int", 4], muralDone: ["art", 4], hoodParty: ["cha", 3], newYearSun: ["cha", 2], sticks: ["cha", 2], hangeul: ["int", 2], halloween: ["art", 2], dongji: ["cha", 2], arborPlant: ["str", 2], cheer: ["cha", 3], studioDone: ["art", 5], storytimeDone: ["cha", 5], underMall: ["int", 2], diaryWrite: ["cha", 1], diaryDone: ["art", 3], familyShop: ["cha", 3], puffDone: ["str", 4], recipeDone: ["art", 4], auctionDone: ["int", 4], concertDone: ["cha", 4], docentDone: ["int", 4], parentsDay: ["cha", 2], daeboreum: ["cha", 1], boknal: ["str", 2], campTrip: ["str", 3], bowling: ["str", 1], tutorStep: ["int", 2], missYouKept: ["cha", 2], weekendMeetup: ["cha", 2], walletReturned: ["int", 2], firstBus: ["cha", 1], snowBus: ["cha", 1], endLine: ["cha", 2], outfitHelp: ["art", 2], friendDay: ["cha", 1], petAdopt: ["cha", 4], suneung: ["cha", 2], kidFound: ["int", 2], nightStore: ["int", 2], dogWalk: ["cha", 2], plog: ["str", 2], xmasEve: ["cha", 2], abroadStep: ["cha", 1], bungeo: ["int", 1], courseDone: ["int", 2], countdown: ["cha", 2], busPhoto: ["art", 1], bucketStep: ["cha", 1], meteor: ["int", 2], satPass: ["int", 1], filmRoll: ["art", 1], haramTour: ["cha", 2], thirdStep: ["art", 2], blend: ["cha", 1], bigFish: ["str", 1], pivot18: ["int", 2], taCoffee: ["cha", 1], festPoster: ["art", 1], shelfPhoto: ["cha", 1], firstPage: ["art", 2], cueSheet: ["art", 2], bugHunt: ["int", 2], stockDay: ["int", 1], nightRound: ["cha", 2], paperPlane: ["int", 1], safetyWalk: ["int", 1], catCensus: ["int", 1], favRoute: ["cha", 2], noTimetable: ["cha", 2], swimBreath: ["str", 2], softGhost: ["art", 2], hometownDish: ["cha", 2], sleepPlan: ["int", 2], menuProphecy: ["int", 2], talkRun: ["str", 2], returnSlip: ["int", 2], gooseTalk: ["cha", 2], lostShift: ["int", 2], umbrellaWalk: ["cha", 1], scienceWar: ["int", 1], breadFest: ["cha", 1], duckGuard: ["cha", 1], dormLaundry: ["cha", 1], nightOrder: ["cha", 1], timeCapsule: ["cha", 2], stationPiano: ["art", 1], zooDay: ["cha", 2], climb: ["str", 2], gym: ["str", 2], meetPlan: ["cha", 2], homecoming: ["cha", 2], djShow: ["art", 2], museum: ["int", 2], teaHouse: ["art", 1], bathHouse: ["str", 1], bikeFix: ["int", 2], cellist: ["art", 1], tramwork: ["cha", 1], oldRadio: ["int", 1], recordShop: ["cha", 1], handTalk: ["cha", 1], pingClub: ["str", 1], lastRoute: ["cha", 1], recital: ["art", 1], nightGuard: ["art", 1], kiteMaker: ["art", 1], windowPlant: ["art", 1], homeCall: ["cha", 1], siblingVisit: ["cha", 2], siblingTutor: ["int", 1], babyak: ["cha", 1], juniorDay: ["cha", 2], interview: ["cha", 2], momBirthday: ["cha", 2], skyPark: ["cha", 1], routeContest: ["int", 3], lend: ["cha", 1], podcast: ["cha", 2], misread: ["cha", 2], fogDoodle: ["art", 1], rootPark: ["int", 1], stationQuiz: ["int", 1], routeAdvice: ["int", 1], matchFriends: ["cha", 2], chores: ["str", 1], nextDoor: ["cha", 1], clawGame: ["int", 1], badminton: ["str", 2], wedding: ["cha", 3], cityTour: ["int", 2], billiards: ["int", 1], stopPetition: ["cha", 1], comicCafe: ["art", 1], exhibit: ["art", 4], friendRace: ["cha", 3], picnic: ["cha", 1], summerNight: ["cha", 1], busFriend: ["cha", 1], heritageStamp: ["int", 1], heritageDone: ["int", 4], letterSent: ["art", 2], tutorDone: ["cha", 5], studioStep: ["cha", 1], hoodMeet: ["cha", 1], sciFest: ["int", 3], mockInterview: ["cha", 2], arboretum: ["art", 1], farm: ["str", 1], skate: ["str", 2], sled: ["str", 2], hotpot: ["cha", 3], knitGift: ["art", 3], popupOpen: ["cha", 5], runTrain: ["str", 2], runRace: ["cha", 4], songArrange: ["art", 3], songLive: ["art", 3], yearCard: ["cha", 1], pickup: ["cha", 3], bookshopStep: ["int", 2], bookshopDone: ["cha", 8], kimjang: ["str", 3], parentsVisit: ["cha", 5], letterFound: ["int", 2], lettersDone: ["cha", 8], diceCafe: ["int", 3], photoBooth: ["art", 2], bffTrip: ["cha", 6], cityRace: ["int", 3], bakeryJob: ["int", 3], busDriver: ["cha", 2], sickVisit: ["cha", 4], inviteDone: ["cha", 3], filmDone: ["art", 10], filmStep: ["art", 2], bakery: ["cha", 2], karaoke: ["cha", 2], hike: ["str", 3], pingpong: ["str", 2], patrol: ["str", 4], fleaMarket: ["cha", 4], runDone: ["str", 5], cook: ["art", 2], cookShare: ["cha", 4], lecture: ["int", 4], lectureQuiz: ["int", 10], exam: ["int", 12], labGame: ["int", 6], chosungRight: ["int", 2], gig: ["int", 3],
    fishCatch: ["str", 3], rallyDone: ["str", 12], viewStamp: ["str", 8], bikeRide: ["str", 4], rivalDuel: ["str", 4], outingStep: ["str", 3], busk: ["art", 5],
    volunteer: ["cha", 5], sportsDay: ["str", 6], cityCaseClue: ["int", 2], pedTalk: ["cha", 2], specialTalk: ["cha", 2], bondGift: ["cha", 4], regularMeal: ["cha", 6], askWay: ["cha", 3], jangtae: ["str", 2], gyeryong: ["str", 4], baekiljang: ["art", 5], hoops: ["str", 3], kayak: ["str", 3], birding: ["int", 2], haircut: ["cha", 2], license: ["int", 3], drive: ["cha", 2], jacket: ["cha", 3], foodBooth: ["cha", 3], stoneTower: ["art", 2], profMail: ["cha", 2], clubRecruit: ["cha", 3], archery: ["str", 2], kioskClass: ["cha", 3], routeHearing: ["cha", 4], dormFridge: ["cha", 2], urpConf: ["int", 4], seniorGrad: ["cha", 3], bikePath: ["str", 3], campusTour: ["cha", 3], grill: ["cha", 2], seatSave: ["cha", 2], festMC: ["cha", 5], clothSwap: ["art", 3], repairCafe: ["int", 4], prompter: ["art", 4], briquette: ["str", 5], droneShot: ["int", 3], magicShow: ["cha", 4], waterStation: ["int", 3], jokgu: ["str", 4], woodshop: ["art", 4], choir: ["art", 3], friendPitch: ["cha", 3], sweetPotato: ["cha", 3], snowShovel: ["str", 3], midpoint: ["int", 2], volleyScore: ["int", 3], jegi: ["str", 2], tashuFix: ["str", 2], eggDrop: ["int", 3], paperBridge: ["int", 2], ledBadge: ["int", 2], waterRocket: ["int", 2], titration: ["int", 2], pancakeSort: ["int", 2], waterFilter: ["int", 2], geiger: ["int", 2], ledCanopy: ["art", 2], seatPlan: ["cha", 2], laserMaze: ["int", 2], terminalDesk: ["cha", 2], lockerCode: ["int", 2], samul: ["art", 2], kenken: ["int", 2], sikhye: ["int", 2], playlist: ["art", 2], stoneSkip: ["str", 1], flyCross: ["int", 2], pipeFix: ["int", 2], janggi: ["int", 2], florist: ["art", 2], spectro: ["int", 2], liarGame: ["cha", 2], mineral: ["int", 2], malbeot: ["cha", 2], lunchRush: ["int", 2], folkGames: ["str", 2], maker3d: ["int", 2], anchovyBox: ["int", 2], roomMatch: ["cha", 2], journalClub: ["int", 2], inkNote: ["int", 2], turtleBug: ["cha", 2], chipTest: ["int", 2], marketLunch: ["cha", 2], scopeBuild: ["int", 2], langBuddy: ["cha", 2], lineBalance: ["int", 2], orienteer: ["str", 2], mediate: ["cha", 3], abTest: ["int", 2], centrifuge: ["int", 2], pvArray: ["int", 2], counterBal: ["int", 2], thinning: ["int", 1], groupSlot: ["cha", 2], cipherNight: ["int", 2], streamBugs: ["int", 1], rankVote: ["int", 2], quakeFind: ["int", 2], robotArm: ["int", 2], logicGate: ["int", 2], foodBank: ["cha", 2], pcrPrimer: ["int", 2], hangShow: ["art", 2], truckLoad: ["str", 2], wifiPlan: ["int", 2], banquetOrder: ["cha", 2], kidShuttle: ["int", 2], boxNet: ["art", 2], centerSlots: ["cha", 2], sangaji: ["int", 2], oldSafe: ["int", 2], shelfSort: ["int", 2], rampMap: ["cha", 2], washRun: ["int", 2], dotsBox: ["int", 1], lightsOut: ["int", 2], pourLab: ["int", 2], slideToy: ["int", 2], bazaarChange: ["cha", 2], boxPush: ["str", 2], sweepRoute: ["int", 2], tentPlot: ["int", 2], huffZip: ["int", 2], saltSort: ["art", 2], roomBook: ["int", 2], flyerRoute: ["str", 1], coursePlan: ["int", 2], mathKids: ["cha", 2], fiberNet: ["int", 2], ferryCross: ["int", 2], toolBench: ["int", 2], peerMatch: ["cha", 2], inkFlood: ["art", 2], alleyLamp: ["int", 2], doublePark: ["int", 2], outingGuide: ["cha", 2], bitGrid: ["int", 2], stepBridge: ["int", 2], dueBoard: ["int", 2], busCharge: ["int", 2], cupGrid: ["int", 2], diceBox: ["int", 2], signShift: ["int", 2], botDock: ["int", 2], crateClear: ["int", 2], stallPlan: ["int", 2], lightBox: ["int", 2], toyTurn: ["int", 2], pebblePath: ["int", 2], petVan: ["int", 2], targetNum: ["int", 2], patchQuilt: ["art", 2], lockCipher: ["int", 2], spongeCube: ["int", 2], mirrorHouse: ["int", 2], horsePath: ["int", 2], cableDuct: ["int", 2], lanternPost: ["int", 2], duesBook: ["int", 2], fruitStall: ["int", 2], starCeiling: ["int", 2], shutterDots: ["art", 2], coralTank: ["int", 2], medalCase: ["int", 2], bulbMap: ["int", 2], blockTray: ["int", 2], mouseMaze: ["int", 2], parkDeck: ["str", 2], scooterCourse: ["cha", 2], gardenRope: ["int", 2], playMat: ["str", 2], spinTile: ["art", 2], fleaMat: ["cha", 2], soilCreek: ["int", 2], lilyRipple: ["art", 2], gutterSlant: ["int", 2], magnetBox: ["cha", 2], sortNet: ["int", 2], truckGlow: ["int", 2], bitMend: ["int", 2], fieldDitch: ["str", 2], gearBox: ["int", 2], bloomPlot: ["art", 2], roomRoster: ["int", 2], stickMath: ["int", 2], feedCart: ["int", 2], mobileHang: ["art", 2], truthCard: ["int", 2], puckSlide: ["int", 2], dominoBox: ["int", 2], waffleBite: ["int", 2], untangle: ["int", 2], spinShelf: ["int", 2], ringLock: ["int", 2], mealRun: ["cha", 2], potBot: ["int", 2], tteokEnds: ["cha", 2], heavySwap: ["str", 2], snowLink: ["int", 2], sampleTray: ["int", 2], bookStack: ["int", 2], pieCut: ["int", 2], darkExit: ["int", 2], dormLeague: ["int", 2], lightStrand: ["art", 2], carpetTile: ["art", 2], shuntYard: ["int", 2], eqBalance: ["int", 2], debateSplit: ["cha", 2], stageCheck: ["art", 2], winterCamp: ["cha", 2], wireBond: ["int", 2], fairBooths: ["cha", 2], deadLock: ["int", 2], thermoRoom: ["int", 2], railLight: ["art", 2], fireLane: ["int", 2], jointStage: ["cha", 2], trailSplit: ["int", 2], lockerSpot: ["int", 2], seatLedger: ["int", 2], kmapCover: ["int", 2], plotSplit: ["int", 2], readMerge: ["int", 2], cartSplit: ["int", 2], markerPanel: ["int", 2], ineqGrid: ["int", 2], shipPlan: ["int", 2], passPlan: ["int", 2], numberShade: ["int", 2], stallMap: ["int", 2], labMove: ["int", 2], expoVan: ["int", 2], dumplingRun: ["int", 2], blockTown: ["int", 2], dropTest: ["int", 2], gardenHose: ["int", 2], gpuPack: ["int", 2], pegJump: ["int", 2], rnaFold: ["int", 2], sandBag: ["str", 2], taAssign: ["int", 2], careVisit: ["cha", 2], dicing: ["int", 2], guardPost: ["int", 2], bindery: ["int", 2], muralWalk: ["art", 2], downLink: ["int", 2], choirPhoto: ["int", 2], seqAlign: ["int", 2], stampRoute: ["int", 2], proctorSeat: ["int", 2], yearParty: ["cha", 5], sejongTrip: ["int", 3], heatCheck: ["cha", 2], candyDay: ["cha", 2], typhoonNight: ["cha", 2], sugang: ["int", 2], peak: ["str", 4], liftWay: ["cha", 3], bondScene: ["cha", 8], busScene: ["cha", 3], weekendMeet: ["cha", 4], textReply: ["cha", 1], textHelp: ["cha", 5], clubMeet: ["cha", 5], roommateNight: ["cha", 2], townfolkIntro: ["cha", 10], spatResolved: ["cha", 6], friendStory: ["art", 10], townVisit: ["cha", 4], cityFest: ["art", 6], taxiTalk: ["cha", 2], escort: ["cha", 5], mentee: ["int", 3], gathering: ["cha", 8], noteDelivered: ["cha", 3], cardDuel: ["int", 3], bookChapter: ["int", 2], teamProject: ["cha", 8], busRally: ["str", 10], roomVisit: ["cha", 4], roomBuy: ["art", 2], urpPoster: ["int", 15], escapeDone: ["int", 5], cityAsk: ["cha", 3], baseball: ["cha", 5], bookTalk: ["cha", 4], friendWeb: ["cha", 8], sosDone: ["str", 6], courierDone: ["str", 4], dropBy: ["cha", 2], reconcile: ["cha", 10], meetupJoin: ["cha", 3], menteeEnd: ["cha", 20], roommateChapter: ["art", 8], clubMT: ["str", 10], marketBuy: ["cha", 2], shopVisit: ["cha", 1], birthdayWish: ["cha", 5], townfolk: ["cha", 5], hangout: ["cha", 8],
    photoContest: ["art", 6], stargaze: ["art", 5], legend: ["art", 5], radioRead: ["art", 4], souvenir: ["art", 4], foodStamp: ["art", 3], tourStop: ["art", 3], sitcomEnd: ["art", 2]
  };
  const SKILLS = [
    { id: "speedread", k: "int", need: 1, ic: "📖", n: ["속독", "Speed Reading"], fx: { xp: 0.05 }, d: ["모든 XP +5%", "+5% all XP"] },
    { id: "scholar", k: "int", need: 3, ic: "🎓", n: ["장학생", "Scholar"], fx: { gig: 0.1 }, d: ["알바 수입 +10%", "+10% job pay"] },
    { id: "polymath", k: "int", need: 6, ic: "🧩", n: ["박학다식", "Polymath"], fx: { xp: 0.05 }, d: ["모든 XP +5% 더", "Another +5% all XP"] },
    { id: "recover", k: "str", need: 1, ic: "❤️‍🩹", n: ["회복력", "Recovery"], fx: { regen: 1 }, d: ["싸우지 않을 때 체력이 천천히 찬다", "Slowly regain HP out of combat"] },
    { id: "rider", k: "str", need: 3, ic: "🚌", n: ["버스 손잡이 달인", "Bus Pro"], fx: { fare: 0.1 }, d: ["버스 요금 -10%", "-10% bus fare"] },
    { id: "ironman", k: "str", need: 6, ic: "🏅", n: ["철인", "Iron Body"], fx: { regen: 2 }, d: ["체력이 더 빨리 찬다", "Regain HP faster"] },
    { id: "smalltalk", k: "cha", need: 1, ic: "🗨️", n: ["말솜씨", "Small Talk"], fx: { bond: 2 }, d: ["선물할 때 우정 +2", "+2 friendship per gift"] },
    { id: "insider", k: "cha", need: 3, ic: "🌟", n: ["인싸", "Social Butterfly"], fx: { fam: 1 }, d: ["단골 얼굴과 하루 첫 대화에 친숙도 +1 더", "+1 extra familiarity on the day's first chat"] },
    { id: "moodmaker", k: "cha", need: 6, ic: "🎉", n: ["분위기 메이커", "Mood Maker"], fx: { bond: 3 }, d: ["선물할 때 우정 +3 더", "Another +3 friendship per gift"] },
    { id: "haggle", k: "art", need: 1, ic: "🏷️", n: ["흥정", "Haggling"], fx: { shop: 0.1 }, d: ["가게 물건 10% 싸게", "10% off at shops"] },
    { id: "traveler", k: "art", need: 3, ic: "🧭", n: ["여행가", "Traveler"], fx: { fare: 0.2 }, d: ["버스 요금 -20%", "-20% bus fare"] },
    { id: "romantic", k: "art", need: 6, ic: "🌙", n: ["낭만파", "Romantic"], fx: { xp: 0.05 }, d: ["모든 XP +5%", "+5% all XP"] }
  ];

  K.onBuilt(function () {
    const statLv = k => Math.floor(Math.sqrt((S.st[k] || 0) / 10));
    const lvNow = () => K.rpg?.levelOf ? K.rpg.levelOf(K.rpg.state.xp) : 1;
    const spent = () => Object.keys(S.learned).length;
    const points = () => Math.max(0, lvNow() - 1 - spent());
    const has = id => !!S.learned[id];
    function bonus(key) { let b = 0; for (const s of SKILLS) if (S.learned[s.id] && s.fx[key]) b += s.fx[key]; return b; }
    function gain(k, n) {
      const mul = K.statBonus?.(k) || 0; if (mul && n > 0) n = Math.max(1, Math.round(n * (1 + mul))); // 전공(campus-major.js) 등
      const lv0 = statLv(k); S.st[k] = (S.st[k] || 0) + n; save();
      const lv = statLv(k);
      if (lv > lv0) { K.toast?.(`${STATS[k][0]} ` + L(`${STATS[k][1][0]} ${lv}단계!`, `${STATS[k][1][1]} level ${lv}!`) + (SKILLS.some(s => s.k === k && s.need === lv) ? L(" 새 스킬을 배울 수 있어요 (📊)", " A new skill is available (📊)") : "")); K.emit("statUp", { k, lv }); }
    }
    for (const [ev, [k, n]] of Object.entries(GAIN)) K.on(ev, e => { if (ev === "labGame" && !e?.pass) return gain(k, 2); if (ev === "askWay" && !e?.ok) return; gain(k, n); });
    K.on("levelup", () => { if (points() > 0) K.toast?.("📊 " + L(`스킬 포인트 ${points()}개가 있어요.`, `You have ${points()} skill point(s).`)); });
    // 걸은 거리: 200m마다 체력 +1
    let last = null, wAcc = 0, regenAcc = 0;
    K.onFrame(dt => {
      const p = K.player?.pos; if (!p) return;
      if ((wAcc += dt) >= 1) {
        wAcc = 0;
        if (last && !K.vehicles?.active) { const d = Math.hypot(p.x - last.x, p.z - last.z); if (d < 30) { S.walk += d; if (S.walk >= 200) { S.walk -= 200; gain("str", 1); } } }
        last = { x: p.x, z: p.z };
      }
      const rg = bonus("regen"); const C = K.combat;
      if (rg && C && C.hp > 0 && C.hp < (C.maxHp || 100) && !C.reacting && (regenAcc += dt) >= 4) { regenAcc = 0; C.applyHealth(Math.min(C.maxHp || 100, C.hp + 2 * rg)); }
    });
    function learn(id) {
      const s = SKILLS.find(x => x.id === id); if (!s || has(id)) return false;
      if (points() < 1 || statLv(s.k) < s.need) return false;
      S.learned[id] = Date.now(); save();
      K.toast?.(`${s.ic} ` + L(`스킬 습득: ${s.n[0]}. ${s.d[0]}`, `Skill learned: ${s.n[1]}. ${s.d[1]}`), true);
      K.emit("skillLearn", { id }); return true;
    }

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#skills .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#skills .stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}#skills .stat{background:#0f1724;border-radius:10px;padding:8px 10px;font-size:14px}#skills .bar{height:6px;border-radius:3px;background:#33415c;margin-top:5px;overflow:hidden}#skills .bar i{display:block;height:100%}#skills .tree{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#skills .tree div{background:#1d2a3e;border-radius:10px;padding:7px;font-size:12px;line-height:1.4;display:flex;flex-direction:column;gap:4px}#skills .tree div.on{outline:2px solid #f6c453}#skills .tree div.lock{opacity:.5}#skills .tree b{font-size:13px}#skills .tree button{font-size:12px;padding:3px 6px}@media(max-width:600px){#skills .tree{grid-template-columns:1fr 1fr}}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "skills"; dialog.setAttribute("aria-labelledby", "skills-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "📊 " + L("능력치와 스킬", "Stats and Skills")); h.id = "skills-title";
      const parts = [h, el("p", "sub", L(`레벨 ${lvNow()}, 스킬 포인트 ${points()}. 레벨이 오를 때마다 1점. 능력치는 하는 일에 따라 자라요.`, `Level ${lvNow()}, ${points()} skill point(s). One per level up. Stats grow with what you do.`))];
      const st = el("div", "stats");
      for (const [k, s] of Object.entries(STATS)) {
        const lv = statLv(k), lo = lv * lv * 10, hi = (lv + 1) * (lv + 1) * 10, d = el("div", "stat"), bar = el("div", "bar"), f = el("i");
        f.style.width = Math.min(100, ((S.st[k] || 0) - lo) / (hi - lo) * 100) + "%"; f.style.background = s[2]; bar.append(f);
        d.append(el("div", null, `${s[0]} ${P(s[1])} ` + L(`${lv}단계`, `Lv ${lv}`)), bar, el("small", "sub", `${S.st[k] || 0}/${hi}`)); st.append(d);
      }
      parts.push(st);
      const tree = el("div", "tree");
      for (const k of Object.keys(STATS)) for (const s of SKILLS.filter(x => x.k === k)) {
        const ok = statLv(k) >= s.need, d = el("div", has(s.id) ? "on" : ok ? null : "lock");
        d.append(el("b", null, `${s.ic} ${P(s.n)}`), el("span", null, P(s.d)), el("small", "sub", L(`${STATS[k][1][0]} ${s.need}단계`, `${STATS[k][1][1]} ${s.need}`)));
        if (!has(s.id)) { const b = btn(L("배우기", "Learn"), () => { learn(s.id); open(); }); b.disabled = !ok || points() < 1; b.dataset.skill = s.id; d.append(b); }
        tree.append(d);
      }
      parts.push(tree);
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("skills", "📊", L("능력치", "Stats"), () => open());
    try { K.dock?.assign?.("skills", "me"); } catch (e) {}
    K.skills = { open, stat: k => S.st[k] || 0, statLv, points, learn, has, bonus, gain, SKILLS, STATS, get state() { return S; } };
  });
})();
