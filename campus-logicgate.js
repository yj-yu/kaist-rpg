/* campus-logicgate.js: 🔀 논리 회로 실습 도우미. 월요일 15~18시, 정보전자공학동(E3) 건물 카드에서 주마다 한 번.
   - 입력 A, B, C와 게이트 칸 셋으로 된 회로가 셋. 칸마다 AND, OR, XOR, NAND, NOR 가운데 하나를 넣어 목표 진리표(8줄)와 같게 만든다.
   - "전원 켜기"를 누르면 지금 회로의 출력이 진리표 옆에 나오고 줄마다 맞는지 보인다. 두 번 안에 맞히면 그 회로는 별 하나(별 셋까지).
   - make는 답이 하나뿐인 회로만, 한 입력만 따라가거나 늘 같은 값인 목표는 뺀다.
   - 친구(우정 1단계)와 오면 한 번, 게이트 하나를 맞게 끼워 준다(why logicGate, 우정 +2, 별 셋이면 +3).
   이벤트 logicGate {stars, friend, first}
   API: KRPG.logicGate = {open(), start(friend), cycle(k), power(), hint(), cur(), table, make, GATES, SKEL, state}  저장 "kaist.logicgate.v1"  끄기 ?logicgate=0, 시험 ?logicgateany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]logicgate=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.logicgate.v1", ANY = /[?&]logicgateany=1\b/.test(location.search), CODE = "E3";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const GATES = ["AND", "OR", "XOR", "NAND", "NOR"];
  const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) };
  // 회로 틀: 게이트 k의 두 입력. 0,1,2 = A,B,C, 3 이상 = 앞 게이트 출력(3 = 게이트 0). 마지막 게이트가 출력.
  const SKEL = [
    [[0, 1], [1, 2], [3, 4]],
    [[0, 1], [3, 2], [4, 0]],
    [[1, 2], [0, 3], [4, 2]]
  ];
  // 진리표: ABC = 000 ~ 111 순서로 출력 여덟 개
  function table(sk, gs) { const out = []; for (let r = 0; r < 8; r++) { const v = [r >> 2 & 1, r >> 1 & 1, r & 1]; sk.forEach(([x, y], k) => v.push(F[gs[k]](v[x], v[y]))); out.push(v[v.length - 1]); } return out; }
  const key = t => t.join("");
  function make(seed) {
    let v = mix("lg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const all = []; for (const a of GATES) for (const b of GATES) for (const c of GATES) all.push([a, b, c]);
    const single = new Set(); for (let i = 0; i < 3; i++) { const t = [], n = []; for (let r = 0; r < 8; r++) { const b = r >> (2 - i) & 1; t.push(b); n.push(1 - b); } single.add(key(t)); single.add(key(n)); }
    return SKEL.map((sk, si) => {
      const cnt = {}; all.forEach(g => { const k = key(table(sk, g)); cnt[k] = (cnt[k] || 0) + 1; });
      const ok = all.filter(g => { const k = key(table(sk, g)); return cnt[k] === 1 && !/^(0+|1+)$/.test(k) && !single.has(k); });
      const g = ok[R(ok.length)];
      return { sk: si, ans: g, target: table(sk, g) };
    });
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { cs: make(wk()), i: 0, gs: ["AND", "AND", "AND"], fixed: [false, false, false], tests: 0, shown: null, stars: 0, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const CC = () => S.cur.cs[S.cur.i];
    function cycle(k) { const c = S.cur; if (!c || !(k >= 0 && k < 3) || c.fixed[k]) return null; c.gs[k] = GATES[(GATES.indexOf(c.gs[k]) + 1) % GATES.length]; c.shown = null; save(); return c.gs[k]; }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const q = CC(); let k = c.gs.findIndex((g, i) => g !== q.ans[i]); if (k < 0) k = 0; c.gs[k] = q.ans[k]; c.fixed[k] = true; c.hinted = true; c.shown = null; save(); return k; }
    function power() {
      const c = S.cur; if (!c) return null;
      const q = CC(), t = table(SKEL[q.sk], c.gs), ok = key(t) === key(q.target); c.tests++; c.shown = t;
      if (!ok) { if (c.tests >= 4) return next(false, t); save(); return { ok: false, t, miss: t.filter((x, r) => x !== q.target[r]).length }; }
      return next(true, t);
    }
    function next(ok, t) {
      const c = S.cur, st = ok && c.tests <= 2 ? 1 : 0, ans = CC().ans; c.stars += st; c.i++; K.clock?.advance?.(25);
      const res = { ok, t, stars: st, done: true, ans };
      if (c.i >= c.cs.length) { res.end = finish(); return res; }
      c.gs = ["AND", "AND", "AND"]; c.fixed = [false, false, false]; c.tests = 0; c.shown = null; save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 3 ? 3 : 2, "logicGate");
      K.rpg?.addXP?.(25 + c.stars * 10, L("논리 회로 실습", "Logic circuit lab"));
      K.emit("logicGate", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "logicgate"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔀 논리 회로 실습", "🔀 Logic circuit lab")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    function draw(c) {
      const sk = SKEL[CC().sk], s = mk("svg", { viewBox: "0 0 220 90" }); s.style.cssText = "width:100%;max-width:340px;display:block;margin:6px auto;background:#0b1220;border-radius:6px";
      const IN = [[12, 18], [12, 45], [12, 72]], G = [[95, 25], [95, 65], [170, 45]];
      if (sk === SKEL[1]) { G[0] = [70, 30]; G[1] = [120, 50]; G[2] = [175, 45]; }
      if (sk === SKEL[2]) { G[0] = [70, 58]; G[1] = [120, 35]; G[2] = [175, 50]; }
      const pos = i => i < 3 ? [IN[i][0] + 6, IN[i][1]] : [G[i - 3][0] + 14, G[i - 3][1]];
      sk.forEach(([x, y], k) => { [x, y].forEach((src, j) => { const [sx, sy] = pos(src), tx = G[k][0] - 14, ty = G[k][1] + (j ? 5 : -5); s.append(mk("path", { d: `M${sx} ${sy} H${(sx + tx) / 2} V${ty} H${tx}`, fill: "none", stroke: "#38bdf8", "stroke-width": 0.8 })); }); });
      ["A", "B", "C"].forEach((n, i) => { const t = mk("text", { x: IN[i][0] - 6, y: IN[i][1] + 2, "font-size": 7, fill: "#e5e7eb" }); t.textContent = n; s.append(t); });
      G.forEach(([x, y], k) => { s.append(mk("rect", { x: x - 14, y: y - 9, width: 28, height: 18, rx: 4, fill: c.fixed[k] ? "#14532d" : "#1e293b", stroke: "#fbbf24", "stroke-width": 0.8 })); const t = mk("text", { x, y: y + 2.5, "font-size": 6.5, fill: "#fde68a", "text-anchor": "middle" }); t.textContent = c.gs[k]; s.append(t); const n = mk("text", { x: x - 12, y: y - 11, "font-size": 4.5, fill: "#94a3b8" }); n.textContent = String(k + 1); s.append(n); });
      const [ox, oy] = G[2]; s.append(mk("line", { x1: ox + 14, y1: oy, x2: 214, y2: oy, stroke: "#38bdf8", "stroke-width": 0.8 })); const o = mk("text", { x: 205, y: oy - 3, "font-size": 6, fill: "#e5e7eb" }); o.textContent = L("출력", "Out"); s.append(o);
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const q = CC();
        parts.push(el("p", "sub", L(`회로 ${c.i + 1}/3. 전원 켠 횟수 ${c.tests}. 별 ${c.stars}개`, `Circuit ${c.i + 1}/3. Powered ${c.tests} times. ${c.stars} stars`)));
        parts.push(el("p", "letter", L("게이트 칸을 눌러 종류를 바꿔요. 전원을 켜면 지금 출력이 나와요. 두 번 안에 맞히면 별 하나.", "Tap a gate to change its type. Power on to see the output. Match within two tries for a star.")));
        parts.push(draw(c));
        const gr = el("div", "row"); c.gs.forEach((g, k) => { const b = btn(`${k + 1}: ${g}`, () => { cycle(k); open(); }); b.dataset.gate = k; if (c.fixed[k]) { b.disabled = true; b.style.opacity = "0.6"; } gr.append(b); }); parts.push(gr);
        const tb = el("div"); tb.style.cssText = "display:grid;grid-template-columns:repeat(5,auto);gap:2px 10px;font-family:ui-monospace,monospace;font-size:12px;justify-content:center;margin:4px 0";
        [L("A B C", "A B C"), L("목표", "Goal"), L("출력", "Out"), "", ""].forEach(t => tb.append(el("b", null, t)));
        for (let r = 0; r < 8; r++) { tb.append(el("span", null, `${r >> 2 & 1} ${r >> 1 & 1} ${r & 1}`), el("span", null, String(q.target[r])), el("span", null, c.shown ? String(c.shown[r]) : "-"), el("span", null, c.shown ? (c.shown[r] === q.target[r] ? "✓" : "✗") : ""), el("span")); }
        parts.push(tb);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 게이트 하나`, `🙋 One gate from ${nm(c.friend)}`), () => { const k = hint(); if (k != null) note = L(`${nm(c.friend)}: "${k + 1}번은 ${CC().ans[k]}야. 확실해."`, `${nm(c.friend)}: "Gate ${k + 1} is ${CC().ans[k]}. I'm sure."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(L("🔌 전원 켜기", "🔌 Power on"), () => {
          const z = power(); if (!z) return;
          if (!z.done) note = L(`${z.miss}줄이 달라요.`, `${z.miss} rows differ.`);
          else note = z.ok ? (z.stars ? L("LED가 목표대로 깜빡인다. 별 하나!", "The LEDs blink just like the goal. One star!") : L("맞았다. 조금 오래 걸렸다.", "Got it, though it took a while.")) : L(`조교 선배가 답을 보여 줬다: ${z.ans.join(", ")}.`, `The TA showed the answer: ${z.ans.join(", ")}.`);
          if (z.end) note += " " + L(`실습 끝. 별 ${z.end.stars}개.`, `Lab done. ${z.end.stars} stars.`);
          open();
        }); go.dataset.go = "power"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 15~18시, 정보전자공학동 논리 회로 실습실에서 도우미를 구해요.", "Mondays 15:00-18:00, the logic circuit lab in the EE building needs a helper."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실습은 끝났어요. 브레드보드에 전선이 가지런히 꽂혀 있다.", "This week's lab is done. Wires sit neatly on the breadboards."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습은 15~18시예요.", "The lab runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교 선배: \"후배들 문제를 먼저 풀어 봐 줄래요? 진리표만 보고 게이트를 맞히는 거예요. 전원은 아껴 켜고요.\"", "Senior TA: \"Could you try the students' problems first? Match the gates from the truth table alone. Go easy on the power switch.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🔀 실습 시작", "🔀 Start the lab"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#logicgate-card")?.remove();
      const box = el("div", "fact"); box.id = "logicgate-card";
      const b = btn(L("🔀 논리 회로 실습", "🔀 Logic circuit lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔀", color: "#38bdf8", t: L("논리 회로 실습 중", "In the logic lab"), m: L(`회로 ${S.cur.i + 1}/3`, `Circuit ${S.cur.i + 1}/3`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🔀", color: "#38bdf8", t: L("논리 회로 실습 도우미", "Logic circuit lab helper"), m: L("월 15~18시, E3", "Mon 15:00-18:00, E3"), go: open, later: h() < 13 };
    });
    K.logicGate = { open, start, cycle, power, hint, cur, table, make, GATES, SKEL, get state() { return S; } };
  });
})();
