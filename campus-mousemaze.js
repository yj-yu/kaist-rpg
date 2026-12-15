/* campus-mousemaze.js: 🐭 대전질환모델동물센터(E18) 생쥐 놀이방 터널 잇기 알바. 화요일 14~17시, 주마다 한 번, 건물 카드.
   - 터널 칸은 모두 하나로 이어지고 2x2로 뭉치면 안 된다. 쉼터 상자 숫자는 둘레 여덟 칸에서 터널이 이어진 덩어리 길이들(타파 퍼즐, Tapa). 상자 칸엔 터널이 없다.
   - 판 둘(5x5, 6x6). 답이 하나가 될 때까지 상자를 더하고 필요 없는 상자는 다시 뺀다.
   - 칸을 누르면 터널, 빈칸, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 상자 하나 둘레 여덟 칸을 바로잡아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 mouseMaze {stars, friend, first, pay}
   API: KRPG.mouseMaze = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), runs, valid, solve, make, state}
   저장 "kaist.mousemaze.v1"  끄기 ?mousemaze=0, 시험 ?mousemazeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mousemaze=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.mousemaze.v1", ANY = /[?&]mousemazeany=1\b/.test(location.search), CODE = "E18";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 둘레 여덟 칸(시계 방향)
  const RING = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
  // 둘레에서 터널 칸이 이어진 덩어리 길이들(작은 것부터), 판 밖은 빈칸
  function runs(n, g, p) {
    const x = p % n, y = (p / n) | 0, r = RING.map(([a, b]) => { const u = x + a, v = y + b; return u >= 0 && v >= 0 && u < n && v < n && g[v * n + u] === 1 ? 1 : 0; });
    if (r.every(v => v)) return [8];
    const s = r.indexOf(0), out = []; let k = 0;
    for (let i = 1; i <= 8; i++) { const v = r[(s + i) % 8]; if (v) k++; else if (k) { out.push(k); k = 0; } }
    return out.sort((a, b) => a - b);
  }
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  // clue[p] = 숫자 배열(상자) 또는 null. g[p] = 1 터널, 0 빈칸
  function valid(n, clue, g) {
    const N = n * n, cells = [];
    for (let p = 0; p < N; p++) { if (clue[p]) { if (g[p] === 1 || !same(runs(n, g, p), clue[p])) return false; } else if (g[p] === 1) cells.push(p); }
    if (!cells.length) return false;
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x; if (g[p] === 1 && g[p + 1] === 1 && g[p + n] === 1 && g[p + n + 1] === 1) return false; }
    const seen = new Set([cells[0]]), st = [cells[0]]; while (st.length) { const u = st.pop(); for (const q of nbr(n, u)) if (g[q] === 1 && !seen.has(q)) { seen.add(q); st.push(q); } }
    return seen.size === cells.length;
  }
  function solve(n, clue, lim = 2) {
    const N = n * n, g = new Array(N).fill(-1); let cnt = 0, first = null, steps = 0;
    const trig = Array.from({ length: N }, () => []);
    for (let p = 0; p < N; p++) if (clue[p]) { const x = p % n, y = (p / n) | 0; trig[Math.min(n - 1, y + 1) * n + Math.min(n - 1, x + 1)].push(p); }
    // 아직 안 정한 칸은 터널로 보고 셌을 때 칸 수 합이 모자라면 버림(일찍 가지치기)
    const sum = a => a.reduce((s, v) => s + v, 0);
    const cap = p => { const x = p % n, y = (p / n) | 0; let k = 0; for (const [a, b] of RING) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < n && v < n && g[v * n + u] !== 0) k++; } return k >= sum(clue[p]); };
    const ringOf = Array.from({ length: N }, () => []); for (let p = 0; p < N; p++) if (clue[p]) { const x = p % n, y = (p / n) | 0; for (const [a, b] of RING) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < n && v < n) ringOf[v * n + u].push(p); } }
    const go = i => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (i === N) { if (valid(n, clue, g)) { cnt++; if (!first) first = g.slice(); } return; }
      const x = i % n, y = (i / n) | 0;
      for (const v of clue[i] ? [0] : [1, 0]) {
        g[i] = v;
        if (v === 1 && x > 0 && y > 0 && g[i - 1] === 1 && g[i - n] === 1 && g[i - n - 1] === 1) continue;
        let ok = true;
        if (v === 0) for (const p of ringOf[i]) if (!cap(p)) { ok = false; break; }
        if (ok) for (const p of trig[i]) { const t = g.map(q => q === 1 ? 1 : 0); if (!same(runs(n, t, p), clue[p])) { ok = false; break; } }
        if (ok) go(i + 1);
      }
      g[i] = -1;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("tp1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 400; t++) {
        const g = new Array(N).fill(0), want = Math.round(N * (0.42 + R(12) / 100));
        g[R(N)] = 1; let sz = 1;
        const sq = p => { const x = p % n, y = (p / n) | 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const u = x + a, w = y + b; if (u < 0 || w < 0 || u >= n - 1 || w >= n - 1) continue; const q = w * n + u; if (g[q] && g[q + 1] && g[q + n] && g[q + n + 1]) return true; } return false; };
        for (let k = 0; k < 600 && sz < want; k++) { const fr = []; for (let p = 0; p < N; p++) if (!g[p] && nbr(n, p).some(q => g[q])) fr.push(p); if (!fr.length) break; const p = fr[R(fr.length)]; g[p] = 1; if (sq(p)) g[p] = 0; else sz++; }
        if (sz < want - 2) continue;
        // 빈칸 가운데 상자(숫자) 자리를 섞어 하나씩 더하며 답이 하나가 될 때까지
        const emp = []; for (let p = 0; p < N; p++) if (!g[p]) emp.push(p); for (let i = emp.length - 1; i > 0; i--) { const j = R(i + 1); [emp[i], emp[j]] = [emp[j], emp[i]]; }
        const clue = new Array(N).fill(null); let r = { cnt: 2 };
        for (const p of emp) { if (r.cnt === 1) break; if (runs(n, g, p).length === 0 && R(3)) continue; clue[p] = runs(n, g, p); if (!clue[p].length) clue[p] = [0]; r = solve(n, clue.map(c => c && c[0] === 0 ? [] : c)); }
        if (r.cnt !== 1) continue;
        for (let p = 0; p < N; p++) if (clue[p]) { const k = clue[p]; clue[p] = null; if (solve(n, clue.map(c => c && c[0] === 0 ? [] : c)).cnt !== 1) clue[p] = k; }
        const cl = clue.map(c => c && c[0] === 0 ? [] : c);
        if (!valid(n, cl, g)) continue;
        return { n, clue: cl, sol: g };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 터널, 2 빈칸 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.clue[p]) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    const asG = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P.n, P.clue, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("생쥐 터널 알바", "Mouse tunnel shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "mouseMaze");
      K.rpg?.addXP?.(20 + stars * 12, L("생쥐 놀이 터널", "Mouse play tunnels"));
      K.emit("mouseMaze", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 상자 하나의 둘레 여덟 칸을 바로잡아 준다
    const ringCells = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; for (const [a, b] of RING) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < n && v < n && !(u === x && v === y)) o.push(v * n + u); } return o; };
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = -1;
      for (let p = 0; p < P.n * P.n; p++) { if (!P.clue[p]) continue; let o = 0; for (const q of ringCells(P.n, p)) if (!P.clue[q] && (c.g[q] === 1) !== !!P.sol[q]) o++; if (o > bo) { bo = o; best = p; } }
      if (best < 0) return null;
      for (const q of ringCells(P.n, best)) if (!P.clue[q]) c.g[q] = P.sol[q] ? 1 : 2;
      c.hinted = c.i; save(); return { cell: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mousemaze"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐭 동물센터 생쥐 놀이방", "🐭 Animal center mouse playroom")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 56 : 48, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#e7e5e4;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z;
        if (P.clue[p]) {
          add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 6, fill: "#78350f" });
          const ok = same(runs(n, asG(c.g), p), P.clue[p]);
          add("text", { x: X + Z / 2, y: Y + Z / 2 + 6, "text-anchor": "middle", "font-size": P.clue[p].length > 2 ? 13 : 17, "font-weight": 700, fill: ok ? "#bbf7d0" : "#fde68a" }).textContent = P.clue[p].length ? P.clue[p].join(" ") : "0";
          continue;
        }
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 3, fill: v === 1 ? "#0ea5e9" : "#fafaf9", stroke: "#d6d3d1" }, g);
        if (v === 2) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: 3, fill: "#a8a29e" }, g);
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 터널을 끼우자 생쥐들이 한 줄로 이어진 터널을 따라 놀이방을 한 바퀴 누빈다. 사육사: "막힌 데도, 뭉쳐서 숨 막히는 데도 없네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last tube in, the mice scurry through one connected tunnel all around the playroom. Keeper: "No dead ends, no stuffy clumps." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 놀이방은 통과. 더 넓은 방으로.", "This playroom passes. On to the bigger one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`놀이방 ${c.i + 1}/2. 터널 칸은 모두 하나로 이어져야 하고, 2x2로 뭉치면 안 돼요(바람이 안 통해요). 갈색 쉼터 상자 숫자는 상자 둘레 여덟 칸에서 터널이 이어진 덩어리마다 몇 칸인지예요(숫자가 둘이면 끊긴 덩어리 둘). 상자 칸엔 터널이 못 지나가요. 한 번 누르면 터널, 두 번 누르면 빈칸, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Playroom ${c.i + 1}/2. All tunnel squares must link into one network, with no 2x2 clump (no airflow). Each brown shelter box lists the tunnel runs among its eight surrounding squares (two numbers mean two separate runs). Tunnels can't pass through boxes. Tap once for tunnel, twice for empty, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 생쥐 풀어 보기", "✅ Let the mice in"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 터널을 하나도 안 놓았어요.", "No tunnels placed yet."); else if (z) note = L("생쥐를 풀어 보니 터널이 끊겼거나 뭉친 데가 있거나 상자 둘레가 숫자와 다르다. 사육사: \"상자 하나씩 다시 봐요.\"", "With the mice in, a tunnel is cut off, clumped, or a box's surroundings don't match. Keeper: \"Check each box again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 상자 하나 둘레는 내가 맞춰 놨어. "큰 숫자 상자 둘레부터 채우고, 0 상자 둘레는 다 비워."`, `${nm(c.friend)}: I set the squares around one box. "Fill around the big-number boxes first, and clear everything around a 0."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 14~17시, 동물센터에서 생쥐 놀이방 터널 바꿔 끼울 알바를 구해요.", "Tuesdays 14:00-17:00, the animal center hires help rearranging the mouse playroom tunnels."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 놀이방은 다 바꿨어요. 생쥐들이 터널 안에서 잠들었다.", "This week's playrooms are done. The mice are napping in the tunnels."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("놀이방 작업은 14~17시예요.", "Playroom work runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("사육사: \"생쥐들이 지루하지 않게 매주 터널 배치를 바꿔요. 쉼터 상자마다 둘레에 터널이 어떻게 붙는지 적어 뒀으니 그대로 맞춰 주세요. 터널은 끊기면 안 되고 뭉쳐도 안 돼요.\"", "Keeper: \"We change the tunnel layout every week so the mice stay curious. Each shelter box notes how tunnels sit around it, so match that. Tunnels can't break apart or clump.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🐭 배치표 받기", "🐭 Take the layout"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#mousemaze-card")?.remove();
      const box = el("div", "fact"); box.id = "mousemaze-card";
      const b = btn(L("🐭 생쥐 터널 알바", "🐭 Mouse tunnel shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐭", color: "#0ea5e9", t: L("생쥐 터널 잇는 중", "Linking mouse tunnels"), m: L(`놀이방 ${S.cur.i + 1}/2`, `Playroom ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🐭", color: "#0ea5e9", t: L("생쥐 터널 알바", "Mouse tunnel shift"), m: L("화 14~17시, 동물센터(E18)", "Tue 14:00-17:00, E18"), go: open, later: h() < 12 };
    });
    K.mouseMaze = { open, start, tap, check, reset, hint, cur, runs, valid, solve, make, get state() { return S; } };
  });
})();
