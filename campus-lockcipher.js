/* campus-lockcipher.js: 🔣 지혜관(N21) 기숙사 사물함 비밀번호 되찾기 알바. 월요일 19~22시, 주마다 한 번, 건물 카드.
   - 사감실 장부에 비밀번호가 기호 덧셈으로만 남았다. 같은 기호는 같은 숫자, 다른 기호는 다른 숫자, 맨 앞 기호는 0이 아니다(복면산).
   - 판 둘(세 자리 + 세 자리 = 네 자리, 네 자리 + 네 자리 = 다섯 자리). 자리마다 올림을 따라가는 풀이로 답이 하나가 될 때까지 기호 몇 개를 알려 주고 필요 없는 건 뺀다.
   - 기호를 고르고 숫자를 누르면 정하고, 같은 숫자를 다시 누르면 지운다. 다른 기호가 쓰던 숫자면 그쪽을 비운다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 기호 둘을 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 lockCipher {stars, friend, first, pay}
   API: KRPG.lockCipher = {open(), start(friend), sel(s), dig(v), check(), reset(), hint(), cur(), valid, solve, make, state}
   저장 "kaist.lockcipher.v1"  끄기 ?lockcipher=0, 시험 ?lockcipherany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lockcipher=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lockcipher.v1", ANY = /[?&]lockcipherany=1\b/.test(location.search), CODE = "N21";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 기호 덧셈(복면산): 위 두 줄을 더하면 아래 줄. 같은 기호는 같은 숫자, 다른 기호는 다른 숫자, 맨 앞 기호는 0이 아님.
  // P = {a, b, c: 기호 번호 배열(높은 자리부터), m: 기호 수, giv: {기호: 숫자}}
  function valid(P, val) {
    const used = new Set();
    for (let s = 0; s < P.m; s++) { const v = val[s]; if (!(v >= 0 && v <= 9) || used.has(v)) return false; used.add(v); if (P.giv[s] != null && P.giv[s] !== v) return false; }
    const num = w => w.reduce((x, s) => x * 10 + val[s], 0);
    if ([P.a, P.b, P.c].some(w => val[w[0]] === 0)) return false;
    return num(P.a) + num(P.b) === num(P.c);
  }
  function solve(P, lim = 2) {
    const L = P.c.length, col = k => [P.a[P.a.length - 1 - k], P.b[P.b.length - 1 - k], P.c[L - 1 - k]];
    const val = new Array(P.m).fill(-1), used = new Array(10).fill(false), lead = new Set([P.a[0], P.b[0], P.c[0]]);
    for (const s in P.giv) { val[s] = P.giv[s]; used[P.giv[s]] = true; }
    let cnt = 0, first = null, steps = 0;
    // 기호 s에 숫자를 정하며 콜백
    const pick = (s, fn) => { if (s < 0 || val[s] >= 0) return fn(); for (let v = lead.has(s) ? 1 : 0; v <= 9; v++) { if (used[v]) continue; val[s] = v; used[v] = true; fn(); used[v] = false; val[s] = -1; if (cnt >= lim) return; } };
    const go = (k, carry) => {
      if (cnt >= lim || ++steps > 300000) { if (steps > 300000) cnt = lim; return; }
      if (k === L) { if (!carry) { cnt++; if (!first) first = val.slice(); } return; }
      const [x, y, z] = col(k);
      pick(x ?? -1, () => pick(y ?? -1, () => {
        const t = (x != null ? val[x] : 0) + (y != null ? val[y] : 0) + carry, d = t % 10, nc = (t / 10) | 0;
        if (val[z] >= 0) { if (val[z] === d) go(k + 1, nc); }
        else if (!used[d] && !(d === 0 && lead.has(z))) { val[z] = d; used[d] = true; go(k + 1, nc); used[d] = false; val[z] = -1; }
      }));
    };
    go(0, 0); return { cnt, first, steps };
  }
  function make(seed) {
    let s0 = mix("lc1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = (len, maxGiv) => {
      for (let t = 0; t < 2000; t++) {
        const lo = 10 ** (len - 1), A = lo + R(9 * lo), B = lo + R(9 * lo), C = A + B;
        if (String(C).length !== len + 1) continue;
        const digs = [...new Set((String(A) + String(B) + String(C)).split("").map(Number))];
        if (digs.length < len + 3 || digs.length > len + 5) continue;
        // 숫자마다 기호 번호(섞음)
        const order = digs.slice(); for (let i = order.length - 1; i > 0; i--) { const j = R(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        const sym = d => order.indexOf(d), w = n => String(n).split("").map(c => sym(+c));
        const P = { a: w(A), b: w(B), c: w(C), m: order.length, giv: {} }, sol = order.slice();
        let guard = 0, bad = false;
        for (;;) {
          const r = solve(P, 2); if (r.cnt === 1) break; if (!r.cnt || guard++ > 5) { bad = true; break; }
          const alt = r.first && r.first.join() !== sol.join() ? r.first : null;
          const cand = [...Array(P.m).keys()].filter(s => P.giv[s] == null && (!alt || alt[s] !== sol[s]));
          const s = cand[R(cand.length)]; P.giv[s] = sol[s];
        }
        if (bad) continue;
        for (const s of Object.keys(P.giv)) { const v = P.giv[s]; delete P.giv[s]; if (solve(P).cnt !== 1) P.giv[s] = v; }
        if (Object.keys(P.giv).length > maxGiv) continue;
        return { ...P, sol };
      }
      return null;
    };
    const p = one(3, 2), q = one(4, 3);
    return p && q ? [p, q] : null;
  }

  const SY = ["●", "▲", "■", "★", "◆", "♥", "♣", "♠", "✿"], SC = ["#f87171", "#fb923c", "#facc15", "#4ade80", "#22d3ee", "#60a5fa", "#a78bfa", "#f472b6", "#e2e8f0"];
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => { const v = new Array(P.m).fill(-1); for (const s in P.giv) v[s] = P.giv[s]; return v; };
    const firstFree = (P, v) => v.findIndex((x, s) => P.giv[s] == null && x < 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      const v = fresh(ps[0]);
      S.cur = { ps, i: 0, val: v, sel: firstFree(ps[0], v), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(s) { const c = S.cur; s = +s; if (!c) return null; const P = c.ps[c.i]; if (!(s >= 0 && s < P.m) || P.giv[s] != null) return null; c.sel = s; save(); return s; }
    function dig(v) {
      const c = S.cur; v = +v; if (!c || !(v >= 0 && v <= 9)) return null; const P = c.ps[c.i], s = c.sel; if (s < 0 || P.giv[s] != null) return null;
      if (c.val[s] === v) { c.val[s] = -1; save(); return -1; }
      const o = c.val.indexOf(v); if (o >= 0) { if (P.giv[o] != null) return null; c.val[o] = -1; }
      c.val[s] = v; const nx = firstFree(P, c.val); if (nx >= 0) c.sel = nx; save(); return v;
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.val.some((x, s) => x >= 0 && P.giv[s] == null)) return { blank: true };
      if (!valid(P, c.val)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.val = fresh(c.ps[c.i]); c.sel = firstFree(c.ps[c.i], c.val); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("사물함 비밀번호 알바", "Locker code shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lockCipher");
      K.rpg?.addXP?.(20 + stars * 12, L("기호 덧셈 풀기", "Cracking the symbol sum"));
      K.emit("lockCipher", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; const P = c.ps[c.i]; c.val = fresh(P); c.sel = firstFree(P, c.val); save(); return true; }
    // 친구는 틀렸거나 빈 기호 둘을 맞춰 준다(그 숫자를 쓰던 다른 기호는 비움)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const ws = [...Array(P.m).keys()].filter(s => P.giv[s] == null && c.val[s] !== P.sol[s]).slice(0, 2); if (!ws.length) return null;
      for (const s of ws) { const o = c.val.indexOf(P.sol[s]); if (o >= 0 && o !== s) c.val[o] = -1; c.val[s] = P.sol[s]; }
      const nx = firstFree(P, c.val); if (nx >= 0) c.sel = nx;
      c.hinted = c.i; save(); return { syms: ws };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lockcipher"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔣 지혜관 사물함 비밀번호", "🔣 Jihye hall locker codes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], Lc = P.c.length, Z = 46, M = 10, W = Z * (Lc + 1) + 2 * M, H = Z * 3.6 + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.setAttribute("width", W); sv.setAttribute("height", H); sv.style.cssText = "display:block;margin:6px auto;background:#0f172a;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const row = (w, y) => w.forEach((s, j) => {
        const X = M + Z * (Lc + 1 - w.length + j), g = add("g", { "data-sym": s, style: "cursor:pointer" }); g.addEventListener("click", () => { sel(s); open(); });
        add("rect", { x: X + 2, y: y + 2, width: Z - 4, height: Z - 4, rx: 6, fill: c.sel === s ? "#334155" : "#1e293b", stroke: c.sel === s ? "#fde047" : P.giv[s] != null ? "#64748b" : "#334155", "stroke-width": c.sel === s ? 2.5 : 1 }, g);
        add("text", { x: X + Z / 2, y: y + 22, "text-anchor": "middle", "font-size": 20, fill: SC[s] }, g).textContent = SY[s];
        add("text", { x: X + Z / 2, y: y + Z - 6, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: P.giv[s] != null ? "#cbd5e1" : "#fde68a" }, g).textContent = c.val[s] >= 0 ? c.val[s] : "?";
      });
      row(P.a, M); row(P.b, M + Z); add("text", { x: M + Z / 2, y: M + Z + 30, "text-anchor": "middle", "font-size": 24, fill: "#e2e8f0" }).textContent = "+";
      add("line", { x1: M, y1: M + 2 * Z + 4, x2: W - M, y2: M + 2 * Z + 4, stroke: "#e2e8f0", "stroke-width": 2 });
      row(P.c, M + 2 * Z + 10);
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 사물함까지 번호가 맞아 철컥 열린다. 사감 선생님: "학기 초마다 이걸로 애먹었는데, 이제 장부를 새로 써야겠어요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The last locker clicks open. Dorm supervisor: "This trips us up every term. Time to rewrite the ledger." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 층 사물함은 통과. 위층으로.", "This floor's lockers open. Up to the next floor.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`장부 ${c.i + 1}/2. 위 두 줄을 더하면 아래 줄이에요. 같은 기호는 같은 숫자, 다른 기호는 다른 숫자, 줄 맨 앞 기호는 0이 아니에요. 기호를 고르고 아래 숫자를 누르면 정해지고, 같은 숫자를 다시 누르면 지워져요. 회색 테두리는 장부에 남아 있던 숫자예요. 틀린 확인 ${c.miss}번.`, `Ledger ${c.i + 1}/2. The top two rows add up to the bottom row. Same symbol, same digit; different symbols, different digits; no row starts with 0. Pick a symbol, then tap a digit to set it; tap it again to clear. Gray-bordered symbols were left in the ledger. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const dr = el("div", "row");
        for (let v = 0; v <= 9; v++) { const who = c.val.indexOf(v), b = btn(who >= 0 ? `${v}${SY[who]}` : String(v), () => { dig(v); open(); }); b.dataset.dig = v; if (who >= 0) b.style.opacity = "0.6"; dr.append(b); }
        parts.push(dr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 자물쇠 돌려 보기", "✅ Try the lock"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 숫자를 하나도 안 정했어요.", "No digits set yet."); else if (z) note = L("자물쇠가 꿈쩍 않는다. 어딘가 덧셈이 안 맞거나 비었거나 같은 숫자가 두 번 쓰였다. 사감 선생님: \"맨 오른쪽 자리부터 올림을 따라가 봐요.\"", "The lock won't budge. A sum is off, a symbol is empty, or a digit is used twice. Supervisor: \"Follow the carries from the rightmost column.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 기호 둘은 내가 풀었어. "자리 수가 늘어난 맨 앞은 1일 수밖에 없어. 거기서부터 올림을 거꾸로 따져 봐."`, `${nm(c.friend)}: I cracked two symbols. "When the sum gets an extra digit, that front digit can only be 1. Work the carries back from there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 19~22시, 지혜관 사감실에서 사물함 비밀번호 되찾을 사람을 구해요.", "Mondays 19:00-22:00, the Jihye hall office hires help recovering locker codes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 사물함은 다 열었어요. 복도에 철컥 소리가 잦아든다.", "This week's lockers are open. The clicking in the hallway quiets down."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("사물함 작업은 19~22시예요.", "Locker work runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("사감 선생님: \"전 사감님이 비밀번호를 기호 덧셈으로만 적어 두고 가셨어요. 같은 기호는 같은 숫자래요. 아래 줄이 그 층 사물함 번호예요.\"", "Dorm supervisor: \"The previous supervisor left the codes only as symbol sums. Same symbol means same digit. The bottom row is that floor's locker code.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔣 장부 받기", "🔣 Take the ledger"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#lockcipher-card")?.remove();
      const box = el("div", "fact"); box.id = "lockcipher-card";
      const b = btn(L("🔣 사물함 비밀번호 알바", "🔣 Locker code shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔣", color: "#334155", t: L("사물함 비밀번호 푸는 중", "Cracking locker codes"), m: L(`장부 ${S.cur.i + 1}/2`, `Ledger ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🔣", color: "#334155", t: L("사물함 비밀번호 알바", "Locker code shift"), m: L("월 19~22시, 지혜관(N21)", "Mon 19:00-22:00, N21"), go: open, later: h() < 17 };
    });
    K.lockCipher = { open, start, sel, dig, check, reset, hint, cur, valid, solve, make, get state() { return S; } };
  });
})();
