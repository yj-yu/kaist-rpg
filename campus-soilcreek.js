/* campus-soilcreek.js: 🏜️ 지오센트리퓨지 실험동(W16) 지반 모형 흙 채우기 알바. 토요일 13~16시, 주마다 한 번, 건물 카드.
   - 모형 상자 칸마다 흙을 채우거나 비운다. 기둥 숫자는 그 기둥 둘레 네 칸(가장자리는 그보다 적게) 가운데 흙 채운 칸 수(크리크 퍼즐, Creek).
   - 빈 칸은 모두 변으로 이어져야 한다(모형 안 물길). 판 둘(5x5, 6x6). 답이 하나뿐이고 숫자 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 흙, 빈 칸 표시, 모름 차례. 모름은 빈 칸으로 친다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 한 줄을 다 채워 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 soilCreek {stars, friend, first, pay}
   API: KRPG.soilCreek = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), around, valid, solve, make, state}
   저장 "kaist.soilcreek.v1"  끄기 ?soilcreek=0, 시험 ?soilcreekany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]soilcreek=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.soilcreek.v1", ANY = /[?&]soilcreekany=1\b/.test(location.search), CODE = "W16";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 꼭짓점 u=(x,y) 둘레 칸들
  const around = (n, u) => { const m = n + 1, x = u % m, y = (u / m) | 0, o = []; for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const cx = x + dx, cy = y + dy; if (cx >= 0 && cy >= 0 && cx < n && cy < n) o.push(cy * n + cx); } return o; };
  function whitesOk(n, g) { const s0 = g.findIndex(x => !x); if (s0 < 0) return false; const seen = new Set([s0]), st = [s0]; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (!g[t] && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === g.filter(x => !x).length; }
  // g[p]=1 흙 채움. 꼭짓점 숫자 맞고 빈 칸은 모두 이어짐
  function valid(n, clue, g) { return clue.every((c, u) => c < 0 || around(n, u).filter(p => g[p] === 1).length === c) && whitesOk(n, g.map(x => x === 1 ? 1 : 0)); }
  function solve(n, clue, lim = 2) {
    const m = n + 1, N = n * n, g = new Array(N).fill(-1), A = [...Array(m * m).keys()].map(u => around(n, u));
    const touch = [...Array(N).keys()].map(p => { const x = p % n, y = (p / n) | 0; return [y * m + x, y * m + x + 1, (y + 1) * m + x, (y + 1) * m + x + 1].filter(u => clue[u] >= 0); });
    let cnt = 0, first = null, steps = 0;
    const go = p => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (p === N) { if (whitesOk(n, g)) { cnt++; if (!first) first = g.slice(); } return; }
      for (const v of [0, 1]) {
        g[p] = v;
        const ok = touch[p].every(u => { let k = 0, un = 0; for (const q of A[u]) { if (g[q] === 1) k++; else if (g[q] < 0) un++; } return k <= clue[u] && k + un >= clue[u]; });
        if (ok) go(p + 1);
        g[p] = -1;
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("ck1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 400; t++) {
        const N = n * n, g = new Array(N).fill(0), ord = [...Array(N).keys()];
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        const want = Math.round(N * (0.38 + R(8) / 100)); let k = 0;
        for (const p of ord) { if (k >= want) break; g[p] = 1; if (!whitesOk(n, g)) g[p] = 0; else k++; }
        const m = n + 1, clue = [...Array(m * m).keys()].map(u => around(n, u).filter(p => g[p]).length);
        if (solve(n, clue).cnt !== 1) continue;
        const o2 = [...clue.keys()]; for (let i = o2.length - 1; i > 0; i--) { const j = R(i + 1); [o2[i], o2[j]] = [o2[j], o2[i]]; }
        for (const u of o2) { const x = clue[u]; clue[u] = -1; if (solve(n, clue).cnt !== 1) clue[u] = x; }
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
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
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
    // -1 모름 -> 1 흙 -> 0 빈 칸 -> -1
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = c.g[p] < 0 ? 1 : c.g[p] === 1 ? 0 : -1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(x => x === 1)) return { blank: true };
      if (!valid(P.n, P.clue, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("지반 모형 흙 채우기 알바", "Soil model shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "soilCreek");
      K.rpg?.addXP?.(20 + stars * 12, L("지반 모형 흙 채우기", "Soil model fill"));
      K.emit("soilCreek", { stars, friend: c.friend, first: S.n === 1, pay });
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
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "soilcreek"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏜️ 지오센트리퓨지 실험동 모형 상자", "🏜️ W16 centrifuge model box")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, m = n + 1, Z = n === 5 ? 54 : 46, W = Z * n + 24, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#475569;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const X = i => 12 + i * Z;
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, g = add("g", { "data-cell": p, style: "cursor:pointer" }); g.addEventListener("click", () => { cycle(p); open(); });
        add("rect", { x: X(x) + 1, y: X(y) + 1, width: Z - 2, height: Z - 2, fill: "#94a3b8", rx: 3 }, g);
        const v = c.g[p]; g.firstChild.setAttribute("fill", v === 1 ? "#92400e" : v === 0 ? "#e0f2fe" : "#94a3b8"); if (v === 0) add("circle", { cx: X(x) + Z / 2, cy: X(y) + Z / 2, r: 4, fill: "#0284c7" }, g);
      }
      for (let u = 0; u < m * m; u++) if (P.clue[u] >= 0) {
        const x = u % m, y = (u / m) | 0; add("circle", { cx: X(x), cy: X(y), r: 10, fill: "#f8fafc", stroke: "#0f172a", "stroke-width": 2 });
        add("text", { x: X(x), y: X(y) + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 800, fill: "#0f172a" }).textContent = P.clue[u];
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`모형을 원심기에 넣고 돌리자 흙은 버티고 물은 빈 칸을 따라 끝까지 빠져나간다. 연구원: "설계대로 딱 나왔네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `In the centrifuge, the soil holds and water drains all the way through the open squares. Researcher: "Right on the design." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 상자는 통과. 큰 상자로.", "This box passes. On to the big one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`상자 ${c.i + 1}/2. 기둥 숫자는 둘레 칸 가운데 흙 채운 칸 수예요. 빈 칸은 모두 변으로 이어져야 물이 빠져요. 칸을 누르면 흙, 빈 칸 표시, 모름 차례. 모름은 빈 칸으로 쳐요. 틀린 확인 ${c.miss}번.`, `Box ${c.i + 1}/2. A post's number is how many squares around it are filled with soil. Open squares must all connect edge to edge so water can drain. Tap a square: soil, open mark, unknown. Unknown counts as open. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 원심기 돌려 보기", "✅ Spin the centrifuge"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 흙을 채운 칸이 없어요.", "No soil in yet."); else if (z) note = L("원심기를 돌리자 물이 어딘가 갇히거나 흙 양이 안 맞는다. 연구원: \"기둥 숫자랑 물길을 다시 봐요.\"", "Spinning it, water gets trapped or the soil count is off. Researcher: \"Check the post numbers and the water path.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.row}번째 줄은 내가 채웠어. "0 기둥 둘레는 다 비우고, 4 기둥 둘레는 다 채워. 모서리 1은 그 한 칸이 정답이야."`, `${nm(c.friend)}: I filled row ${z.row}. "Empty everything around a 0, fill everything around a 4. A corner 1 means that one square."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 13~16시, 지오센트리퓨지 실험동에서 지반 모형 상자 채울 알바를 구해요.", "Saturdays 13:00-16:00, the W16 centrifuge lab hires help filling soil model boxes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 모형은 다 채웠어요. 원심기가 낮게 웅웅거린다.", "This week's models are filled. The centrifuge hums low."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모형 채우기는 13~16시예요.", "Model work runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"원심기에 넣을 지반 모형이에요. 기둥마다 둘레에 흙 채울 칸 수가 정해져 있어요. 빈 칸은 물길이라 다 이어져야 하고요.\"", "Researcher: \"These are ground models for the centrifuge. Each post says how many squares around it get soil. Open squares are the water path, so they must all connect.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏜️ 상자 받기", "🏜️ Take a box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#soilcreek-card")?.remove();
      const box = el("div", "fact"); box.id = "soilcreek-card";
      const b = btn(L("🏜️ 지반 모형 알바", "🏜️ Soil model shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏜️", color: "#92400e", t: L("지반 모형 채우는 중", "Filling soil models"), m: L(`상자 ${S.cur.i + 1}/2`, `Box ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🏜️", color: "#92400e", t: L("지반 모형 알바", "Soil model shift"), m: L("토 13~16시, 지오센트리퓨지 실험동(W16)", "Sat 13:00-16:00, W16"), go: open, later: h() < 11 };
    });
    K.soilCreek = { open, start, cycle, check, reset, hint, cur, around, valid, solve, make, get state() { return S; } };
  });
})();
