/* campus-parkdeck.js: 🏞️ 송촌동 쉼터 공원 나무 평상 놓기 봉사. 목요일 10~13시, 주마다 한 번, 대덕 송촌 300m 안.
   - 평상(세 칸, 두 칸, 한 칸)을 가로나 세로로 곧게 놓는다. 평상끼리 옆, 모서리 어디로도 닿으면 안 된다. 줄 옆, 칸 위 숫자는 그 줄 평상 칸 수(배틀십 퍼즐).
   - 판 둘(6x6 평상 여섯, 7x7 평상 일곱). 답이 하나가 될 때까지 몇 칸을 미리 보여 주고, 필요 없는 칸은 다시 뺀다.
   - 칸을 누르면 평상, 빈 땅, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 긴 평상 하나를 놓고 둘레를 비워 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 parkDeck {stars, friend, first}
   API: KRPG.parkDeck = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), valid, solve, make, boats, state}
   저장 "kaist.parkdeck.v1"  끄기 ?parkdeck=0, 시험 ?parkdeckany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]parkdeck=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.parkdeck.v1", ANY = /[?&]parkdeckany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const FLEET = { 6: [3, 2, 2, 1, 1, 1], 7: [3, 3, 2, 2, 1, 1, 1] };
  // 배 칸(1)들을 가로세로 이은 덩어리 길이들(곧은 줄이 아니면 -1)
  function boats(n, g) {
    const seen = new Set(), out = [];
    for (let p = 0; p < n * n; p++) { if (g[p] !== 1 || seen.has(p)) continue; const st = [p], cs = []; seen.add(p); while (st.length) { const u = st.pop(); cs.push(u); const x = u % n, y = (u / n) | 0; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < n && b < n && g[b * n + a] === 1 && !seen.has(b * n + a)) { seen.add(b * n + a); st.push(b * n + a); } } const xs = cs.map(c => c % n), ys = cs.map(c => (c / n) | 0); out.push(new Set(xs).size === 1 || new Set(ys).size === 1 ? cs.length : -1); }
    return out.sort((a, b) => b - a);
  }
  const diagOk = (n, g) => { for (let y = 0; y < n - 1; y++) for (let x = 0; x < n; x++) if (g[y * n + x] === 1) { if (x > 0 && g[(y + 1) * n + x - 1] === 1) return false; if (x < n - 1 && g[(y + 1) * n + x + 1] === 1) return false; } return true; };
  // g: 1 배, 0 물. P = {n, row, col, show}
  function valid(P, g) {
    const n = P.n;
    for (let i = 0; i < n; i++) { let r = 0, c = 0; for (let j = 0; j < n; j++) { if (g[i * n + j] === 1) r++; if (g[j * n + i] === 1) c++; } if (r !== P.row[i] || c !== P.col[i]) return false; }
    for (const [p, v] of P.show) if ((g[p] === 1 ? 1 : 0) !== v) return false;
    return diagOk(n, g) && boats(n, g).join() === FLEET[n].join();
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, g = new Array(N).fill(-1), fx = new Map(P.show), big = FLEET[n][0]; let cnt = 0, first = null, steps = 0;
    const rc = new Array(n).fill(0), cc = new Array(n).fill(0);
    const go = i => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (i === N) { if (boats(n, g).join() === FLEET[n].join()) { cnt++; if (!first) first = g.slice(); } return; }
      const x = i % n, y = (i / n) | 0;
      for (const v of fx.has(i) ? [fx.get(i)] : [0, 1]) {
        if (v === 1) {
          if (rc[y] >= P.row[y] || cc[x] >= P.col[x]) continue;
          if (y > 0 && ((x > 0 && g[i - n - 1] === 1) || (x < n - 1 && g[i - n + 1] === 1))) continue;
          // 가로, 세로 길이가 가장 큰 배를 넘지 않게, 꺾이지 않게
          let h = 1; for (let a = x - 1; a >= 0 && g[y * n + a] === 1; a--) h++; let w = 1; for (let b = y - 1; b >= 0 && g[b * n + x] === 1; b--) w++;
          if (h > big || w > big || (h > 1 && w > 1)) continue;
          if (x > 0 && g[i - 1] === 1 && y > 0 && g[i - 1 - n] === 1) continue;
          if (y > 0 && g[i - n] === 1 && x > 0 && g[i - 1] !== 1 && x < n - 1 && g[i - n + 1] === 1) continue;
        } else {
          // 줄 끝에서 남은 칸이 모자라면 안 됨
          if (P.row[y] - rc[y] > n - 1 - x) continue;
          if (P.col[x] - cc[x] > n - 1 - y) continue;
        }
        if (v === 1 && P.row[y] - rc[y] - 1 > n - 1 - x) continue;
        if (v === 1 && P.col[x] - cc[x] - 1 > n - 1 - y) continue;
        g[i] = v; if (v) { rc[y]++; cc[x]++; }
        go(i + 1);
        if (v) { rc[y]--; cc[x]--; }
      }
      g[i] = -1;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("bt1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 300; t++) {
        const N = n * n, g = new Array(N).fill(0); let ok = true;
        for (const len of FLEET[n]) {
          let put = false;
          for (let k = 0; k < 200 && !put; k++) {
            const hz = R(2), x = R(hz ? n - len + 1 : n), y = R(hz ? n : n - len + 1), cs = []; for (let j = 0; j < len; j++) cs.push(hz ? y * n + x + j : (y + j) * n + x);
            if (cs.some(c => { const cx = c % n, cy = (c / n) | 0; for (let b = cy - 1; b <= cy + 1; b++) for (let a = cx - 1; a <= cx + 1; a++) if (a >= 0 && b >= 0 && a < n && b < n && g[b * n + a]) return true; return false; })) continue;
            cs.forEach(c => g[c] = 1); put = true;
          }
          if (!put) { ok = false; break; }
        }
        if (!ok) continue;
        const row = [], col = []; for (let i = 0; i < n; i++) { let r = 0, c = 0; for (let j = 0; j < n; j++) { r += g[i * n + j]; c += g[j * n + i]; } row.push(r); col.push(c); }
        const P = { n, row, col, show: [] };
        // 답이 하나가 될 때까지 칸을 보여 주고(배 칸 먼저), 필요 없는 것은 다시 뺀다
        const ord = []; for (let p = 0; p < N; p++) ord.push(p); for (let i = N - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        let r = solve(P); for (const p of ord) { if (r.cnt === 1) break; if (P.show.length >= 4) break; if (r.first && r.first[p] === g[p]) continue; P.show.push([p, g[p]]); r = solve(P); }
        if (r.cnt !== 1) continue;
        for (const s of P.show.slice()) { const k = P.show.indexOf(s); P.show.splice(k, 1); if (solve(P).cnt !== 1) P.show.splice(k, 0, s); }
        if (!valid(P, g)) continue;
        return { ...P, sol: g };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 답의 평상 덩어리(칸 목록), 큰 것부터
  const groups = (n, g) => { const seen = new Set(), out = []; for (let p = 0; p < n * n; p++) { if (g[p] !== 1 || seen.has(p)) continue; const st = [p], cs = []; seen.add(p); while (st.length) { const u = st.pop(); cs.push(u); for (const q of [u - 1, u + 1, u - n, u + n]) if (q >= 0 && q < n * n && Math.abs((q % n) - (u % n)) + Math.abs(((q / n) | 0) - ((u / n) | 0)) === 1 && g[q] === 1 && !seen.has(q)) { seen.add(q); st.push(q); } } out.push(cs); } return out.sort((a, b) => b.length - a.length); };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 평상, 2 빈 땅
    const fresh = P => { const g = new Array(P.n * P.n).fill(0); for (const [p, v] of P.show) g[p] = v ? 1 : 2; return g; };
    const locked = (P, p) => P.show.some(s => s[0] === p);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || locked(P, p)) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    const asG = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some((v, p) => v === 1 && !locked(P, p))) return { blank: true };
      if (!valid(P, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "parkDeck");
      K.rpg?.addXP?.(25 + stars * 12, L("공원 평상 봉사", "Park platform volunteering"));
      K.emit("parkDeck", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 아직 제자리에 안 놓인 가장 긴 평상 하나를 놓고 둘레를 빈 땅으로 표시한다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      const gs = groups(n, P.sol), b = gs.find(cs => cs.some(p => c.g[p] !== 1) || cs.some(p => { const x = p % n, y = (p / n) | 0; for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < n && yy < n && !P.sol[yy * n + xx] && c.g[yy * n + xx] === 1) return true; return false; }));
      if (!b) return null;
      for (const p of b) { c.g[p] = 1; const x = p % n, y = (p / n) | 0; for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < n && yy < n && !P.sol[yy * n + xx]) c.g[yy * n + xx] = 2; }
      c.hinted = c.i; save(); return { len: b.length };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "parkdeck"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏞️ 송촌동 쉼터 공원", "🏞️ Songchon rest park")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 48 : 42, M = 26, W = Z * n + M + 6, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1f2937;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const G = asG(c.g);
      for (let i = 0; i < n; i++) {
        let r = 0, k = 0; for (let j = 0; j < n; j++) { r += G[i * n + j]; k += G[j * n + i]; }
        const fc = (got, want) => got === want ? "#86efac" : got > want ? "#fca5a5" : "#e5e7eb";
        add("text", { x: M / 2, y: M + i * Z + Z / 2 + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: fc(r, P.row[i]) }).textContent = P.row[i];
        add("text", { x: M + i * Z + Z / 2, y: M / 2 + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: fc(k, P.col[i]) }).textContent = P.col[i];
      }
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], lk = locked(P, p), g = add("g", { "data-sq": p, style: lk ? "" : "cursor:pointer" });
        if (!lk) g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: M + x * Z + 1, y: M + y * Z + 1, width: Z - 2, height: Z - 2, rx: 4, fill: v === 2 ? "#4d7c0f" : "#65a30d", stroke: lk ? "#fde68a" : "none", "stroke-width": 2 }, g);
        if (v === 2) add("circle", { cx: M + x * Z + Z / 2, cy: M + y * Z + Z / 2, r: 3, fill: "#d9f99d" }, g);
      }
      for (let p = 0; p < n * n; p++) { const x = p % n, y = (p / n) | 0; if (c.g[p] === 1) add("rect", { "pointer-events": "none", x: M + x * Z + 6, y: M + y * Z + 6, width: Z - 12 + (x < n - 1 && c.g[p + 1] === 1 ? 12 : 0), height: Z - 12 + (y < n - 1 && c.g[p + n] === 1 ? 12 : 0), rx: 3, fill: "#b45309", stroke: "#78350f", "stroke-width": 2 }); }
      return sv;
    }
    const fleetTxt = n => { const f = FLEET[n], k = l => f.filter(x => x === l).length; return L(`평상: 세 칸 ${k(3)}개, 두 칸 ${k(2)}개, 한 칸 ${k(1)}개`, `Platforms: ${k(3)} three-square, ${k(2)} two-square, ${k(1)} one-square`); };
    const doneMsg = z => z.end ? L(`평상을 다 놓자 어르신들이 하나씩 자리를 잡고, 그 사이 길로 유모차가 막힘 없이 지나간다. 통장님: "자리도 넉넉하고 길도 시원하네요." 별 ${z.end.stars}개, 봉사 2시간.`, `With every platform down, elders settle in one by one and strollers roll freely along the paths between. Neighborhood head: "Plenty of seats and wide-open paths." ${z.end.stars} stars, 2 volunteer hours.`) : L("이쪽 공원은 다 놓았어요. 더 넓은 쪽으로.", "This side of the park is done. On to the bigger side.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`공원 ${c.i + 1}/2. 나무 평상을 가로나 세로로 곧게 놓아요. 평상끼리는 옆은 물론 모서리로도 닿으면 안 돼요(사이로 사람이 다녀요). 줄 옆과 칸 위 숫자는 그 줄에 평상이 놓이는 칸 수예요. 노란 테 칸은 이미 정해진 자리예요. 한 번 누르면 평상, 두 번 누르면 빈 땅, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Park ${c.i + 1}/2. Lay wooden platforms straight, across or down. Platforms may not touch, not even at corners, so people can walk between. Numbers beside rows and above columns count platform squares in that line. Gold-edged squares are already fixed. Tap once for a platform, twice for open ground, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(el("p", "sub", fleetTxt(P.n)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 배치 확인", "✅ Check layout"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 평상을 하나도 안 놓았어요.", "No platforms placed yet."); else if (z) note = L("통장님이 도면과 맞춰 보니 줄 숫자가 다르거나 평상끼리 닿았거나 평상 길이가 안 맞는다. \"하나씩 다시 세 봐요.\"", "Checking against the plan, a line count is off, platforms touch, or the lengths don't match. \"Count them again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.len}칸 평상 하나는 내가 놓고 둘레를 비워 뒀어. "숫자 0인 줄부터 빈 땅으로 칠하면 긴 평상 자리가 보여."`, `${nm(c.friend)}: I laid one ${z.len}-square platform and cleared around it. "Mark the 0 lines as open ground first and the long platforms show themselves."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 10~13시, 송촌동 쉼터 공원에서 나무 평상 놓을 봉사자를 찾아요.", "Thursdays 10:00-13:00, the Songchon rest park needs volunteers to lay wooden platforms."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 평상은 다 놓았어요. 어르신들이 장기판을 펴셨다.", "This week's platforms are down. The elders have their board games out."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("평상 놓기는 10~13시예요.", "Platform work runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕구 송촌 쪽으로 가요.", "Head to Songchon in Daedeok-gu."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"새 평상이 왔는데 도면엔 줄마다 몇 칸 쓰는지만 적혀 있어요. 평상끼리 모서리라도 붙으면 유모차가 못 지나가니 꼭 띄워 주세요.\"", "Neighborhood head: \"The new platforms came, but the plan only says how many squares each line uses. Keep them apart, even at the corners, or strollers can't get through.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏞️ 도면 받기", "🏞️ Take the plan"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏞️", color: "#65a30d", t: L("평상 놓는 중", "Laying park platforms"), m: L(`공원 ${S.cur.i + 1}/2`, `Park ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🏞️", color: "#65a30d", t: L("공원 평상 봉사", "Park platform volunteering"), m: L("목 10~13시, 대덕 송촌", "Thu 10:00-13:00, Daedeok Songchon"), go: open, later: h() < 8 };
    });
    K.parkDeck = { open, start, tap, check, reset, hint, cur, valid, solve, make, boats, get state() { return S; } };
  });
})();
