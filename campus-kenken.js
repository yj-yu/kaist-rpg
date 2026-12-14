/* campus-kenken.js: 🧮 수리과학과 월요일 수학 카페, 숫자 상자 퍼즐. 월요일 14~17시, 수리과학과(E6-1) 건물 카드에서 주마다 한 번.
   - 4x4 칸에 1~4를 넣는다. 가로줄, 세로줄마다 숫자가 한 번씩. 굵은 선 상자마다 목표 수와 셈(+, x, -, /)이 적혀 있고, 상자 안 숫자로 그 셈을 하면 목표가 나와야 한다(-, /는 두 칸, 큰 수에서 작은 수로).
   - 퍼즐 셋. make(seed)는 4x4 라틴 방진 576개 가운데 하나를 고르고 상자를 나눈 뒤, 576개를 다 대 봐서 답이 하나뿐인 것만 쓴다.
   - 칸을 누르면 1 → 2 → 3 → 4 → 빈칸. "맞춰 보기"로 확인. 퍼즐마다 첫 확인에 맞으면 2점, 그 뒤면 1점. 6점이면 별.
   - 친구(우정 1단계)와 오면 퍼즐마다 한 칸을 미리 채워 준다(why kenken). 우정 +2, 별이면 +3.
   - make(seed), check(pz, grid) 순수 함수.
   이벤트 kenken {pts, star, friend, first}
   API: KRPG.kenken = {open(), start(friend), tap(i), submit(), cur(), make, check, state}  저장 "kaist.kenken.v1"  끄기 ?kenken=0, 시험 ?kenkenany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kenken=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.kenken.v1", ANY = /[?&]kenkenany=1\b/.test(location.search), N = 4, ROUNDS = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const LAT = []; (() => { const g = []; const rec = i => { if (i === 16) { LAT.push(g.slice()); return; } const r = i >> 2, c = i & 3; for (let v = 1; v <= 4; v++) { let ok = true; for (let k = 0; k < c; k++) if (g[r * 4 + k] === v) ok = false; for (let k = 0; k < r; k++) if (g[k * 4 + c] === v) ok = false; if (ok) { g[i] = v; rec(i + 1); } } }; rec(0); })();
  const val = (cage, g) => { const xs = cage.cells.map(i => g[i]); if (xs.some(x => !x)) return null; if (cage.op === "=") return xs[0]; if (cage.op === "+") return xs.reduce((a, b) => a + b, 0); if (cage.op === "x") return xs.reduce((a, b) => a * b, 1); if (cage.op === "-") return Math.abs(xs[0] - xs[1]); const big = Math.max(...xs), sm = Math.min(...xs); return big % sm ? -1 : big / sm; };
  const latin = g => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = g[r * N + c]; if (!(v >= 1 && v <= N)) return false; for (let k = 0; k < c; k++) if (g[r * N + k] === v) return false; for (let k = 0; k < r; k++) if (g[k * N + c] === v) return false; } return true; };
  const check = (pz, g) => latin(g) && pz.cages.every(c => val(c, g) === c.t);
  const MEMO = new Map();
  function make(seed) {
    if (MEMO.has(seed)) return MEMO.get(seed);
    const z = build(seed); if (MEMO.size > 30) MEMO.clear(); MEMO.set(seed, z); return z;
  }
  function build(seed) {
    for (let a = 0; a < 400; a++) {
      let v = mix("kk" + seed + ":" + a);
      const R = n => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % n; };
      const sol = LAT[R(LAT.length)], owner = Array(16).fill(-1), cages = [];
      for (let i = 0; i < 16; i++) {
        if (owner[i] >= 0) continue;
        const size = 1 + R(3), cells = [i]; owner[i] = cages.length;
        while (cells.length < size) {
          const nb = [];
          for (const c of cells) { const r = c >> 2, cc = c & 3; [[r - 1, cc], [r + 1, cc], [r, cc - 1], [r, cc + 1]].forEach(([y, x]) => { if (y >= 0 && y < 4 && x >= 0 && x < 4 && owner[y * 4 + x] < 0) nb.push(y * 4 + x); }); }
          if (!nb.length) break; const n = nb[R(nb.length)]; owner[n] = cages.length; cells.push(n);
        }
        let op;
        if (cells.length === 1) op = "=";
        else if (cells.length === 2) { const xs = cells.map(c => sol[c]), ops = ["+", "x", "-"]; if (Math.max(...xs) % Math.min(...xs) === 0) ops.push("/"); op = ops[R(ops.length)]; }
        else op = R(2) ? "+" : "x";
        const cage = { cells, op }; cage.t = val(cage, sol); cages.push(cage);
      }
      if (cages.filter(c => c.op === "=").length > 3) continue;
      const pz = { cages };
      if (LAT.filter(g => check(pz, g)).length !== 1) continue;
      return { cages, sol: sol.slice() };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    const pz = c => make(c.seed + ":" + c.i);
    function fresh(c) {
      const p = pz(c), g = Array(16).fill(0); c.fixed = [];
      if (c.friend) { const cand = p.cages.filter(x => x.op !== "=").flatMap(x => x.cells); const k = cand[mix(c.friend + c.i) % cand.length]; g[k] = p.sol[k]; c.fixed = [k]; }
      c.grid = g; c.tries = 0;
    }
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { seed: wk(), i: 0, pts: 0, friend }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < 16) || c.fixed.includes(i)) return null;
      c.grid[i] = (c.grid[i] + 1) % (N + 1); save(); return c.grid[i];
    }
    function submit() {
      const c = S.cur; if (!c) return null;
      c.tries++; K.clock?.advance?.(5);
      if (!check(pz(c), c.grid)) { save(); return { ok: false }; }
      const got = c.tries === 1 ? 2 : 1; c.pts += got; c.i++;
      if (c.i >= ROUNDS) return { ok: true, got, end: finish() };
      fresh(c); save(); return { ok: true, got };
    }
    function finish() {
      const c = S.cur; S.cur = null;
      const star = c.pts === 6; S.n++; if (star) S.stars++;
      S.last = { day: d(), pts: c.pts, star, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, star ? 3 : 2, "kenken");
      K.rpg?.addXP?.(30 + c.pts * 8 + (star ? 15 : 0), L("수학 카페", "Math cafe"));
      K.life?.add?.("fun", 3);
      K.emit("kenken", { pts: c.pts, star, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kenken"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧮 숫자 상자 퍼즐", "🧮 Number cage puzzle")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const OPS = { "=": "", "+": "+", x: "×", "-": "−", "/": "÷" };
    function board(c) {
      const p = pz(c), own = Array(16); p.cages.forEach((cg, k) => cg.cells.forEach(i => { own[i] = k; }));
      const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:0;max-width:280px;margin:8px 0";
      for (let i = 0; i < 16; i++) {
        const r = i >> 2, cc = i & 3, cg = p.cages[own[i]], head = Math.min(...cg.cells) === i;
        const side = (y, x) => y < 0 || y > 3 || x < 0 || x > 3 || own[y * 4 + x] !== own[i] ? "3px solid #fde68a" : "1px solid #475569";
        const b = btn("", () => { tap(i); open(); }); b.dataset.i = i;
        b.style.cssText = `position:relative;min-width:0;min-height:60px;padding:0;border-radius:0;font-size:22px;background:${c.fixed.includes(i) ? "#334155" : "#1e293b"};color:#e0f2fe;border-top:${side(r - 1, cc)};border-bottom:${side(r + 1, cc)};border-left:${side(r, cc - 1)};border-right:${side(r, cc + 1)}`;
        if (head) { const t = el("span", null, cg.t + OPS[cg.op]); t.style.cssText = "position:absolute;top:2px;left:4px;font-size:11px;color:#fde68a"; b.append(t); }
        if (c.grid[i]) b.append(document.createTextNode(String(c.grid[i])));
        g.append(b);
      }
      return g;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`퍼즐 ${c.i + 1}/${ROUNDS}. 줄마다 1~4가 한 번씩, 상자 셈이 목표와 같게. 지금 ${c.pts}점.`, `Puzzle ${c.i + 1}/${ROUNDS}. Each row and column uses 1-4 once; every cage's math hits its target. Score so far: ${c.pts}.`)));
        if (c.friend && c.i === 0 && !c.tries) parts.push(el("p", "letter", L(`${nm(c.friend)}: "어두운 칸은 내가 채웠어. 한 칸짜리 상자부터 보면 쉬워."`, `${nm(c.friend)}: "I filled the dark square. Start from the one-square cages."`)));
        parts.push(board(c));
        const go = btn(L("✔️ 맞춰 보기", "✔️ Check"), () => {
          const z = submit();
          note = !z.ok ? L("어딘가 셈이 안 맞는다. 줄에 같은 숫자가 둘 있는지도 봐요.", "Some math is off. Check for repeated numbers in a row or column too.") : z.end ? L(`세 판 다 풀었다! 카페 칠판에 이름이 올라간다. 오늘 ${z.end.pts}점${z.end.star ? ", 별 하나!" : "."}`, `All three solved! Your name goes up on the cafe board. ${z.end.pts} points today${z.end.star ? ", plus a star!" : "."}`) : L(`맞았다! (${z.got}점) 다음 퍼즐.`, `Solved! (${z.got} pts) Next puzzle.`);
          open();
        }); go.dataset.check = "1"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`푼 날 ${S.n}번, 별 ${S.stars}개`, `${S.n} cafe days, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, 수리과학과 수학 카페에서 숫자 상자 퍼즐을 풀어요.", "Mondays 14:00-17:00, solve number cage puzzles at the Math Sciences cafe."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주엔 풀었어요. 칠판에 이름이 아직 있다.", "Done this week. Your name is still on the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수학 카페는 14~17시.", "The math cafe runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("카페 지기 대학원생: \"답은 퍼즐마다 하나뿐이에요. 찍지 말고, 안 되는 걸 지워 가요. 커피는 무료.\"", "The grad student running the cafe: \"Every puzzle has exactly one answer. Don't guess; rule things out. Coffee's free.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("☕ 자리 잡기", "☕ Grab a seat"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "E6-1" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#kenken-card")?.remove();
      const box = el("div", "fact"); box.id = "kenken-card";
      const b = btn(L("🧮 수학 카페", "🧮 Math cafe"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧮", color: "#fde68a", t: L("숫자 상자 퍼즐 푸는 중", "Solving number cages"), m: L(`퍼즐 ${S.cur.i + 1}/${ROUNDS}`, `Puzzle ${S.cur.i + 1}/${ROUNDS}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🧮", color: "#fde68a", t: L("수리과학과 수학 카페", "Math Sciences cafe"), m: L("월 14~17시, 수리과학과(E6-1)", "Mon 14:00-17:00, Math Sciences (E6-1)"), go: open, later: h() < 12 };
    });
    K.kenken = { open, start, tap, submit, cur, make, check, get state() { return S; } };
  });
})();
