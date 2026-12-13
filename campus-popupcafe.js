/* campus-popupcafe.js: ☕ 친구의 하루 팝업 카페. 친한 친구(우정 2+) 하나가 "하루만 내 가게를 열어 보고 싶다"는 꿈을 털어놓는다(스무날 뒤부터).
   1) 자리 보기: 후보 셋(유성 온천 거리, 역전시장 입구, 도안 호수공원 산책길)을 버스나 지하철로 다니며 둘 이상 둘러보고 하나 고른다.
   2) 메뉴 맛보기: 친구 가게 생각(디저트, 전통차, 아이 음료)에 맞는 대표 음료를 셋 가운데 고른다.
   3) 전단 붙이기: 대중교통으로 서로 다른 동네 셋에 내려 전단을 붙인다(busRide의 to).
   4) 여는 날: 다음 토요일 11~17시 고른 자리에서 손님 넷을 맞는다. 손님 수 = 20 + 자리 맞음 15 + 음료 맞음 10 + 전단 동네마다 5 + 잘 맞은 손님마다 5.
   - 끝나면 우정 +6(손님 60명 넘으면 +4 더), 기념 컵(가방), 칭호. 한 번 있는 이야기.
   이벤트 popupAsk {id}, popupStep {id, step}, popupOpen {id, ids, guests, spot, n}
   API: KRPG.popupCafe = {open(), accept(), look(spot), pickSpot(spot), taste(k), flyer(hood), serve(picks), CONCEPT, SPOTS, state}  저장 "kaist.popupcafe.v1"  끄기 ?popupcafe=0, 시험 ?popupany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]popupcafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.popupcafe.v1", ANY = /[?&]popupany=1\b/.test(location.search);
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CONCEPT = {
    dessert: ["🧁", ["작은 디저트 가게", "a tiny dessert shop"], "yuseong-center", "black"],
    tea: ["🍵", ["전통차 찻집", "a traditional tea house"], "station-market", "ssanghwa"],
    juice: ["🧃", ["아이들이 좋아할 음료 가게", "a juice stand kids would love"], "doan-gwanjeo", "berry"]
  };
  const SPOTS = {
    "yuseong-center": ["♨️", ["유성 온천 거리 빈 가게 앞", "An empty shopfront on the Yuseong hot-spring street"], ["대학생과 젊은 손님이 많다. 단 걸 찾는 사람이 줄을 선다.", "Lots of students and young people. People line up for sweets."]],
    "station-market": ["🧺", ["역전시장 입구 천막", "A tent at the station market entrance"], ["장 보러 온 어르신과 상인들이 오간다. 따뜻한 차 한 잔이 귀하다.", "Shoppers and older merchants pass by. A warm cup of tea goes a long way."]],
    "doan-gwanjeo": ["🌳", ["도안 호수공원 산책길 옆", "Beside the Doan lake park path"], ["유모차와 자전거 탄 아이들이 많다. 주말엔 가족 나들이 천지다.", "Strollers and kids on bikes. Weekends are full of families."]]
  };
  const DRINK = { black: ["⚫", ["흑임자 크림 라테", "Black sesame cream latte"]], ssanghwa: ["🫖", ["쌍화차 라테", "Ssanghwa herbal latte"]], berry: ["🍓", ["딸기 우유 주스", "Strawberry milk juice"]] };
  // 여는 날 손님: 상황, 고를 것 셋(0번이 알맞음)
  const CUST = [
    [["👵", "할머니가 \"너무 달지 않은 거 있어요?\" 하신다.", "An elderly woman asks, \"Anything not too sweet?\""], [["당도를 반으로 줄여 드리기", "Make it half as sweet"], ["제일 단 걸 권하기", "Recommend the sweetest one"], ["메뉴판만 건네기", "Just hand over the menu"]]],
    [["🧒", "아이가 컵을 쏟았다. 엄마가 미안해한다.", "A kid spills a cup. The parent looks embarrassed."], [["괜찮다며 새로 한 잔 만들어 주기", "Say it's fine and make a fresh one"], ["걸레만 건네기", "Just hand over a rag"], ["값을 다시 받기", "Charge again"]]],
    [["🧑‍💻", "노트북 든 학생이 \"콘센트 있어요?\" 묻는다.", "A student with a laptop asks, \"Is there an outlet?\""], [["멀티탭 자리를 알려 주고 오래 있어도 된다고 하기", "Point to the power strip and say they can stay"], ["없다고 하기", "Say there isn't one"], ["한 시간만 된다고 하기", "Say one hour max"]]],
    [["📸", "손님이 가게 사진을 찍어도 되냐고 묻는다.", "A customer asks if they can take photos of the stand."], [["친구와 같이 웃으며 포즈 잡기", "Strike a pose with your friend"], ["안 된다고 하기", "Say no"], ["모르는 척하기", "Pretend not to hear"]]],
    [["🌧️", "갑자기 빗방울이 떨어진다. 손님들이 웅성댄다.", "Raindrops start falling. Customers murmur."], [["천막을 펴고 자리를 안쪽으로 당기기", "Open the awning and pull the seats in"], ["오늘은 접자고 하기", "Suggest closing for the day"], ["그냥 두기", "Leave it"]]],
    [["🧾", "단골이 될 것 같은 손님이 다음에 또 여냐고 묻는다.", "A customer who seems like a future regular asks if you'll open again."], [["친구 연락처 카드를 건네기", "Hand them your friend's contact card"], ["모른다고 하기", "Say you don't know"], ["다신 안 한다고 하기", "Say never again"]]]
  ];
  let S = { id: null, step: 0, seen: {}, spot: null, drink: null, flyers: {}, done: 0, guests: 0, served: 0, asked: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 6;
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const close2 = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 2).map(s => s.id).filter(id => id !== K.friendRun?.state?.id && id !== K.citySong?.state?.id);
    const pname = id => K.transit?.nameOf?.(id) || id;
    const nearHood = id => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === id), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const concept = () => S.id ? Object.keys(CONCEPT)[mix(S.id + ":popup") % 3] : null;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.popup_cup) K.bag.ITEMS.popup_cup = { ic: "☕", n: ["팝업 카페 기념 컵", "Pop-up cafe souvenir cup"], price: 0, buff: 10, d: ["친구 가게가 하루 문을 연 날, 첫 손님 컵. 보면 10분 동안 XP +10%.", "The first customer's cup from the day your friend's shop opened. +10% XP for 10 min."] }; };
    setTimeout(reg, 0);
    const step = (n) => { S.step = n; save(); K.emit("popupStep", { id: S.id, step: n }); };
    function offer() {
      if (S.id || S.done) return false;
      const fs = close2(); if (!fs.length || (!ANY && d() < 20)) return false;
      S.id = fs[mix(d() + ":popupwho") % fs.length]; S.step = 0; S.asked = d(); save();
      K.emit("popupAsk", { id: S.id });
      K.toast?.(`☕ ${emo(S.id)} ` + L(`${nm(S.id)}: "나 너한테만 하는 얘기가 있어."`, `${nm(S.id)}: "There's something I've only told you."`), true);
      return true;
    }
    function accept() { if (!S.id || S.step !== 0 || S.done) return false; step(1); return true; }
    function look(spot) { if (S.step !== 1 || !SPOTS[spot] || !nearHood(spot)) return false; S.seen[spot] = 1; save(); return true; }
    function pickSpot(spot) { if (S.step !== 1 || !S.seen[spot] || Object.keys(S.seen).length < 2) return false; S.spot = spot; step(2); return true; }
    function taste(k) { if (S.step !== 2 || !DRINK[k]) return false; S.drink = k; step(3); return true; }
    function flyer(hood) {
      if (S.step !== 3 || !hood || S.flyers[hood]) return false;
      S.flyers[hood] = 1; save();
      K.toast?.(L(`📄 ${pname(hood)}에 전단을 붙였다 (${Object.keys(S.flyers).length}/3)`, `📄 Put up flyers in ${pname(hood)} (${Object.keys(S.flyers).length}/3)`));
      if (Object.keys(S.flyers).length >= 3) { S.openDay = d(); step(4); }
      return true;
    }
    const isOpenDay = () => ANY || (wd() === 6 && h() >= 11 && h() < 17 && d() > (S.openDay ?? -1));
    const custs = () => CUST.map((_, i) => i).sort((a, b) => mix(S.id + ":pc:" + a) - mix(S.id + ":pc:" + b)).slice(0, 4);
    function serve(picks) {
      if (S.step !== 4 || !isOpenDay() || !nearHood(S.spot) || !Array.isArray(picks) || picks.length !== 4) return null;
      const c = CONCEPT[concept()], served = picks.filter(p => p === 0).length;
      const spotOk = S.spot === c[2], drinkOk = S.drink === c[3], fl = Math.min(3, Object.keys(S.flyers).length);
      const guests = 20 + (spotOk ? 15 : 0) + (drinkOk ? 10 : 0) + fl * 5 + served * 5;
      S.guests = guests; S.served = served; S.done = 1; S.step = 5; save();
      K.bonds?.add?.(S.id, 6 + (guests >= 60 ? 4 : 0), "popup");
      reg(); K.bag?.add?.("popup_cup", 1);
      K.rpg?.addXP?.(120 + served * 10, L("팝업 카페", "Pop-up cafe"));
      K.life?.add?.("social", 25); K.life?.add?.("energy", -25); K.clock?.advance?.(240);
      K.emit("popupOpen", { id: S.id, ids: [S.id], guests, spot: S.spot, spotOk, drinkOk, served, n: 1 });
      return { guests, spotOk, drinkOk, served, fl };
    }
    K.on("busRide", e => { if (S.step === 3 && e?.to && e.mode !== "taxi" && /^[a-z-]+$/.test(e.to) && e.to !== "kaist") flyer(e.to); });
    K.onFrame?.(() => { if (!S.id && !S.done && (ANY || (d() >= 20 && h() >= 10 && h() < 21 && d() % 3 === 0))) offer(); });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!S.id || S.done) return null;
      const n = nm(S.id), go = () => open();
      if (S.step === 0) return { ic: "☕", color: "#c08552", t: L(`${n}의 털어놓을 이야기`, `What ${n} wants to tell you`), m: L("눌러서 듣기", "Tap to listen"), go };
      if (S.step === 1) return { ic: "☕", color: "#c08552", t: L("팝업 카페 자리 보기", "Scout a pop-up cafe spot"), m: L(`후보 셋 가운데 둘 이상 둘러보기 (${Object.keys(S.seen).length}/3)`, `Visit at least two of three spots (${Object.keys(S.seen).length}/3)`), go };
      if (S.step === 2) return { ic: "☕", color: "#c08552", t: L("팝업 카페 대표 음료 정하기", "Pick the pop-up cafe's signature drink"), m: L(`${n}의 시험 음료 맛보기`, `Taste test with ${n}`), go };
      if (S.step === 3) return { ic: "📄", color: "#c08552", t: L(`팝업 카페 전단 붙이기 ${Object.keys(S.flyers).length}/3`, `Put up pop-up cafe flyers ${Object.keys(S.flyers).length}/3`), m: L("버스나 지하철로 서로 다른 동네에 내리기", "Get off buses or subways in different neighborhoods") };
      if (S.step === 4) { const q = (K.transit?.places?.() || []).find(p => p.id === S.spot); return { ic: "☕", color: "#c08552", t: L("팝업 카페 여는 날", "Pop-up cafe opening day"), m: L(`${pname(S.spot)}, 토요일 11~17시`, `${pname(S.spot)}, Saturday 11:00-17:00`), x: q?.x, z: q?.z, place: pname(S.spot), go: isOpenDay() && nearHood(S.spot) ? go : undefined }; }
      return null;
    });
    let dialog = null, picks = [];
    function open(last) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "popupcafe"; document.body.append(dialog); }
      const parts = [el("h2", null, L("☕ 하루 팝업 카페", "☕ One-day pop-up cafe"))];
      const fin = () => { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); };
      const add = (tag, cls, txt) => parts.push(el(tag, cls, txt));
      const choice = (label, data, fn) => { const b = btn(label, fn); b.dataset.k = data; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); };
      if (last) { parts.push(last); return fin(); }
      if (!S.id) { add("p", null, L("아직 아무 이야기도 없다. 친구와 더 가까워지면 누군가 꿈 이야기를 꺼낼지도.", "No story yet. Get closer to a friend and someone may share a dream.")); return fin(); }
      const n = nm(S.id), e = emo(S.id), c = CONCEPT[concept()];
      if (S.done) { add("p", "say", L(`${e} ${n}의 팝업 카페, 손님 ${S.guests}명. 그날 컵은 아직 가방에 있다.`, `${e} ${n}'s pop-up cafe drew ${S.guests} guests. The cup from that day is still in your bag.`)); return fin(); }
      if (S.step === 0) {
        add("p", "say", L(`${e} ${n}: "사실 나, 언젠가 ${P(c[1])}를 해 보고 싶었어. 하루만이라도. 같이 해 줄래?"`, `${e} ${n}: "Honestly, I've always wanted to run ${P(c[1])}. Even just for a day. Will you help?"`));
        choice(L("🤝 당연하지, 같이 하자", "🤝 Of course, let's do it"), "yes", () => { accept(); open(el("p", "say", L(`${n}의 눈이 반짝였다. 먼저 자리부터 보러 가자.`, `${n}'s eyes light up. First, let's go look at spots.`))); });
        return fin();
      }
      if (S.step === 1) {
        add("p", null, L(`${c[0]} ${P(c[1])}. 어디가 어울릴까? 후보 셋 가운데 둘 이상 직접 가 보고 정하자.`, `${c[0]} ${P(c[1])}. Where would it fit? Visit at least two of the three spots, then decide.`));
        for (const [id, s] of Object.entries(SPOTS)) {
          const seen = S.seen[id], here = nearHood(id);
          add("p", seen ? "say" : "sub", `${s[0]} ${P(s[1])} (${pname(id)})${seen ? ": " + P(s[2]) : here ? "" : L(": 아직 못 가 봄", ": not visited yet")}`);
          if (!seen && here) choice(L(`👀 ${P(s[1])} 둘러보기`, `👀 Look around ${P(s[1])}`), "look:" + id, () => { look(id); open(); });
          if (seen && Object.keys(S.seen).length >= 2) choice(L(`📍 여기로 정하기`, `📍 Choose this spot`), "spot:" + id, () => { pickSpot(id); open(el("p", "say", L(`자리를 정했다. ${n}, 사장님께 하루 빌리는 약속을 받아 냈다.`, `Spot chosen. ${n} gets the owner to lend it for a day.`))); });
        }
        return fin();
      }
      if (S.step === 2) {
        add("p", null, L(`${n}의 시험 음료 셋. ${P(c[1])}에 제일 어울리는 대표 음료는?`, `${n} made three test drinks. Which one best fits ${P(c[1])}?`));
        const ks = Object.keys(DRINK), sh = mix(S.id + ":dr") % 3;
        for (let j = 0; j < 3; j++) { const k = ks[(j + sh) % 3]; choice(`${DRINK[k][0]} ${P(DRINK[k][1])}`, "drink:" + k, () => { taste(k); open(el("p", "say", L(`${DRINK[k][0]} ${P(DRINK[k][1])}로 정했다. 이제 동네방네 알려야지.`, `${DRINK[k][0]} ${P(DRINK[k][1])} it is. Now to spread the word.`))); }); }
        return fin();
      }
      if (S.step === 3) { add("p", null, L(`전단 ${Object.keys(S.flyers).length}/3. 버스나 지하철로 서로 다른 동네에 내릴 때마다 한 장씩 붙인다.`, `Flyers ${Object.keys(S.flyers).length}/3. Put one up each time you get off a bus or subway in a different neighborhood.`)); return fin(); }
      if (S.step === 4) {
        if (!isOpenDay() || !nearHood(S.spot)) { add("p", null, L(`토요일 11~17시에 ${pname(S.spot)} ${P(SPOTS[S.spot][1])}에서 문을 연다.`, `Opening Saturday 11:00-17:00 at ${P(SPOTS[S.spot][1])} in ${pname(S.spot)}.`)); return fin(); }
        const cs = custs(), cu = CUST[cs[picks.length]];
        if (!picks.length) add("p", "say", L(`${e} ${n}: "떨려. 첫 손님 온다!"`, `${e} ${n}: "I'm nervous. First customer!"`));
        add("p", "sub", L(`손님 ${picks.length + 1}/4`, `Customer ${picks.length + 1}/4`));
        add("p", "say", `${cu[0][0]} ${L(cu[0][1], cu[0][2])}`);
        const sh = mix(S.id + ":po:" + picks.length) % 3;
        for (let j = 0; j < 3; j++) { const k = (j + sh) % 3; const b = btn(P(cu[1][k]), () => {
          picks = [...picks, k]; if (picks.length < 4) return open();
          const ps = picks; picks = []; const r = serve(ps); if (!r) return open();
          const p = el("div"); p.id = "popupcafe-done";
          p.append(el("p", "say", L(`문 닫을 때 세어 보니 손님 ${r.guests}명.`, `At closing you count ${r.guests} guests.`)));
          if (r.spotOk) p.append(el("p", "sub", L("자리가 가게랑 딱 맞았다.", "The spot was a perfect fit.")));
          if (r.drinkOk) p.append(el("p", "sub", L("대표 음료가 동났다.", "The signature drink sold out.")));
          p.append(el("p", "say", L(`${e} ${n}: "꿈이 하루 동안 진짜였어. 너 아니었으면 못 했어." 첫 손님 컵을 기념으로 건넸다.`, `${e} ${n}: "For one day, the dream was real. I couldn't have done it without you." They hand you the first customer's cup as a keepsake.`)));
          open(p);
        }); b.dataset.pick = k; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b); }
        return fin();
      }
      fin();
    }
    K.popupCafe = { open, offer, accept, look, pickSpot, taste, flyer, serve, concept, CONCEPT, SPOTS, get state() { return S; } };
  });
})();
