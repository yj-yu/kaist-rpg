/* campus-stamproute.js: 👣 관평동 마을 축제 스탬프 투어 길 짜기 봉사. 금요일 14~17시, 주마다 한 번.
   - 부스가 바둑판처럼 놓인 마당. 1번 부스에서 출발해 모든 부스를 한 번씩, 가로세로 옆 부스로만 옮겨 가며 도는 길을 짠다.
   - 몇 부스에는 투어 번호가 미리 찍혀 있다. 그 부스는 꼭 그 순서에 들러야 한다. 답이 하나뿐인 판만 낸다.
   - 판 둘(5x5 번호 여섯, 6x6 번호 여덟). 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 칸을 누르면 길 끝에 붙고, 이미 지난 칸을 누르면 거기까지 되돌린다.
   - 친구(우정 1단계)와 오면 판마다 한 번 길을 맞는 데까지 되돌리고 한 칸 더 이어 준다(why stampRoute, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 stampRoute {stars, friend, first}
   API: KRPG.stampRoute = {open(), start(friend), tap(c), check(), reset(), hint(), cur(), verdict, count, make, state}
   저장 "kaist.stamproute.v1"  끄기 ?stamproute=0, 시험 ?stamprouteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stamproute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stamproute.v1", ANY = /[?&]stamprouteany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const adj = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0)) === 1;

  // 번호 찍힌 부스를 지키며 모든 칸을 한 번씩 도는 길의 수(lim에서 멈춤)
  function count(P, lim = 2) {
    const { n, clue } = P, N = n * n, at = new Map();
    clue.forEach((v, c) => { if (v) at.set(v, c); });
    const nxt = Array(N + 2).fill(0);
    for (let k = N; k >= 1; k--) nxt[k] = at.has(k + 1) ? k + 1 : nxt[k + 1] || 0;
    const seen = new Uint8Array(N), path = [], s0 = at.get(1);
    let sols = 0, found = null;
    const rec = (cur, k) => {
      if (sols >= lim) return;
      if (k === N) { sols++; if (!found) found = path.slice(); return; }
      const c = nxt[k];
      if (c) { const q = at.get(c), dd = Math.abs(q % n - cur % n) + Math.abs(((q / n) | 0) - ((cur / n) | 0)); if (dd > c - k || (c - k - dd) % 2) return; }
      const x = cur % n, y = (cur / n) | 0;
      for (const [dx, dy] of D4) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const t = Y * n + X;
        if (seen[t] || (clue[t] && clue[t] !== k + 1) || (!clue[t] && at.has(k + 1))) continue;
        seen[t] = 1; path.push(t); rec(t, k + 1); path.pop(); seen[t] = 0;
      }
    };
    if (s0 == null) return { sols: 0, found: null };
    seen[s0] = 1; path.push(s0); rec(s0, 1);
    return { sols, found };
  }
  function verdict(P, path) {
    const N = P.n * P.n;
    for (let i = 1; i < path.length; i++) if (!adj(P.n, path[i - 1], path[i])) return { jump: i };
    const bad = path.findIndex((c, i) => P.clue[c] && P.clue[c] !== i + 1); if (bad >= 0) return { clue: path[bad] };
    if (path.length < N) return { left: N - path.length };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("sr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, tgt) => {
      const N = n * n; let p = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p.push(y * n + (y % 2 ? n - 1 - x : x));
      // 뱀 모양 길에서 끝을 이웃 칸에 물리고 뒤집기를 되풀이해 아무 길이나 만든다
      for (let it = 0; it < 30 * N; it++) {
        if (R(2)) p.reverse();
        const t = p[N - 1], x = t % n, y = (t / n) | 0;
        const nb = D4.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => b * n + a);
        const i = p.indexOf(nb[R(nb.length)]); if (i === N - 2) continue;
        p = p.slice(0, i + 1).concat(p.slice(i + 1).reverse());
      }
      const clue = Array(N).fill(0); p.forEach((c, i) => { clue[c] = i + 1; });
      const order = p.map((_, i) => i).slice(1); for (let i = order.length - 1; i > 0; i--) { const j = R(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
      let cnt = N;
      for (const i of order) { if (cnt <= tgt) break; const c = p[i], o = clue[c]; clue[c] = 0; if (count({ n, clue }).sols !== 1) clue[c] = o; else cnt--; }
      return { n, clue, sol: p };
    };
    return [one(5, 6), one(6, 8)];
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.path = [P.clue.indexOf(1)]; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk());
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(c) {
      const C = S.cur; c = +c; if (!C) return null; const P = C.ps[C.i];
      if (!(c >= 0 && c < P.n * P.n)) return null;
      const i = C.path.indexOf(c);
      if (i >= 0) { C.path.length = i + 1; save(); return C.path.length; }
      if (!adj(P.n, C.path[C.path.length - 1], c)) return null;
      C.path.push(c); save(); return C.path.length;
    }
    function check() {
      const C = S.cur; if (!C) return null; const v = verdict(C.ps[C.i], C.path);
      if (!v.ok) { C.miss++; save(); return { ...v, miss: C.miss }; }
      const st = C.miss <= 1 ? 1 : 0, res = { done: true, miss: C.miss, star: st };
      C.stars += st; C.i++; C.miss = 0;
      if (C.i < 2) { fresh(C); save(); return res; }
      const stars = C.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: C.friend }; save();
      if (C.friend) K.bonds?.add?.(C.friend, stars === 2 ? 3 : 2, "stampRoute");
      K.rpg?.addXP?.(25 + stars * 12, L("스탬프 투어 봉사", "Stamp tour volunteering"));
      K.emit("stampRoute", { stars, friend: C.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const C = S.cur; if (!C) return false; fresh(C); save(); return true; }
    function hint() {
      const C = S.cur; if (!C || !C.friend || C.hinted === C.i) return null; const P = C.ps[C.i];
      let k = 0; while (k < C.path.length && C.path[k] === P.sol[k]) k++;
      if (k >= P.sol.length) return null;
      C.path = P.sol.slice(0, k + 1); C.hinted = C.i; save(); return { at: k + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stamproute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("👣 마을 축제 스탬프 투어", "👣 Village festival stamp tour")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`투어 지도가 인쇄소로 넘어갔어요. 아이들이 도장판을 들고 줄을 선다. 별 ${z.end.stars}개, 봉사 2시간.`, `The tour map goes to the printer. Kids line up with stamp cards. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 마당 길은 다 짰어요. 다음 마당.", "This yard's route is set. Next yard.");
    const why = v => v.clue != null ? L("번호가 찍힌 부스에 다른 순서로 들러요.", "A numbered booth is visited out of order.") : v.left != null ? L(`아직 안 들른 부스가 ${v.left}곳 있어요.`, `${v.left} booths are still unvisited.`) : L("길이 끊겼어요.", "The route has a gap.");
    function open() {
      const parts = [], C = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (C) {
        const P = C.ps[C.i], n = P.n, N = n * n, pos = new Map(C.path.map((c, i) => [c, i + 1])), last = C.path[C.path.length - 1];
        parts.push(el("p", "letter", L(`마당 ${C.i + 1}/2. 1번에서 시작해 옆 칸을 차례로 눌러 길을 이어요. 모든 부스를 한 번씩, 찍힌 번호는 그 순서에. 지난 칸을 누르면 거기까지 되돌려요. 들른 곳 ${C.path.length}/${N}, 틀린 점검 ${C.miss}번.`, `Yard ${C.i + 1}/2. Start at 1 and tap neighboring cells to extend the route. Visit every booth once, and printed numbers in that order. Tap a visited cell to rewind to it. Visited ${C.path.length}/${N}, wrong checks: ${C.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:3px;max-width:${n * 52}px;margin:6px auto`;
        for (let c = 0; c < N; c++) {
          const k = pos.get(c), cl = P.clue[c], wrong = cl && k && k !== cl, b = el("button", null, k ? String(k) : cl ? String(cl) : "");
          b.type = "button"; b.dataset.cell = c;
          b.style.cssText = `aspect-ratio:1;padding:0;font-size:15px;font-weight:${cl ? 800 : 500};border-radius:7px;border:2px solid ${c === last ? "#facc15" : cl ? "#f472b6" : "#334155"};` +
            `background:${wrong ? "#b91c1c" : k ? (cl ? "#9d174d" : "#1e3a8a") : cl ? "#fce7f3" : "#0f172a"};color:${!k && cl ? "#831843" : "#eef2ff"}`;
          b.onclick = () => { tap(c); open(); };
          g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (C.friend && C.hinted !== C.i) { const hb = btn(L(`🙋 ${nm(C.friend)}에게 부탁`, `🙋 Ask ${nm(C.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(C.friend), "이", "가")} 길을 ${z.at}번까지 고쳐 놨어요. "구석 부스는 드나들 길이 둘뿐이야."`, `${nm(C.friend)} fixes the route up to booth ${z.at}. "Corner booths only have two ways in."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 관평동 주민센터에서 주말 마을 축제 스탬프 투어 길을 짤 봉사자를 찾아요.", "Fridays 14:00-17:00, the Gwanpyeong community center needs volunteers to plan the weekend festival stamp tour."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 투어 지도는 벌써 인쇄 중이에요.", "This week's tour map is already at the printer."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("투어 길 짜기는 14~17시예요.", "Route planning runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가요.", "Head to Gwanpyeong-Jeonmin."))); return frame(parts); }
      parts.push(el("p", null, L("주민센터 축제 담당: \"부스마다 도장 하나씩. 아이들이 같은 부스를 두 번 가면 줄이 엉켜. 옆 부스로만 걸어서 모든 부스를 한 번씩 돌게 해 줘. 협찬 부스 몇 곳은 순서가 이미 정해졌어.\"", "Festival organizer: \"One stamp per booth. If kids hit the same booth twice the lines tangle. Make them walk only to the next booth over and visit each once. A few sponsor booths already have fixed slots.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("👣 배치도 받기", "👣 Take the layout"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "👣", color: "#f472b6", t: L("스탬프 투어 길 짜는 중", "Planning the stamp tour"), m: L(`마당 ${S.cur.i + 1}/2`, `Yard ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "👣", color: "#f472b6", t: L("마을 축제 스탬프 투어 봉사", "Festival stamp tour volunteering"), m: L("금 14~17시, 관평동", "Fri 14:00-17:00, Gwanpyeong"), go: open, later: h() < 12 };
    });
    K.stampRoute = { open, start, tap, check, reset, hint, cur, verdict, count, make, get state() { return S; } };
  });
})();
