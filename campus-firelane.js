/* campus-firelane.js: 🚒 중구 남쪽 보문산 산불 진입로 고르기 봉사(의용소방대). 목요일 14~17시, 주마다 한 번, 중구 남쪽 300m 안.
   - 소방 초소(왼쪽 위)에서 산불 지점(오른쪽 아래)까지 임도 지도. 길마다 폭(m)이 있다.
   - 가장 큰 진화차가 지나가도록 "가는 길에서 가장 좁은 곳"이 가장 넓은 길을 고른다(병목 최대 길, widest path). 판 둘(4x4, 5x5).
   - "갈림길마다 가장 넓은 길로"(greedy)는 막히거나 더 좁아지는 판만 낸다.
   - 갈림길(점)을 차례로 누르면 길이 이어진다. 마지막 점을 다시 누르면 한 칸 되돌린다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 길로 한 칸 이어 준다(why fireLane, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 fireLane {stars, friend, first}
   API: KRPG.fireLane = {open(), start(friend), tap(v), check(), reset(), hint(), cur(), edge, neck, best, greedy, make, state}
   저장 "kaist.firelane.v1"  끄기 ?firelane=0, 시험 ?firelaneany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firelane=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.firelane.v1", ANY = /[?&]firelaneany=1\b/.test(location.search), PLACE = "junggu-south";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const m = w => (w / 10).toFixed(1);

  // P: {n 한 변 점 수, h[] 가로 길(r*(n-1)+c, 0=없음, 폭 dm), v[] 세로 길(r*n+c)}
  function edge(P, a, b) {
    const n = P.n; if (a > b) [a, b] = [b, a];
    if (b === a + 1 && ((a / n) | 0) === ((b / n) | 0)) return P.h[((a / n) | 0) * (n - 1) + (a % n)];
    if (b === a + n) return P.v[a];
    return 0;
  }
  const nbrs = (P, a) => { const n = P.n, o = []; for (const b of [a - n, a + n, a - 1, a + 1]) if (b >= 0 && b < n * n && edge(P, a, b)) o.push(b); return o; };
  const neck = (P, path) => { let w = Infinity; for (let i = 1; i < path.length; i++) w = Math.min(w, edge(P, path[i - 1], path[i]) || 0); return w; };
  // 폭 w 이상 길만으로 from에서 T까지(피할 점 제외) BFS 길
  function route(P, from, w, avoid = new Set()) {
    const T = P.n * P.n - 1, prev = new Map([[from, -1]]), q = [from];
    for (let i = 0; i < q.length; i++) { const a = q[i]; if (a === T) break; for (const b of nbrs(P, a)) if (!prev.has(b) && !avoid.has(b) && edge(P, a, b) >= w) { prev.set(b, a); q.push(b); } }
    if (!prev.has(T)) return null; const out = []; for (let x = T; x !== -1; x = prev.get(x)) out.unshift(x); return out;
  }
  function best(P) {
    const ws = [...new Set([...P.h, ...P.v].filter(Boolean))].sort((a, b) => b - a);
    for (const w of ws) { const r = route(P, 0, w); if (r) return { k: w, path: r }; }
    return { k: 0, path: null };
  }
  function greedy(P) {
    const T = P.n * P.n - 1, seen = new Set([0]), path = [0];
    while (path[path.length - 1] !== T) {
      const a = path[path.length - 1]; let bb = -1, bw = 0;
      for (const b of nbrs(P, a)) if (!seen.has(b) && edge(P, a, b) > bw) { bw = edge(P, a, b); bb = b; }
      if (bb < 0) return 0; seen.add(bb); path.push(bb);
    }
    return neck(P, path);
  }
  function make(seed) {
    let v = mix("fl" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const w = () => R(100) < 82 ? 20 + 5 * R(6) : 0;
        const P = { n, h: Array.from({ length: n * (n - 1) }, w), v: Array.from({ length: n * (n - 1) }, w) };
        const B = best(P); if (!B.path || B.k < 30) continue;
        if (greedy(P) >= B.k) continue;
        return { ...P, best: B.k, sol: B.path };
      }
      return null;
    };
    const p = one(4), q = one(5);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, path: [0], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i], last = c.path[c.path.length - 1];
      if (x === last && c.path.length > 1) { c.path.pop(); save(); return "back"; }
      if (c.path.includes(x) || !edge(P, last, x)) return "no";
      c.path.push(x); save(); return "go";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], T = P.n * P.n - 1, end = c.path[c.path.length - 1] === T, w = end ? neck(P, c.path) : 0;
      if (!end || w < P.best) { c.miss++; save(); return { notyet: !end, neck: w, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.path = [0];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fireLane");
      K.rpg?.addXP?.(25 + stars * 12, L("의용소방대 진입로 봉사", "Volunteer fire lane planning"));
      K.emit("fireLane", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.path = [0]; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 지금 길에서 최대 폭으로 이어 갈 수 있는 가장 긴 앞부분을 남기고 한 칸 더
      for (let k = c.path.length - 1; k >= 0; k--) {
        const pre = c.path.slice(0, k + 1); if (neck(P, pre) < P.best && k > 0) continue;
        const r = route(P, pre[k], P.best, new Set(pre.slice(0, k))); if (!r || r.length < 2) continue;
        c.path = [...pre, r[1]]; c.hinted = c.i; save(); return { to: r[1], cut: c.path.length - 1 < pre.length + 1 };
      }
      return null;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firelane"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚒 보문산 산불 진입로", "🚒 Bomunsan fire lane")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`대장님이 무전으로 길을 불러 준다. "큰 차 들어간다!" 훈련이 끝나자 봉사 확인서에 도장을 받았다. 별 ${z.end.stars}개, 봉사 2시간.`, `The captain radios the route: "Big truck coming through!" After the drill, your volunteer form gets stamped. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 지도는 맞아요. 다음 지도.", "This map is right. Next one.");
    const why = z => z.notyet ? L("아직 산불 지점(🔥)까지 안 이어졌어요.", "The route doesn't reach the fire (🔥) yet.") : L(`가장 좁은 곳이 ${m(z.neck)}m예요. ${m(z.best)}m 넘는 길도 있어요.`, `The narrowest point is ${m(z.neck)} m. There's a route at least ${m(z.best)} m wide.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, W = 300, gap = W / (n - 1 + 0.6), off = gap * 0.3, xy = a => [off + (a % n) * gap, off + ((a / n) | 0) * gap];
        const T = n * n - 1, onPath = (a, b) => { for (let i = 1; i < c.path.length; i++) if ((c.path[i - 1] === a && c.path[i] === b) || (c.path[i - 1] === b && c.path[i] === a)) return true; return false; };
        const nk = c.path.length > 1 ? neck(P, c.path) : null;
        parts.push(el("p", "letter", L(`지도 ${c.i + 1}/2. 초소(🚒)에서 산불(🔥)까지 갈림길을 차례로 누르세요. 숫자는 길 폭(m). 가는 길의 가장 좁은 곳이 가장 넓게. 마지막 점을 다시 누르면 되돌려요. 지금 가장 좁은 곳 ${nk == null ? "-" : m(nk)}m, 틀린 점검 ${c.miss}번.`, `Map ${c.i + 1}/2. Tap junctions from the post (🚒) to the fire (🔥). Numbers are road widths (m). Make the narrowest point on the route as wide as possible. Tap the last point again to step back. Narrowest now ${nk == null ? "-" : m(nk)} m, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto`;
        let svg = `<svg width="${W}" height="${W}" style="position:absolute;left:0;top:0">`;
        for (let a = 0; a < n * n; a++) for (const b of [a + 1, a + n]) {
          if (b >= n * n || (b === a + 1 && b % n === 0)) continue; const w = edge(P, a, b); if (!w) continue;
          const [x1, y1] = xy(a), [x2, y2] = xy(b), on = onPath(a, b);
          svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? "#f97316" : "#a3a38a"}" stroke-width="${(w - 15) / 3}" stroke-linecap="round"/>`;
          svg += `<text x="${b === a + n ? (a % n === n - 1 ? x1 - 27 : x1 + 7) : (x1 + x2) / 2 - 9}" y="${(y1 + y2) / 2 - (b === a + 1 ? 6 : 0)}" font-size="11" font-weight="700" fill="#fef3c7">${m(w)}</text>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let a = 0; a < n * n; a++) {
          const [x, y] = xy(a), on = c.path.includes(a), b = el("button", null, a === 0 ? "🚒" : a === T ? "🔥" : ""); b.type = "button"; b.dataset.node = a;
          b.style.cssText = `position:absolute;left:${x - 14}px;top:${y - 14}px;width:28px;height:28px;padding:0;border-radius:14px;font-size:15px;background:${on ? "#fb923c" : "#1e293b"};border:2px solid ${a === c.path[c.path.length - 1] ? "#fde047" : "#94a3b8"}`;
          b.onclick = () => { tap(a); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 길을 한 칸 이어 줬어요. "눈앞의 넓은 길만 보면 뒤에 좁은 다리가 나와. 좁은 길을 먼저 지워 보고 남는 길로 가."`, `${nm(c.friend)} extends the route by one step. "Chase the wide road ahead and a narrow bridge waits later. Cross out the narrow roads first and follow what's left."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, 보문산 의용소방대가 산불 훈련 진입로를 같이 고를 봉사자를 찾아요.", "Thursdays 14:00-17:00, the Bomunsan volunteer fire brigade needs helpers to pick fire lanes for drills."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 훈련은 끝났어요. 초소 앞에 호스가 가지런히 감겨 있다.", "This week's drill is done. Hoses lie neatly coiled by the post."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("의용소방대 훈련은 14~17시예요.", "The brigade drill runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가요.", "Head to south Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("의용소방대장: \"큰 진화차는 길이 좁으면 못 들어가. 가는 길에서 가장 좁은 데가 가장 넓은 길을 찾아 줘. 갈림길마다 넓은 데로만 가면 꼭 좁은 다리에 걸리더라.\"", "Brigade captain: \"The big truck can't fit narrow roads. Find the route whose narrowest point is the widest. Taking the widest road at every fork always runs into a narrow bridge.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚒 임도 지도 받기", "🚒 Take the forest road maps"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚒", color: "#fb923c", t: L("산불 진입로 고르는 중", "Picking a fire lane"), m: L(`지도 ${S.cur.i + 1}/2`, `Map ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🚒", color: "#fb923c", t: L("의용소방대 진입로 봉사", "Volunteer fire lane planning"), m: L("목 14~17시, 중구 남쪽", "Thu 14:00-17:00, south Jung-gu"), go: open, later: h() < 12 };
    });
    K.fireLane = { open, start, tap, check, reset, hint, cur, edge, neck, best, greedy, make, get state() { return S; } };
  });
})();
