/* campus-snowshovel.js: 🪏 눈 온 날 비탈 마을 눈 치우기. 눈이 오거나 쌓인 날(K.weather) 8~16시, 대전역 뒤 대동 비탈 마을(station-market 300m)에서 하루 한 번.
   - 6x5 골목 지도. 어르신 집 셋(🏠)과 아래쪽 버스 정류장(🚏), 담(🧱). 골목 칸마다 쌓인 눈 1~3(치우는 힘).
   - 칸을 눌러 치운다(다시 누르면 되돌림). 집 셋이 모두 치운 칸으로 정류장까지 이어지면 끝.
   - 힘은 정해져 있다: 길을 하나씩 이어 붙인 답(greedy) + 2. 친구와 오면 +3. 길을 나눠 쓰면 아낄 수 있다.
   - 끝내면 봉사 2시간(K.volunteer.addHours), XP, 친구 우정 +1(why snowshovel). 남은 힘이 있으면 어르신이 유자차를 내준다(가방 yuja_tea).
   - make(seed) -> {g, houses, stop}, linked(g, clear) -> bool, greedy(g) -> 힘 순수 함수. g는 행 문자열 배열: '1'~'3' 눈, '#' 담, 'H' 집, 'S' 정류장.
   이벤트 snowShovel {left, friend, first}
   API: KRPG.snowShovel = {open(), start(friend), dig(i), cur(), make, linked, greedy, route, state}  저장 "kaist.snowshovel.v1"  끄기 ?snowshovel=0, 시험 ?snowshovelany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]snowshovel=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.snowshovel.v1", ANY = /[?&]snowshovelany=1\b/.test(location.search), PLACE = "station-market", W = 6, H = 5;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const at = (g, i) => g[Math.floor(i / W)][i % W];
  const nb = i => { const x = i % W, y = Math.floor(i / W), o = []; if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (y > 0) o.push(i - W); if (y < H - 1) o.push(i + W); return o; };
  const cost = (g, i) => { const c = at(g, i); return c === "H" || c === "S" ? 0 : c === "#" ? Infinity : +c; };
  // 치운 칸(clear, 집과 정류장은 늘 포함)으로 모든 집이 정류장과 이어졌나
  function linked(g, clear) {
    const S = g.join("").indexOf("S"), ok = new Set(clear); for (let i = 0; i < W * H; i++) if ("HS".includes(at(g, i))) ok.add(i);
    const seen = new Set([S]), q = [S];
    while (q.length) { const i = q.shift(); for (const j of nb(i)) if (ok.has(j) && !seen.has(j)) { seen.add(j); q.push(j); } }
    for (let i = 0; i < W * H; i++) if (at(g, i) === "H" && !seen.has(i)) return false;
    return true;
  }
  // 정류장에서 시작해 가까운 집부터 최소 비용 길을 하나씩 붙인다. 붙은 칸은 0.
  function route(g) {
    const tree = new Set(); for (let i = 0; i < W * H; i++) if (at(g, i) === "S") tree.add(i);
    let left = []; for (let i = 0; i < W * H; i++) if (at(g, i) === "H") left.push(i);
    let total = 0;
    while (left.length) {
      const dist = new Array(W * H).fill(Infinity), prev = new Array(W * H).fill(-1), done = new Set();
      for (const t of tree) dist[t] = 0;
      for (;;) {
        let u = -1; for (let i = 0; i < W * H; i++) if (!done.has(i) && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0) break; done.add(u);
        for (const v of nb(u)) { const c = tree.has(v) ? 0 : cost(g, v); if (dist[u] + c < dist[v]) { dist[v] = dist[u] + c; prev[v] = u; } }
      }
      left.sort((a, b) => dist[a] - dist[b]);
      const h = left.shift(); if (dist[h] === Infinity) return { total: Infinity, cells: [] };
      total += dist[h];
      for (let v = h; v >= 0 && !tree.has(v); v = prev[v]) tree.add(v);
    }
    return { total, cells: [...tree].filter(i => !"HS".includes(at(g, i))) };
  }
  const greedy = g => route(g).total;
  function make(seed) {
    for (let salt = 0; salt < 50; salt++) {
      const r = k => mix(seed + ":" + salt + ":" + (k * 7919 + k));
      const cells = []; for (let i = 0; i < W * H; i++) cells.push(String(1 + r(i) % 3));
      const stop = (H - 1) * W + 2 + r(99) % 2; cells[stop] = "S";
      const top = [...Array(W * 2).keys()].sort((a, b) => r(200 + a) - r(200 + b));
      const hs = top.slice(0, 3); hs.forEach(i => { cells[i] = "H"; });
      const free = [...Array(W * H).keys()].filter(i => cells[i] !== "S" && cells[i] !== "H" && i >= W).sort((a, b) => r(300 + a) - r(300 + b)).slice(0, 5);
      free.forEach(i => { cells[i] = "#"; });
      const g = []; for (let y = 0; y < H; y++) g.push(cells.slice(y * W, y * W + W).join(""));
      if (greedy(g) < Infinity) return { g, houses: hs, stop };
    }
    return null;
  }
  let S = { day: null, n: 0, hours: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const snowy = () => ANY || K.weather?.kind === "snow" || (K.weather?.snow || 0) >= 0.4;
    const isTime = () => ANY || (snowy() && h() >= 8 && h() < 16);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 300; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.yuja_tea) K.bag.ITEMS.yuja_tea = { ic: "🍵", n: ["유자차", "Yuja tea"], price: 0, hp: 15, d: ["비탈 마을 어르신이 타 준 유자차. 손이 녹는다.", "Yuja tea from a hillside neighbor. Warms your hands right up."] }; };
    setTimeout(reg, 0);
    const key = () => ANY ? "any" + d() : d();
    function start(friend) {
      if (S.cur || S.day === key() || !near() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const m = make("sn" + key()); if (!m) return null;
      S.cur = { g: m.g, clear: [], budget: greedy(m.g) + 2 + (friend ? 3 : 0), friend };
      S.day = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const used = c => c.clear.reduce((a, i) => a + cost(c.g, i), 0);
    function dig(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < W * H)) return null;
      const ch = at(c.g, i); if ("HS#".includes(ch)) return null;
      const k = c.clear.indexOf(i);
      if (k >= 0) c.clear.splice(k, 1);
      else { if (used(c) + cost(c.g, i) > c.budget) return { tired: true }; c.clear.push(i); }
      K.clock?.advance?.(3);
      if (linked(c.g, c.clear)) return { done: end() };
      save(); return { left: c.budget - used(c) };
    }
    function end() {
      const c = S.cur, left = c.budget - used(c); S.cur = null; S.n++; S.hours += 2;
      S.last = { day: d(), left, friend: c.friend }; save();
      K.volunteer?.addHours?.(2, L("비탈 마을 눈 치우기", "Clearing snow on the hillside"));
      if (c.friend) K.bonds?.add?.(c.friend, 1, "snowshovel");
      if (left > 0) { reg(); K.bag?.add?.("yuja_tea", 1); }
      K.rpg?.addXP?.(40 + left * 5, L("눈 치우기", "Snow clearing"));
      K.life?.add?.("fun", 4);
      K.emit("snowShovel", { left, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "snowshovel"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪏 비탈 마을 눈 치우기", "🪏 Clearing the hillside alleys")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const ICON = { H: "🏠", S: "🚏", "#": "🧱", 1: "❄️", 2: "❄️❄️", 3: "⛄" };
    function open() {
      const parts = [];
      if (note) { parts.push(el("p", "say", note)); note = null; }
      const c = S.cur;
      if (c) {
        parts.push(el("p", "sub", L(`남은 힘 ${c.budget - used(c)}. 어르신 집 셋을 정류장까지 이어요. ❄️ 1, ❄️❄️ 2, ⛄ 3.`, `Strength left: ${c.budget - used(c)}. Link all three homes to the bus stop. ❄️ 1, ❄️❄️ 2, ⛄ 3.`)));
        if (c.friend && !c.clear.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "넉가래 하나 더 빌려 왔어. 길은 같이 쓰면 덜 치워도 돼."`, `${nm(c.friend)}: "Borrowed another shovel. Share a path and we shovel less."`)));
        const grid = el("div"); grid.style.cssText = `display:grid;grid-template-columns:repeat(${W},1fr);gap:4px;margin:8px 0`;
        for (let i = 0; i < W * H; i++) {
          const ch = at(c.g, i), on = c.clear.includes(i);
          const b = btn(on ? "🟫" : ICON[ch], () => { const z = dig(i); if (!z) return; if (z.tired) note = L("팔이 후들거려요. 다른 칸을 되돌리거나 길을 다시 생각해 봐요.", "Your arms are shaking. Undo a cell or rethink the path."); else if (z.done) note = z.done.left > 0 ? L(`다 이었다! 할머니가 문을 열고 유자차를 내민다. 남은 힘 ${z.done.left}.`, `All linked! A grandma opens the door with a cup of yuja tea. Strength left: ${z.done.left}.`) : L("다 이었다! 어르신들이 정류장까지 조심조심 내려간다.", "All linked! The neighbors make their careful way down to the stop."); open(); });
          b.dataset.cell = i; b.style.cssText += ";padding:6px 0;min-width:0;font-size:15px"; if ("HS#".includes(ch)) b.disabled = true; grid.append(b);
        }
        parts.push(grid);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`눈 치운 날 ${S.n}번, 봉사 ${S.hours}시간`, `${S.n} snow days, ${S.hours} volunteer hours`)));
      if (!snowy()) { parts.push(el("p", null, L("눈이 오거나 쌓인 날 8~16시, 대전역 뒤 비탈 마을에서 어르신 집 앞 골목 눈을 치워요.", "On snowy days, 8:00-16:00, help clear the alleys outside older neighbors' homes on the hill behind Daejeon Station."))); return frame(parts); }
      if (S.day === key()) { parts.push(el("p", null, L("오늘 골목은 다 치웠어요. 장갑이 아직 젖어 있다.", "Today's alleys are clear. Your gloves are still damp."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("눈 치우기는 8~16시.", "Snow clearing runs 8:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역으로 가요. 역 뒤 비탈 마을 통장님이 넉가래를 나눠 줘요.", "Head to Daejeon Station. The neighborhood head behind the station hands out shovels."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"할머니들이 정류장까지 못 내려가셔. 집 앞에서 정류장까지만 길을 내 줘.\"", "The neighborhood head: \"The grannies can't get down to the bus stop. Just clear a way from their doors to the stop.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🪏 넉가래 받기", "🪏 Grab a shovel"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪏", color: "#9fc3e0", t: L("비탈 마을 눈 치우기", "Hillside snow clearing"), m: L(`남은 힘 ${S.cur.budget - used(S.cur)}`, `Strength ${S.cur.budget - used(S.cur)}`), go: open, urgent: true };
      if (ANY || !snowy() || S.day === key() || h() >= 16 || h() < 7) return null;
      return { ic: "🪏", color: "#9fc3e0", t: L("눈 온 날 비탈 마을 눈 치우기", "Snow day: clear the hillside alleys"), m: L("대전역 뒤, 16시까지", "Behind Daejeon Station, until 16:00"), go: open, urgent: true };
    });
    K.snowShovel = { open, start, dig, cur, make, linked, greedy, route, get state() { return S; } };
  });
})();
