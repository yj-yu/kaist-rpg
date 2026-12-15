/* campus-stickmath.js: ➕ 대흥동 원도심 어린이 도서관 막대 셈 놀이 봉사. 목요일 15~18시, 주마다 한 번, 대흥 은행 선화 300m 안.
   - 아이스크림 막대로 전자시계 숫자처럼 만든 틀린 셈이 놓여 있다(예: 5+8=9). 막대를 몇 개만 옮겨 맞는 셈을 만든다(성냥개비 셈 퍼즐).
   - 판 둘(한 자리 셈에서 막대 하나, 두 자리 셈에서 막대 둘). 옮겨서 맞는 셈이 딱 하나뿐인 판만 낸다. 더하기 세로 막대도 옮길 수 있다.
   - 놓인 막대를 누르면 집고, 빈 자리를 누르면 놓는다. 정해진 수만큼 옮긴 뒤 확인한다. 틀리면 틀린 한 번, 처음 모양으로. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 옮길 막대 하나를 대신 옮겨 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 stickMath {stars, friend, first}
   API: KRPG.stickMath = {open(), start(friend), tap(i, b), check(), reset(), hint(), cur(), truth, fixes, make, state}
   저장 "kaist.stickmath.v1"  끄기 ?stickmath=0, 시험 ?stickmathany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stickmath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stickmath.v1", ANY = /[?&]stickmathany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 막대 자리 비트: 0 위, 1 오른쪽 위, 2 오른쪽 아래, 3 아래, 4 왼쪽 아래, 5 왼쪽 위, 6 가운데
  const SEG = [0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111];
  const DIG = new Map(SEG.map((m, i) => [m, i]));

  // 식 E = {d: [자리마다 마스크], op: 1이면 더하기, 0이면 빼기, split: [왼쪽, 오른쪽, 결과 자리 수]}
  const num = ms => { let v = 0; for (const m of ms) { if (!DIG.has(m)) return null; v = v * 10 + DIG.get(m); } return v; };
  function truth(E) {
    const [a, b] = E.split, x = num(E.d.slice(0, a)), y = num(E.d.slice(a, a + b)), z = num(E.d.slice(a + b));
    return x != null && y != null && z != null && (E.op ? x + y : x - y) === z;
  }
  const slots = E => { const o = []; E.d.forEach((m, i) => { for (let b = 0; b < 7; b++) o.push([i, b]); }); o.push([-1, 0]); return o; };
  const lit = (E, [i, b]) => i < 0 ? !!E.op : !!(E.d[i] >> b & 1);
  const tog = (E, [i, b]) => { const F = { ...E, d: E.d.slice() }; if (i < 0) F.op ^= 1; else F.d[i] ^= 1 << b; return F; };
  const ekey = F => F.d.join(",") + "|" + F.op;
  // 막대 k개를 옮겨 만들 수 있는 맞는 식(키) 모음
  function fixes(E, k) {
    const S = slots(E), on = S.filter(s => lit(E, s)), off = S.filter(s => !lit(E, s)), out = new Set();
    if (k === 1) { for (const a of on) for (const b of off) { const F = tog(tog(E, a), b); if (truth(F)) out.add(ekey(F)); } }
    else for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) for (let p = 0; p < off.length; p++) for (let q = p + 1; q < off.length; q++) { const F = tog(tog(tog(tog(E, on[i]), on[j]), off[p]), off[q]); if (truth(F)) out.add(ekey(F)); }
    return out;
  }
  function make(seed) {
    let v = mix("sm1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = two => {
      for (let t = 0; t < 4000; t++) {
        let x, y, z; const op = R(2);
        if (!two) { x = R(10); y = R(10); z = op ? x + y : x - y; if (z < 0 || z > 9) continue; }
        else { x = 10 + R(40); y = R(10); z = op ? x + y : x - y; if (z < 10 || z > 99) continue; }
        const ds = s => String(s).split("").map(c => SEG[+c]);
        const A = { d: [...ds(x), ...ds(y), ...ds(z)], op, split: [String(x).length, String(y).length, String(z).length] };
        const k = two ? 2 : 1, S = slots(A); let E = A;
        for (let m = 0; m < k; m++) { const on = S.filter(s => lit(E, s)), off = S.filter(s => !lit(E, s)); E = tog(tog(E, on[R(on.length)]), off[R(off.length)]); }
        if (truth(E) || E.d.some(m => !DIG.has(m)) || S.filter(s => lit(E, s) && !lit(A, s)).length !== k) continue;
        if (fixes(E, k).size === 1) return { E, A, k };
      }
      return null;
    };
    const p = one(false), q = one(true);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ E: { ...P.E, d: P.E.d.slice() }, held: null, moved: 0 });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 자리 i(더하기 세로는 -1), 비트 b. 놓인 막대면 집고(집은 걸 또 누르면 내려놓음), 빈 자리면 집은 막대를 놓는다
    function tap(i, b) {
      const c = S.cur; i = +i; b = +b; if (!c) return null; const P = c.ps[c.i], B = c.b, s = [i, b];
      if (!(i === -1 || (i >= 0 && i < B.E.d.length)) || !(b >= 0 && b < 7)) return null;
      if (B.held && B.held[0] === i && B.held[1] === b) { B.held = null; save(); return { drop: true }; }
      if (lit(B.E, s)) { if (B.moved >= P.k) return { full: true }; B.held = s; save(); return { held: s }; }
      if (!B.held) return null;
      B.E = tog(tog(B.E, B.held), s); B.held = null; B.moved++; save(); return { moved: B.moved };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], B = c.b;
      if (B.moved < P.k) return { short: true };
      if (!truth(B.E)) { c.miss++; c.b = fresh(P); save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "stickMath");
      K.rpg?.addXP?.(25 + stars * 12, L("어린이 도서관 막대 셈 봉사", "Stick math volunteering"));
      K.emit("stickMath", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      c.b = fresh(P); const B = c.b, Sl = slots(P.E);
      const from = Sl.find(s => lit(P.E, s) && !lit(P.A, s)), to = Sl.find(s => !lit(P.E, s) && lit(P.A, s));
      if (!from || !to) return null;
      B.E = tog(tog(B.E, from), to); B.moved = 1; c.hinted = c.i; save(); return { from, to };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stickmath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("➕ 대흥동 도서관 막대 셈", "➕ Daeheung library stick math")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`아이들이 직접 막대를 옮겨 보겠다고 손을 든다. 사서 선생님: "다음 주에도 와 줄 수 있죠?" 별 ${z.end.stars}개, 봉사 2시간.`, `The kids raise their hands to try moving sticks themselves. Librarian: "You can come next week too, right?" ${z.end.stars} stars, 2 volunteer hours.`) : L("셈이 맞았다. 아이들이 \"오오\" 한다. 다음은 두 자리 셈.", "The sum checks out. The kids go \"Ooh.\" Next, a two-digit one.");
    function draw(B) {
      const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
      const E = B.E, [a, b] = E.split, DW = 34, OW = 30, H = 70;
      // 자리 순서: 왼쪽 수, 연산, 오른쪽 수, =, 결과
      const items = []; E.d.forEach((m, i) => { if (i === a) items.push("op"); if (i === a + b) items.push("eq"); items.push(i); });
      const Wd = items.reduce((s, it) => s + (typeof it === "number" ? DW : OW), 0) + 8;
      const s = mk("svg", { viewBox: `0 0 ${Wd} ${H + 8}` }); s.style.cssText = "width:100%;max-width:340px;display:block;margin:6px auto;background:#3f2a1d;border-radius:10px";
      const stick = (x1, y1, x2, y2, on, held, i, bb) => {
        const g = mk("g", { "data-slot": `${i},${bb}` }); g.style.cursor = "pointer";
        g.append(mk("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 14 }));
        g.append(mk("line", { x1, y1, x2, y2, stroke: held ? "#facc15" : on ? "#f5deb3" : "#ffffff22", "stroke-width": on ? 5 : 3, "stroke-linecap": "round", "stroke-dasharray": on ? "" : "3 4" }));
        g.addEventListener("click", () => { const z = tap(i, bb); if (z?.full) note = L("이번 판에 옮길 막대는 다 옮겼어요. 확인하거나 처음 모양으로.", "You've moved all the sticks for this round. Check, or start over."); open(); });
        s.append(g);
      };
      let x = 4;
      items.forEach(it => {
        if (it === "op" || it === "eq") {
          const cx = x + OW / 2, cy = 4 + H / 2;
          if (it === "op") { s.append(mk("line", { x1: cx - 9, y1: cy, x2: cx + 9, y2: cy, stroke: "#f5deb3", "stroke-width": 5, "stroke-linecap": "round" })); stick(cx, cy - 9, cx, cy + 9, !!E.op, B.held && B.held[0] === -1, -1, 0); }
          else { s.append(mk("line", { x1: cx - 9, y1: cy - 5, x2: cx + 9, y2: cy - 5, stroke: "#94a3b8", "stroke-width": 4 })); s.append(mk("line", { x1: cx - 9, y1: cy + 5, x2: cx + 9, y2: cy + 5, stroke: "#94a3b8", "stroke-width": 4 })); }
          x += OW; return;
        }
        const m = E.d[it], L0 = x + 6, R0 = x + DW - 6, T = 8, M = 4 + H / 2, Bo = H;
        const P = [[L0, T, R0, T], [R0, T, R0, M], [R0, M, R0, Bo], [L0, Bo, R0, Bo], [L0, M, L0, Bo], [L0, T, L0, M], [L0, M, R0, M]];
        P.forEach((p, bb) => { const sh = 3; const [x1, y1, x2, y2] = p, h1 = y1 === y2; stick(x1 + (h1 ? sh : 0), y1 + (h1 ? 0 : sh), x2 - (h1 ? sh : 0), y2 - (h1 ? 0 : sh), !!(m >> bb & 1), B.held && B.held[0] === it && B.held[1] === bb, it, bb); });
        x += DW;
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], B = c.b;
        parts.push(el("p", "letter", L(`셈 ${c.i + 1}/2. 막대 ${P.k}개를 옮겨 맞는 셈을 만들어요. 놓인 막대를 누르면 집고(노랑), 빈 자리(점선)를 누르면 놓아요. 옮긴 막대 ${B.moved}/${P.k}, 틀린 횟수 ${c.miss}번.`, `Sum ${c.i + 1}/2. Move ${P.k} stick(s) to make the sum true. Tap a stick to pick it up (yellow), then tap an empty spot (dotted) to place it. Moved ${B.moved}/${P.k}, misses: ${c.miss}.`)));
        parts.push(draw(B));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 확인", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.short) note = L(`막대를 ${P.k}개 옮겨야 해요.`, `You need to move ${P.k} stick(s).`); else if (z) note = L("아이 하나가 손가락으로 세어 보더니 고개를 젓는다. 처음 모양으로 다시.", "A kid counts on their fingers and shakes their head. Back to the start."); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음 모양", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 이거 하나는 내가 옮겼어. "숫자만 보지 말고 더하기, 빼기 막대도 옮길 수 있어. 막대 하나로 바뀌는 숫자끼리 떠올려 봐."`, `${nm(c.friend)}: I moved this one for you. "Don't just look at digits; the plus and minus stick moves too. Think which digits turn into each other with one stick."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 15~18시, 대흥동 어린이 도서관에서 수학 놀이를 같이 할 대학생 봉사자를 찾아요.", "Thursdays 15:00-18:00, the Daeheung children's library needs college volunteers for math play."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 수학 놀이는 끝. 책상 위에 막대만 가지런하다.", "This week's math play is over. Only the sticks are left, neatly lined up."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수학 놀이는 15~18시예요.", "Math play runs 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대흥동, 은행동 원도심 쪽으로 가요.", "Head to old downtown, Daeheung and Eunhaeng."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"아이스크림 막대로 틀린 셈을 만들어 뒀어요. 막대 몇 개만 옮기면 맞는 셈이 되는데, 아이들 앞에서 먼저 풀어 보여 줄래요?\"", "Librarian: \"I laid out wrong sums with popsicle sticks. Moving just a few sticks makes them right. Can you solve them first in front of the kids?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("➕ 막대 셈 시작", "➕ Start stick math"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "➕", color: "#a16207", t: L("막대 셈 푸는 중", "Solving stick math"), m: L(`셈 ${S.cur.i + 1}/2`, `Sum ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "➕", color: "#a16207", t: L("어린이 도서관 막대 셈 봉사", "Stick math volunteering"), m: L("목 15~18시, 대흥동", "Thu 15:00-18:00, Daeheung"), go: open, later: h() < 13 };
    });
    K.stickMath = { open, start, tap, check, reset, hint, cur, truth, fixes, make, get state() { return S; } };
  });
})();
