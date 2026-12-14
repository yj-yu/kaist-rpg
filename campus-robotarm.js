/* campus-robotarm.js: 🦾 로봇 팔 실습 조교. 금요일 14~18시, 기계공학과(N7-3) 건물 카드에서 주마다 한 번.
   - 두 마디 로봇 팔(어깨 50, 팔꿈치 40)의 관절을 15도씩 돌려 집게를 목표에 댄다. 목표 넷(부품 집기, 놓기 두 번).
     같은 점에 닿는 자세는 보통 둘(팔꿈치 위, 아래)이다. 선반(장애물)에 팔이 걸리는 자세는 안 되고, 움직임이 적은 쪽이 좋다.
   - 15도 = 한 수(45도 단추는 세 수). 엉뚱한 곳에서 집으면 두 수를 더 센다. 수가 최소면 별 셋, 4수 안 넘치면 둘, 10수 안이면 하나.
   - make는 "늘 팔꿈치 아래"로만 풀면 손해인 판만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 지금 목표의 가장 좋은 자세를 흐린 팔로 보여 준다(why robotArm, 우정 +2, 별 셋이면 +3). 일당 15,000원 + 별마다 2,000원.
   이벤트 robotArm {stars, friend, first}
   API: KRPG.robotArm = {open(), start(friend), turn(j, d), grab(), hint(), cur(), fk, hits, solve, make, state}  저장 "kaist.robotarm.v1"  끄기 ?robotarm=0, 시험 ?robotarmany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]robotarm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.robotarm.v1", ANY = /[?&]robotarmany=1\b/.test(location.search), CODE = "N7-3", L1 = 50, L2 = 40, ST = 15;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rad = a => a * Math.PI / 180;
  const A1 = []; for (let a = 0; a <= 180; a += ST) A1.push(a);
  const A2 = []; for (let a = -150; a <= 150; a += ST) A2.push(a);
  // 정기구학: 어깨 (0,0), y 위로
  function fk(t1, t2) { const e = { x: L1 * Math.cos(rad(t1)), y: L1 * Math.sin(rad(t1)) }; return { e, g: { x: e.x + L2 * Math.cos(rad(t1 + t2)), y: e.y + L2 * Math.sin(rad(t1 + t2)) } }; }
  const inBox = (p, b) => p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1;
  // 팔이 장애물이나 바닥에 걸리는지(마디마다 12점 표본)
  function hits(t1, t2, box) {
    const { e, g } = fk(t1, t2);
    for (let k = 1; k <= 12; k++) { const u = k / 12, a = { x: e.x * u, y: e.y * u }, b = { x: e.x + (g.x - e.x) * u, y: e.y + (g.y - e.y) * u }; if (inBox(a, box) || inBox(b, box) || b.y < -2) return true; }
    return false;
  }
  // 목표에 닿는(2 안) 바른 자세들
  function solve(tg, box) { const o = []; for (const a of A1) for (const b of A2) { const { g } = fk(a, b); if (Math.hypot(g.x - tg.x, g.y - tg.y) < 2 && !hits(a, b, box)) o.push([a, b]); } return o; }
  const cost = (p, q) => Math.abs(p[0] - q[0]) / ST + Math.abs(p[1] - q[1]) / ST;
  // 목표 차례대로 자세를 고르는 최소 수(앞 선택이 뒤에 영향을 주니 DP)
  function plan(targets, box, start, onlyDown) {
    let layer = [[start, 0]];
    for (const tg of targets) {
      let sols = solve(tg, box); if (onlyDown) sols = sols.filter(s => s[1] <= 0); if (!sols.length) return Infinity;
      layer = sols.map(s => [s, Math.min(...layer.map(([p, c]) => c + cost(p, s)))]);
    }
    return Math.min(...layer.map(x => x[1]));
  }
  function make(seed) {
    let v = mix("ra" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 3000; t++) {
      const bx = -30 + R(50), by = 20 + R(30), box = { x0: bx, x1: bx + 14 + R(10), y0: by, y1: by + 8 + R(8) };
      const tg = [];
      for (let k = 0; k < 40 && tg.length < 4; k++) {
        const a = A1[R(A1.length)], b = -ST * (1 + R(10)); if (hits(a, b, box)) continue; // 팔꿈치 아래 자세로 닿는 점만(위 자세가 더 쌀 수도 있음)
        const { g } = fk(a, b); if (g.y < 4 || Math.hypot(g.x, g.y) < 25) continue;
        if (tg.some(p => Math.hypot(p.x - g.x, p.y - g.y) < 20)) continue;
        tg.push({ x: Math.round(g.x * 10) / 10, y: Math.round(g.y * 10) / 10 });
      }
      if (tg.length < 4) continue;
      const start = [90, 0]; if (hits(90, 0, box)) continue;
      const best = plan(tg, box, start, false), down = plan(tg, box, start, true);
      if (!isFinite(best) || !isFinite(down) || best < 10 || best > 32 || down < best + 4) continue;
      return { box, tg, start, best };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, i: 0, pose: P.start.slice(), moves: 0, friend, hinted: false, ghost: null };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function turn(j, dl) {
      const c = S.cur; if (!c || (j !== 0 && j !== 1) || ![ST, -ST, 3 * ST, -3 * ST].includes(dl)) return null;
      const nv = c.pose[j] + dl, ok = j === 0 ? nv >= 0 && nv <= 180 : nv >= -150 && nv <= 150; if (!ok) return null;
      c.pose[j] = nv; c.moves += Math.abs(dl) / ST; save(); return c.pose.slice();
    }
    function grab() {
      const c = S.cur; if (!c) return null;
      const P = c.P, tg = P.tg[c.i], { g } = fk(c.pose[0], c.pose[1]);
      const bad = hits(c.pose[0], c.pose[1], P.box), ok = !bad && Math.hypot(g.x - tg.x, g.y - tg.y) < 2;
      if (!ok) { c.moves += 2; save(); return { ok: false, bad }; }
      c.i++; c.ghost = null; K.clock?.advance?.(15);
      if (c.i >= P.tg.length) return { ok: true, end: finish() };
      save(); return { ok: true };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const sols = solve(c.P.tg[c.i], c.P.box); let b = sols[0]; for (const s of sols) if (cost(c.pose, s) < cost(c.pose, b)) b = s;
      c.ghost = b; c.hinted = true; save(); return b;
    }
    function finish() {
      const c = S.cur, ex = c.moves - c.P.best, st = ex <= 0 ? 3 : ex <= 4 ? 2 : ex <= 10 ? 1 : 0, pay = 15000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, moves: c.moves, best: c.P.best, pay }; save();
      K.wallet?.earn?.(pay, L("로봇 팔 실습 조교", "Robot arm lab assistant"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 3 ? 3 : 2, "robotArm");
      K.rpg?.addXP?.(25 + st * 10, L("로봇 팔 실습 조교", "Robot arm lab assistant"));
      K.emit("robotArm", { stars: st, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "robotarm"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🦾 로봇 팔 실습 조교", "🦾 Robot arm lab assistant")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    function draw(c) {
      const P = c.P, s = mk("svg", { viewBox: "-100 -100 200 108" }); s.style.cssText = "width:100%;max-width:340px;display:block;margin:6px auto;background:#111827;border-radius:6px";
      const Y = y => -y;
      s.append(mk("line", { x1: -100, y1: 0, x2: 100, y2: 0, stroke: "#475569", "stroke-width": 1 }));
      s.append(mk("circle", { cx: 0, cy: 0, r: 90, fill: "none", stroke: "#1f2937", "stroke-width": 0.5, "stroke-dasharray": "2 3" }));
      s.append(mk("rect", { x: P.box.x0, y: Y(P.box.y1), width: P.box.x1 - P.box.x0, height: P.box.y1 - P.box.y0, fill: "#78350f", stroke: "#f59e0b", "stroke-width": 0.6 }));
      P.tg.forEach((t, i) => { if (i < c.i) return; const on = i === c.i; s.append(mk("circle", { cx: t.x, cy: Y(t.y), r: on ? 3 : 2, fill: on ? (i % 2 ? "#60a5fa" : "#f472b6") : "none", stroke: i % 2 ? "#60a5fa" : "#f472b6", "stroke-width": 0.6 })); const tx = mk("text", { x: t.x + 4, y: Y(t.y) - 2, "font-size": 5, fill: "#e5e7eb" }); tx.textContent = String(i + 1); s.append(tx); });
      const arm = (p, col, w, dash) => { const { e, g } = fk(p[0], p[1]); const a = { stroke: col, "stroke-width": w, "stroke-linecap": "round" }; if (dash) a["stroke-dasharray"] = "3 2"; s.append(mk("line", { x1: 0, y1: 0, x2: e.x, y2: Y(e.y), ...a })); s.append(mk("line", { x1: e.x, y1: Y(e.y), x2: g.x, y2: Y(g.y), ...a })); s.append(mk("circle", { cx: g.x, cy: Y(g.y), r: 2, fill: col })); };
      if (c.ghost) arm(c.ghost, "#94a3b8", 2, true);
      arm(c.pose, hits(c.pose[0], c.pose[1], P.box) ? "#ef4444" : "#a3e635", 4);
      s.append(mk("circle", { cx: 0, cy: 0, r: 3.5, fill: "#e5e7eb" }));
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const bad = hits(c.pose[0], c.pose[1], c.P.box);
        parts.push(el("p", "sub", L(`목표 ${c.i + 1}/4 (${c.i % 2 ? "놓기" : "집기"}). 움직인 수 ${c.moves}`, `Target ${c.i + 1}/4 (${c.i % 2 ? "place" : "pick"}). ${c.moves} moves`)));
        parts.push(el("p", "letter", L("어깨, 팔꿈치를 15도씩 돌려 집게를 동그라미에 대요. 선반에 걸리면 팔이 빨개져요. 같은 점에도 팔꿈치 위, 아래 두 자세가 있어요.", "Turn the shoulder and elbow 15° at a time to put the gripper on the circle. The arm turns red if it hits the shelf. Most points have an elbow-up and an elbow-down pose.")));
        parts.push(draw(c));
        parts.push(el("p", "sub", L(`어깨 ${c.pose[0]}°, 팔꿈치 ${c.pose[1]}°${bad ? ", 선반에 걸림!" : ""}`, `Shoulder ${c.pose[0]}°, elbow ${c.pose[1]}°${bad ? ", hitting the shelf!" : ""}`)));
        [[0, L("어깨", "Shoulder")], [1, L("팔꿈치", "Elbow")]].forEach(([j, n]) => { const r = el("div", "row"); r.append(el("span", null, n)); [[-3 * ST, "−45°"], [-ST, "−15°"], [ST, "+15°"], [3 * ST, "+45°"]].forEach(([dl, t]) => { const b = btn(t, () => { turn(j, dl); open(); }); b.dataset.turn = j + ":" + dl; r.append(b); }); parts.push(r); });
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 자세 묻기`, `🙋 Ask ${nm(c.friend)} for a pose`), () => { const g = hint(); if (g) note = L(`${nm(c.friend)}: "흐린 팔처럼 해 봐. 어깨 ${g[0]}°, 팔꿈치 ${g[1]}°."`, `${nm(c.friend)}: "Try the faded arm. Shoulder ${g[0]}°, elbow ${g[1]}°."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        const go = btn(c.i % 2 ? L("🖐️ 놓기", "🖐️ Place") : L("✊ 집기", "✊ Grab"), () => {
          const z = grab(); if (!z) return;
          note = z.ok ? L("딸깍. 조교 선배: \"좋아요.\"", "Click. Senior TA: \"Nice.\"") : z.bad ? L("선반에 걸려 멈췄다. 두 수를 더 쓴 셈이다.", "It jammed on the shelf. That cost two extra moves.") : L("허공을 집었다. 두 수를 더 쓴 셈이다.", "Grabbed thin air. That cost two extra moves.");
          if (z.end) note += " " + L(`실습 끝. ${z.end.moves}수(최소 ${z.end.best}수), 별 ${z.end.stars}개, 일당 ${z.end.pay.toLocaleString()}원.`, `Lab done. ${z.end.moves} moves (best ${z.end.best}), ${z.end.stars} stars, pay ₩${z.end.pay.toLocaleString()}.`);
          open();
        }); go.dataset.go = "grab"; parts.push(go);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~18시, 기계공학과 로봇 실습실에서 시범 조교를 구해요.", "Fridays 14:00-18:00, the mechanical engineering robot lab needs a demo assistant."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실습은 끝났어요. 팔이 제자리로 접혀 있다.", "This week's lab is done. The arm is folded back in place."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습은 14~18시예요.", "The lab runs 14:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교 선배: \"관절을 적게 돌릴수록 빠르고 안전해요. 같은 자리라도 팔꿈치를 어느 쪽으로 꺾느냐가 중요하죠.\"", "Senior TA: \"Fewer joint turns means faster and safer. Even for the same spot, which way the elbow bends matters.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🦾 실습 시작", "🦾 Start the lab"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#robotarm-card")?.remove();
      const box = el("div", "fact"); box.id = "robotarm-card";
      const b = btn(L("🦾 로봇 팔 실습 조교", "🦾 Robot arm lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🦾", color: "#a3e635", t: L("로봇 팔 실습 중", "Running the robot arm lab"), m: L(`목표 ${S.cur.i + 1}/4`, `Target ${S.cur.i + 1}/4`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🦾", color: "#a3e635", t: L("로봇 팔 실습 조교", "Robot arm lab assistant"), m: L("금 14~18시, N7-3", "Fri 14:00-18:00, N7-3"), go: open, later: h() < 12 };
    });
    K.robotArm = { open, start, turn, grab, hint, cur, fk, hits, solve, plan, make, get state() { return S; } };
  });
})();
