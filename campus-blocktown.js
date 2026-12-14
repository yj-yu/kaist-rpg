/* campus-blocktown.js: 🏗️ 노은 작은도서관 어린이 블록 도시 봉사. 목요일 16~19시, 주마다 한 번, 노은 300m 안.
   - 아이들이 블록 탑으로 도시를 지었다. 줄마다, 칸마다 높이 1..n 탑이 하나씩(라틴 방진).
   - 판 바깥 숫자는 그쪽에서 바라볼 때 보이는 탑 수(앞의 더 높은 탑에 가린 탑은 안 보임). 빈 단서도 있다.
   - 단서로 높이를 모두 되살리면 끝. 답이 하나뿐인 판만 낸다(단서를 하나씩 지워도 답이 하나일 때까지만 지움).
   - 판 둘(4x4, 5x5). 칸을 누르면 높이가 빈칸, 1, 2, ... 차례로 바뀐다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 칸 하나를 고치거나 빈칸 하나를 채워 준다(why blockTown, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 blockTown {stars, friend, first}
   API: KRPG.blockTown = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), seen, clues, count, verdict, make, state}
   저장 "kaist.blocktown.v1"  끄기 ?blocktown=0, 시험 ?blocktownany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blocktown=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.blocktown.v1", ANY = /[?&]blocktownany=1\b/.test(location.search), PLACE = "noeun";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 줄 하나를 앞에서 볼 때 보이는 탑 수
  const seen = a => { let m = 0, k = 0; for (const x of a) if (x > m) { m = x; k++; } return k; };
  const lines = (n, g) => {
    const col = c => Array.from({ length: n }, (_, r) => g[r * n + c]), row = r => g.slice(r * n, r * n + n);
    // 단서 순서: 위(왼→오), 아래(왼→오), 왼(위→아래), 오른(위→아래)
    return [...Array.from({ length: n }, (_, c) => col(c)), ...Array.from({ length: n }, (_, c) => col(c).reverse()), ...Array.from({ length: n }, (_, r) => row(r)), ...Array.from({ length: n }, (_, r) => row(r).reverse())];
  };
  const clues = (n, g) => lines(n, g).map(seen);
  // 단서 cl(0은 빈 단서)에 맞는 답 수(최대 cap)
  function count(n, cl, cap = 2) {
    const perms = []; const pm = (a, used) => { if (a.length === n) { perms.push(a.slice()); return; } for (let v = 1; v <= n; v++) if (!(used >> v & 1)) { a.push(v); pm(a, used | 1 << v); a.pop(); } }; pm([], 0);
    const rows = Array.from({ length: n }, (_, r) => perms.filter(p => (!cl[2 * n + r] || seen(p) === cl[2 * n + r]) && (!cl[3 * n + r] || seen(p.slice().reverse()) === cl[3 * n + r])));
    const g = Array(n * n).fill(0), colUsed = Array(n).fill(0); let found = 0, sol = null;
    const go = r => {
      if (found >= cap) return;
      if (r === n) {
        for (let c = 0; c < n; c++) { const col = Array.from({ length: n }, (_, k) => g[k * n + c]); if ((cl[c] && seen(col) !== cl[c]) || (cl[n + c] && seen(col.reverse()) !== cl[n + c])) return; }
        found++; if (!sol) sol = g.slice(); return;
      }
      for (const p of rows[r]) {
        let ok = true; for (let c = 0; c < n; c++) if (colUsed[c] >> p[c] & 1) { ok = false; break; }
        if (!ok) continue;
        // 위 단서 부분 검사: 맨 윗줄부터 지금까지 보이는 수가 단서를 넘으면 버림
        let bad = false; for (let c = 0; c < n && !bad; c++) { if (!cl[c]) continue; let m = 0, k = 0; for (let q = 0; q < r; q++) if (g[q * n + c] > m) { m = g[q * n + c]; k++; } if (p[c] > m) k++; if (k > cl[c]) bad = true; }
        if (bad) continue;
        for (let c = 0; c < n; c++) { g[r * n + c] = p[c]; colUsed[c] |= 1 << p[c]; }
        go(r + 1);
        for (let c = 0; c < n; c++) { colUsed[c] &= ~(1 << p[c]); g[r * n + c] = 0; }
      }
    };
    go(0); return { n: found, sol };
  }
  // 칸 g(0 빈칸) 판정: 빈칸 수, 겹친 줄, 어긋난 단서 번호
  function verdict(n, cl, g) {
    const empty = g.filter(x => !x).length; let dup = null, bad = null;
    for (let i = 0; i < n && !dup; i++) { const r = g.slice(i * n, i * n + n).filter(Boolean), c = Array.from({ length: n }, (_, k) => g[k * n + i]).filter(Boolean); if (new Set(r).size < r.length) dup = ["row", i]; else if (new Set(c).size < c.length) dup = ["col", i]; }
    if (!empty && !dup) { const got = clues(n, g); bad = cl.findIndex((x, k) => x && x !== got[k]); if (bad < 0) bad = null; }
    return { empty, dup, bad, ok: !empty && !dup && bad == null };
  }
  function make(seed) {
    let v = mix("bt" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      for (let t = 0; t < 30; t++) {
        // 순환 라틴 방진을 줄, 칸, 숫자 섞기
        const rp = shuf([...Array(n).keys()]), cp = shuf([...Array(n).keys()]), vp = shuf([...Array(n).keys()].map(x => x + 1));
        const g = Array.from({ length: n * n }, (_, i) => vp[(rp[(i / n) | 0] + cp[i % n]) % n]);
        const cl = clues(n, g); if (count(n, cl).n !== 1) continue;
        for (const k of shuf([...cl.keys()])) { const keep = cl[k]; cl[k] = 0; if (count(n, cl).n !== 1) cl[k] = keep; }
        if (cl.filter(Boolean).length > 4 * n - 3) continue;
        return { n, cl, sol: g };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.g = Array(P.n * P.n).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i]; if (!(x >= 0 && x < P.n * P.n)) return null;
      c.g[x] = (c.g[x] + 1) % (P.n + 1); save(); return c.g[x];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.n, P.cl, c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "blockTown");
      K.rpg?.addXP?.(25 + stars * 12, L("어린이 블록 도시 봉사", "Kids' block town volunteering"));
      K.emit("blockTown", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.g.findIndex((v, k) => v && v !== P.sol[k]); const fix = x >= 0;
      if (!fix) x = c.g.findIndex(v => !v); if (x < 0) return null;
      c.g[x] = P.sol[x]; c.hinted = c.i; save(); return { x, v: P.sol[x], fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blocktown"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏗️ 어린이 블록 도시", "🏗️ Kids' block town")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`아이들이 "우리 도시랑 똑같아!" 하며 박수를 친다. 사서 선생님이 사진을 찍어 게시판에 붙이신다. 별 ${z.end.stars}개, 봉사 2시간.`, `The kids clap: "That's exactly our town!" The librarian pins a photo on the board. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 도시는 다 맞췄어요. 다음 모둠.", "This town matches. Next group.");
    const SIDE = [["위", "top"], ["아래", "bottom"], ["왼쪽", "left"], ["오른쪽", "right"]];
    const why = (z, n) => z.dup ? L(`${z.dup[0] === "row" ? "가로" : "세로"} ${z.dup[1] + 1}번째 줄에 같은 높이가 둘 있어요.`, `${z.dup[0] === "row" ? "Row" : "Column"} ${z.dup[1] + 1} has a repeated height.`) : z.empty ? L(`빈칸이 ${z.empty}개 남았어요.`, `${z.empty} empty cells left.`) : L(`${SIDE[(z.bad / n) | 0][0]} ${(z.bad % n) + 1}번째 단서와 안 맞아요.`, `Doesn't match ${SIDE[(z.bad / n) | 0][1]} clue ${(z.bad % n) + 1}.`);
    const TONE = ["#1e293b", "#fde68a", "#fbbf24", "#f59e0b", "#d97706", "#b45309"];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`모둠 ${c.i + 1}/2. 줄마다, 칸마다 높이 1~${n} 탑이 하나씩 있어요. 바깥 숫자는 그쪽에서 보이는 탑 수(높은 탑 뒤는 가려요). 칸을 누르면 높이가 바뀌어요. 틀린 점검 ${c.miss}번.`, `Group ${c.i + 1}/2. Each row and column has one tower of each height 1-${n}. Outside numbers count towers visible from that side (taller ones hide those behind). Tap a cell to change its height. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n + 2},1fr);gap:3px;max-width:${(n + 2) * 46}px;margin:6px auto`;
        const clue = k => { const s = el("div", null, P.cl[k] ? String(P.cl[k]) : ""); s.style.cssText = "display:flex;align-items:center;justify-content:center;font-weight:700;color:#fde047;aspect-ratio:1"; return s; };
        for (let r = -1; r <= n; r++) for (let q = -1; q <= n; q++) {
          if ((r < 0 || r === n) && (q < 0 || q === n)) { g.append(el("div")); continue; }
          if (r < 0) { g.append(clue(q)); continue; }
          if (r === n) { g.append(clue(n + q)); continue; }
          if (q < 0) { g.append(clue(2 * n + r)); continue; }
          if (q === n) { g.append(clue(3 * n + r)); continue; }
          const x = r * n + q, v = c.g[x], k = el("button", null, v ? String(v) : ""); k.type = "button"; k.dataset.cell = x;
          k.style.cssText = `aspect-ratio:1;padding:0;font-size:18px;font-weight:800;border-radius:6px;border:1px solid #475569;color:#0f172a;background:${TONE[Math.round(v * 5 / n)]}`;
          k.onclick = () => { tap(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z, n); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 비우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 탑 하나를 ${z.fix ? "고쳤어요" : "세웠어요"}. "1이 보이는 쪽 맨 앞은 제일 높은 탑이야. 거기서 풀어 봐."`, `${nm(c.friend)} ${z.fix ? "fixes" : "places"} one tower. "Where a side sees just 1, the front tower is the tallest. Start there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 16~19시, 노은 작은도서관에서 아이들 블록 놀이를 도울 봉사자를 찾아요.", "Thursdays 16:00-19:00, the Noeun little library needs volunteers for kids' block play."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 블록 도시는 다 맞췄어요. 아이들이 벌써 다음 도시를 짓는다.", "This week's block towns are done. The kids are already building the next."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("블록 놀이는 16~19시예요.", "Block play is 16:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가요.", "Head to Noeun."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"아이들이 블록 도시를 지었다가 무너뜨렸어요. 사방에서 '탑이 몇 개 보였다'고 적어 둔 쪽지만 남았는데, 도시를 다시 세워 줄래요?\"", "Librarian: \"The kids built a block town and knocked it down. All that's left are notes from each side saying how many towers they could see. Can you rebuild it?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏗️ 쪽지 받기", "🏗️ Take the notes"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏗️", color: "#fbbf24", t: L("블록 도시 맞추는 중", "Rebuilding the block town"), m: L(`모둠 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🏗️", color: "#fbbf24", t: L("어린이 블록 도시 봉사", "Kids' block town volunteering"), m: L("목 16~19시, 노은", "Thu 16:00-19:00, Noeun"), go: open, later: h() < 14 };
    });
    K.blockTown = { open, start, tap, check, reset, hint, cur, seen, clues, count, verdict, make, get state() { return S; } };
  });
})();
