/* campus-bungeo.js: 🐟 붕어빵 노점 찾기. 11~2월 15~21시, 날마다 시내 동네 열두 곳 가운데 한 곳에 붕어빵 노점이 선다.
   - 목표판에는 소문(그 동네를 떠올리게 하는 실마리)만 뜬다. 맞는 동네(정류장 260m 안)에 가면 냄새가 나고 노점이 열린다.
   - 팥이나 슈크림 한 봉지(2천 원)를 사면 가방에 들어간다(체력 25). 하루 한 번. 찾은 동네는 도장으로 남는다.
   - 친구에게 가방 🎁로 건네면(campus-baggift) 친구가 좋아하는 맛인지 말해 준다. 맞으면 우정 +2 더. 취향 노트 bungeo 칸.
   이벤트 bungeo {hood, fill, n, kinds}
   API: KRPG.bungeo = {open(), buy(fill), today(), season(), favFill(id), CLUES, state}  저장 "kaist.bungeo.v1"  끄기 ?bungeo=0, 시험 ?bungeoany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bungeo=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bungeo.v1", ANY = /[?&]bungeoany=1\b/.test(location.search), PRICE = 2000;
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 동네마다 실마리(지명을 바로 말하지 않고 떠올리게)
  const CLUES = {
    "yuseong-center": ["온천물에 발 담그는 곳 옆 골목에서 단내가 난대.", "Something sweet smells near the place where people soak their feet in hot spring water."],
    "noeun": ["농산물 시장 트럭들 사이에 김이 오른대.", "Steam is rising between the farm produce market trucks."],
    "doryong-sinseong": ["과학관 가는 길, 꿈돌이가 손 흔드는 동네래.", "On the way to the science museum, in the neighborhood where the mascot waves."],
    "gwanpyeong-jeonmin": ["연구 단지 아파트 사이 작은 도서관 근처래.", "Near the little library between the research-park apartments."],
    "dunsan-tanbang": ["시청 앞 넓은 길, 미술관 쪽으로 걷다 보면 있대.", "Walk the wide road by city hall toward the art museum."],
    "wolpyeong-galma": ["갑천 산책로로 내려가는 계단 옆이래.", "Beside the stairs down to the Gapcheon riverside path."],
    "doan-gwanjeo": ["호수공원 분수 쪽에서 강아지들이 줄 서 있대.", "Dogs are lining up near the lake park fountain."],
    "daeheung-eunhaeng-seonhwa": ["원도심 불빛 거리, 오래된 빵집 근처래.", "On the old downtown light street, near the famous old bakery."],
    "station-market": ["기차 소리 들리는 시장 입구래.", "At the market entrance where you can hear the trains."],
    "yongjeon-gayang": ["고속버스 타는 곳 건너편이래.", "Across from where the express buses leave."],
    "daedeok-songchon": ["물가 캠핑장 가는 버스 종점 근처래.", "Near the last stop of the bus to the waterside campground."],
    "junggu-south": ["산 아래 오래된 동네, 반찬 가게 골목이래.", "In the old neighborhood below the mountain, down the side-dish shop alley."]
  };
  const FILLS = { red: ["🫘", ["팥", "Red bean"]], cream: ["🍮", ["슈크림", "Custard"]] };
  let S = { day: -1, found: {}, n: 0, told: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; return b; };
  const favFill = id => mix(id + ":bf") % 2 ? "cream" : "red";

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, mo = () => K.clock?.calendar?.month ?? 3;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const pname = id => K.transit?.nameOf?.(id) || id;
    const season = () => ANY || [11, 12, 1, 2].includes(mo());
    const hours = () => ANY || (h() >= 15 && h() < 21);
    const HOODS = Object.keys(CLUES);
    const today = () => HOODS[mix(d() + ":bungeo") % HOODS.length];
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === today()), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const reg = () => { const I = K.bag?.ITEMS; if (!I) return; for (const [k, f] of Object.entries(FILLS)) if (!I["bungeo_" + k]) I["bungeo_" + k] = { ic: "🐟", n: [`${f[1][0]} 붕어빵 한 봉지`, `Bag of ${f[1][1].toLowerCase()} fish-shaped buns`], price: PRICE, hp: 25, d: ["따끈한 붕어빵 세 마리. 체력 25 회복. 친구에게 🎁로 건넬 수 있다.", "Three warm fish-shaped buns. Heals 25 HP. You can give it to a friend with 🎁."] }; };
    setTimeout(reg, 0);
    function buy(fill) {
      if (!season() || !hours() || !near() || S.day === d() || !FILLS[fill]) return null;
      if (K.wallet && !ANY && !K.wallet.spend?.(PRICE, L("붕어빵", "Fish-shaped buns"))) return { broke: true };
      const hood = today(), first = !S.found[hood];
      S.day = d(); S.found[hood] = (S.found[hood] || 0) + 1; S.n++; save();
      reg(); K.bag?.add?.("bungeo_" + fill, 1);
      K.rpg?.addXP?.(first ? 25 : 10, L("붕어빵 노점 찾기", "Found the bun stall"));
      K.emit("bungeo", { hood, fill, n: S.n, kinds: Object.keys(S.found).length });
      return { hood, first, kinds: Object.keys(S.found).length };
    }
    // 친구에게 건네면 좋아하는 맛인지
    K.on("bagGift", e => {
      const m = /^bungeo_(red|cream)$/.exec(e?.item || ""); if (!m || !e.id) return;
      const fav = favFill(e.id), hit = fav === m[1];
      if (hit) K.bonds?.add?.(e.id, 2, "bungeo");
      K.friendNote?.learn?.(e.id, "bungeo", fav);
      K.toast?.(`🐟 ${nm(e.id)}: ${hit ? L(`"${P(FILLS[fav][1])} 붕어빵! 내가 이거 좋아하는 거 어떻게 알았어?"`, `"${P(FILLS[fav][1])} buns! How did you know that's my favorite?"`) : L(`"고마워! 근데 난 사실 ${P(FILLS[fav][1])}파야. 다음엔 그걸로!"`, `"Thanks! Though I'm secretly team ${P(FILLS[fav][1]).toLowerCase()}. Next time!"`)}`);
    });
    let tick = 0;
    K.onFrame(dt => {
      tick += dt; if (tick < 3) return; tick = 0;
      if (ANY || !season() || !hours() || S.day === d() || S.told === d()) return;
      if (near()) { S.told = d(); save(); K.toast?.(L("🐟 어디선가 붕어빵 굽는 냄새가 난다!", "🐟 You smell fish-shaped buns baking somewhere nearby!")); }
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!season() || S.day === d() || (!ANY && h() >= 21)) return null;
      if (hours() && near()) return { ic: "🐟", color: "#e9a23b", t: L("붕어빵 노점 찾았다!", "Found the bun stall!"), m: L(`${pname(today())}, 21시까지`, `${pname(today())}, until 21:00`), go: () => open() };
      return { ic: "🐟", color: "#e9a23b", t: L("붕어빵 노점 소문", "Bun stall rumor"), m: `${P(CLUES[today()])} ${L("(15~21시)", "(15:00-21:00)")}`, go: () => open(), later: true };
    });
    let dialog = null;
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bungeo"; document.body.append(dialog); }
      const parts = [el("h2", null, L("🐟 붕어빵 노점", "🐟 Fish-shaped bun stall"))];
      const fin = () => {
        const ks = Object.keys(S.found);
        parts.push(el("p", "sub", L(`찾은 동네 ${ks.length}/12${ks.length ? `: ${ks.map(pname).join(", ")}` : ""}`, `Neighborhoods found ${ks.length}/12${ks.length ? `: ${ks.map(pname).join(", ")}` : ""}`)));
        const r = el("div", "row"); const c = el("button", null, L("닫기", "Close")); c.type = "button"; c.style.color = "#eef2ff"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
        dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
      };
      if (last) { parts.push(last); return fin(); }
      if (!season()) { parts.push(el("p", null, L("붕어빵 노점은 11월부터 2월까지만 나와요.", "The bun stalls only come out from November to February."))); return fin(); }
      if (S.day === d()) { parts.push(el("p", null, L("오늘 붕어빵은 샀어요. 노점은 내일 또 다른 동네로 간대요.", "You got buns today. Tomorrow the stall moves to another neighborhood."))); return fin(); }
      if (!hours() || !near()) { parts.push(el("p", null, L("오늘의 소문:", "Today's rumor:")), el("p", "say", P(CLUES[today()])), el("p", "sub", L("15~21시, 맞는 동네에 내리면 냄새가 나요.", "15:00-21:00. Get off in the right neighborhood and you'll smell it."))); return fin(); }
      parts.push(el("p", null, L(`${pname(today())} 길가, 철판 위에서 붕어빵이 노릇하게 익는다. 세 마리 ${PRICE.toLocaleString()}원.`, `By the road in ${pname(today())}, buns turn golden on the iron mold. Three for ${PRICE.toLocaleString()} won.`)));
      for (const k of Object.keys(FILLS)) { const b = btn(`${FILLS[k][0]} ${P(FILLS[k][1])}`, () => {
        const r = buy(k); if (!r) return open();
        if (r.broke) return open(el("p", null, L("지갑이 비었다. 냄새만 맡고 간다.", "Your wallet's empty. You just enjoy the smell.")));
        const p = el("div"); p.id = "bungeo-done";
        p.append(el("p", "say", r.first ? L("사장님: \"처음 보는 얼굴이네. 한 마리 더 넣었어.\"", "Owner: \"New face! I slipped in an extra one.\"") : L("사장님: \"또 찾아왔네! 소문 듣고 왔지?\"", "Owner: \"Found me again! Heard the rumor, huh?\"")));
        p.append(el("p", "sub", L("가방에 넣었어요. 친구에게 🎁로 건넬 수도 있어요.", "It's in your bag. You can give it to a friend with 🎁.")));
        open(p);
      }); b.dataset.fill = k; parts.push(b); }
      fin();
    }
    K.bungeo = { open, buy, today, season, favFill, CLUES, FILLS, get state() { return S; } };
  });
})();
