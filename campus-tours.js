/* campus-tours.js: 🎫 대전 시티 투어와 🍲 맛 지도 (koreaworld-rpg tour-core, food-data를 KRPG로 다시 씀)
   맛 지도: 버스가 서는 동네마다 그 동네에서 맛볼 음식 하나. 하차 지점 150m 안에서 E로 사 먹으면 맛 도장, 배부름이 찬다.
   음식은 그 동네 분위기에 맞춘 지어낸 메뉴이고, 가격은 예시값이다(특정 가게 아님).
   시티 투어: 동네, 전망 명소, 맛 도장을 3~4곳 묶은 코스 다섯. 고르면 다음 정류장을 길 안내에 띄우고, 정류장 150m 안에 들면 도착(순서 무관).
   다 돌면 완주 보상. 한 번에 한 코스.
   저장 localStorage "kaist.tours.v1" {food:{id:n}, tour:{id, got:[]}|null, done:{id:n}}
   이벤트 foodStamp {id, first}, tourStop {id, stop}, tourDone {id}
   API KRPG.tours = {open(), start(id), eat(place), cur(), FOOD, TOURS, state}  끄기 ?tours=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]tours=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.tours.v1";
  let S = { food: {}, tour: null, done: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, food: s.food || {}, done: s.done || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const FOOD = {
    "yuseong-center": ["♨️", ["온천 달걀과 식혜", "Hot-spring eggs and sikhye"], 4000],
    noeun: ["🍑", ["시장 과일 컵", "Market fruit cup"], 3500],
    "doryong-sinseong": ["🥪", ["연구단지 샌드위치", "Research park sandwich"], 5500],
    "gwanpyeong-jeonmin": ["🍲", ["공단 백반", "Factory-town set meal"], 8000],
    "dunsan-tanbang": ["🍜", ["학원가 컵밥", "Cram-street cup rice"], 4500],
    "wolpyeong-galma": ["🍜", ["칼국수 한 그릇", "Bowl of kalguksu"], 8000],
    "doan-gwanjeo": ["🧋", ["호숫가 버블티", "Lakeside bubble tea"], 5000],
    "daeheung-eunhaeng-seonhwa": ["🥐", ["원도심 튀김소보로", "Old-town fried soboro bun"], 2500],
    "station-market": ["🍡", ["시장 떡과 어묵", "Market rice cakes and fish cake"], 5000],
    "yongjeon-gayang": ["🍙", ["터미널 김밥", "Terminal gimbap"], 4000],
    "daedeok-songchon": ["🍵", ["한옥 찻집 대추차", "Jujube tea at a hanok cafe"], 6000],
    "junggu-south": ["🥟", ["등산로 입구 손만두", "Trailhead dumplings"], 6000]
  };
  // 코스: 정류장은 동네 id, "view:전망 id"
  const TOURS = [
    ["science", "🔬", ["과학 도시 투어", "Science City Tour"], ["doryong-sinseong", "view:hanbit", "view:expobridge", "view:useongi"]],
    ["oldtown", "🚂", ["원도심 투어", "Old Downtown Tour"], ["station-market", "daeheung-eunhaeng-seonhwa", "view:bomunsan"]],
    ["river", "🦢", ["강과 호수 투어", "River and Lake Tour"], ["wolpyeong-galma", "view:dosolsan", "doan-gwanjeo"]],
    ["east", "🏯", ["동쪽 마을 투어", "East Side Tour"], ["daedeok-songchon", "yongjeon-gayang", "view:gyejoksan"]],
    ["foodie", "🍲", ["맛 도장 투어", "Food Stamp Tour"], ["yuseong-center", "noeun", "wolpyeong-galma", "station-market"]]
  ];

  K.onBuilt(() => {
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
    const won = n => K.wallet?.won?.(n) || n + "";
    const places = () => K.transit?.places?.() || [];
    function spot(stop) {
      if (stop.startsWith("view:")) { const v = (K.views?.list?.() || []).find(v => v.id === stop.slice(5)); if (!v) return null; const t = K.views.top?.(v) || v; return { x: t.x, z: t.z, n: v.n, en: v.en }; }
      const p = places().find(p => p.id === stop); return p ? { x: p.x, z: p.z, n: p.label, en: p.en } : null;
    }
    const tourOf = id => TOURS.find(t => t[0] === id);
    function start(id) {
      const t = tourOf(id); if (!t || S.tour) return false;
      S.tour = { id, got: [] }; save(); guideNext();
      K.toast?.(`${t[1]} ` + L(`${P(t[2])} 시작! 정류장 ${t[3].length}곳을 돌아요. 🚌 버스, 🚕 택시로 다녀요.`, `${P(t[2])} started! Visit ${t[3].length} stops by 🚌 bus or 🚕 taxi.`), true);
      K.refreshGoals?.(); return true;
    }
    function nextStop() {
      const t = S.tour && tourOf(S.tour.id); if (!t) return null;
      const p = K.player?.pos, left = t[3].filter(s => !S.tour.got.includes(s)).map(s => ({ s, at: spot(s) })).filter(o => o.at);
      if (!left.length) return null;
      return p ? left.sort((a, b) => Math.hypot(a.at.x - p.x, a.at.z - p.z) - Math.hypot(b.at.x - p.x, b.at.z - p.z))[0] : left[0];
    }
    function guideNext() { const n = nextStop(); if (n) K.gwanakUI?.guideToStop?.({ x: n.at.x, z: n.at.z, name: n.at.n, en: n.at.en }); }
    function arrive(stop) {
      const t = S.tour && tourOf(S.tour.id); if (!t || S.tour.got.includes(stop) || !t[3].includes(stop)) return false;
      S.tour.got.push(stop); save();
      K.emit("tourStop", { id: t[0], stop });
      if (S.tour.got.length >= t[3].length) {
        S.done[t[0]] = (S.done[t[0]] || 0) + 1; const first = S.done[t[0]] === 1; S.tour = null; save();
        K.rpg?.addXP?.(first ? 150 : 40, L("시티 투어", "City tour"));
        K.life?.note?.("🎫", `${P(t[2])}를 완주했다.`, `Finished the ${t[2][1]}.`);
        K.emit("tourDone", { id: t[0], first });
        K.toast?.(`${t[1]} ` + L(`${P(t[2])} 완주! +${first ? 150 : 40} XP`, `${P(t[2])} complete! +${first ? 150 : 40} XP`), true);
      } else {
        K.rpg?.addXP?.(15, L("투어 정류장", "Tour stop"));
        K.toast?.(`${t[1]} ` + L(`투어 정류장 ${S.tour.got.length}/${t[3].length}. +15 XP`, `Tour stop ${S.tour.got.length}/${t[3].length}. +15 XP`));
        guideNext();
      }
      K.refreshGoals?.(); return true;
    }
    function eat(id) {
      const f = FOOD[id]; if (!f) return false;
      if (K.wallet && !K.wallet.spend(f[2], P(f[1]))) { K.toast?.("🍲 " + L("잔액이 모자라요.", "Not enough money."), true); return false; }
      const first = !S.food[id]; S.food[id] = (S.food[id] || 0) + 1; save();
      K.life?.add?.("hunger", 50); K.life?.add?.("fun", 10);
      if (first) { K.rpg?.addXP?.(30, L("맛 도장", "Food stamp")); K.life?.note?.(f[0], `${jo(f[1][0], "을", "를")} 먹어 봤다.`, `Tried ${f[1][1]}.`); }
      K.emit("foodStamp", { id, first });
      K.toast?.(`${f[0]} ` + L(`${f[1][0]} 냠냠.${first ? " 맛 도장! +30 XP" : ""}`, `${f[1][1]}, yum.${first ? " Food stamp! +30 XP" : ""}`), true);
      return true;
    }
    // 가까운 동네와 투어 도착
    let nearPlace = null, acc = 0;
    K.onFrame(() => {
      const now = performance.now(); if (now - acc < 400) return; acc = now;
      const p = K.player?.pos; if (!p) return;
      nearPlace = places().find(q => Math.hypot(q.x - p.x, q.z - p.z) < 150) || null;
      const t = S.tour && tourOf(S.tour.id);
      if (t) for (const s of t[3]) { if (S.tour?.got.includes(s)) continue; const at = spot(s); if (at && Math.hypot(at.x - p.x, at.z - p.z) < 150) { arrive(s); break; } }
    });
    (K.interactors = K.interactors || []).push({
      priority: 0.4,
      prompt: () => { if (!nearPlace || !FOOD[nearPlace.id] || document.querySelector("dialog[open]")) return null; const f = FOOD[nearPlace.id]; return `${f[0]} ` + L(`${f[1][0]} 사 먹기 (${won(f[2])})`, `Buy ${f[1][1]} (${won(f[2])})`); },
      interact: () => (nearPlace && FOOD[nearPlace.id] ? eat(nearPlace.id) : false)
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const t = S.tour && tourOf(S.tour.id); if (!t) return null; const n = nextStop();
      return { ic: t[1], color: "#c06a2b", t: L(`${P(t[2])} ${S.tour.got.length}/${t[3].length}`, `${P(t[2])} ${S.tour.got.length}/${t[3].length}`), m: n ? L(`다음: ${n.at.n}`, `Next: ${n.at.en}`) : "", ...(n ? { x: n.at.x, z: n.at.z, place: L(n.at.n, n.at.en) } : {}) };
    });
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const css = document.createElement("style");
    css.textContent = "#tours .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#tours ul{list-style:none;padding:0;margin:6px 0}#tours li{padding:7px 10px;margin:0 0 5px;border-radius:9px;background:#f4ead5;color:#3b2f1e;font-size:14px}#tours li small{display:block;color:#7a6648}#tours li button{margin-top:4px}#tours .food{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;font-size:13px}";
    document.head.append(css);
    async function open() {
      await K.transit?.load?.().catch(() => null);
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tours"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const parts = [el("h2", null, "🎫 " + L("대전 시티 투어", "Daejeon City Tours")), el("p", "sub", L("코스를 고르면 정류장을 길 안내로 띄워 줘요. 순서는 상관없어요.", "Pick a course and the next stop is guided. Any order works."))];
      const ul = el("ul");
      for (const t of TOURS) {
        const li = el("li"), on = S.tour?.id === t[0];
        li.append(document.createTextNode(`${t[1]} ${P(t[2])}${S.done[t[0]] ? " ✅" : ""}`), el("small", null, t[3].map(s => { const a = spot(s); return (on && S.tour.got.includes(s) ? "✔ " : "") + (a ? L(a.n, a.en) : s); }).join(" → ")));
        if (!S.tour) { const b = el("button", null, L("이 코스로", "Take this tour")); b.type = "button"; b.dataset.tour = t[0]; b.onclick = () => { start(t[0]); dialog.close(); }; li.append(b); }
        else if (on) { const b = el("button", null, L("그만두기", "Quit")); b.type = "button"; b.onclick = () => { S.tour = null; save(); K.refreshGoals?.(); open(); }; li.append(b); }
        ul.append(li);
      }
      parts.push(ul, el("h3", null, "🍲 " + L(`맛 지도 ${Object.keys(S.food).length}/${Object.keys(FOOD).length}`, `Food map ${Object.keys(S.food).length}/${Object.keys(FOOD).length}`)));
      const fd = el("div", "food");
      for (const [id, f] of Object.entries(FOOD)) { const p = places().find(p => p.id === id); fd.append(el("div", null, `${S.food[id] ? f[0] : "⬜"} ${p ? L(p.label, p.en) : id}: ${S.food[id] ? P(f[1]) : "?"}`)); }
      parts.push(fd, el("p", "sub", L("동네에 내려 정류장 근처에서 E로 사 먹어요. 메뉴와 가격은 예시예요.", "Get off in a neighborhood and press E near the stop. Menus and prices are examples.")));
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.tours = { open, start, arrive, eat, cur: () => S.tour, nextStop, FOOD, TOURS, get state() { return S; } };
  });
})();
