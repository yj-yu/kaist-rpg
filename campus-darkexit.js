/* campus-darkexit.js: 🪫 원도심 근대 건물 야간 개방 정전 대피 안내 봉사. 금요일 19~22시, 주마다 한 번, 대흥 은행동 선화 300m 안.
   - 야간 개방 중 불이 나갔다. 관람객을 좁은 뒷복도로 마당까지 내보낸다. 복도는 한 번에 둘까지, 손전등은 하나라 누군가 들고 돌아와야 한다.
   - 둘이 같이 가면 느린 사람 걸음에 맞춘다. 손전등 배터리는 가장 빠른 길의 분 수만큼만 남았다(다리와 손전등 퍼즐).
   - 판 둘(관람객 넷, 다섯). "가장 빠른 사람이 하나씩 데려가기"(greedy)는 배터리가 모자라는 판만 낸다.
   - 손전등 쪽 사람을 한둘 고르고 건넌다. 되돌리기는 마음껏. 배터리가 다 되면 틀린 한 번으로 세고 처음부터.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 걸음을 알려 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 darkExit {stars, friend, first}
   API: KRPG.darkExit = {open(), start(friend), pick(i), cross(), undo(), reset(), hint(), cur(), best, greedy, make, state}
   저장 "kaist.darkexit.v1"  끄기 ?darkexit=0, 시험 ?darkexitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]darkexit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.darkexit.v1", ANY = /[?&]darkexitany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const FACE = ["🧑", "👩", "👨", "🧒", "👧", "🧔"];

  // t[]: 사람마다 복도 건너는 분. 상태: far(마당에 나간 사람 비트), side(손전등 0 안, 1 마당)
  // best(t, far, side): 거기서 끝까지 가장 짧은 분과 첫 걸음(Dijkstra)
  function best(t, far0 = 0, side0 = 0) {
    const n = t.length, all = (1 << n) - 1, N = 1 << (n + 1), D = new Array(N).fill(Infinity), first = new Array(N).fill(null), done = new Array(N).fill(false);
    const id = (f, s) => f * 2 + s, st = id(far0, side0); D[st] = 0;
    for (;;) {
      let u = -1; for (let i = 0; i < N; i++) if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i;
      if (u < 0) return null; done[u] = true;
      const f = u >> 1, s = u & 1; if (f === all && s === 1) return { cost: D[u], first: first[u] };
      const here = []; for (let i = 0; i < n; i++) if (((f >> i) & 1) === s) here.push(i);
      const moves = []; for (let a = 0; a < here.length; a++) { moves.push([here[a]]); for (let b = a + 1; b < here.length; b++) moves.push([here[a], here[b]]); }
      for (const m of moves) {
        let nf = f; m.forEach(i => { nf ^= 1 << i; }); const v = id(nf, 1 - s), w = D[u] + Math.max(...m.map(i => t[i]));
        if (w < D[v]) { D[v] = w; first[v] = u === st ? m : first[u]; }
      }
    }
  }
  // 가장 빠른 사람이 하나씩 데리고 나갔다 혼자 돌아오기
  function greedy(t) { const s = t.slice().sort((a, b) => a - b); let x = 0; for (let i = 1; i < s.length; i++) x += s[i]; return x + (s.length - 2) * s[0]; }
  function make(seed) {
    let v = mix("dx1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let k = 0; k < 4000; k++) {
        const t = []; while (t.length < n) { const x = 1 + R(14); if (!t.includes(x)) t.push(x); }
        t.sort((a, b) => a - b); const B = best(t); if (!B || greedy(t) < B.cost + 2) continue;
        return { t, opt: B.cost };
      }
      return null;
    };
    const p = one(4), q = one(5);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const who = (P, i) => `${FACE[i]} ${L(`${P.t[i]}분`, `${P.t[i]} min`)}`;
    const fresh = () => ({ far: 0, side: 0, used: 0, sel: [], log: [] });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(i) {
      const c = S.cur; i = +i; if (!c) return false; const P = c.ps[c.i], b = c.b;
      if (!(i >= 0 && i < P.t.length) || ((b.far >> i) & 1) !== b.side) return false;
      const k = b.sel.indexOf(i); if (k >= 0) b.sel.splice(k, 1); else { if (b.sel.length >= 2) b.sel.shift(); b.sel.push(i); }
      save(); return true;
    }
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.b = fresh();
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "darkExit");
      K.rpg?.addXP?.(25 + stars * 12, L("정전 대피 안내 봉사", "Blackout evacuation volunteering"));
      K.emit("darkExit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function cross() {
      const c = S.cur; if (!c || !c.b.sel.length) return null; const P = c.ps[c.i], b = c.b, m = b.sel.slice(), w = Math.max(...m.map(i => P.t[i]));
      b.log.push({ far: b.far, side: b.side, used: b.used, m }); m.forEach(i => { b.far ^= 1 << i; }); b.side = 1 - b.side; b.used += w; b.sel = [];
      if (b.used > P.opt) { c.miss++; c.b = fresh(); save(); return { dead: true, miss: c.miss }; }
      if (b.far === (1 << P.t.length) - 1) return finish();
      save(); return { ok: true, used: b.used };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; const z = c.b.log.pop(); Object.assign(c.b, { far: z.far, side: z.side, used: z.used, sel: [] }); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b;
      const B = best(P.t, b.far, b.side); c.hinted = c.i;
      if (!B || b.used + B.cost > P.opt) { c.b = fresh(); const B0 = best(P.t); c.b.sel = B0.first.slice(); save(); return { back: true, m: B0.first }; }
      b.sel = B.first.slice(); save(); return { m: B.first };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "darkexit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪫 정전 대피 안내", "🪫 Blackout evacuation")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 관람객이 마당에 나오자 손전등이 깜빡이다 꺼진다. 그때 건물 불이 다시 들어온다. 다들 웃음이 터진다. 별 ${z.end.stars}개, 봉사 2시간.`, `As the last visitor steps into the courtyard, the flashlight flickers out. Then the building lights come back on, and everyone bursts out laughing. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 무리는 다 나왔어요. 다음 무리가 2층에서 기다려요.", "This group is out. The next group is waiting on the second floor.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, n = P.t.length, left = P.opt - b.used;
        parts.push(el("p", "letter", L(`무리 ${c.i + 1}/2. 손전등 있는 쪽 사람을 한둘 고르고 건너요. 둘이면 느린 사람 걸음에 맞춰요. 다 나가면 끝. 배터리 ${left}분 남음, 틀린 횟수 ${c.miss}번.`, `Group ${c.i + 1}/2. Pick one or two people on the flashlight side and cross. A pair moves at the slower pace. Done when everyone is out. Battery: ${left} min left, misses: ${c.miss}.`)));
        const bar = el("div"); bar.style.cssText = "height:10px;border-radius:5px;background:#334155;max-width:340px;margin:4px auto;overflow:hidden";
        const fill = el("div"); fill.style.cssText = `height:100%;width:${Math.max(0, left) / P.opt * 100}%;background:${left > P.opt / 3 ? "#22c55e" : "#f97316"}`; bar.append(fill); parts.push(bar);
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:340px;margin:6px auto";
        [0, 1].forEach(sd => {
          const col = el("div"); col.style.cssText = `border:2px solid ${b.side === sd ? "#fde047" : "#475569"};border-radius:10px;padding:6px;min-height:120px;background:#0f172a`;
          col.append(el("div", null, (sd ? L("🌳 바깥 마당", "🌳 Courtyard") : L("🏛️ 건물 안", "🏛️ Inside")) + (b.side === sd ? " 🔦" : "")));
          for (let i = 0; i < n; i++) {
            if (((b.far >> i) & 1) !== sd) continue;
            const on = b.sel.includes(i), x = el("button", null, who(P, i)); x.type = "button"; x.dataset.p = i;
            x.style.cssText = `display:block;width:100%;margin:4px 0;padding:6px;border-radius:8px;font-weight:700;color:#fff;background:${on ? "#ca8a04" : "#1e293b"};border:2px solid ${on ? "#fde047" : "#475569"};opacity:${b.side === sd ? 1 : .55}`;
            x.onclick = () => { pick(i); open(); }; col.append(x);
          }
          g.append(col);
        });
        parts.push(g);
        if (b.log.length) parts.push(el("p", "sub", b.log.map(z => `${z.side ? "←" : "→"} ${z.m.map(i => FACE[i]).join("")}`).join("  ")));
        const r2 = el("div", "row");
        const go = btn(b.side ? L("🔦 안으로 돌아가기", "🔦 Go back in") : L("🔦 복도 건너기", "🔦 Cross the hall"), () => { const z = cross(); if (z?.dead) note = L("손전등이 꺼졌어요. 다들 제자리에 멈춰 서서 기다려요. 처음부터 다시.", "The flashlight died. Everyone freezes in place. Start over."); else if (z?.done) note = doneMsg(z); open(); }); go.dataset.go = "cross"; r2.append(go);
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이 길로는 배터리가 모자라. 처음부터 하자. " : ""}다음엔 ${z.m.map(i => FACE[i]).join("")} 차례. "제일 느린 둘은 한 번에 같이 보내. 그럼 느린 걸음을 한 번만 써."`, `${nm(c.friend)}: ${z.back ? "This way runs the battery dry. Let's restart. " : ""}Next up: ${z.m.map(i => FACE[i]).join("")}. "Send the two slowest together, so you only pay for slow steps once."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 19~22시, 원도심 근대 건물 야간 개방에서 대피 안내 봉사자를 찾아요.", "Fridays 19:00-22:00, the old downtown heritage night opening needs evacuation guides."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 대피 안내는 끝났어요. 배터리는 새것으로 갈아 뒀다.", "This week's evacuation duty is done. The flashlight has fresh batteries now."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("야간 개방은 19~22시예요.", "The night opening runs 19:00-22:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대흥, 은행동, 선화 동네로 가요.", "Head to Daeheung, Eunhaeng-dong and Seonhwa."))); return frame(parts); }
      parts.push(el("p", null, L("관리 직원: \"차단기가 내려갔어요. 뒷복도는 좁아서 둘씩만, 손전등은 이거 하나예요. 배터리가 얼마 없으니 빠른 분이 하나씩 데려가는 식으로 하다간 중간에 꺼져요.\"", "Staff member: \"The breaker tripped. The back hall only fits two at a time, and this is our only flashlight. The battery is low, so if the fastest person escorts everyone one by one, it'll die halfway.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔦 손전등 받기", "🔦 Take the flashlight"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪫", color: "#f97316", t: L("정전 대피 안내 중", "Guiding the evacuation"), m: L(`무리 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🪫", color: "#f97316", t: L("정전 대피 안내 봉사", "Blackout evacuation volunteering"), m: L("금 19~22시, 대흥 은행동", "Fri 19:00-22:00, Daeheung-Eunhaeng"), go: open, later: h() < 17 };
    });
    K.darkExit = { open, start, pick, cross, undo, reset, hint, cur, best, greedy, make, get state() { return S; } };
  });
})();
