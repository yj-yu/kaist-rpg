/* campus-markets.js: 🏮 장날과 야시장 (koreaworld-rpg market-core, night-market을 KRPG로 다시 씀)
   - 유성 장날: 유성 시장은 4와 9로 끝나는 날 서는 오일장이다(4, 9, 14, 19, 24, 29일). 게임 달력(K.clock.calendar)으로 그날 8~18시에
     유성 도심 하차 지점 둘레에 천막이 서고, E로 장을 본다.
   - 원도심 야시장: 게임 속 행사로 금, 토요일 18~23시 대흥, 은행 하차 지점 둘레에 선다(실제 행사 일정과 무관).
   흥정: 매력(K.skills cha) 단계로 깎을 확률이 오르고, 실패해도 덤을 받을 때가 있다. 산 것은 가방(K.bag)에 들어간다.
   천막은 장이 선 곳 300m 안에서만 만든다(InstancedMesh 3개).
   이벤트 marketBuy {market, item, haggle}  API KRPG.markets = {open(id), isOn(id), active(), buy(id, item, haggle), state}  끄기 ?markets=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]markets=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.markets.v1";
  let S = { buys: 0, saved: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const ITEMS = {
    hotteok: { ic: "🥞", n: ["씨앗 호떡", "Seed hotteok"], price: 2000, hp: 30, d: ["체력 30 회복", "Heals 30 HP"] },
    sundae: { ic: "🌭", n: ["시장 순대 한 접시", "Market sundae plate"], price: 5000, hp: 60, d: ["체력 60 회복", "Heals 60 HP"] },
    bbeong: { ic: "🍘", n: ["뻥튀기 한 봉", "Puffed rice bag"], price: 3000, hp: 15, buff: 10, d: ["체력 15, 10분 동안 XP +10%", "15 HP, +10% XP for 10 min"] },
    fruit: { ic: "🍐", n: ["제철 과일 한 봉지", "Bag of seasonal fruit"], price: 5000, hp: 40, d: ["체력 40 회복", "Heals 40 HP"] },
    skewer: { ic: "🍢", n: ["야시장 꼬치", "Night market skewer"], price: 4000, hp: 35, d: ["체력 35 회복", "Heals 35 HP"] },
    churro: { ic: "🥖", n: ["설탕 츄러스", "Sugar churro"], price: 3000, hp: 20, buff: 5, d: ["체력 20, 5분 동안 XP +10%", "20 HP, +10% XP for 5 min"] },
    lemonade: { ic: "🍋", n: ["수제 레모네이드", "Homemade lemonade"], price: 4000, hp: 15, buff: 10, d: ["체력 15, 10분 동안 XP +10%", "15 HP, +10% XP for 10 min"] }
  };
  const MARKETS = [
    { id: "yuseong5", place: "yuseong-center", ic: "🧺", n: ["유성 장날", "Yuseong Market Day"], items: ["hotteok", "sundae", "bbeong", "fruit"], on: c => c.date % 5 === 4, hours: [8, 18],
      when: ["4, 9로 끝나는 날 8~18시", "Days ending in 4 or 9, 8:00 to 18:00"], hi: ["\"골라 골라! 오늘 장날이야!\"", "\"Take your pick! It's market day!\""] },
    { id: "night", place: "daeheung-eunhaeng-seonhwa", ic: "🏮", n: ["원도심 야시장", "Old Town Night Market"], items: ["skewer", "churro", "lemonade", "hotteok"], on: c => c.weekday === 5 || c.weekday === 6, hours: [18, 23],
      when: ["게임 속 금, 토요일 18~23시", "In-game Fri and Sat, 18:00 to 23:00"], hi: ["초롱 불빛 아래 줄이 길다. 꼬치 굽는 냄새가 골목을 채운다.", "Long lines under lantern light. The smell of grilled skewers fills the alley."] }
  ];

  K.onBuilt(() => {
    for (const [id, it] of Object.entries(ITEMS)) if (K.bag?.ITEMS && !K.bag.ITEMS[id]) K.bag.ITEMS[id] = it;
    const T = K.T || window.THREE;
    const won = n => K.wallet?.won?.(n) || n + "";
    const cal = () => K.clock?.calendar || { date: new Date().getDate(), weekday: new Date().getDay() };
    const hour = () => K.clock?.hour ?? new Date().getHours();
    const byId = id => MARKETS.find(m => m.id === id);
    const place = m => (K.transit?.places?.() || []).find(p => p.id === m.place);
    const isOn = id => { const m = byId(id); if (!m) return false; const h = hour(); return m.on(cal()) && h >= m.hours[0] && h < m.hours[1]; };
    const active = () => MARKETS.filter(m => isOn(m.id));
    // 천막
    let tents = null, tentAt = null;
    function build(m, p) {
      drop();
      const n = 10, canopy = new T.InstancedMesh(new T.ConeGeometry(1.9, .9, 4).rotateY(Math.PI / 4), new T.MeshLambertMaterial({ color: "#ffffff" }), n);
      const pole = new T.InstancedMesh(new T.CylinderGeometry(.05, .05, 2.3, 5), new T.MeshLambertMaterial({ color: "#d8d8d8" }), n * 2);
      const table = new T.InstancedMesh(new T.BoxGeometry(2.2, .8, 1), new T.MeshLambertMaterial({ color: "#8a6a48" }), n);
      const C = m.id === "night" ? ["#c8402d", "#e2b13c", "#a03a6a"] : ["#2f7d4f", "#1f5f99", "#e2b13c", "#c8402d"];
      const mx = new T.Matrix4(), col = new T.Color(), used = [];
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), [x, z] = free(p.x + side * 9, p.z - 16 + k * 7, used), y = (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt(x, z)) || 0;
        used.push([x, z]);
        mx.makeTranslation(x, y + 2.6, z); canopy.setMatrixAt(i, mx); canopy.setColorAt(i, col.set(C[i % C.length]));
        mx.makeTranslation(x, y + .4, z); table.setMatrixAt(i, mx);
        mx.makeTranslation(x - 1.1, y + 1.15, z - .45); pole.setMatrixAt(i * 2, mx); mx.makeTranslation(x + 1.1, y + 1.15, z + .45); pole.setMatrixAt(i * 2 + 1, mx);
      }
      canopy.name = "market-tents"; table.name = "market-tables"; pole.name = "market-poles"; K.scene.add(canopy, table, pole); tents = [canopy, table, pole]; tentAt = m.id;
    }
    // 찻길과 건물을 피해 둘레 30m 안 빈자리
    const CAR = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service)/;
    function free(x0, z0, used) {
      for (let r = 0; r <= 30; r += 2.5) for (let k = 0; k < (r ? 12 : 1); k++) {
        const a = k / 12 * Math.PI * 2, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, rd = K.roadAt?.(x, z);
        if (rd && CAR.test(rd.type || "")) continue;
        if (K.buildingAt?.(x, z)) continue;
        if (used.some(u => (u[0] - x) ** 2 + (u[1] - z) ** 2 < 16)) continue;
        return [x, z];
      }
      return [x0, z0];
    }
    function drop() { if (!tents) return; for (const t of tents) { K.scene.remove(t); t.geometry.dispose(); t.material.dispose(); } tents = null; tentAt = null; }
    let near = null, acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 700) return; acc = now;
      const p = K.player?.pos; if (!p || !T) return;
      let hit = null, show = null;
      for (const m of active()) { const q = place(m); if (!q) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 300) show = { m, q }; if (d < 40) hit = m; }
      if (show && tentAt !== show.m.id) build(show.m, show.q); else if (!show && tents) drop();
      near = hit;
    });
    (K.interactors = K.interactors || []).push({
      priority: 0.45,
      prompt: () => (near && !document.querySelector("dialog[open]") ? `${near.ic} ` + L(`${near.n[0]} 구경하기`, `Browse the ${near.n[1]}`) : null),
      interact: () => { if (!near) return false; open(near.id); return true; }
    });
    function buy(id, item, haggle) {
      const m = byId(id), it = ITEMS[item]; if (!m || !it || !isOn(id)) return null;
      let price = it.price, extra = false, ok = false;
      if (haggle) {
        const lv = K.skills?.statLv?.("cha") || 0, chance = Math.min(.9, .35 + lv * .12);
        ok = typeof haggle === "string" ? haggle === "win" : Math.random() < chance;
        if (ok) price = Math.round(price * (.7 + Math.random() * .15) / 100) * 100; else extra = Math.random() < .5;
      }
      if (K.wallet && !K.wallet.spend(price, P(it.n))) { K.toast?.(`${m.ic} ` + L("잔액이 모자라요.", "Not enough money."), true); return null; }
      K.bag?.add?.(item, extra ? 2 : 1);
      S.buys++; S.saved += it.price - price; save();
      K.life?.add?.("fun", 5); K.life?.add?.("social", 4);
      K.emit("marketBuy", { market: id, item, haggle: !!haggle, ok });
      const msg = !haggle ? "" : ok ? L(` "에이, 학생이니까 ${won(price)}만 줘." `, ` "Oh fine, for a student, just ${won(price)}." `) : extra ? L(" \"깎아 줄 순 없고 하나 더 넣었어.\" ", " \"Can't go lower, but here's one extra.\" ") : L(" \"이게 원래 남는 게 없는 가격이야.\" ", " \"There's no margin at this price already.\" ");
      K.toast?.(`${it.ic} ${P(it.n)}${msg}${won(price)}`, true);
      return { price, ok, extra };
    }
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#market .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#market .say{background:#f4ead5;color:#3b2f1e;border-radius:10px;padding:9px 12px;margin:6px 0}#market ul{list-style:none;padding:0;margin:6px 0}#market li{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:8px 10px;margin:0 0 5px;border-radius:9px;background:#fbefdc;color:#3b2f1e;font-size:14px}#market li small{display:block;color:#7a6648}#market li span{display:flex;gap:4px}";
    document.head.append(css);
    function open(id) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "market"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [];
      const list = id ? [byId(id)].filter(Boolean) : MARKETS;
      for (const m of list) {
        const on = isOn(m.id), q = place(m);
        parts.push(el("h2", null, `${m.ic} ${P(m.n)}`), el("p", "sub", P(m.when) + (on ? L(", 지금 열려 있어요", ", open now") : L(", 지금은 닫혀 있어요", ", closed now"))));
        if (on && near === m) {
          parts.push(el("p", "say", P(m.hi)));
          const ul = el("ul");
          for (const k of m.items) {
            const it = ITEMS[k], li = el("li"), t = el("div"), bs = el("span");
            t.append(document.createTextNode(`${it.ic} ${P(it.n)} ${won(it.price)}`), el("small", null, P(it.d)));
            const a = el("button", null, L("사기", "Buy")); a.type = "button"; a.dataset.buy = k; a.onclick = () => { buy(m.id, k, false); };
            const b = el("button", null, L("깎아 주세요", "Haggle")); b.type = "button"; b.dataset.haggle = k; b.onclick = () => { buy(m.id, k, true); };
            bs.append(a, b); li.append(t, bs); ul.append(li);
          }
          parts.push(ul, el("p", "sub", L(`흥정 성공 확률은 💬 매력 단계에 따라 올라요. 지금까지 ${S.buys}번 사고 ${won(S.saved)} 아꼈어요.`, `Haggling odds rise with 💬 Charm. ${S.buys} buys, ${won(S.saved)} saved so far.`)));
        } else if (q) {
          const g = el("button", null, L("가는 길", "Directions")); g.type = "button"; g.onclick = () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: q.x, z: q.z, name: m.n[0], en: m.n[1] }); };
          parts.push(g);
        }
      }
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    // 오늘 장이 서면 목표판에 알림
    (K.goalHooks = K.goalHooks || []).push(() => {
      const m = MARKETS.find(m => m.on(cal()) && hour() < m.hours[1]); if (!m) return null; const q = place(m);
      return { ic: m.ic, color: "#c8402d", t: L(`오늘 ${m.n[0]}`, `${m.n[1]} today`), m: isOn(m.id) ? L("지금 열려 있어요", "Open now") : L(`${m.hours[0]}시에 열려요`, `Opens at ${m.hours[0]}:00`), ...(q ? { x: q.x, z: q.z, place: L(q.label, q.en) } : {}) };
    });
    K.markets = { open, isOn, active, buy, near: () => near, MARKETS, get state() { return S; } };
  });
})();
