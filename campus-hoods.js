/* campus-hoods.js: 🏘️ 단골 동네. 대전 시내 동네마다 정이 쌓인다. 휴대폰 🏡 "동네 정" 앱에서 본다.
   - 버스, 지하철, 타슈로 그 동네에 내리면 +1(동네마다 하루 한 번), 그 동네(400m 안)에서 놀거리를 하면 +2(맛 도장, 영화, 빙상장, 헌혈, 황톳길, 천문대, 공방, 수목원, 텃밭, 축구, 수달 조사, 응원, 과학 축제, 동네 마주침 등).
   - 단계: 5 익숙한 동네, 15 단골 동네, 30 우리 동네. 오를 때마다 XP(40, 80, 150). 우리 동네가 되면 그 동네 이름이 새겨진 열쇠고리(가방).
   - 단골 할인: 그 동네(400m 안)에서 지갑으로 내는 돈이 단골 동네 10%, 우리 동네 15% 싸진다(교통비 빼고). K.wallet.spend를 감싼다.
   이벤트 hoodLevel {id, lv}
   API: KRPG.hoods = {open(), add(id, n, why), level(id), near(), LV, state}  저장 "kaist.hoods.v1"  끄기 ?hoods=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hoods=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hoods.v1";
  const LV = [[0, ["아직 낯선 동네", "Still new"]], [5, ["익숙한 동네", "Familiar"]], [15, ["단골 동네", "Regular haunt"]], [30, ["우리 동네", "My neighborhood"]]];
  const XP = [0, 40, 80, 150];
  // 그 동네에서 하면 +2가 되는 놀거리 이벤트
  const ACTS = ["diceBox", "botDock", "stallPlan", "toyTurn", "petVan", "patchQuilt", "spongeCube", "horsePath", "lanternPost", "fruitStall", "shutterDots", "medalCase", "blockTray", "parkDeck", "scooterCourse", "playMat", "fleaMat", "lilyRipple", "magnetBox", "truckGlow", "fieldDitch", "bloomPlot", "stickMath", "mobileHang", "puckSlide", "waffleBite", "spinShelf", "mealRun", "tteokEnds", "snowLink", "bookStack", "darkExit", "lightStrand", "shuntYard", "debateSplit", "winterCamp", "fairBooths", "thermoRoom", "fireLane", "trailSplit", "seatLedger", "plotSplit", "cartSplit", "ineqGrid", "passPlan", "stallMap", "expoVan", "blockTown", "gardenHose", "pegJump", "sandBag", "careVisit", "guardPost", "muralWalk", "choirPhoto", "stampRoute", "busCharge", "stepBridge", "outingGuide", "alleyLamp", "peerMatch", "ferryCross", "mathKids", "flyerRoute", "saltSort", "tentPlot", "boxPush", "slideToy", "lightsOut", "washRun", "rampMap", "shelfSort", "oldSafe", "sangaji", "centerSlots", "kidShuttle", "truckLoad", "hangShow", "foodBank", "quakeFind", "streamBugs", "thinning", "mediate", "orienteer", "langBuddy", "marketLunch", "turtleBug", "anchovyBox", "maker3d", "folkGames", "lunchRush", "malbeot", "florist", "janggi", "pipeFix", "stoneSkip", "sikhye", "samul", "terminalDesk", "seatPlan", "ledCanopy", "eggDrop", "tashuFix", "jegi", "volleyScore", "midpoint", "snowShovel", "sweetPotato", "choir", "woodshop", "waterStation", "magicShow", "droneShot", "briquette", "prompter", "repairCafe", "clothSwap", "grill", "bikePath", "routeHearing", "kioskClass", "archery", "stoneTower", "license", "haircut", "birding", "candle", "kayak", "baekiljang", "gyeryong", "whereAmI", "ticketing", "bookClub", "peak", "sejongTrip", "jangtae", "skyPark", "rootPark", "picnic", "comicCafe", "billiards", "cityTour", "badminton", "clawGame", "bathHouse", "teaHouse", "museum", "climb", "zooDay", "stationPiano", "breadFest", "bigFish", "hometownDish", "noTimetable", "taste", "movie", "skate", "blood", "barefoot", "observatory", "pottery", "arboretum", "farm", "football", "otterStep", "storytimeStep", "underMall", "familyShop", "puffStep", "recipeStep", "auctionStep", "concertStep", "docentStep", "boknal", "campTrip", "bowling", "tutorStep", "petAdopt", "kidFound", "nightStore", "dogWalk", "plog", "xmasEve", "bungeo", "courseDone", "countdown", "meteor", "filmRoll", "sled", "endLine", "outfitHelp", "heritageStamp", "cheer", "sciFest", "hoodMeet", "bakery", "karaoke", "diceCafe", "photoBooth", "hike", "volunteer", "omok", "gukbapMeal", "gukbapStep", "fountainShow", "newYearSun", "muralStep", "hoodParty"];
  let S = { pts: {}, lv: {}, rode: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const places = () => { const q = K.transit?.places?.(); if (!q) { K.transit?.load?.()?.catch?.(() => {}); return []; } return q.filter(p => p.id !== "kaist"); };
    const pname = id => K.transit?.nameOf?.(id) || id;
    const lvOf = n => { let k = 0; for (let i = 0; i < LV.length; i++) if (n >= LV[i][0]) k = i; return k; };
    const level = id => lvOf(S.pts[id] || 0);
    function near() {
      const p = K.player?.pos; if (!p) return null;
      let best = null, bd = 400;
      for (const q of places()) { const dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < bd) { bd = dd; best = q.id; } }
      return best;
    }
    const reg = id => { const k = "hood_key_" + id; if (K.bag?.ITEMS && !K.bag.ITEMS[k]) K.bag.ITEMS[k] = { ic: "🔑", n: [`${pname(id)} 열쇠고리`, `${pname(id)} keyring`], price: 0, buff: 5, d: ["우리 동네가 된 곳의 이름을 새긴 열쇠고리. 보면 10분 동안 XP +5%", "A keyring with the name of a place that became your neighborhood. +5% XP for 10 min"] }; };
    setTimeout(() => { for (const id of Object.keys(S.lv)) if (S.lv[id] >= 3) reg(id); }, 0);
    function add(id, n, why) {
      if (!id || id === "kaist" || !n) return null;
      S.pts[id] = (S.pts[id] || 0) + n;
      const was = S.lv[id] || 0, now = level(id);
      if (now > was) {
        S.lv[id] = now; save();
        K.rpg?.addXP?.(XP[now], L("단골 동네", "Neighborhood"));
        if (now >= 3) { reg(id); K.bag?.add?.("hood_key_" + id, 1); }
        K.toast?.(`🏘️ ${pname(id)}: ` + L(`${P(LV[now][1])}가 됐다! XP +${XP[now]}`, `now ${P(LV[now][1]).toLowerCase()}! +${XP[now]} XP`) + (now >= 3 ? L(" 🔑 열쇠고리를 받았다.", " 🔑 Got a keyring.") : ""), true);
        K.emit("hoodLevel", { id, lv: now, why });
      } else save();
      return S.pts[id];
    }
    K.on("busRide", e => { const id = e?.to; if (!id || id === "kaist") return; const k = id + ":" + d(); if (S.rode[k]) return; S.rode = Object.fromEntries(Object.entries(S.rode).filter(([x]) => +x.split(":")[1] >= d() - 1)); S.rode[k] = 1; add(id, 1, "ride"); });
    for (const ev of ACTS) K.on(ev, () => { const id = near(); if (id) add(id, 2, ev); });
    // 단골 할인: 단골 동네 10%, 우리 동네 15%. 교통비는 빼고, 100원 단위로.
    const RIDE = /버스|지하철|택시|타슈|요금|교통|fare|bus|subway|taxi|tashu|transit/i;
    let told = "";
    const off = () => { const id = near(); const k = id ? level(id) : 0; return k >= 3 ? [id, 0.15] : k >= 2 ? [id, 0.1] : null; };
    setTimeout(() => {
      const W = K.wallet; if (!W?.spend || W.spend.hood) return;
      const orig = W.spend.bind(W);
      const spend = (n, why) => {
        const o = n > 0 && !RIDE.test(String(why || "")) ? off() : null;
        if (!o) return orig(n, why);
        const m = Math.max(0, Math.round(n * (1 - o[1]) / 100) * 100), ok = orig(m, why);
        if (ok && m < n) { const k = o[0] + ":" + d(); if (told !== k) { told = k; K.toast?.(`🏘️ ${pname(o[0])}: ` + L(`단골 할인 ${Math.round(o[1] * 100)}%`, `${Math.round(o[1] * 100)}% regular's discount`)); } }
        return ok;
      };
      spend.hood = true; W.spend = spend;
    }, 0);
    // 화면
    let dialog = null;
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hoods"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🏘️ 동네 정", "🏘️ Neighborhood ties")), el("p", "sub", L("내리고, 먹고, 놀수록 동네와 가까워져요. 5 익숙한 동네, 15 단골 동네, 30 우리 동네.", "Ride in, eat, and play to grow closer to each place. 5 familiar, 15 regular, 30 my neighborhood."))];
      const list = places().map(q => [q.id, S.pts[q.id] || 0]).sort((a, b) => b[1] - a[1]);
      for (const [id, n] of list) {
        const k = level(id), nx = LV[k + 1]?.[0], row = el("div", "fact"); row.dataset.hood = id;
        row.append(el("b", null, `${["🌱", "🙂", "😊", "🏠"][k]} ${pname(id)}`), el("span", null, ` ${P(LV[k][1])}`));
        const bar = el("div"); bar.style.cssText = "height:6px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden";
        const fill = el("div"); fill.style.cssText = `height:100%;width:${nx ? Math.round(100 * n / nx) : 100}%;background:#f2cc8f`; bar.append(fill);
        row.append(el("small", null, nx ? L(` ${n}/${nx}`, ` ${n}/${nx}`) : L(" 최고 단계", " Max")), bar);
        parts.push(row);
      }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.hoods = { open, add, level, near, LV, get state() { return S; } };
  });
})();
