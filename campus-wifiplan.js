/* campus-wifiplan.js: 📶 새 건물 와이파이 공유기 자리 잡기. 화요일 13~17시, 메타융합관2(N29) 건물 카드에서 주마다 한 번.
   - 한 층 방 열두 개(4x3)의 평면도. 공유기는 놓인 방과 문으로 바로 이어진 방까지 잡힌다(벽은 콘크리트라 못 뚫는다).
   - 모든 방이 잡히게 공유기를 놓는다. 가장 적게 놓으면 별 둘, 하나 많으면 별 하나. 안 잡힌 방이 있으면 설치 못 함(벌점 없음).
   - make는 "가장 많이 잡히는 방부터 놓기"가 손해인 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 공유기 하나를 가장 좋은 자리에 놓아 준다(why wifiPlan, 우정 +2, 별 둘이면 +3). 수고비 15,000원 + 별마다 2,000원.
   이벤트 wifiPlan {stars, aps, friend, first}
   API: KRPG.wifiPlan = {open(), start(friend), toggle(room), submit(), hint(), cur(), cover, best, greedy, make, state}  저장 "kaist.wifiplan.v1"  끄기 ?wifiplan=0, 시험 ?wifiplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wifiplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.wifiplan.v1", ANY = /[?&]wifiplanany=1\b/.test(location.search), CODE = "N29", W = 4, H = 3, N = W * H;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const ROOMS = [["강의실", "Lecture"], ["라운지", "Lounge"], ["회의실", "Meeting"], ["실습실", "Lab"], ["세미나", "Seminar"], ["휴게실", "Break"], ["서버실", "Server"], ["스튜디오", "Studio"], ["열람실", "Reading"], ["탕비실", "Pantry"], ["사무실", "Office"], ["창고", "Storage"]];
  // P.doors: [[a, b], ...] 이웃한 방 사이 문
  const nb = P => { const g = Array.from({ length: N }, () => []); P.doors.forEach(([a, b]) => { g[a].push(b); g[b].push(a); }); return g; };
  const cover = (P, aps) => { const g = nb(P), c = Array(N).fill(false); aps.forEach(r => { c[r] = true; g[r].forEach(x => { c[x] = true; }); }); return c; };
  const full = (P, aps) => cover(P, aps).every(Boolean);
  function best(P) {
    let b = Infinity, sols = [];
    for (let m = 1; m < 1 << N; m++) {
      let k = 0; for (let x = m; x; x &= x - 1) k++; if (k > b) continue;
      const aps = []; for (let i = 0; i < N; i++) if (m >> i & 1) aps.push(i);
      if (!full(P, aps)) continue;
      if (k < b) { b = k; sols = []; } sols.push(aps);
    }
    return { n: b, sols };
  }
  function greedy(P) {
    const g = nb(P), aps = [];
    while (!full(P, aps)) {
      const c = cover(P, aps); let bi = -1, bv = -1;
      for (let i = 0; i < N; i++) { if (aps.includes(i)) continue; const v = [i, ...g[i]].filter(x => !c[x]).length; if (v > bv) { bv = v; bi = i; } }
      aps.push(bi);
    }
    return aps;
  }
  function make(seed) {
    let v = mix("wf" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 600; t++) {
      // 무작위 신장 트리 + 문 몇 개
      const edges = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const i = r * W + c; if (c < W - 1) edges.push([i, i + 1]); if (r < H - 1) edges.push([i, i + W]); }
      for (let i = edges.length - 1; i > 0; i--) { const j = R(i + 1); [edges[i], edges[j]] = [edges[j], edges[i]]; }
      const par = [...Array(N).keys()], f = x => par[x] === x ? x : (par[x] = f(par[x])), doors = [], rest = [];
      edges.forEach(e => { const a = f(e[0]), b = f(e[1]); if (a !== b) { par[a] = b; doors.push(e); } else rest.push(e); });
      const extra = 1 + R(3); doors.push(...rest.slice(0, extra));
      const names = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = R(i + 1); [names[i], names[j]] = [names[j], names[i]]; }
      const P = { doors, names };
      const B = best(P), g = greedy(P);
      if (B.n < 3 || B.n > 4 || g.length <= B.n || B.sols.length > 6) continue;
      P.best = B.n; P.sol = B.sols[0]; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, aps: [], lock: null, friend, hinted: false, tries: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function toggle(r) { const c = S.cur; if (!c || !(r >= 0 && r < N) || r === c.lock) return null; const i = c.aps.indexOf(r); if (i >= 0) c.aps.splice(i, 1); else c.aps.push(r); save(); return c.aps.slice(); }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      // 지금 놓은 것과 가장 많이 겹치는 가장 좋은 답에서, 아직 안 놓은 방 하나
      const sols = best(c.P).sols.sort((x, y) => y.filter(r => c.aps.includes(r)).length - x.filter(r => c.aps.includes(r)).length);
      const r = sols[0].find(x => !c.aps.includes(x)); if (r == null) return null;
      c.aps.push(r); c.lock = r; c.hinted = true; save(); return r;
    }
    function submit() {
      const c = S.cur; if (!c) return null;
      if (!full(c.P, c.aps)) { c.tries++; save(); return { ok: false, holes: cover(c.P, c.aps).map((x, i) => x ? -1 : i).filter(i => i >= 0) }; }
      const n = c.aps.length, st = n <= c.P.best ? 2 : n <= c.P.best + 1 ? 1 : 0, pay = 15000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("와이파이 자리 잡기", "Wi-Fi planning"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "wifiPlan");
      K.rpg?.addXP?.(25 + st * 12, L("와이파이 자리 잡기", "Wi-Fi planning"));
      K.emit("wifiPlan", { stars: st, aps: n, friend: c.friend, first: S.n === 1 });
      return { ok: true, aps: n, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wifiplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📶 와이파이 자리 잡기", "📶 Wi-Fi planning")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const CW = 70, CH = 56;
    function planSvg(c) {
      const P = c.P, cv = cover(P, c.aps), s = mk("svg", { viewBox: `-4 -4 ${W * CW + 8} ${H * CH + 8}` }); s.style.cssText = "width:100%;max-width:360px;display:block;margin:4px auto;background:#44403c;border-radius:6px;touch-action:manipulation";
      for (let i = 0; i < N; i++) {
        const x = (i % W) * CW, y = Math.floor(i / W) * CH, on = c.aps.includes(i);
        const r = mk("rect", { x: x + 3, y: y + 3, width: CW - 6, height: CH - 6, rx: 3, fill: on ? "#fde68a" : cv[i] ? "#bbf7d0" : "#e7e5e4", "data-room": i, style: "cursor:pointer" });
        r.addEventListener("click", () => { toggle(i); open(); }); s.append(r);
        const t1 = mk("text", { x: x + CW / 2, y: y + 22, "font-size": 11, "text-anchor": "middle", fill: "#292524", "pointer-events": "none" }); t1.textContent = T(ROOMS[P.names[i]]); s.append(t1);
        const t2 = mk("text", { x: x + CW / 2, y: y + 42, "font-size": 15, "text-anchor": "middle", "pointer-events": "none" }); t2.textContent = on ? (i === c.lock ? "📶🔒" : "📶") : cv[i] ? "" : "✖"; s.append(t2);
      }
      P.doors.forEach(([a, b]) => {
        const ax = (a % W) * CW + CW / 2, ay = Math.floor(a / W) * CH + CH / 2, bx = (b % W) * CW + CW / 2, by = Math.floor(b / W) * CH + CH / 2;
        const mx = (ax + bx) / 2, my = (ay + by) / 2, hz = ay === by;
        s.append(mk("rect", { x: hz ? mx - 5 : mx - 12, y: hz ? my - 12 : my - 5, width: hz ? 10 : 24, height: hz ? 24 : 10, fill: "#a16207", "pointer-events": "none" }));
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const holes = cover(c.P, c.aps).filter(x => !x).length;
        parts.push(el("p", "letter", L(`방을 누르면 공유기를 놓거나 빼요. 공유기는 그 방과 문(갈색)으로 이어진 방까지 잡혀요. 공유기 ${c.aps.length}대, 안 잡힌 방 ${holes}곳.`, `Tap a room to place or remove a router. It reaches its room and rooms joined by a door (brown). Routers ${c.aps.length}, dead rooms ${holes}.`)));
        parts.push(planSvg(c));
        const r2 = el("div", "row");
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const r = hint(); note = r != null ? L(`${nm(c.friend)}: "${T(ROOMS[c.P.names[r]])}에 하나 두자. 여긴 내가 장담해."`, `${nm(c.friend)}: "One in the ${T(ROOMS[c.P.names[r]])}. Trust me on this one."`) : L(`${nm(c.friend)}: "이미 잘 놨는데?"`, `${nm(c.friend)}: "You've already nailed it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        const go = btn(L("✅ 설치 확정", "✅ Install"), () => {
          const r = submit(); if (!r) return;
          if (!r.ok) note = L(`신호 측정기: 안 잡히는 방이 ${r.holes.length}곳 있어요.`, `Signal meter: ${r.holes.length} room(s) still dead.`);
          else note = (r.stars === 2 ? L(`시설팀: "이 대수로 다 잡히네요. 예산 아꼈어요!" (공유기 ${r.aps}대)`, `Facilities: "Full coverage with that few. You saved budget!" (${r.aps} routers)`) : L(`시설팀: "잘 되네요. 다만 ${r.best}대로도 됐을 거예요." (공유기 ${r.aps}대)`, `Facilities: "Works. Though ${r.best} would have done it." (${r.aps} routers)`)) + " " + L(`별 ${r.stars}개, 수고비 ${r.pay.toLocaleString()}원.`, `${r.stars} stars, pay ₩${r.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "done"; r2.append(go); parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 13~17시, 메타융합관2 시설팀이 새 층 와이파이 자리를 같이 잡을 학생을 찾아요.", "Tuesdays 13:00-17:00, facilities at Meta-Convergence Hall 2 need a student to plan Wi-Fi for a new floor."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 층은 끝났어요. 복도에 신호가 가득하다.", "This week's floor is done. The hallway is full of signal."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("시설팀은 13~17시에 있어요.", "Facilities is in 13:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("시설팀 주무관: \"문 많은 방부터 놓으면 될 것 같죠? 그러다 구석방 하나 때문에 한 대 더 사요.\"", "Facilities officer: \"Rooms with the most doors first, right? Then one corner room makes you buy another router.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📶 평면도 받기", "📶 Get the floor plan"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#wifiplan-card")?.remove();
      const box = el("div", "fact"); box.id = "wifiplan-card";
      const b = btn(L("📶 와이파이 자리 잡기", "📶 Wi-Fi planning"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📶", color: "#bbf7d0", t: L("와이파이 자리 잡는 중", "Planning Wi-Fi"), m: L("메타융합관2", "Meta-Convergence Hall 2"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "📶", color: "#bbf7d0", t: L("와이파이 자리 잡기", "Wi-Fi planning"), m: L("화 13~17시, N29", "Tue 13:00-17:00, N29"), go: open, later: h() < 11 };
    });
    K.wifiPlan = { open, start, toggle, submit, hint, cur, cover, best, greedy, make, get state() { return S; } };
  });
})();
