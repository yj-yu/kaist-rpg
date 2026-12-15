/* campus-cupgrid.js: 🧁 성실관(N17) 새내기 환영회 컵케이크 탁자 알바. 토요일 14~17시, 주마다 한 번, 건물 카드.
   - 휴게실에 탁자 아홉 개가 3x3으로 놓였다. 탁자마다 컵케이크를 1~9개씩, 모두 다르게 올린다. 탁자 네 개가 만나는 자리에 달린 풍선 넷의 숫자는 둘레 네 탁자 컵케이크의 합(Sujiko).
   - 판 둘(미리 놓인 탁자 셋, 둘). 답이 하나뿐이고, 위에서부터 들어갈 수 있는 가장 작은 수를 넣는 쉬운 길로는 못 채우는 판만.
   - 탁자를 고르고 숫자를 누르면 놓는다. 다 놓고 확인했는데 틀리면 틀림 하나. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀렸거나 빈 탁자 둘을 맞게 채워 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 cupGrid {stars, friend, first, pay}
   API: KRPG.cupGrid = {open(), start(friend), sel(p), put(p, v), check(), reset(), hint(), cur(), sums, valid, solve, greedy, make, state}
   저장 "kaist.cupgrid.v1"  끄기 ?cupgrid=0, 시험 ?cupgridany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cupgrid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.cupgrid.v1", ANY = /[?&]cupgridany=1\b/.test(location.search), CODE = "N17";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 3x3 탁자에 컵케이크 1~9개씩(모두 다름). 탁자 네 개가 만나는 풍선 넷(왼위, 오른위, 왼아래, 오른아래)의 숫자는 둘레 네 탁자의 합(Sujiko)
  const QUAD = [[0, 1, 3, 4], [1, 2, 4, 5], [3, 4, 6, 7], [4, 5, 7, 8]];
  const sums = g => QUAD.map(q => q.reduce((a, p) => a + g[p], 0));
  function valid(g, clue) { if (g.some(v => !(v >= 1 && v <= 9))) return false; if (new Set(g).size !== 9) return false; const s = sums(g); return s.every((v, i) => v === clue[i]); }
  // 답 세기: 주어진 칸(giv, 0은 빈칸)과 풍선 숫자에 맞는 배치. 풍선이 다 채워질 때마다 확인
  function solve(clue, giv, lim) {
    const g = giv.slice(), used = new Set(giv.filter(Boolean)), out = [];
    const done = [[4, 0], [5, 1], [7, 2], [8, 3]];
    const rec = p => {
      if (out.length >= lim) return;
      if (p === 9) { out.push(g.slice()); return; }
      const try1 = v => { g[p] = v; for (const [at, q] of done) if (at === p && QUAD[q].reduce((a, c) => a + g[c], 0) !== clue[q]) return; rec(p + 1); };
      if (giv[p]) { try1(giv[p]); g[p] = giv[p]; return; }
      for (let v = 1; v <= 9; v++) if (!used.has(v)) { used.add(v); try1(v); used.delete(v); g[p] = 0; if (out.length >= lim) return; }
    };
    rec(0); return out;
  }
  // 쉬운 길: 위에서부터 칸마다 들어갈 수 있는 가장 작은 수를 넣고 되돌아가지 않음. 끝까지 맞으면 true
  function greedy(clue, giv) {
    const g = giv.slice(), used = new Set(giv.filter(Boolean));
    const done = [[4, 0], [5, 1], [7, 2], [8, 3]];
    for (let p = 0; p < 9; p++) {
      if (g[p]) { for (const [at, q] of done) if (at === p && QUAD[q].reduce((a, c) => a + g[c], 0) !== clue[q]) return false; continue; }
      let ok = false;
      for (let v = 1; v <= 9 && !ok; v++) if (!used.has(v)) { g[p] = v; ok = done.every(([at, q]) => at !== p || QUAD[q].reduce((a, c) => a + g[c], 0) === clue[q]); if (ok) used.add(v); }
      if (!ok) return false;
    }
    return true;
  }
  // 판 둘(정해진 탁자 셋, 둘). 답이 하나뿐이고 쉬운 길로는 못 채우는 판만
  function make(seed) {
    let x = mix("cupgrid" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const want of [3, 2]) {
      let P = null;
      for (let t = 0; t < 600 && !P; t++) {
        const sol = [1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 8; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [sol[i], sol[j]] = [sol[j], sol[i]]; }
        const clue = sums(sol), ord = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
        const giv = new Array(9).fill(0); for (let k = 0; k < want; k++) giv[ord[k]] = sol[ord[k]];
        if (solve(clue, giv, 2).length !== 1 || greedy(clue, giv)) continue;
        P = { clue, giv, sol };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: ps[0].giv.slice(), at: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(p) { const c = S.cur; if (!c || !(p >= 0 && p < 9) || c.ps[c.i].giv[p]) return false; c.at = +p; save(); return true; }
    // 탁자에 컵케이크 놓기(0이면 비우기). 같은 수가 다른 탁자에 있으면 그쪽을 비운다
    function put(p, v) {
      const c = S.cur; if (!c || !(p >= 0 && p < 9) || c.ps[c.i].giv[p] || !(v >= 0 && v <= 9)) return false;
      if (v) c.g.forEach((x, q) => { if (x === v && q !== p && !c.ps[c.i].giv[q]) c.g[q] = 0; });
      c.g[p] = +v; save(); return true;
    }
    function finish(c) {
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.at = -1;
      if (c.i < 2) { c.g = c.ps[c.i].giv.slice(); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("환영회 탁자 알바", "Welcome party shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "cupGrid");
      K.rpg?.addXP?.(20 + stars * 12, L("성실관 환영회 준비", "N17 welcome party"));
      K.emit("cupGrid", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function check() {
      const c = S.cur; if (!c) return null;
      if (c.g.some(v => !v)) return { empty: c.g.filter(v => !v).length };
      const P = c.ps[c.i];
      if (valid(c.g, P.clue)) return finish(c);
      c.miss++; save();
      const s = sums(c.g); return { wrong: true, off: s.filter((v, i) => v !== P.clue[i]).length, miss: c.miss };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = c.ps[c.i].giv.slice(); c.at = -1; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const P = c.ps[c.i], bad = [];
      for (let p = 0; p < 9; p++) if (c.g[p] !== P.sol[p]) bad.push(p);
      if (!bad.length) return null;
      c.hinted = c.i; const fix = bad.slice(0, 2);
      fix.forEach(p => put(p, P.sol[p])); save(); return { fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cupgrid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧁 성실관 새내기 환영회", "🧁 N17 freshman welcome party")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], Z = 84, M = 12, W = Z * 3 + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#fdf2f8;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < 9; p++) {
        const X = M + (p % 3) * Z, Y = M + Math.floor(p / 3) * Z, fix = !!P.giv[p];
        const g = add("g", { "data-sq": p, style: fix ? "" : "cursor:pointer" });
        g.addEventListener("click", () => { if (sel(p)) open(); });
        add("rect", { x: X + 4, y: Y + 4, width: Z - 8, height: Z - 8, rx: 10, fill: fix ? "#e9d5ff" : "#fff7ed", stroke: c.at === p ? "#db2777" : "#a16207", "stroke-width": c.at === p ? 4 : 2 }, g);
        if (c.g[p]) add("text", { x: X + Z / 2, y: Y + Z / 2 + 12, "text-anchor": "middle", "font-size": 34, "font-weight": fix ? 700 : 400, fill: fix ? "#6b21a8" : "#7c2d12", "pointer-events": "none" }, g).textContent = c.g[p];
      }
      const s = sums(c.g);
      QUAD.forEach((q, i) => {
        const cx = M + Z * (1 + (i % 2)), cy = M + Z * (1 + Math.floor(i / 2)), hit = q.every(p => c.g[p]) && s[i] === P.clue[i];
        add("circle", { cx, cy, r: 19, fill: hit ? "#86efac" : "#f9a8d4", stroke: "#9d174d", "stroke-width": 2 });
        add("text", { x: cx, y: cy + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#500724", "pointer-events": "none" }).textContent = P.clue[i];
      });
      return sv;
    }
    const doneMsg = z => z.end ? L(`풍선 넷이 다 맞자 새내기들이 우르르 들어온다. 사감 선생님: "숫자가 딱 맞으니 다투는 탁자가 없네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `All four balloons match as the freshmen pour in. Dorm supervisor: "The counts add up, so no table is squabbling." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 방은 다 차렸다. 옆 휴게실로.", "This room is set. On to the next lounge.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`휴게실 ${c.i + 1}/2. 탁자마다 컵케이크를 1~9개, 모두 다르게. 풍선 숫자는 둘레 네 탁자의 합이에요. 보라 탁자는 이미 차려 둔 곳. 탁자를 누르고 아래 숫자를 고르세요. 다 놓으면 확인. 틀림 ${c.miss}번.`, `Lounge ${c.i + 1}/2. Each table gets 1 to 9 cupcakes, all different. A balloon shows the total of the four tables around it. Purple tables are already set. Tap a table, then pick a number below. Check when all are filled. Mistakes: ${c.miss}.`)));
        parts.push(board(c));
        if (c.at >= 0) {
          const r1 = el("div", "row");
          for (let v = 1; v <= 9; v++) { const b = btn(String(v), () => { put(c.at, v); open(); }); b.dataset.pick = v; if (c.g.includes(v)) b.style.opacity = "0.55"; r1.append(b); }
          const b0 = btn(L("비우기", "Clear"), () => { put(c.at, 0); open(); }); b0.dataset.pick = 0; r1.append(b0);
          parts.push(r1);
        }
        const r2 = el("div", "row");
        const ck = btn(L("✅ 확인", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.empty) note = L(`빈 탁자가 ${z.empty}개 남았어요.`, `${z.empty} table(s) still empty.`); else if (z?.wrong) note = L(`풍선 ${z.off}개가 안 맞는다. 사감 선생님: "작은 수부터 채우면 끝에서 꼭 막혀요. 풍선 두 개가 같이 쓰는 가운데 탁자부터 생각해 봐요."`, `${z.off} balloon(s) don't match. Dorm supervisor: "Filling small numbers first always jams at the end. Think about the middle table that balloons share."`); open(); }); ck.dataset.go = "check"; r2.append(ck);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 탁자 ${z.fix.length}개는 내가 맞춰 놨어. "가운데 탁자는 풍선 넷에 다 들어가니까 거기부터 잡는 거야."`, `${nm(c.friend)}: I set ${z.fix.length} table(s) right. "The middle table counts toward all four balloons, so start there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 14~17시, 성실관에서 새내기 환영회 탁자를 차릴 사람을 구해요.", "Saturdays 14:00-17:00, N17 hires help setting tables for the freshman welcome party."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 환영회는 다 차렸어요. 휴게실에서 웃음소리가 들린다.", "This week's party is set. Laughter drifts out of the lounge."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("환영회 준비는 14~17시예요.", "Party setup runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("사감 선생님: \"탁자마다 컵케이크 수를 다르게 하고, 풍선에 적힌 합이 맞게 놓아 줘요. 새내기들이 풍선 보고 자리를 찾거든요.\"", "Dorm supervisor: \"Give each table a different number of cupcakes so the totals on the balloons come out right. The freshmen find their seats by the balloons.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧁 컵케이크 상자 받기", "🧁 Take the cupcake boxes"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#cupgrid-card")?.remove();
      const box = el("div", "fact"); box.id = "cupgrid-card";
      const b = btn(L("🧁 환영회 탁자 알바", "🧁 Welcome party shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧁", color: "#db2777", t: L("환영회 탁자 차리는 중", "Setting party tables"), m: L(`휴게실 ${S.cur.i + 1}/2`, `Lounge ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🧁", color: "#db2777", t: L("환영회 탁자 알바", "Welcome party shift"), m: L("토 14~17시, 성실관(N17)", "Sat 14:00-17:00, N17"), go: open, later: h() < 12 };
    });
    K.cupGrid = { open, start, sel, put, check, reset, hint, cur, sums, valid, solve, greedy, make, get state() { return S; } };
  });
})();
