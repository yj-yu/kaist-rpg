/* campus-pourlab.js: 🧴 화학과 조교 용액 준비(메스실린더 계량). 목요일 10~13시, 화학과(E6-4) 건물 카드에서 주마다 한 번.
   - 눈금 없는 병 셋으로 정해진 양을 맞춘다. 할 수 있는 것: 수도로 가득 채우기, 개수대에 비우기, 다른 병으로 붓기(받는 병이 차거나 붓는 병이 빌 때까지).
   - 문제 둘. 어느 병이든 목표량이 되면 끝. 가장 적은 횟수(BFS)로 맞추면 판마다 별 하나(최대 둘). 처음부터 다시 하기 있음(횟수도 처음부터).
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 짧은 길의 다음 한 수를 대신 해 준다(why pourLab, 우정 +2, 별 둘 +3). 수고비 14000 + 별마다 2000.
   이벤트 pourLab {stars, friend, first, pay}
   API: KRPG.pourLab = {open(), start(friend), act(a), reset(), hint(), cur(), apply, solve, make, state}  a는 "f:i" 채우기, "e:i" 비우기, "p:i:j" 붓기
   저장 "kaist.pourlab.v1"  끄기 ?pourlab=0, 시험 ?pourlabany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pourlab=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pourlab.v1", ANY = /[?&]pourlabany=1\b/.test(location.search), CODE = "E6-4", NB = ["A", "B", "C"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const acts = n => { const o = []; for (let i = 0; i < n; i++) { o.push("f:" + i, "e:" + i); for (let j = 0; j < n; j++) if (i !== j) o.push("p:" + i + ":" + j); } return o; };
  // 한 수 두기. 바뀌지 않으면 null
  function apply(cap, v, a) {
    const [k, x, y] = String(a).split(":"), i = +x, j = +y, w = v.slice();
    if (!(i >= 0 && i < cap.length)) return null;
    if (k === "f") { if (w[i] === cap[i]) return null; w[i] = cap[i]; }
    else if (k === "e") { if (!w[i]) return null; w[i] = 0; }
    else if (k === "p") { if (!(j >= 0 && j < cap.length) || i === j) return null; const m = Math.min(w[i], cap[j] - w[j]); if (!m) return null; w[i] -= m; w[j] += m; }
    else return null;
    return w;
  }
  const hit = (v, t) => v.includes(t);
  // 가장 짧은 길(수 목록). 못 맞추면 null
  function solve(cap, v0, t) {
    if (hit(v0, t)) return [];
    const key = v => v.join(","), seen = new Map([[key(v0), null]]), q = [v0], A = acts(cap.length);
    for (let h = 0; h < q.length; h++) {
      const v = q[h];
      for (const a of A) {
        const w = apply(cap, v, a); if (!w) continue; const kw = key(w); if (seen.has(kw)) continue;
        seen.set(kw, [key(v), a]);
        if (hit(w, t)) { const path = []; let c = kw; while (seen.get(c)) { const [p, b] = seen.get(c); path.unshift(b); c = p; } return path; }
        q.push(w);
      }
    }
    return null;
  }
  // 문제 둘. 판 k는 가장 짧은 길이 5+k 이상, 목표가 병 크기나 그 차이 하나로 바로 나오지 않게
  function make(seed) {
    let v = mix("pl" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 400; t++) {
        const c = 9 + R(6), b = 4 + R(c - 5), a = 2 + R(Math.max(1, b - 3)); if (a >= b) continue;
        const cap = [c, b, a], T = 1 + R(c - 1);
        if (cap.includes(T) || T === c - b || T === b - a || T === c - a) continue;
        const p = solve(cap, [0, 0, 0], T); if (!p || p.length < 5 + k || p.length > 9) continue;
        if (out.some(o => o.T === T && o.cap.join() === cap.join())) continue;
        out.push({ cap, T, best: p.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, v: [0, 0, 0], moves: 0, stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function act(a) {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], w = apply(P.cap, c.v, a); if (!w) return null;
      c.v = w; c.moves++; save();
      if (!hit(w, P.T)) return { v: w };
      const st = c.moves <= P.best ? 1 : 0, res = { done: true, moves: c.moves, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { c.v = [0, 0, 0]; c.moves = 0; save(); return res; }
      const stars = c.stars, pay = 14000 + 2000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("화학과 조교 용액 준비", "Chemistry TA prep"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "pourLab");
      K.rpg?.addXP?.(20 + stars * 12, L("용액 준비", "Solution prep"));
      K.emit("pourLab", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.v = [0, 0, 0]; c.moves = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const P = c.ps[c.i], p = solve(P.cap, c.v, P.T); if (!p || !p.length) return null;
      c.hinted = c.i; return { a: p[0], z: act(p[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pourlab"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧴 화학과 용액 준비", "🧴 Chemistry solution prep")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const say = (a) => { const [k, x, y] = a.split(":"); return k === "f" ? L(`${NB[x]} 채우기`, `fill ${NB[x]}`) : k === "e" ? L(`${NB[x]} 비우기`, `empty ${NB[x]}`) : L(`${NB[x]}에서 ${NB[y]}로 붓기`, `pour ${NB[x]} into ${NB[y]}`); };
    const doneMsg = z => z.end ? L(`${z.moves}번 만에 맞췄어요(가장 적게 ${z.best}). 조교 선생님이 라벨을 붙인다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Measured in ${z.moves} steps (fewest ${z.best}). The TA labels the bottle. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`${z.moves}번 만에 맞췄어요(가장 적게 ${z.best}). 다음 용액.`, `Measured in ${z.moves} steps (fewest ${z.best}). Next solution.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`용액 ${c.i + 1}/2. 눈금 없는 병으로 ${P.T}mL를 맞추세요. 어느 병이든 ${P.T}mL가 되면 끝. 한 횟수 ${c.moves}.`, `Solution ${c.i + 1}/2. Measure exactly ${P.T} mL with unmarked bottles. Any bottle at ${P.T} mL finishes it. Steps: ${c.moves}.`)));
        const g = el("div"); g.style.cssText = "display:flex;gap:14px;justify-content:center;align-items:flex-end;margin:8px 0";
        P.cap.forEach((cp, i) => {
          const col = el("div"); col.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:4px";
          const tube = el("div"); tube.dataset.tube = i; const H = 24 + cp * 10;
          tube.style.cssText = `width:46px;height:${H}px;border:2px solid #94a3b8;border-top:none;border-radius:0 0 10px 10px;position:relative;overflow:hidden;background:#1e293b`;
          const liq = el("div"); liq.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:${(c.v[i] / cp) * 100}%;background:${c.v[i] === P.T ? "#4ade80" : "#38bdf8"}`; tube.append(liq);
          col.append(el("b", null, `${NB[i]} ${c.v[i]}/${cp}`), tube);
          const fb = btn(L("🚰 채우기", "🚰 Fill"), () => go("f:" + i)); fb.dataset.act = "f:" + i;
          const eb = btn(L("🕳️ 비우기", "🕳️ Empty"), () => go("e:" + i)); eb.dataset.act = "e:" + i;
          col.append(fb, eb);
          P.cap.forEach((_, j) => { if (j === i) return; const pb = btn(`→ ${NB[j]}`, () => go("p:" + i + ":" + j)); pb.dataset.act = "p:" + i + ":" + j; col.append(pb); });
          col.querySelectorAll("button").forEach(b => { b.style.whiteSpace = "nowrap"; b.style.minWidth = "84px"; });
          g.append(col);
        });
        parts.push(g);
        const r2 = el("div", "row");
        const rs = btn(L("↩️ 처음부터", "↩️ Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 말없이 ${say(z.a)}를 했어요. "여기서부턴 네 차례."`, `${nm(c.friend)} quietly did: ${say(z.a)}. "Your turn from here."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 10~13시, 화학과 조교실에서 실습 용액 준비를 도울 사람을 찾아요.", "Thursdays 10:00-13:00, the chemistry TA room needs help preparing lab solutions."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 용액은 다 만들었어요. 병마다 라벨이 붙어 있다.", "This week's solutions are done. Every bottle has a label."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조교실은 10~13시에 열어요.", "The TA room is open 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"눈금 실린더가 전부 세척 중이야. 크기만 아는 병 세 개로 맞춰 줘. 수도랑 개수대는 마음껏 써도 되는데, 실습 전까지 시간이 없어서 횟수는 적을수록 좋아.\"", "TA: \"All the graduated cylinders are in the wash. Use these three bottles, you only know their sizes. Tap and sink are free, but class starts soon, so fewer steps is better.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧴 병 받기", "🧴 Take the bottles"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    function go(a) { const z = act(a); if (z?.done) note = doneMsg(z); open(); }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#pourlab-card")?.remove();
      const box = el("div", "fact"); box.id = "pourlab-card";
      const b = btn(L("🧴 조교실 용액 준비", "🧴 TA room solution prep"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧴", color: "#bae6fd", t: L("용액 맞추는 중", "Measuring solutions"), m: L(`${S.cur.i + 1}/2, 목표 ${S.cur.ps[S.cur.i].T}mL`, `${S.cur.i + 1}/2, target ${S.cur.ps[S.cur.i].T} mL`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🧴", color: "#bae6fd", t: L("화학과 조교 용액 준비", "Chemistry TA prep"), m: L("목 10~13시, 화학과(E6-4)", "Thu 10:00-13:00, Chemistry (E6-4)"), go: open, later: h() < 8 };
    });
    K.pourLab = { open, start, act, reset, hint, cur, apply, solve, make, get state() { return S; } };
  });
})();
