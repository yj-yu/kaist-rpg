/* campus-bag.js: 🎒 가방과 가게. 지갑(K.wallet)으로 먹을 것과 장비를 사고, 대전 동네마다 기념품을 모은다.
   - 먹을 것: 체력 회복(K.combat.applyHealth), 커피와 초콜릿은 잠깐 XP +10%(게임 시간 아니라 실제 분).
   - 장비 칸 셋(가방, 손목, 카드): XP +5%, 알바 수입 +10%(K.gigs가 bonus("gig")를 읽음), 선물 우정 +3(K.bonds), 버스 요금 -20%(K.transit).
   - 가게: 캠퍼스 식당 건물 카드의 🏪 매점 단추, 대전 동네 정류장 80m 안이면 그 동네 기념품 가게(🎒 창 안). 기념품 12종 도감, 처음 사면 +20 XP.
   - K.rpg.addXP를 감싸 XP 보너스를 곱한다.
   저장 localStorage "kaist.bag.v1" {inv:{id:n}, eq:{bag,wrist,card}, buff:{until, n}, souv:{}}
   API: KRPG.bag = {open(shop), buy(id), use(id), equip(id), bonus(key), ITEMS, SOUV, state}  끄기: ?bag=0 */
(function () {
  "use strict";
  if (/[?&]bag=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.bag.v1";
  let S = { inv: {}, eq: {}, buff: null, souv: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, inv: s.inv || {}, eq: s.eq || {}, souv: s.souv || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const ITEMS = {
    milk: { ic: "🥛", n: ["바나나우유", "Banana milk"], price: 1500, hp: 30, d: ["체력 30 회복", "Heals 30 HP"] },
    ramen: { ic: "🍜", n: ["컵라면", "Cup ramen"], price: 2500, hp: 60, d: ["체력 60 회복", "Heals 60 HP"] },
    choco: { ic: "🍫", n: ["초콜릿", "Chocolate"], price: 1000, hp: 15, buff: 5, d: ["체력 15, 5분 동안 XP +10%", "15 HP, +10% XP for 5 min"] },
    coffee: { ic: "☕", n: ["아메리카노", "Americano"], price: 3000, buff: 15, d: ["15분 동안 XP +10%", "+10% XP for 15 min"] },
    pouch: { ic: "💻", n: ["노트북 파우치", "Laptop pouch"], price: 15000, slot: "bag", fx: { xp: 0.05 }, d: ["가방 칸: XP +5%", "Bag: +5% XP"] },
    eco: { ic: "👜", n: ["알바생 에코백", "Part-timer tote"], price: 12000, slot: "bag", fx: { gig: 0.1 }, d: ["가방 칸: 알바 수입 +10%", "Bag: +10% job pay"] },
    watch: { ic: "⌚", n: ["중고 스마트워치", "Used smartwatch"], price: 25000, slot: "wrist", fx: { xp: 0.05 }, d: ["손목 칸: XP +5%", "Wrist: +5% XP"] },
    band: { ic: "📿", n: ["우정 팔찌", "Friendship bracelet"], price: 8000, slot: "wrist", fx: { bond: 3 }, d: ["손목 칸: 선물할 때 우정 +3", "Wrist: +3 friendship per gift"] },
    tcard: { ic: "💳", n: ["학생 교통카드", "Student transit card"], price: 5000, slot: "card", fx: { fare: 0.2 }, d: ["카드 칸: 버스 요금 -20%", "Card: -20% bus fare"] }
  };
  const CAMPUS_SHOP = ["milk", "ramen", "choco", "coffee", "pouch", "eco", "watch", "band", "tcard"];
  const SOUV = {
    "yuseong-center": ["♨️", ["온천 달걀", "Hot-spring eggs"], 3000], noeun: ["🍑", ["노은 시장 복숭아", "Noeun market peaches"], 5000],
    "doryong-sinseong": ["🗼", ["한빛탑 열쇠고리", "Hanbit Tower keychain"], 4000], "gwanpyeong-jeonmin": ["🔌", ["테크노밸리 굿즈 스티커", "Tech valley sticker"], 2000],
    "dunsan-tanbang": ["🌳", ["수목원 엽서", "Arboretum postcard"], 1500], "wolpyeong-galma": ["🚇", ["도시철도 미니어처", "Metro miniature"], 4000],
    "doan-gwanjeo": ["🦢", ["호수공원 오리 배지", "Lake park duck pin"], 2500], "daeheung-eunhaeng-seonhwa": ["🥐", ["은행동 빵 봉투", "Eunhaeng-dong bread bag"], 5000],
    "station-market": ["🍜", ["칼국수 밀키트", "Kalguksu meal kit"], 6000], "yongjeon-gayang": ["🧳", ["터미널 여행 파우치", "Terminal travel pouch"], 3500],
    "daedeok-songchon": ["🏯", ["동춘당 기와 자석", "Old roof tile magnet"], 3000], "junggu-south": ["🌸", ["보문산 꽃 엽서", "Bomunsan flower postcard"], 1500]
  };

  K.onBuilt(function () {
    const W = () => K.wallet;
    const buffOn = () => S.buff && Date.now() < S.buff.until;
    function bonus(key) {
      let b = 0;
      for (const id of Object.values(S.eq)) { const f = ITEMS[id]?.fx; if (f && f[key]) b += f[key]; }
      if (key === "xp" && buffOn()) b += 0.1;
      b += K.skills?.bonus?.(key) || 0;
      b += K.reputation?.bonus?.(key) || 0; // 캠퍼스 평판 단계 혜택(campus-reputation.js)
      return b;
    }
    // XP 보너스
    const R = K.rpg;
    if (R && !R.__bagWrapped) { const orig = R.addXP.bind(R); R.addXP = (n, ...rest) => orig(n > 0 ? Math.round(n * (1 + bonus("xp"))) : n, ...rest); R.__bagWrapped = true; }

    const priceOf = v => Math.round(v * (1 - (bonus("shop") || 0)) / 100) * 100;
    const placeNear = () => { const p = K.player?.pos, list = K.transit?.places?.() || []; if (!p) return null; return list.find(q => Math.hypot(q.x - p.x, q.z - p.z) < 80) || null; };
    const nearFood = () => { const p = K.player?.pos; if (!p) return null; return (K.buildingsNear ? K.buildingsNear(p.x, p.z, 40) : []).find(B => B.b.k === "food" && K.distToBuilding(B, p.x, p.z) < 10) || null; };

    function buy(id) {
      const it = ITEMS[id], sv = SOUV[id]; if (!it && !sv) return null;
      const price = Math.round((it ? it.price : sv[2]) * (1 - (bonus("shop") || 0)) / 100) * 100, name = it ? it.n : sv[1];
      if (it?.slot && (S.inv[id] || Object.values(S.eq).includes(id))) { K.toast?.(L("이미 가지고 있어요.", "You already have it.")); return null; }
      if (W() && !W().spend(price, L(name[0], name[1]))) { K.toast?.("💳 " + L("잔액이 모자라요. 캠퍼스 알바로 벌어 와요.", "Not enough money. Try a campus job."), true); return null; }
      if (sv) {
        const first = !S.souv[id]; S.souv[id] = (S.souv[id] || 0) + 1; save();
        if (first) K.rpg?.addXP?.(20, L("기념품", "Souvenir"));
        K.toast?.(`${sv[0]} ` + L(`${sv[1][0]} 샀어요.${first ? " 기념품 도감에 올렸어요! +20 XP" : ""}`, `Bought ${sv[1][1]}.${first ? " Added to your souvenir log! +20 XP" : ""}`), true);
        K.emit("souvenir", { id, first }); return { souvenir: true, first };
      }
      S.inv[id] = (S.inv[id] || 0) + 1; save();
      K.toast?.(`${it.ic} ` + L(`${it.n[0]} 샀어요.`, `Bought ${it.n[1]}.`));
      K.emit("bagBuy", { id });
      if (it.slot && !S.eq[it.slot]) equip(id);
      return { ok: true };
    }
    function use(id) {
      const it = ITEMS[id]; if (!it || it.slot || !(S.inv[id] > 0)) return false;
      S.inv[id]--; if (!S.inv[id]) delete S.inv[id];
      if (it.hp && K.combat?.applyHealth && K.combat.hp > 0) K.combat.applyHealth(Math.min(K.combat.maxHp || 100, K.combat.hp + it.hp));
      if (it.buff) S.buff = { until: Math.max(buffOn() ? S.buff.until : 0, Date.now()) + it.buff * 60000 };
      save();
      K.toast?.(`${it.ic} ` + P(it.d));
      K.emit("bagUse", { id }); return true;
    }
    function equip(id) {
      const it = ITEMS[id]; if (!it?.slot) return false;
      if (S.eq[it.slot] === id) { delete S.eq[it.slot]; S.inv[id] = 1; save(); return true; }
      if (!S.inv[id]) return false;
      const old = S.eq[it.slot]; if (old) S.inv[old] = 1;
      S.eq[it.slot] = id; delete S.inv[id]; save();
      K.toast?.(`${it.ic} ` + L(`${it.n[0]} 장착: ${it.d[0]}`, `Equipped ${it.n[1]}: ${it.d[1]}`));
      K.emit("bagEquip", { id }); return true;
    }

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#bag .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#bag h3{font-size:15px;margin:12px 0 4px}#bag ul{list-style:none;padding:0;margin:4px 0}#bag li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px}#bag li small{display:block;color:#9fb3c8}#bag li button{font-size:13px;padding:4px 9px}#bag .slots{display:flex;gap:6px}#bag .slots div{flex:1;background:#0f1724;border-radius:10px;padding:8px;font-size:13px;text-align:center}#bag .souv{display:flex;flex-wrap:wrap;gap:4px;font-size:22px}#bag .souv span{opacity:.25}#bag .souv span.on{opacity:1}";
    document.head.append(css);
    function row(ic, name, desc, ...buttons) { const li = el("li"), info = el("span"); info.append(document.createTextNode(`${ic} ${name}`), el("small", null, desc)); const r = el("span"); r.append(...buttons); li.append(info, r); return li; }
    function open(shop) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bag"; dialog.setAttribute("aria-labelledby", "bag-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "🎒 " + L("가방", "Bag")); h.id = "bag-title";
      const parts = [h, el("p", "sub", L(`지갑 ${W() ? W().won(W().balance()) : "-"}. XP 보너스 +${Math.round(bonus("xp") * 100)}%${buffOn() ? ` (커피 효과 ${Math.ceil((S.buff.until - Date.now()) / 60000)}분)` : ""}.`, `Wallet ${W() ? W().won(W().balance()) : "-"}. XP bonus +${Math.round(bonus("xp") * 100)}%${buffOn() ? ` (caffeine ${Math.ceil((S.buff.until - Date.now()) / 60000)} min)` : ""}.`))];
      // 장비
      const slots = el("div", "slots");
      for (const [k, n] of [["bag", ["가방", "Bag"]], ["wrist", ["손목", "Wrist"]], ["card", ["카드", "Card"]]]) { const it = ITEMS[S.eq[k]], d = el("div"); d.append(el("div", "sub", P(n)), el("div", null, it ? `${it.ic} ${P(it.n)}` : "-")); slots.append(d); }
      parts.push(el("h3", null, L("장비", "Gear")), slots);
      // 가진 것
      const inv = Object.entries(S.inv).filter(([id, n]) => n > 0 && ITEMS[id]);
      const ul = el("ul");
      for (const [id, n] of inv) { const it = ITEMS[id]; const b = it.slot ? btn(L("장착", "Equip"), () => { equip(id); open(shop); }) : btn(L("먹기", "Use"), () => { use(id); open(shop); }); b.dataset.use = id; ul.append(row(it.ic, `${P(it.n)} x${n}`, P(it.d), b)); }
      for (const id of Object.values(S.eq)) { const it = ITEMS[id]; if (!it) continue; const b = btn(L("벗기", "Unequip"), () => { equip(id); open(shop); }); ul.append(row(it.ic, P(it.n) + " ✔", P(it.d), b)); }
      parts.push(el("h3", null, L("가진 것", "Items")), inv.length || Object.keys(S.eq).length ? ul : el("p", "sub", L("비어 있어요.", "Empty.")));
      // 가게
      const pl = placeNear(), food = nearFood();
      if (shop === "campus" || food) {
        const su = el("ul");
        for (const id of CAMPUS_SHOP) { const it = ITEMS[id], owned = it.slot && (S.inv[id] || Object.values(S.eq).includes(id)); const b = btn(owned ? L("가짐", "Owned") : W() ? W().won(priceOf(it.price)) : "", () => { buy(id); open(shop); }); b.disabled = !!owned; b.dataset.buy = id; su.append(row(it.ic, P(it.n), P(it.d), b)); }
        parts.push(el("h3", null, "🏪 " + L("캠퍼스 매점", "Campus store")), su);
      } else if (pl && SOUV[pl.id]) {
        const sv = SOUV[pl.id], su = el("ul"), b = btn(W() ? W().won(priceOf(sv[2])) : "", () => { buy(pl.id); open(); }); b.dataset.buy = pl.id;
        su.append(row(sv[0], P(sv[1]), L("이 동네 기념품", "Local souvenir") + (S.souv[pl.id] ? " ✔" : ""), b));
        for (const id of ["milk", "coffee"]) { const it = ITEMS[id], c = btn(W() ? W().won(priceOf(it.price)) : "", () => { buy(id); open(); }); c.dataset.buy = id; su.append(row(it.ic, P(it.n), P(it.d), c)); }
        parts.push(el("h3", null, "🛍️ " + L(`${pl.label} 가게`, `Shops in ${pl.en}`)), su);
      } else parts.push(el("p", "sub", L("식당 건물 앞에서는 매점, 대전 동네 정류장 근처에서는 기념품 가게가 열려요.", "Campus stores open by cafeteria buildings; souvenir shops near Daejeon bus stops.")));
      // 기념품 도감
      const sv = el("div", "souv");
      for (const [id, s] of Object.entries(SOUV)) { const sp = el("span", S.souv[id] ? "on" : null, s[0]); sp.title = P(s[1]); sv.append(sp); }
      parts.push(el("h3", null, L(`대전 기념품 ${Object.keys(S.souv).length}/12`, `Daejeon souvenirs ${Object.keys(S.souv).length}/12`)), sv);
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    // 식당 건물 카드에 매점 단추
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.k !== "food") return;
      const card = document.getElementById("card"), r = card?.querySelector(".row"); if (!r || card.hidden) return;
      card.querySelector("#bag-card")?.remove();
      const box = el("div", "fact"); box.id = "bag-card";
      box.append(btn("🏪 " + L("매점 들르기", "Visit the store"), () => { K.closeCard?.(); open("campus"); }));
      r.before(box);
    });
    if (K.addButton) K.addButton("bag", "🎒", L("가방", "Bag"), () => open());
    try { K.dock?.assign?.("bag", "me"); } catch (e) {}
    const add = (id, n = 1) => { if (!ITEMS[id] || ITEMS[id].slot) return false; S.inv[id] = (S.inv[id] || 0) + n; save(); return true; };
    K.bag = { open, buy, use, equip, bonus, add, ITEMS, SOUV, get state() { return S; } };
  });
})();
