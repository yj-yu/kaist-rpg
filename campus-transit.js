/* campus-transit.js: 🚌 시내버스. 캠퍼스 정류장(campus.json poi bus_stop)에서 대전 시내 동네(content/daejeon/destinations.json)로 타고 나가고, 시내에서 다시 KAIST로 돌아온다.
   - 정류장 12m 안이면 탈 수 있다. 시내에서는 도착한 동네 정류장 80m 안에서 다른 동네나 KAIST로.
   - 요금은 지갑(campus-wallet.js)에서: 4km 미만 1,500원, 그 이상 급행 2,000원(게임 요금). 30분 안 갈아타기는 무료.
   - 타면 짧은 승차 화면(지나는 정류장, 게임 시간 흐름)이 뜨고, 그 사이 K.daejeon.prepare로 도착지 타일을 불러 내려 준다.
   - 동네 도장: 처음 내린 동네마다 +30 XP. 이벤트 "busRide" {from, to, first}.
   저장 localStorage "kaist.transit.v1" {seen:{}, rides, last:{t, at}}
   opt.mode: bus(기본), subway, bike(타슈, campus-tashu.js: 버스 도착 연출, 막차, 무료 환승 없음).
   막차 뒤(23:30~5:30) 버스는 못 타고 택시 안내, 이벤트 busMissed. API: KRPG.transit = {open, ride(id), stops(), places(), nearStop(), state, HOME}  끄기: ?transit=0 */
(function () {
  "use strict";
  if (/[?&]transit=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const KEY = "kaist.transit.v1";
  let S = { seen: {}, rides: 0, last: null };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, seen: s.seen || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const HOME = { id: "kaist", label: "KAIST 정문", en: "KAIST Main Gate", x: 168.7, z: 540.8 };
  const KO = { "yuseong-center": "유성 도심(유성온천역)", noeun: "노은(노은역)", "doryong-sinseong": "도룡, 신성(엑스포 과학공원 쪽)", "gwanpyeong-jeonmin": "관평, 전민", "dunsan-tanbang": "둔산, 탄방(시청 쪽)", "wolpyeong-galma": "월평, 갈마", "doan-gwanjeo": "도안, 관저", "daeheung-eunhaeng-seonhwa": "대흥, 은행동, 선화", "station-market": "대전역, 중앙시장", "yongjeon-gayang": "용전, 가양(복합터미널 쪽)", "daedeok-songchon": "대덕, 송촌", "junggu-south": "중구 남쪽" };
  let PLACES = null;
  const load = () => PLACES ? Promise.resolve(PLACES) : fetch("content/daejeon/destinations.json").then(r => r.json()).then(d => (PLACES = d.places.map(p => ({ id: p.id, label: KO[p.id] || p.label, en: p.en, x: p.x, z: p.z }))));

  K.onBuilt(function () {
    const STOPS = [], seenName = new Map();
    for (const p of K.D?.poi || []) if (p.t === "bus_stop" && p.c) {
      const near = STOPS.find(s => s.n === p.n && Math.hypot(s.x - p.c[0], s.z - p.c[1]) < 60);
      if (!near) STOPS.push({ n: p.n, en: p.en || p.n, x: p.c[0], z: p.c[1] });
      seenName.set(p.n, 1);
    }
    const [X0, Z0, X1, Z1] = K.bounds || [-1e9, -1e9, 1e9, 1e9];
    const onCampusMap = p => p.x > X0 && p.x < X1 && p.z > Z0 && p.z < Z1;
    const name = s => s ? L(s.label || s.n, s.en || s.label || s.n) : "";
    function nearStop() {
      const p = K.player?.pos; if (!p || K.vehicles?.active) return null;
      for (const s of STOPS) if (Math.hypot(s.x - p.x, s.z - p.z) < 12) return { ...s, label: s.n, home: true };
      if (!onCampusMap(p) && PLACES) for (const q of PLACES) if (Math.hypot(q.x - p.x, q.z - p.z) < 80) return q;
      return null;
    }
    const closestStop = () => { const p = K.player.pos; return STOPS.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; };
    const fare = d => Math.round((d < 4000 ? 1500 : 2000) * (1 - (K.bag?.bonus?.("fare") || 0)) / 100) * 100;
    const minutes = d => Math.round(d / 300) + 5;
    const transfer = () => S.last && Date.now() - S.last.t < 30 * 60 * 1000;

    let dialog = null, riding = false;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#transit .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#transit .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#transit ul{list-style:none;padding:0;margin:6px 0}#transit li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 11px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px}#transit li small{color:#9fb3c8;display:block}"
      + "#bus-ride{position:fixed;inset:0;z-index:60;background:linear-gradient(#0d1b2a,#1b263b);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:inherit;text-align:center;padding:20px}#bus-ride .bus{font-size:56px;animation:busbob .5s ease-in-out infinite alternate}@keyframes busbob{to{transform:translateY(-6px)}}#bus-ride .line{width:min(520px,90vw);height:8px;border-radius:4px;background:#33415c;overflow:hidden}#bus-ride .line i{display:block;height:100%;width:0;background:#f6c453;transition:width .3s}#bus-ride .stop{font-size:18px;font-weight:700;min-height:26px}#bus-ride small{color:#9fb3c8}";
    document.head.append(css);

    async function open(msg) {
      await load().catch(() => null);
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "transit"; dialog.setAttribute("aria-labelledby", "transit-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const h = el("h2", null, "🚌 " + L("시내버스", "City Bus")); h.id = "transit-title";
      const st = nearStop(), W = K.wallet, parts = [h];
      parts.push(el("p", "sub", L(`지갑 ${W ? W.won(W.balance()) : "-"}. 가 본 동네 ${Object.keys(S.seen).length}/${(PLACES || []).length}. ${transfer() ? "지금 타면 갈아타기 무료." : ""}`, `Wallet ${W ? W.won(W.balance()) : "-"}. Neighborhoods visited ${Object.keys(S.seen).length}/${(PLACES || []).length}. ${transfer() ? "Free transfer now." : ""}`)));
      { const hh = K.clock?.hour; if (hh != null && (hh >= 23.5 || hh < 5.5)) parts.push(el("p", "say", "🌙 " + L("시내버스는 막차가 끊겼어요(5:30~23:30 운행). 택시나 도시철도를 타요.", "City buses have stopped (run 5:30 to 23:30). Take a taxi or the metro."))); }
      if (msg) parts.push(el("p", "say", msg));
      if (!st) {
        const c = closestStop();
        parts.push(el("p", "say", L("정류장 앞에서 탈 수 있어요. 시내에서는 내린 정류장 근처에서 다시 타요.", "Board at a bus stop. In the city, board again near where you got off.")));
        if (c && onCampusMap(K.player.pos)) { const r = el("div", "row"); r.append(btn("📍 " + L(`가까운 정류장: ${c.n}`, `Nearest stop: ${/[가-힣]/.test(c.en || "") ? Math.round(Math.hypot(c.x - K.player.pos.x, c.z - K.player.pos.z)) + " m" : c.en}`), () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: c.x, z: c.z, name: c.n, en: c.en }); })); parts.push(r); }
      } else {
        parts.push(el("p", "say", "🚏 " + L(`${name(st)} 정류장. 어디로 갈까요?`, `${name(st)} stop. Where to?`)));
        const ul = el("ul"), p = K.player.pos, list = [...(st.home ? [] : [HOME]), ...(PLACES || []).filter(q => q.id !== st.id)];
        list.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
        for (const q of list) {
          const d = Math.hypot(q.x - p.x, q.z - p.z), li = el("li"), info = el("span");
          info.append(document.createTextNode(`${q.id === "kaist" ? "🏫" : S.seen[q.id] ? ["✅", "✅", "😊", "🏠"][K.hoods?.level?.(q.id) || 0] : "🆕"} ${name(q)}`), el("small", null, L(`${(d / 1000).toFixed(1)}km, 약 ${minutes(d)}분, ${transfer() ? "무료 환승" : fare(d).toLocaleString() + "원"}`, `${(d / 1000).toFixed(1)}km, ~${minutes(d)} min, ${transfer() ? "free transfer" : "₩" + fare(d).toLocaleString()}`)));
          const b = btn(L("타기", "Ride"), () => ride(q.id)); b.dataset.to = q.id;
          li.append(info, b); ul.append(li);
        }
        parts.push(ul);
      }
      for (const f of K.transitHooks || []) { try { f(parts, st, { el, btn, close: () => dialog.close() }); } catch (e) { console.error(e); } }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); dialog.scrollTop = 0; if (!dialog.open) dialog.showModal();
    }

    // 내릴 자리: 막히지 않은 곳을 나선으로 찾는다
    function landing(x0, z0) {
      const blocked = K.player.blocked || (() => false);
      if (!blocked(x0, z0)) return [x0, z0];
      for (let r = 2; r <= 120; r += 2) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = x0 + r * Math.cos(a), z = z0 + r * Math.sin(a); if (!blocked(x, z)) return [x, z]; }
      return null;
    }
    async function ride(id, opt = {}) {
      if (riding) return { ok: false, why: "busy" };
      await load().catch(() => null);
      // A second request can pass the first guard while the destination list is loading.
      if (riding) return { ok: false, why: "busy" };
      const mode = opt.mode === "subway" || opt.mode === "bike" ? opt.mode : "bus", isSub = mode === "subway", isBike = mode === "bike", IC = isSub ? "🚇" : isBike ? "🚲" : "🚌";
      // 시내버스는 게임 시각 5:30~23:30만 다닌다(도시철도는 자체 시각표). 끊기면 택시를 권한다.
      const hh = K.clock?.hour;
      if (mode === "bus" && hh != null && (hh >= 23.5 || hh < 5.5) && !/[?&]busnight\b/.test(location.search)) {
        K.toast?.("🌙 " + L("막차가 끊겼어요. 첫차는 5시 30분이에요." + (K.taxi ? " 🚕 택시는 지금도 다녀요." : ""), "The last bus has gone. First bus at 5:30." + (K.taxi ? " 🚕 Taxis still run." : "")), true);
        if (K.taxi) setTimeout(() => K.taxi.open(), 300);
        K.emit("busMissed", { id });
        return { ok: false, why: "night" };
      }
      const st = opt.from || nearStop(); if (!st) { open(L("정류장에서만 탈 수 있어요.", "You can only board at a stop.")); return { ok: false, why: "stop" }; }
      const to = id === "kaist" ? HOME : (PLACES || []).find(q => q.id === id); if (!to) return { ok: false, why: "dest" };
      const p = K.player.pos, d = Math.hypot(to.x - p.x, to.z - p.z), cost = transfer() && !isBike ? 0 : (opt.fare ?? fare(d)), mins = opt.minutes ?? minutes(d);
      if (cost && K.wallet && !K.wallet.spend(cost, L(`${isSub ? "지하철" : isBike ? "타슈" : "버스"}: ${name(to)}`, `${isSub ? "Metro" : isBike ? "Tashu bike" : "Bus"}: ${name(to)}`))) { open(L(`잔액이 모자라요(${K.wallet.won(cost)}). 캠퍼스 알바로 벌 수 있어요.`, `Not enough money (${K.wallet.won(cost)}). Earn some with campus jobs.`)); return { ok: false, why: "money" }; }
      riding = true; dialog?.open && dialog.close();
      if (mode === "bus" && !/[?&]busfast\b/.test(location.search)) { K.player.clearInput?.(); try { await K.busArrive?.arrive?.(p); } catch (e) {} }
      const ov = el("div"); ov.id = "bus-ride";
      const bar = el("i"), line = el("div", "line"), stop = el("div", "stop"), sub = el("small", null, L(`${name(st)} → ${name(to)}, 약 ${mins}분`, `${name(st)} → ${name(to)}, ~${mins} min`));
      line.append(bar); ov.append(el("div", "bus", IC), el("div", null, isSub ? L("지하철이 달리는 중", "On the metro") : isBike ? L("타슈로 달리는 중", "Riding a Tashu bike") : L("버스가 달리는 중", "On the bus")), line, stop, sub); document.body.append(ov);
      const passing = opt.passing || (PLACES || []).filter(q => q.id !== to.id).map(q => ({ q, t: ((q.x - p.x) * (to.x - p.x) + (q.z - p.z) * (to.z - p.z)) / (d * d) })).filter(o => o.t > 0.1 && o.t < 0.9).sort((a, b) => a.t - b.t).map(o => o.q);
      const fast = /[?&]busfast\b/.test(location.search), t0 = performance.now(), MIN = fast ? 200 : 2600;
      let prog = 0; const tick = setInterval(() => { prog = Math.min(0.95, (performance.now() - t0) / MIN); bar.style.width = (prog * 100) + "%"; const k = Math.floor(prog * (passing.length + 1)); stop.textContent = k < passing.length ? L(`이번 정류장: ${name(passing[k])}`, `Now passing: ${name(passing[k])}`) : L(`다음 정류장: ${name(to)}`, `Next stop: ${name(to)}`); }, 100);
      let ok = true;
      try {
        if (to.id !== "kaist" && K.daejeon?.prepare) ok = await Promise.race([K.daejeon.prepare(to.x, to.z), new Promise(r => setTimeout(() => r(false), 25000))]);
        while (performance.now() - t0 < MIN) await new Promise(r => setTimeout(r, 100));
        const spot = ok ? landing(to.x, to.z) : null;
        if (!spot) throw Error("no landing");
        K.player.clearInput?.();
        K.player.pos.set(spot[0], K.walkHeightAt ? K.walkHeightAt(spot[0], spot[1]) : K.hAt(spot[0], spot[1]), spot[1]);
        K.player.speed = 0;
        K.clock?.advance?.(mins);
        if (mode === "bus") try { K.busArrive?.depart?.({ x: spot[0], z: spot[1] }); } catch (e) {}
      } catch (e) {
        ok = false;
        if (cost) K.wallet?.earn(cost, L("버스 요금 환불", "Bus fare refund"));
      }
      clearInterval(tick); ov.remove(); riding = false;
      if (!ok) { K.toast?.("🚌 " + L("길이 막혀 버스가 못 갔어요. 요금은 돌려받았어요.", "The bus couldn't get through. Fare refunded."), true); return { ok: false, why: "load" }; }
      S.rides++; if (!isBike) S.last = { t: Date.now(), at: to.id };
      const first = to.id !== "kaist" && !S.seen[to.id]; if (first) S.seen[to.id] = Date.now(); save();
      if (first) K.rpg?.addXP?.(30, L("새 동네", "New neighborhood"));
      K.emit("busRide", { from: st.id || st.n, to: to.id, first, mode });
      K.toast?.((isSub ? "🚇 " : isBike ? "🚲 " : "🚏 ") + L(`${name(to)}에 내렸어요.${first ? " 처음 와 본 동네! +30 XP" : ""}`, `Got off at ${name(to)}.${first ? " A new neighborhood! +30 XP" : ""}`), true);
      return { ok: true, first, cost };
    }

    // 정류장 근처에서 E
    (K.interactors = K.interactors || []).push({
      priority: 0.2,
      prompt: () => nearStop() ? "🚌 " + L("버스 타기", "Take the bus") : null,
      interact: () => { if (!nearStop()) return false; open(); return true; }
    });
    if (K.addButton) K.addButton("transit", "🚌", L("버스", "Bus"), () => open());
    try { K.dock?.assign?.("transit", "play"); } catch (e) {}
    // 미니맵: 캠퍼스 정류장
    (K.miniHooks = K.miniHooks || []).push((g, pos, k) => {
      try { g.fillStyle = "#f6c453"; for (const s of STOPS) { const x = (s.x - pos.x) * k, z = (s.z - pos.z) * k; if (Math.abs(x) < 200 && Math.abs(z) < 200) g.fillRect(x - 2, z - 2, 4, 4); } } catch (e) {}
    });
    // 자료를 받기 전에도 동네 이름을 보여 줄 때(목표판 등). 영어는 받기 전엔 id를 다듬어 쓴다.
    const nameOf = id => { const q = id === "kaist" ? HOME : (PLACES || []).find(p => p.id === id); if (q) return name(q); return L(KO[id] || id, String(id).split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ")); };
    K.transit = { open, ride, nearStop, nameOf, stops: () => STOPS, places: () => PLACES, load, HOME, get riding() { return riding; }, get state() { return S; } };
  });
})();
