/* campus-shops.js: 🏪 걸어 들어가는 동네 가게 (koreaworld-rpg city-interact를 KRPG로 다시 씀)
   campus.json의 OSM 점(© OpenStreetMap contributors, ODbL) 가운데 편의점, 카페, 빵집, 약국, 식당, 분식, 미용실,
   빨래방, 복사집, 우체국, 은행 앞에 서면 E로 들어간다. 점이 건물 안이면 그 건물 벽 3m 안이면서 점 30m 안일 때.
   먹을 것은 K.bag 가방에 들어가고(새 품목 넷을 K.bag.ITEMS에 더한다), 식당은 바로 먹고 체력을 채운다.
   여는 시각은 게임 시각(K.clock.hour)을 따른다. 가격은 업종 평균을 참고한 예시값이며 실제 가게 가격이 아니다.
   이벤트 shopVisit {kind, name, first}, shopAction {kind, act}
   API KRPG.shops = {near(), open(shop), list(), state}  끄기 ?shops=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]shops=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.shops.v1";
  let S = { seen: {}, n: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // 종류: [아이콘, 이름, 들어가기 글, 여는 시각 [시, 시] (null 24시간), 파는 것(가방 품목) , 할 일]
  const KIND = {
    convenience: ["🏪", ["편의점", "Convenience store"], null, ["gimbap", "milk", "ramen", "choco"], []],
    supermarket: ["🛒", ["마트", "Supermarket"], [9, 23], ["gimbap", "milk", "ramen", "choco"], []],
    cafe: ["☕", ["카페", "Cafe"], [7, 22], ["coffee", "bread"], ["rest"]],
    bakery: ["🥐", ["빵집", "Bakery"], [7, 22], ["bread", "milk"], []],
    pharmacy: ["💊", ["약국", "Pharmacy"], [9, 21], ["bacchus", "bandage"], []],
    restaurant: ["🍚", ["식당", "Restaurant"], [10, 22], [], ["meal"]],
    fast_food: ["🍔", ["분식, 패스트푸드", "Fast food"], [8, 24], [], ["snack"]],
    hairdresser: ["💇", ["미용실", "Hair salon"], [10, 21], [], ["hair"]],
    laundry: ["🧺", ["빨래방", "Laundromat"], null, [], ["wash"]],
    copyshop: ["🖨️", ["복사집", "Copy shop"], [9, 21], [], ["print"]],
    post_office: ["📮", ["우체국", "Post office"], [9, 18], [], ["post"]],
    bank: ["🏦", ["은행 ATM", "Bank ATM"], null, [], ["atm"]]
  };
  const NEW_ITEMS = {
    gimbap: { ic: "🍙", n: ["삼각김밥", "Triangle gimbap"], price: 1500, hp: 25, d: ["체력 25 회복", "Heals 25 HP"] },
    bread: { ic: "🥐", n: ["소금빵", "Salt bread"], price: 3000, hp: 35, d: ["체력 35 회복", "Heals 35 HP"] },
    bacchus: { ic: "🧃", n: ["피로회복 드링크", "Energy tonic"], price: 1000, hp: 10, buff: 5, d: ["체력 10, 5분 동안 XP +10%", "10 HP, +10% XP for 5 min"] },
    bandage: { ic: "🩹", n: ["밴드와 소독약", "Bandage kit"], price: 2500, hp: 50, d: ["체력 50 회복", "Heals 50 HP"] }
  };
  // 할 일: [글, 값, 하는 일]
  const ACT = {
    rest: [["창가 자리에서 쉬기 (20분)", "Rest by the window (20 min)"], 0],
    meal: [["밥 먹기", "Have a meal"], 8000],
    snack: [["분식 한 접시", "A plate of street food"], 5500],
    hair: [["머리 다듬기", "Get a haircut"], 15000],
    wash: [["빨래 돌리기 (30분)", "Do laundry (30 min)"], 3000],
    print: [["과제 출력하기", "Print an assignment"], 500],
    post: [["친구에게 엽서 부치기", "Mail a postcard to a friend"], 400],
    atm: [["잔액과 내역 보기", "Check balance and history"], 0]
  };

  K.onBuilt(() => {
    const hour = () => (K.clock?.hour ?? new Date().getHours());
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const won = n => K.wallet?.won?.(n) || n + "";
    for (const [id, it] of Object.entries(NEW_ITEMS)) if (K.bag?.ITEMS && !K.bag.ITEMS[id]) K.bag.ITEMS[id] = it;
    const shops = [];
    for (const p of K.D?.poi || []) {
      const k = p.t === "food_court" ? "restaurant" : p.t, def = KIND[k]; if (!def || !p.c) continue;
      const B = K.buildingAt?.(p.c[0], p.c[1]) || null;
      shops.push({ id: `${k}@${p.c[0].toFixed(0)},${p.c[1].toFixed(0)}`, k, n: p.n || null, en: p.en || p.n || null, x: p.c[0], z: p.c[1], B });
    }
    const title = s => s.n ? L(s.n, s.en || s.n) : P(KIND[s.k][1]);
    const isOpen = s => { const h = KIND[s.k][2]; if (!h) return true; const x = hour(); return h[1] > 24 ? (x >= h[0] || x < h[1] - 24) : x >= h[0] && x < h[1]; };
    let near = null, acc = 0;
    function find() {
      const p = K.player?.pos; if (!p) return null;
      let best = null, bd = 1e9;
      for (const s of shops) {
        const d = Math.hypot(p.x - s.x, p.z - s.z); if (d > 32) continue;
        const ok = d < 7 || (s.B && d < 30 && K.distToBuilding(s.B, p.x, p.z) < 3);
        if (ok && d < bd) { bd = d; best = s; }
      }
      return best;
    }
    K.onFrame(dt => { if ((acc += dt) < .3) return; acc = 0; near = find(); });
    (K.interactors = K.interactors || []).push({
      priority: 0.8,
      prompt: () => (near && !dialog?.open ? `${KIND[near.k][0]} ${title(near)} ` + L("들어가기", "Go in") : null),
      interact: () => { if (!near || dialog?.open) return false; open(near); return true; }
    });

    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#shop .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#shop ul{list-style:none;padding:0;margin:6px 0}#shop li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;margin:0 0 5px;border-radius:9px;background:#f4ead5;color:#3b2f1e;font-size:14px}#shop li small{display:block;color:#7a6648}#shop .say{background:#eef3ea;color:#24331f;border-radius:10px;padding:9px 12px;margin:6px 0}";
    document.head.append(css);
    function shell(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shop"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("나가기", "Leave"), () => dialog.close()));
      dialog.replaceChildren(...parts, r); if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
    }
    function open(s, note) {
      if (!s) return false;
      const def = KIND[s.k];
      if (!note) {
        const first = !S.seen[s.id]; if (first) { S.seen[s.id] = 1; S.n++; save(); K.rpg?.addXP?.(5, L("새 가게", "New shop")); }
        K.emit("shopVisit", { kind: s.k, name: s.n, first });
      }
      const parts = [el("h2", null, `${def[0]} ${title(s)}`)];
      if (!isOpen(s)) {
        parts.push(el("p", "say", L(`문이 닫혀 있어요. 여는 시간 ${def[2][0]}시부터 ${def[2][1] % 24}시까지.`, `Closed. Open ${def[2][0]}:00 to ${def[2][1] % 24}:00.`)));
        shell(parts); return true;
      }
      parts.push(el("p", "sub", L(`지갑 ${won(K.wallet?.balance?.() ?? 0)}. 가격은 예시값이에요.`, `Wallet ${won(K.wallet?.balance?.() ?? 0)}. Prices are examples.`)));
      if (note) parts.push(el("p", "say", note));
      const ul = el("ul");
      for (const id of def[3]) {
        const it = K.bag?.ITEMS?.[id]; if (!it) continue;
        const li = el("li"), t = el("div"); t.append(document.createTextNode(`${it.ic} ${P(it.n)} ${won(it.price)}`), el("small", null, P(it.d)));
        const b = btn(L("사기", "Buy"), () => { if (K.bag.buy(id)) { K.emit("shopAction", { kind: s.k, act: "buy" }); open(s, L(`${jo(it.n[0], "을", "를")} 가방에 넣었어요.`, `${P(it.n)} is in your bag.`)); } });
        b.dataset.buy = id; li.append(t, b); ul.append(li);
      }
      for (const a of def[4]) {
        const A = ACT[a], li = el("li"), t = el("div"); t.append(document.createTextNode(P(A[0]) + (A[1] ? ` ${won(A[1])}` : "")));
        const b = btn(L("하기", "Do"), () => act(s, a)); b.dataset.act = a; li.append(t, b); ul.append(li);
      }
      parts.push(ul); shell(parts); return true;
    }
    const heal = n => { const c = K.combat; if (c?.applyHealth && c.hp > 0) c.applyHealth(Math.min(c.maxHp || 100, c.hp + n)); };
    function act(s, a) {
      const A = ACT[a], cost = A[1];
      if (cost && K.wallet && !K.wallet.spend(cost, P(A[0]))) { open(s, L("잔액이 모자라요. 캠퍼스 알바로 벌어 와요.", "Not enough money. Try a campus job.")); return false; }
      let msg = "";
      if (a === "rest") { K.clock?.advance?.(20); heal(20); K.rpg?.addXP?.(5, L("쉬기", "Rest")); msg = L("창밖을 보며 멍하니 20분. 체력 +20", "Twenty minutes of staring out the window. HP +20"); }
      else if (a === "meal") { heal(999); K.rpg?.addXP?.(15, L("밥", "Meal")); msg = L("든든하게 먹었어요. 체력이 가득 찼어요. +15 XP", "A hearty meal. HP full. +15 XP"); }
      else if (a === "snack") { heal(60); K.rpg?.addXP?.(10, L("분식", "Snack")); msg = L("떡볶이에 튀김 하나 찍어 먹었어요. 체력 +60", "Tteokbokki with a dipped fritter. HP +60"); }
      else if (a === "hair") { K.rpg?.addXP?.(20, L("머리", "Haircut")); msg = L("거울 속 내가 조금 낯설고 많이 산뜻해요. +20 XP", "A slightly unfamiliar, much fresher you in the mirror. +20 XP"); if (K.style?.open) setTimeout(() => K.style.open(), 900); }
      else if (a === "wash") { K.clock?.advance?.(30); K.rpg?.addXP?.(10, L("빨래", "Laundry")); msg = L("건조기 앞에서 30분. 옷에서 햇볕 냄새가 나요. +10 XP", "Thirty minutes by the dryer. Your clothes smell like sunshine. +10 XP"); }
      else if (a === "print") { K.rpg?.addXP?.(8, L("출력", "Print")); msg = L("마감 10분 전 출력 성공. 종이가 아직 따뜻해요. +8 XP", "Printed ten minutes before the deadline. Still warm. +8 XP"); }
      else if (a === "post") {
        const met = (K.specials?.list?.() || []).filter(n => n.met).map(n => n.id);
        if (met.length) { const id = met[Math.floor(Math.random() * met.length)], nm = K.specials?.info?.(id)?.name || id; K.bonds?.add?.(id, 5, "postcard"); K.rpg?.addXP?.(10, L("엽서", "Postcard")); msg = L(`${nm}에게 엽서를 부쳤어요. 우정 +5, +10 XP`, `You mailed a postcard to ${nm}. Friendship +5, +10 XP`); }
        else { K.rpg?.addXP?.(5, L("엽서", "Postcard")); msg = L("부모님께 엽서를 부쳤어요. +5 XP", "You mailed a postcard home. +5 XP"); }
      } else if (a === "atm") {
        const log = (K.wallet?.state?.log || []).slice(0, 4).map(e => `${e[2]} ${e[1] > 0 ? "+" : ""}${won(e[1])}`);
        msg = L(`잔액 ${won(K.wallet?.balance?.() ?? 0)}.`, `Balance ${won(K.wallet?.balance?.() ?? 0)}.`) + (log.length ? " " + log.join(", ") : "");
      }
      K.emit("shopAction", { kind: s.k, act: a });
      open(s, msg); return true;
    }
    (K.miniHooks = K.miniHooks || []).push((g, pos, k) => {
      if (!g || !pos) return;
      for (const s of shops) {
        if (s.k !== "convenience" && s.k !== "cafe") continue;
        const dx = (s.x - pos.x) * k, dz = (s.z - pos.z) * k; if (Math.abs(dx) > 200 || Math.abs(dz) > 200) continue;
        g.fillStyle = s.k === "cafe" ? "#a0703c" : "#3aa0d8"; g.fillRect(dx - 2, dz - 2, 4, 4);
      }
    });
    K.shops = { near: () => near, open, act, list: () => shops, KIND, get state() { return S; } };
  });
})();
