/* campus-lockerspot.js: 📫 갈릴레이관(W3) 택배 보관함 자리 잡기 알바. 목요일 19~22시, 주마다 한 번, 건물 카드.
   - 기숙사 층 평면(칸, 벽). 보관함 k개를 놓아 "가장 멀리 사는 방에서 가장 가까운 보관함까지 걸음"을 가장 짧게(k-센터).
   - 판 둘(5x5에 둘, 6x6에 셋). "한가운데 하나 놓고, 지금 가장 먼 방에 하나씩 더"(greedy)로는 최소보다 멀어지는 판만 낸다.
   - 칸을 누르면 보관함을 놓거나 치운다(k개까지). 칸마다 가까운 보관함까지 걸음 수가 보인다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 보관함 하나를 맞는 자리로 옮겨 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 lockerSpot {stars, friend, first, pay}
   API: KRPG.lockerSpot = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), dist, radius, best, greedy, make, state}
   저장 "kaist.lockerspot.v1"  끄기 ?lockerspot=0, 시험 ?lockerspotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lockerspot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lockerspot.v1", ANY = /[?&]lockerspotany=1\b/.test(location.search), CODE = "W3";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {n, wall[] 1=벽, k}. 칸 사이 걸음(BFS) 표
  function dist(P) {
    const N = P.n * P.n, D = [];
    for (let s = 0; s < N; s++) {
      const d = Array(N).fill(Infinity); if (P.wall[s]) { D.push(d); continue; }
      d[s] = 0; const q = [s];
      for (let h = 0; h < q.length; h++) { const u = q[h], y = (u / P.n) | 0, x = u % P.n; for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = y + dy, xx = x + dx, v = yy * P.n + xx; if (yy < 0 || xx < 0 || yy >= P.n || xx >= P.n || P.wall[v] || d[v] <= d[u] + 1) continue; d[v] = d[u] + 1; q.push(v); } }
      D.push(d);
    }
    return D;
  }
  const floor = P => [...P.wall.keys()].filter(i => !P.wall[i]);
  const radius = (P, set, D = dist(P)) => set.length ? Math.max(...floor(P).map(i => Math.min(...set.map(s => D[s][i])))) : Infinity;
  function best(P) {
    const D = dist(P), F = floor(P); let bk = Infinity, sols = [];
    const go = (st, set) => {
      if (set.length === P.k) { const r = radius(P, set, D); if (r < bk) { bk = r; sols = []; } if (r === bk) sols.push(set.slice()); return; }
      for (let j = st; j < F.length; j++) { set.push(F[j]); go(j + 1, set); set.pop(); }
    };
    go(0, []); return { k: bk, sols };
  }
  // 한가운데(가장 먼 칸이 가장 가까운 칸) 하나, 그다음 지금 가장 먼 칸에 하나씩
  function greedy(P) {
    const D = dist(P), F = floor(P); let c = F[0], cr = Infinity;
    for (const i of F) { const r = Math.max(...F.map(j => D[i][j])); if (r < cr) { cr = r; c = i; } }
    const set = [c];
    while (set.length < P.k) { let f = -1, fd = -1; for (const i of F) { const m = Math.min(...set.map(s => D[s][i])); if (m > fd) { fd = m; f = i; } } set.push(f); }
    return radius(P, set, D);
  }
  function make(seed) {
    let v = mix("lk" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, k, walls) => {
      for (let t = 0; t < 4000; t++) {
        const wall = Array(n * n).fill(0); let w = 0; while (w < walls) { const i = R(n * n); if (!wall[i]) { wall[i] = 1; w++; } }
        const P = { n, wall, k }, D = dist(P), F = floor(P); if (F.some(i => D[F[0]][i] === Infinity)) continue;
        const B = best(P); if (greedy(P) <= B.k) continue;
        return { ...P, best: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(5, 2, 5), q = one(6, 3, 8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, set: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 0 && i < P.n * P.n) || P.wall[i]) return null;
      const at = c.set.indexOf(i); if (at >= 0) { c.set.splice(at, 1); save(); return "off"; }
      if (c.set.length >= P.k) return "full";
      c.set.push(i); save(); return "on";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.k - c.set.length, r = left ? Infinity : radius(P, c.set);
      if (left || r > P.best) { c.miss++; save(); return { left, r, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.set = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("기숙사 택배 보관함 알바", "Dorm parcel locker shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lockerSpot");
      K.rpg?.addXP?.(20 + stars * 12, L("택배 보관함 자리 잡기", "Placing parcel lockers"));
      K.emit("lockerSpot", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.set = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bo = -1; for (const s of best(P).sols) { const o = s.filter(x => c.set.includes(x)).length; if (o > bo) { bo = o; t = s; } }
      const add = t.find(x => !c.set.includes(x)); if (add == null) return null;
      const drop = c.set.length >= P.k ? c.set.find(x => !t.includes(x)) : null;
      if (drop != null) c.set.splice(c.set.indexOf(drop), 1);
      c.set.push(add); c.hinted = c.i; save(); return { add, drop };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lockerspot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📫 기숙사 택배 보관함 자리", "📫 Dorm parcel lockers")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`사감 선생님이 도면에 보관함 자리를 그려 넣는다. "이제 끝방 학생도 덜 걷겠네." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The dorm supervisor marks the locker spots on the plan. "Now the end rooms won't walk so far." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 층은 정했어요. 다음 층.", "This floor is set. Next floor.");
    const why = z => z.left ? L(`보관함을 ${z.left}개 더 놓아야 해요.`, `Place ${z.left} more lockers.`) : L(`가장 먼 방에서 ${z.r}걸음이에요. ${z.best}걸음까지 줄일 수 있어요.`, `The farthest room is ${z.r} steps away. It can be ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, D = dist(P), F = floor(P), near = Array(n * n).fill(null);
        if (c.set.length) F.forEach(i => near[i] = Math.min(...c.set.map(s => D[s][i])));
        const mx = c.set.length ? Math.max(...F.map(i => near[i])) : null;
        parts.push(el("p", "letter", L(`${c.i + 1}/2층. 보관함 ${P.k}개를 놓아요. 칸 숫자는 가장 가까운 보관함까지 걸음 수, 빨간 칸이 가장 먼 방. 가장 먼 방의 걸음을 가장 짧게. 지금 ${mx ?? "-"}걸음, 틀린 점검 ${c.miss}번.`, `Floor ${c.i + 1}/2. Place ${P.k} lockers. Each number is steps to the nearest locker; red cells are the farthest rooms. Make the farthest walk as short as possible. Now ${mx ?? "-"} steps, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:2px;max-width:${n * 52}px;margin:6px auto`;
        for (let i = 0; i < n * n; i++) {
          if (P.wall[i]) { const w = el("div"); w.style.cssText = "aspect-ratio:1;background:#334155;border-radius:3px"; g.append(w); continue; }
          const on = c.set.includes(i), far = mx != null && near[i] === mx && mx > 0, b = el("button", null, on ? "📫" : near[i] != null ? String(near[i]) : ""); b.type = "button"; b.dataset.cell = i;
          b.style.cssText = `aspect-ratio:1;padding:0;font-size:${on ? 20 : 15}px;font-weight:800;border-radius:4px;color:#0f172a;background:${on ? "#fde68a" : far ? "#fca5a5" : "#e2e8f0"};border:1px solid #64748b`;
          b.onclick = () => { if (tap(i) === "full") note = L(`보관함은 ${P.k}개뿐이에요. 하나를 치우고 놓아요.`, `Only ${P.k} lockers. Remove one first.`); open(); }; g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 치우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 보관함 하나를 ${z.drop != null ? "옮겼어요" : "놓았어요"}. "한가운데부터 놓으면 양 끝이 다 멀어져. 끝방들을 둘로 나눠 맡긴다고 생각해 봐."`, `${nm(c.friend)} ${z.drop != null ? "moves" : "places"} a locker. "Start in the middle and both ends end up far. Think of splitting the far rooms between lockers."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 19~22시, 갈릴레이관 행정실이 층마다 택배 보관함 자리를 잡아 줄 학생을 찾아요.", "Thursdays 19:00-22:00, the Galilei Hall office needs a student to pick parcel locker spots on each floor."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 보관함 자리는 다 정했어요. 복도 끝에서 택배 상자 끄는 소리가 난다.", "This week's locker spots are set. Someone drags a parcel down the hall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("보관함 알바는 19~22시예요.", "The locker shift runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("사감 선생님: \"택배 보관함을 층마다 몇 개씩 새로 놓을 거야. 끝방 학생들이 제일 멀다고 불평이니, 가장 먼 방에서 걷는 거리를 가장 짧게 해 줘. 복도 한가운데부터 놓으면 꼭 한쪽이 멀어지더라.\"", "Dorm supervisor: \"We're adding a few parcel lockers on each floor. The end rooms complain the most, so make the farthest room's walk as short as possible. Starting in the middle of the hall always leaves one side far.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📫 층 도면 받기", "📫 Take the floor plans"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lockerspot-card")?.remove();
      const box = el("div", "fact"); box.id = "lockerspot-card";
      const b = btn(L("📫 택배 보관함 자리 알바", "📫 Parcel locker shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📫", color: "#fde68a", t: L("보관함 자리 잡는 중", "Placing lockers"), m: L(`${S.cur.i + 1}/2층`, `Floor ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "📫", color: "#fde68a", t: L("기숙사 택배 보관함 알바", "Dorm parcel locker shift"), m: L("목 19~22시, 갈릴레이관(W3)", "Thu 19:00-22:00, W3"), go: open, later: h() < 17 };
    });
    K.lockerSpot = { open, start, tap, check, reset, hint, cur, dist, radius, best, greedy, make, get state() { return S; } };
  });
})();
