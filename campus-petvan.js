/* campus-petvan.js: 🦮 둔산 시청 앞 공원 유기동물 입양 행사 승합차 봉사. 토요일 14~17시, 주마다 한 번, 둔산 탄방 동네 300m 안.
   - 쉼터에서 공원 행사장까지 동물을 승합차로 옮긴다. 봉사자가 없는 쪽에 다투는 짝이 함께 남으면 안 된다(강 건너기 퍼즐).
   - 판 둘(동물 넷에 자리 하나, 동물 여섯에 자리 둘). 가장 짧은 길이 아홉 번이고, 돌아올 때 빈 차로만 다니면 못 끝내는 판만.
   - 동물을 눌러 태우고 내리며, 출발하면 건너간다. 다투는 짝을 남기고 출발하려 하면 틀림. 모두 행사장에 오면 판 끝.
     운전이 가장 짧은 길보다 둘 넘게 많지 않고 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 지금 자리에서 가장 짧은 길의 다음 운전을 대신 해 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 petVan {stars, friend, first}
   API: KRPG.petVan = {open(), start(friend), toggle(a), drive(), reset(), hint(), cur(), legal, solve, make, state}
   저장 "kaist.petvan.v1"  끄기 ?petvan=0, 시험 ?petvanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]petvan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.petvan.v1", ANY = /[?&]petvanany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const AN = [["🐕", "강아지", "puppy"], ["🐈", "고양이", "cat"], ["🐇", "토끼", "rabbit"], ["🐹", "햄스터", "hamster"], ["🦜", "앵무새", "parrot"], ["🐢", "거북", "turtle"], ["🦔", "고슴도치", "hedgehog"], ["🦎", "도마뱀", "lizard"]];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // 동물 A, B가 사람 없이 같은 쪽에 남으면 안 되는 짝(e). m: 행사장(오른쪽)에 간 동물 비트, v: 승합차와 봉사자 쪽(0 쉼터, 1 행사장)
  const sideOf = (P, m, v) => v ? ((1 << P.k) - 1) & ~m : m;
  const calm = (P, g) => P.e.every(([a, b]) => !((g >> a) & 1 && (g >> b) & 1));
  // 한 번 운전: 지금 쪽 동물 중 c 마리 이하(0도 됨)를 태우고 건너간다. 남겨 둔 쪽이 조용해야 함
  function legal(P, m, v, ride) {
    const here = v ? m : ((1 << P.k) - 1) & ~m;
    if ((ride & here) !== ride) return false;
    let n = 0; for (let x = ride; x; x &= x - 1) n++;
    if (n > P.c) return false;
    const m2 = v ? m & ~ride : m | ride;
    return calm(P, v ? m2 : ((1 << P.k) - 1) & ~m2);
  }
  const go = (m, v, ride) => [v ? m & ~ride : m | ride, v ^ 1];
  // 너비 우선: 지금 상태에서 모두 행사장까지 가장 적은 운전 수와 첫 운전. bare면 돌아올 땐 빈 차로만
  function solve(P, m0, v0, bare) {
    const full = (1 << P.k) - 1, key = (m, v) => m * 2 + v, seen = new Map([[key(m0, v0), null]]);
    let q = [[m0, v0]], d = 0;
    while (q.length) {
      const nq = [];
      for (const [m, v] of q) {
        if (m === full && v === 1) {
          // 처음 운전 되짚기
          let k = key(m, v), first = null; while (seen.get(k)) { first = seen.get(k); k = first.from; }
          return { d, first: first ? first.ride : null };
        }
        for (let ride = 0; ride <= full; ride++) {
          if (bare && v === 1 && ride) continue;
          if (!legal(P, m, v, ride)) continue;
          const [m2, v2] = go(m, v, ride), k2 = key(m2, v2);
          if (seen.has(k2)) continue; seen.set(k2, { from: key(m, v), ride }); nq.push([m2, v2]);
        }
      }
      q = nq; d++;
    }
    return null;
  }
  // 판 둘(동물 넷 자리 하나, 동물 여섯 자리 둘). 돌아올 때 빈 차로만 다니면 못 끝내거나 더 걸리는 판만
  function make(seed) {
    let x = mix("petvan" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [k, c, lo] of [[4, 1, 9], [6, 2, 9]]) {
      let P = null;
      for (let t = 0; t < 4000 && !P; t++) {
        const e = []; for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) if (rnd() < 0.5) e.push([a, b]);
        if (e.length < 2) continue;
        // 동물 고르기: 여덟 중 k
        const ids = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
        const Q = { k, c, e, a: ids.slice(0, k) }, s = solve(Q, 0, 0, false);
        if (!s || s.d < lo) continue;
        const b = solve(Q, 0, 0, true); if (b && b.d <= s.d) continue;
        Q.opt = s.d; P = Q;
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const anName = (P, a) => AN[P.a[a]][0] + " " + L(AN[P.a[a]][1], AN[P.a[a]][2]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, m: 0, v: 0, ride: 0, trips: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 승합차 쪽 동물을 누르면 태우거나 내림(자리가 차면 못 태움)
    function toggle(a) {
      const c = S.cur; a = +a; if (!c) return null; const P = c.ps[c.i];
      if (!(a >= 0 && a < P.k) || ((c.m >> a) & 1) !== c.v) return null;
      const r = c.ride ^ (1 << a); let n = 0; for (let x = r; x; x &= x - 1) n++;
      if (n > P.c) return null;
      c.ride = r; save(); return c.ride;
    }
    function finish(c) {
      const P = c.ps[c.i], st = c.miss <= 1 && c.trips <= P.opt + 2 ? 1 : 0, res = { done: true, trips: c.trips, opt: P.opt, star: st };
      c.stars += st; c.i++; c.miss = 0; c.m = 0; c.v = 0; c.ride = 0; c.trips = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "petVan");
      K.rpg?.addXP?.(25 + stars * 12, L("입양 행사 승합차 봉사", "Adoption fair van volunteering"));
      K.emit("petVan", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function drive() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!legal(P, c.m, c.v, c.ride)) {
        c.miss++; save();
        const g = sideOf(P, go(c.m, c.v, c.ride)[0], c.v ^ 1), pr = P.e.find(([a, b]) => (g >> a) & 1 && (g >> b) & 1);
        return { wrong: true, miss: c.miss, pair: pr };
      }
      [c.m, c.v] = go(c.m, c.v, c.ride); c.ride = 0; c.trips++; save();
      if (c.m === (1 << P.k) - 1 && c.v === 1) return finish(c);
      return { moved: true, trips: c.trips };
    }
    function reset() { const c = S.cur; if (!c) return false; c.m = 0; c.v = 0; c.ride = 0; c.trips = 0; save(); return true; }
    // 친구: 가장 짧은 길의 다음 운전을 대신 한다(틀림은 안 셈)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const s = solve(P, c.m, c.v, false); if (!s || s.first == null) return null;
      c.ride = s.first; c.hinted = c.i; const ride = s.first, z = drive();
      return { ride, ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "petvan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🦮 둔산 입양 행사 승합차", "🦮 Dunsan adoption fair van")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], W = 330, H = 200, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.setAttribute("width", W); sv.setAttribute("height", H); sv.style.cssText = "display:block;margin:6px auto;background:#dcfce7;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const txt = (x, y, s, a, par) => { const e = add("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "pointer-events": "none", ...a }, par); e.textContent = s; return e; };
      // 쉼터(왼쪽), 도로, 행사장 천막(오른쪽)
      add("rect", { x: 0, y: 0, width: 96, height: H, fill: "#fde68a" }); add("rect", { x: W - 96, y: 0, width: 96, height: H, fill: "#bbf7d0" });
      add("rect", { x: 96, y: 0, width: W - 192, height: H, fill: "#9ca3af" });
      for (let y = 8; y < H; y += 24) add("rect", { x: W / 2 - 2, y, width: 4, height: 12, fill: "#f8fafc" });
      txt(48, 14, L("쉼터", "Shelter"), { "font-size": 12, fill: "#78350f", "font-weight": 700 }); txt(W - 48, 14, L("행사장", "Fair"), { "font-size": 12, fill: "#14532d", "font-weight": 700 });
      // 승합차와 봉사자
      const vx = c.v ? W - 96 - 62 : 96 + 6;
      add("rect", { x: vx, y: H / 2 - 30, width: 56, height: 60, rx: 9, fill: "#f8fafc", stroke: "#334155", "stroke-width": 2 });
      txt(vx + 28, H / 2 + 38, "🧑 🚐", { "font-size": 14 });
      for (let a = 0, s0 = 0, s1 = 0, sr = 0; a < P.k; a++) {
        const side = (c.m >> a) & 1, onVan = (c.ride >> a) & 1;
        let X, Y;
        if (onVan) { X = vx + 28; Y = H / 2 - 16 + 30 * sr++; }
        else if (side) { X = W - 48 + (s1 % 2 ? 20 : -20); Y = 40 + 40 * ((s1++ / 2) | 0); }
        else { X = 48 + (s0 % 2 ? 20 : -20); Y = 40 + 40 * ((s0++ / 2) | 0); }
        const can = side === c.v, g = add("g", { "data-an": a, style: can ? "cursor:pointer" : "" });
        g.addEventListener("click", () => { toggle(a); open(); });
        add("circle", { cx: X, cy: Y, r: 16, fill: onVan ? "#fef9c3" : "#ffffff", stroke: can ? "#2563eb" : "#94a3b8", "stroke-width": can ? 2.5 : 1.5 }, g);
        txt(X, Y + 1, AN[P.a[a]][0], { "font-size": 18 }, g);
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 동물까지 천막에 닿았다. 줄 선 가족들 앞에서 동물들이 얌전히 자리를 잡는다. 담당자: "다툰 애 하나 없이 왔네요!" 별 ${z.end.stars}개, 봉사 2시간.`, `The last animal reaches the tent. In front of the waiting families, everyone settles in calmly. Coordinator: "Not a single scuffle on the way!" ${z.end.stars} stars, 2 volunteer hours.`) : L(`모두 행사장에 왔다. 운전 ${z.trips}번(가장 짧은 길 ${z.opt}번). 다음 쉼터 동물들 차례.`, `Everyone made it to the fair in ${z.trips} drives (shortest: ${z.opt}). Next group from the shelter.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`승합차 ${c.i + 1}/2. 봉사자가 없는 쪽에 다투는 짝이 함께 남으면 안 돼요. 승합차 자리는 ${P.c}마리, 빈 차로도 갈 수 있고 행사장에서 다시 태워 올 수도 있어요. 파란 테두리 동물을 눌러 태우거나 내리고 출발해요. 운전 ${c.trips}번(가장 짧은 길 ${P.opt}번), 틀림 ${c.miss}번.`, `Van ${c.i + 1}/2. Never leave a quarreling pair together on the side without a volunteer. The van seats ${P.c}; it may drive empty, and animals can ride back from the fair too. Tap a blue-ringed animal to load or unload it, then drive. Drives: ${c.trips} (shortest: ${P.opt}). Mistakes: ${c.miss}.`)));
        parts.push(el("p", "sub", L("다투는 짝: ", "Quarreling pairs: ") + P.e.map(([a, b]) => anName(P, a) + " + " + anName(P, b)).join(", ")));
        parts.push(board(c));
        const r2 = el("div", "row");
        const db = btn(c.v ? L("🚐 쉼터로 출발", "🚐 Drive to the shelter") : L("🚐 행사장으로 출발", "🚐 Drive to the fair"), () => {
          const z = drive();
          if (z?.done) note = doneMsg(z);
          else if (z?.wrong) note = L(`출발하려는데 남겨 둘 쪽에 ${anName(P, z.pair[0])}, ${anName(P, z.pair[1])} 둘이 같이 남는다. 담당자: "둘만 두면 큰일 나요!"`, `As you pull away, ${anName(P, z.pair[0])} and ${anName(P, z.pair[1])} would be left together. Coordinator: "Don't leave those two alone!"`);
          open();
        }); db.dataset.go = "drive"; r2.append(db);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: 한 번은 내가 몰았어. "빈 차로만 오가면 안 풀려. 가끔은 데려갔던 애를 다시 데려와야 해."`, `${nm(c.friend)} took one drive. "Shuttling back empty never works. Sometimes you bring one back."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 14~17시, 둔산 시청 앞 공원 입양 행사에서 쉼터 동물을 옮길 봉사자를 찾아요.", "Saturdays 14:00-17:00, the adoption fair by Dunsan city hall needs volunteers to drive shelter animals over."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 동물들은 다 옮겼어요. 천막 앞에 입양 상담 줄이 길다.", "This week's animals are all here. The adoption chat line by the tent is long."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("입양 행사는 14~17시예요.", "The fair runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 시청 앞 공원 쪽으로 가요.", "Head to the park by Dunsan city hall."))); return frame(parts); }
      parts.push(el("p", null, L("쉼터 담당자: \"승합차가 작아서 몇 번 오가야 해요. 그런데 사이 나쁜 애들이 있어서 사람 없이 둘만 두면 안 돼요. 순서 좀 짜 줄래요?\"", "Shelter coordinator: \"The van is small, so it takes a few runs. Some of them don't get along and can't be left alone together. Can you work out the order?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🦮 승합차 열쇠 받기", "🦮 Take the van keys"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🦮", color: "#15803d", t: L("입양 행사 동물 옮기는 중", "Driving animals to the fair"), m: L(`승합차 ${S.cur.i + 1}/2`, `Van ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🦮", color: "#15803d", t: L("입양 행사 승합차 봉사", "Adoption fair van volunteering"), m: L("토 14~17시, 둔산 시청 앞 공원", "Sat 14:00-17:00, park by Dunsan city hall"), go: open, later: h() < 12 };
    });
    K.petVan = { open, start, toggle, drive, reset, hint, cur, legal, solve, make, get state() { return S; } };
  });
})();
