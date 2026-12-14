/* campus-turtlebug.js: 🐢 전민동 어린이 코딩 교실 봉사. 토요일 10~12시, 관평 전민 동네(정류장 300m)에서 주마다 한 번.
   - 꼬마 셋이 거북이 그림 프로그램을 짰는데 그림이 이상하다. 아이가 그리고 싶던 그림과 실제 그림을 보고 틀린 줄을 짚은 뒤, 그 줄을 어떻게 고칠지 고른다.
   - 명령은 앞으로 n칸, 왼쪽으로 돌기, 오른쪽으로 돌기, 반복 k번 { }. 줄 하나만 바꿔서 고칠 수 있는 줄이 딱 하나인 판만 낸다(make 순수).
   - 줄과 고침 모두 첫 번에 맞히면 별. 친구(우정 1단계)와 오면 친구가 한 아이 옆에서 "이 두 줄은 괜찮아" 하고 줄 둘을 지워 준다(why turtlebug, 우정 +2, 별 셋이면 +3).
   - 봉사 시간 2시간(volunteerhours). 꼬마들은 우리를 "대학생 쌤"이라 부른다.
   이벤트 turtleBug {stars, friend, first}
   API: KRPG.turtleBug = {open(), start(friend), pickLine(i), fix(k), hint(), cur(), run, edges, make, SHAPES, state}  저장 "kaist.turtlebug.v1"  끄기 ?turtlebug=0, 시험 ?turtlebugany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]turtlebug=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.turtlebug.v1", ANY = /[?&]turtlebugany=1\b/.test(location.search), HOOD = "gwanpyeong-jeonmin", N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const F = n => ({ op: "F", n }), Lt = { op: "L" }, Rt = { op: "R" }, REP = (k, body) => ({ op: "rep", k, body });
  const SHAPES = [
    [["네모 창문", "a square window"], [REP(4, [F(3), Rt])]],
    [["계단", "stairs"], [REP(3, [F(1), Rt, F(1), Lt])]],
    [["긴 네모 필통", "a long pencil case"], [REP(2, [F(4), Rt, F(2), Rt])]],
    [["번개", "a lightning bolt"], [F(2), Rt, F(2), Lt, F(2), Rt, F(2)]],
    [["ㄱ 글자", "the letter ㄱ"], [Rt, F(3), Rt, F(3)]],
    [["ㄹ 글자", "the letter ㄹ"], [Rt, F(3), Rt, F(2), Rt, F(3), Lt, F(2), Lt, F(3)]],
    [["ㄷ 글자", "the letter ㄷ"], [Lt, F(3), Lt, F(3), Lt, F(3)]],
    [["달팽이 집", "a snail shell"], [F(1), Rt, F(1), Rt, F(2), Rt, F(2), Rt, F(3), Rt, F(3)]],
    [["톱니", "saw teeth"], [Rt, REP(3, [Lt, F(2), Rt, F(1), Rt, F(2), Lt, F(1)])]],
    [["울타리", "a fence"], [REP(3, [F(3), Rt, F(1), Rt, F(3), Lt, F(1), Lt])]]
  ];
  const KIDS = [["하람", "Haram"], ["서우", "Seou"], ["지안", "Jian"], ["로아", "Roa"], ["은호", "Eunho"], ["다솜", "Dasom"]];
  const eul = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c <= 11171 && c % 28 ? "을" : "를"); };
  const clone = p => JSON.parse(JSON.stringify(p));
  // 줄 펴기: 화면에 보이는 줄(닫는 괄호 빼고) 순서대로 항목과 깊이
  function lines(prog, depth = 0, out = []) { for (const it of prog) { out.push({ it, depth }); if (it.op === "rep") lines(it.body, depth + 1, out); } return out; }
  function run(prog) {
    let x = 0, y = 0, dir = 0; const pts = [[0, 0]], D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const go = p => { for (const it of p) { if (it.op === "F") { for (let s = 0; s < it.n; s++) { x += D[dir][0]; y += D[dir][1]; pts.push([x, y]); } } else if (it.op === "L") dir = (dir + 3) % 4; else if (it.op === "R") dir = (dir + 1) % 4; else for (let r = 0; r < it.k; r++) go(it.body); } };
    go(prog); return pts;
  }
  function edges(prog) {
    const p = run(prog), s = new Set();
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; s.add(a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? a + ":" + b : b + ":" + a); }
    return [...s].sort().join("|");
  }
  // 한 줄을 바꾸는 방법들
  function muts(it) {
    if (it.op === "F") return [1, 2, 3, 4, 5].filter(n => n !== it.n).map(n => ({ op: "F", n }));
    if (it.op === "L") return [{ op: "R" }];
    if (it.op === "R") return [{ op: "L" }];
    return [2, 3, 4, 5, 6].filter(k => k !== it.k).map(k => ({ op: "rep", k }));
  }
  function withLine(prog, i, m) { const p = clone(prog), ls = lines(p), it = ls[i].it; Object.keys(m).forEach(k => { it[k] = m[k]; }); if (m.op !== "rep") { delete it.k; delete it.body; if (m.op !== "F") delete it.n; } return p; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function make(seed) {
    let v = mix("tb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const si = R(SHAPES.length), good = SHAPES[si][1], ls = lines(good), bad = R(ls.length), ms = muts(ls[bad].it), m = ms[R(ms.length)];
      const prog = withLine(good, bad, m), target = edges(good);
      if (edges(prog) === target) continue;
      const pl = lines(prog);
      // 다른 줄을 한 번 바꿔 고쳐지면 안 됨
      let uniq = true;
      for (let j = 0; j < pl.length && uniq; j++) if (j !== bad) for (const mm of muts(pl[j].it)) if (edges(withLine(prog, j, mm)) === target) { uniq = false; break; }
      if (!uniq) continue;
      const fixes = muts(pl[bad].it).filter(mm => edges(withLine(prog, bad, mm)) === target);
      const wrong = muts(pl[bad].it).filter(mm => edges(withLine(prog, bad, mm)) !== target);
      if (!fixes.length || wrong.length < 1) continue;
      const fix = fixes[0], opts = [fix, ...wrong.slice(0, 2)];
      for (let i = opts.length - 1; i > 0; i--) { const j = R(i + 1); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      return { si, prog, bad, opts, ans: opts.findIndex(o => same(o, fix)) };
    }
    return null;
  }
  const say = it => it.op === "F" ? L(`앞으로 ${it.n}칸`, `forward ${it.n}`) : it.op === "L" ? L("왼쪽으로 돌기", "turn left") : it.op === "R" ? L("오른쪽으로 돌기", "turn right") : L(`반복 ${it.k}번 {`, `repeat ${it.k} {`);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === HOOD), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const seed = wk(), cases = []; let k = 0;
      while (cases.length < N && k < 30) { const c = make(seed + ":" + k++); if (c && !cases.some(x => x.si === c.si)) cases.push(c); }
      if (cases.length < N) return null;
      const kid0 = mix(seed) % KIDS.length;
      S.cur = { seed, cases, kids: [0, 1, 2].map(i => (kid0 + i * 2) % KIDS.length), i: 0, stage: "line", miss: 0, stars: 0, friend, hint: !!friend, gone: [] };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() {
      const c = S.cur; if (!c || !c.hint || c.stage !== "line") return null;
      const z = c.cases[c.i], ok = lines(z.prog).map((x, i) => i).filter(i => i !== z.bad);
      const g = []; let v = mix(c.seed + "h" + c.i); while (g.length < Math.min(2, ok.length)) { v = Math.imul(v ^ (v >>> 13), 2246822507) >>> 0; const j = ok[v % ok.length]; if (!g.includes(j)) g.push(j); }
      c.gone = g; c.hint = false; save(); return g;
    }
    function pickLine(i) {
      const c = S.cur; if (!c || c.stage !== "line" || c.gone.includes(i)) return null;
      const z = c.cases[c.i]; if (!(i >= 0 && i < lines(z.prog).length)) return null;
      if (i !== z.bad) { c.miss++; save(); return { ok: false }; }
      c.stage = "fix"; save(); return { ok: true };
    }
    function fix(k) {
      const c = S.cur; if (!c || c.stage !== "fix") return null;
      const z = c.cases[c.i]; if (!(k >= 0 && k < z.opts.length)) return null;
      const ok = k === z.ans; if (!ok) { c.miss++; save(); return { ok: false }; }
      const star = c.miss === 0; if (star) c.stars++;
      c.i++; c.stage = "line"; c.miss = 0; c.gone = []; K.clock?.advance?.(30);
      const res = { ok: true, star };
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === N ? 3 : 2, "turtlebug");
      K.rpg?.addXP?.(30 + c.stars * 10, L("어린이 코딩 교실", "Kids' coding class"));
      K.emit("turtleBug", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "turtlebug"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐢 전민동 어린이 코딩 교실", "🐢 Jeonmin kids' coding class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg";
    function pic(prog, color, label) {
      const p = run(prog), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), u = 22, pad = 10;
      const w = Math.max(1, x1 - x0) * u + pad * 2, hh = Math.max(1, y1 - y0) * u + pad * 2;
      const svg = document.createElementNS(NS, "svg"); const sc = Math.min(1, 160 / w, 140 / hh); svg.setAttribute("width", Math.round(w * sc)); svg.setAttribute("height", Math.round(hh * sc)); svg.setAttribute("viewBox", `0 0 ${w} ${hh}`);
      svg.style.cssText = "background:#f8fafc;border-radius:6px";
      const pl = document.createElementNS(NS, "polyline"); pl.setAttribute("points", p.map(q => `${pad + (q[0] - x0) * u},${pad + (y1 - q[1]) * u}`).join(" "));
      pl.setAttribute("fill", "none"); pl.setAttribute("stroke", color); pl.setAttribute("stroke-width", "3"); pl.setAttribute("stroke-linecap", "round"); pl.setAttribute("stroke-linejoin", "round"); svg.append(pl);
      const st = document.createElementNS(NS, "circle"); st.setAttribute("cx", pad + (0 - x0) * u); st.setAttribute("cy", pad + (y1 - 0) * u); st.setAttribute("r", "3.5"); st.setAttribute("fill", "#16a34a"); svg.append(st);
      const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px"; box.append(svg, el("small", null, label)); return box;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = c.cases[c.i], kid = T(KIDS[c.kids[c.i]]), shape = T(SHAPES[z.si][0]);
        parts.push(el("p", "sub", L(`${c.i + 1}/${N}번째 꼬마, 별 ${c.stars}개`, `Kid ${c.i + 1}/${N}, ${c.stars} stars`)));
        parts.push(el("p", "letter", L(`${kid}: "대학생 쌤, 제 거북이가 ${eul(shape)} 안 그려요!"`, `${kid}: "Teacher, my turtle won't draw ${shape}!"`)));
        const pics = el("div"); pics.style.cssText = "display:flex;gap:12px;flex-wrap:wrap;margin:6px 0";
        pics.append(pic(SHAPES[z.si][1], "#2563eb", L("그리고 싶던 그림", "What the kid wanted")), pic(z.prog, "#dc2626", L("거북이가 그린 그림", "What the turtle drew")));
        parts.push(pics);
        const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:3px;font-family:monospace";
        const ls = lines(z.prog); let depth = 0;
        ls.forEach((x, i) => {
          while (depth > x.depth) { depth--; const cl = el("div", null, "  ".repeat(depth) + "}"); cl.style.cssText = `padding-left:${depth * 18 + 8}px;opacity:.7`; box.append(cl); }
          const txt = `${i + 1}. ${say(x.it)}`;
          if (c.stage === "line" && !c.gone.includes(i)) { const b = btn(txt, () => { const r = pickLine(i); if (!r) return; note = r.ok ? L(`${kid}: "아, 그 줄이에요? 그럼 어떻게 바꿔요?"`, `${kid}: "Oh, that line? So what do I change it to?"`) : L(`${kid}: "그 줄은 맞게 쓴 것 같은데요..."`, `${kid}: "I think I wrote that one right..."`); open(); }); b.dataset.line = i; b.style.cssText += `;margin-left:${x.depth * 18}px;text-align:left`; box.append(b); }
          else { const t = el("div", null, txt); t.style.cssText = `padding:4px 8px;margin-left:${x.depth * 18}px;${i === z.bad && c.stage === "fix" ? "outline:2px solid #fbbf24;border-radius:6px" : "opacity:.6"}`; box.append(t); }
          depth = x.it.op === "rep" ? x.depth + 1 : x.depth;
        });
        while (depth > 0) { depth--; const cl = el("div", null, "}"); cl.style.cssText = `padding-left:${depth * 18 + 8}px;opacity:.7`; box.append(cl); }
        parts.push(box);
        if (c.stage === "line") {
          parts.push(el("p", "sub", L("어느 줄이 틀렸을까? (초록 점에서 위쪽을 보고 출발)", "Which line is wrong? (Starts at the green dot, facing up)")));
          if (c.hint && c.friend) { const b = btn(L(`🧑‍🏫 같이 보기: ${nm(c.friend)}`, `🧑‍🏫 Check with ${nm(c.friend)}`), () => { if (hint()) note = L(`${nm(c.friend)}: "이 두 줄은 괜찮아. 나머지에서 찾아 보자."`, `${nm(c.friend)}: "These two lines are fine. Let's look at the rest."`); open(); }); b.dataset.hint = "1"; parts.push(b); }
        } else {
          parts.push(el("p", "sub", L("이 줄을 무엇으로 바꿀까?", "Change this line to what?")));
          const r = el("div", "row");
          z.opts.forEach((o, k) => { const b = btn(say(o).replace(" {", ""), () => {
            const res = fix(k); if (!res) return;
            note = res.ok ? L(`거북이가 ${eul(shape)} 다 그렸다. ${kid}: "와, 대학생 쌤 최고!"`, `The turtle finished ${shape}. ${kid}: "Whoa, you're the best!"`) : L(`${kid}: "다시 돌려 봤는데 아직 이상해요."`, `${kid}: "I ran it again and it's still weird."`);
            if (res.end) note += " " + L(`수업이 끝났다. 꼬마들이 거북이 그림을 칠판에 붙이고 손을 흔들었다. (별 ${res.end.stars}개)`, `Class is over. The kids stuck their turtle drawings on the board and waved. (${res.end.stars} stars)`);
            open();
          }); b.dataset.fix = k; r.append(b); });
          parts.push(r);
        }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`교실 ${S.n}번, 별 ${S.stars}개`, `${S.n} classes, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~12시, 관평 전민동 주민센터에서 어린이 코딩 교실이 열려요. 도우미 대학생을 찾는대요.", "Saturdays 10:00-12:00, there's a kids' coding class at the Gwanpyeong-Jeonmin community center. They need student helpers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 교실은 다녀왔어요. 다음 주엔 거북이가 별을 그린대요.", "You helped this week. Next week the turtles are drawing stars."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교실은 10~12시예요.", "Class runs 10:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가야 해요. 버스를 타 보세요.", "Head to Gwanpyeong-Jeonmin. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("선생님: \"오늘은 거북이로 그림 그리기예요. 아이들이 막히면 바로 답 말고, 어느 줄에서 엇나갔는지 같이 찾아 주세요.\"", "Teacher: \"Today we draw with the turtle. When a kid gets stuck, don't just give the answer. Help them find where it went off.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🐢 교실 들어가기", "🐢 Join the class"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐢", color: "#86efac", t: L("어린이 코딩 교실 중", "At the kids' coding class"), m: L(`꼬마 ${S.cur.i + 1}/${N}`, `Kid ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🐢", color: "#86efac", t: L("전민동 어린이 코딩 교실", "Jeonmin kids' coding class"), m: L("토 10~12시, 관평 전민", "Sat 10:00-12:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 8 };
    });
    K.turtleBug = { open, start, pickLine, fix, hint, cur, run, edges, make, lines, SHAPES, get state() { return S; } };
  });
})();
