/* campus-gutterslant.js: 🌧️ 에너지환경연구센터(N28) 옥상 빗물 홈통 배치 알바. 수요일 14~17시, 주마다 한 번, 건물 카드.
   - 옥상 시험장 칸마다 홈통을 대각선(\\ 또는 /)으로 하나씩 놓는다. 기둥 숫자는 그 기둥에 닿는 홈통 수(사선 퍼즐, Gokigen Naname).
   - 홈통이 닫힌 고리를 이루면 물이 갇혀 안 된다. 판 둘(5x5, 6x6). 답이 하나뿐이고 숫자 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 \\, /, 빈칸 차례. 다 채우고 확인. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 한 줄을 다 놓아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 gutterSlant {stars, friend, first, pay}
   API: KRPG.gutterSlant = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), valid, solve, make, state}
   저장 "kaist.gutterslant.v1"  끄기 ?gutterslant=0, 시험 ?gutterslantany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gutterslant=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.gutterslant.v1", ANY = /[?&]gutterslantany=1\b/.test(location.search), CODE = "N28";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 칸 (x,y) 값 0 "\\" : (x,y)-(x+1,y+1), 1 "/" : (x+1,y)-(x,y+1). 꼭짓점 번호 y*(n+1)+x
  const ends = (n, p, v) => { const x = p % n, y = (p / n) | 0, m = n + 1; return v === 0 ? [y * m + x, (y + 1) * m + x + 1] : [y * m + x + 1, (y + 1) * m + x]; };
  function find(par, a) { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }
  // 고리 없음 + 꼭짓점 숫자(-1 = 없음) 맞음
  function valid(n, clue, g) {
    const m = n + 1, par = [...Array(m * m).keys()], deg = new Array(m * m).fill(0);
    for (let p = 0; p < n * n; p++) { if (g[p] !== 0 && g[p] !== 1) return false; const [a, b] = ends(n, p, g[p]); deg[a]++; deg[b]++; const ra = find(par, a), rb = find(par, b); if (ra === rb) return false; par[ra] = rb; }
    return clue.every((c, v) => c < 0 || deg[v] === c);
  }
  function solve(n, clue, lim = 2) {
    const m = n + 1, N = n * n, g = new Array(N).fill(-1), deg = new Array(m * m).fill(0), left = new Array(m * m).fill(0);
    for (let p = 0; p < N; p++) { const x = p % n, y = (p / n) | 0; [y * m + x, y * m + x + 1, (y + 1) * m + x, (y + 1) * m + x + 1].forEach(v => left[v]++); }
    let cnt = 0, first = null, steps = 0;
    const go = (p, par) => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (p === N) { cnt++; if (!first) first = g.slice(); return; }
      const x = p % n, y = (p / n) | 0, cs = [y * m + x, y * m + x + 1, (y + 1) * m + x, (y + 1) * m + x + 1];
      cs.forEach(v => left[v]--);
      for (const v of [0, 1]) {
        const [a, b] = ends(n, p, v), ra = find(par, a), rb = find(par, b); if (ra === rb) continue;
        deg[a]++; deg[b]++;
        // 이 칸 다음엔 다시 안 오는 꼭짓점: 숫자와 딱 맞아야. 나머지: 넘지 않고 남은 칸으로 채울 수 있어야
        const ok = cs.every(u => clue[u] < 0 || (deg[u] <= clue[u] && deg[u] + left[u] >= clue[u]));
        if (ok) { g[p] = v; const p2 = par.slice(); p2[find(p2, a)] = find(p2, b); go(p + 1, p2); g[p] = -1; }
        deg[a]--; deg[b]--;
      }
      cs.forEach(v => left[v]++);
    };
    go(0, [...Array(m * m).keys()]); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("sl1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 300; t++) {
        const m = n + 1, par = [...Array(m * m).keys()], g = []; let ok = true;
        for (let p = 0; p < n * n; p++) { const f = R(2); let put = -1; for (const w of [f, 1 - f]) { const [a, b] = ends(n, p, w), ra = find(par, a), rb = find(par, b); if (ra !== rb) { par[ra] = rb; put = w; break; } } if (put < 0) { ok = false; break; } g.push(put); }
        if (!ok) continue;
        const deg = new Array(m * m).fill(0); g.forEach((w, p) => { const [a, b] = ends(n, p, w); deg[a]++; deg[b]++; });
        const clue = deg.slice(), ord = [...clue.keys()]; for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const u of ord) { const x = clue[u]; clue[u] = -1; if (solve(n, clue).cnt !== 1) clue[u] = x; }
        return { n, clue, sol: g };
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
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.n * P.n).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // -1 빈칸 -> 0 "\" -> 1 "/" -> -1
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = c.g[p] === 1 ? -1 : c.g[p] + 1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(x => x < 0)) return { blank: true };
      if (!valid(P.n, P.clue, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("옥상 홈통 배치 알바", "Rooftop gutter shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "gutterSlant");
      K.rpg?.addXP?.(20 + stars * 12, L("옥상 홈통 배치", "Rooftop gutter layout"));
      K.emit("gutterSlant", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      let best = -1, bo = 0; for (let y = 0; y < n; y++) { let o = 0; for (let x = 0; x < n; x++) if (c.g[y * n + x] !== P.sol[y * n + x]) o++; if (o > bo) { bo = o; best = y; } }
      if (best < 0) return null;
      for (let x = 0; x < n; x++) c.g[best * n + x] = P.sol[best * n + x];
      c.hinted = c.i; save(); return { row: best + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gutterslant"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌧️ 에너지환경연구센터 옥상 시험장", "🌧️ N28 rooftop test deck")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, m = n + 1, Z = n === 5 ? 54 : 46, W = Z * n + 24, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#475569;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const X = i => 12 + i * Z;
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, g = add("g", { "data-cell": p, style: "cursor:pointer" }); g.addEventListener("click", () => { cycle(p); open(); });
        add("rect", { x: X(x) + 1, y: X(y) + 1, width: Z - 2, height: Z - 2, fill: "#94a3b8", rx: 3 }, g);
        const v = c.g[p]; if (v >= 0) add("line", v === 0 ? { x1: X(x) + 4, y1: X(y) + 4, x2: X(x + 1) - 4, y2: X(y + 1) - 4 } : { x1: X(x + 1) - 4, y1: X(y) + 4, x2: X(x) + 4, y2: X(y + 1) - 4 }, g).setAttribute("style", "stroke:#0ea5e9;stroke-width:7;stroke-linecap:round");
      }
      for (let u = 0; u < m * m; u++) if (P.clue[u] >= 0) {
        const x = u % m, y = (u / m) | 0; add("circle", { cx: X(x), cy: X(y), r: 10, fill: "#f8fafc", stroke: "#0f172a", "stroke-width": 2 });
        add("text", { x: X(x), y: X(y) + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: "#0f172a" }).textContent = P.clue[u];
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`호스로 물을 뿌리자 빗물이 홈통을 타고 옥상 끝까지 막힘 없이 흘러 나간다. 연구원: "고인 데가 하나도 없네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The hose test runs water down every gutter and off the roof without a single trap. Researcher: "Not one puddle." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 구역은 통과. 옆 구역으로.", "This section passes. On to the next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`구역 ${c.i + 1}/2. 칸마다 홈통을 대각선으로 하나씩 놓아요. 기둥 숫자는 그 기둥에 닿는 홈통 수예요. 홈통이 닫힌 고리를 만들면 물이 갇혀요. 칸을 누르면 \\, /, 빈칸 차례. 틀린 확인 ${c.miss}번.`, `Section ${c.i + 1}/2. Put one diagonal gutter in each square. A post's number is how many gutters touch it. Gutters must never form a closed loop, or water gets trapped. Tap a square: \\, /, blank. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 물 뿌려 보기", "✅ Hose test"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈칸이 있어요.", "Some squares are still empty."); else if (z) note = L("물을 뿌리자 어딘가 물이 갇히거나 기둥 숫자가 안 맞는다. 연구원: \"고리가 생겼는지 봐요.\"", "Water gets trapped somewhere or a post count is off. Researcher: \"Check for a closed loop.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.row}번째 줄은 내가 놓았어. "0 기둥 둘레는 다 비껴 가고, 4 기둥은 네 칸이 다 그쪽을 향해. 모서리 1부터 봐."`, `${nm(c.friend)}: I laid row ${z.row}. "Every square around a 0 post slants away; a 4 post has all four pointing at it. Start from the corner 1s."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 14~17시, 에너지환경연구센터 옥상 시험장에서 빗물 홈통 놓을 알바를 구해요.", "Wednesdays 14:00-17:00, the N28 rooftop test deck hires help laying rain gutters."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 홈통은 다 놓았어요. 옥상이 보송하다.", "This week's gutters are laid. The roof is dry."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("홈통 배치는 14~17시예요.", "Gutter work runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"빗물 재활용 시험용 옥상이에요. 칸마다 홈통을 대각선으로 놓는데, 기둥마다 이어 붙일 홈통 수가 정해져 있어요. 홈통이 빙 둘러 고리가 되면 물이 갇혀서 썩어요.\"", "Researcher: \"This roof tests rainwater reuse. Each square gets a diagonal gutter, and each post takes a set number of them. If gutters close into a loop, water gets trapped and goes stale.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🌧️ 홈통 받기", "🌧️ Take the gutters"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#gutterslant-card")?.remove();
      const box = el("div", "fact"); box.id = "gutterslant-card";
      const b = btn(L("🌧️ 옥상 홈통 알바", "🌧️ Rooftop gutter shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌧️", color: "#0284c7", t: L("옥상 홈통 놓는 중", "Laying rooftop gutters"), m: L(`구역 ${S.cur.i + 1}/2`, `Section ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🌧️", color: "#0284c7", t: L("옥상 홈통 알바", "Rooftop gutter shift"), m: L("수 14~17시, 에너지환경연구센터(N28)", "Wed 14:00-17:00, N28"), go: open, later: h() < 12 };
    });
    K.gutterSlant = { open, start, cycle, check, reset, hint, cur, valid, solve, make, get state() { return S; } };
  });
})();
