/* campus-rnafold.js: 🎗️ 정문술빌딩(E16) RNA 접힘 짝 맞추기 알바. 수요일 9~12시, 주마다 한 번, 건물 카드.
   - RNA 가닥(A, U, G, C)이 접히며 염기끼리 짝을 짓는다. A-U, G-C, G-U만 짝이 된다.
   - 짝끼리 엇갈리면 안 되고(i<k<j<l 금지), 짝 사이엔 적어도 염기 셋이 있어야 한다(고리).
   - 짝 수가 가장 많은 접힘(구간 DP)에 닿아야 통과. "왼쪽부터 처음 맞는 짝"(greedy)으로는 못 닿는 가닥만 낸다.
   - 판 둘(12, 16염기). 염기 둘을 차례로 누르면 짝, 짝 지은 염기를 누르면 풀린다. 점검에서 한 번까지 틀리면 가닥마다 별 하나.
   - 친구(우정 1단계)와 오면 가닥마다 한 번 최대로 갈 수 있게 짝 하나를 고쳐 준다(why rnaFold, 우정 +2, 별 둘 +3).
   이벤트 rnaFold {stars, friend, first, pay}
   API: KRPG.rnaFold = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), best, greedy, verdict, make, state}
   저장 "kaist.rnafold.v1"  끄기 ?rnafold=0, 시험 ?rnafoldany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rnafold=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.rnafold.v1", ANY = /[?&]rnafoldany=1\b/.test(location.search), CODE = "E16", LOOP = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const OK = new Set(["AU", "UA", "GC", "CG", "GU", "UG"]);
  const can = (s, i, j) => j - i > LOOP && OK.has(s[i] + s[j]);

  // 고정 짝(fix: [[i,j]...])을 지키는 최대 짝 수와 그 짝들(fix 없으면 일반 누시노프)
  function best(s, fix = []) {
    const n = s.length, F = new Map(); fix.forEach(([i, j]) => { F.set(i, j); F.set(j, i); });
    const D = Array.from({ length: n + 1 }, () => Array(n + 1).fill(-Infinity)), C = Array.from({ length: n + 1 }, () => Array(n + 1).fill(null));
    const get = (i, j) => i > j ? 0 : D[i][j];
    for (let len = 1; len <= n; len++) for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1; let b = -Infinity, ch = null;
      // j가 짝이 없음
      if (!F.has(j)) { const v = get(i, j - 1); if (v > b) { b = v; ch = [-1]; } }
      // j가 k와 짝
      for (let k = i; k < j; k++) {
        if (!can(s, k, j)) continue;
        if (F.has(j) && F.get(j) !== k) continue; if (F.has(k) && F.get(k) !== j) continue;
        const v = get(i, k - 1) + get(k + 1, j - 1) + 1; if (v > b) { b = v; ch = [k]; }
      }
      if (F.has(j) && (F.get(j) < i || F.get(j) > j)) { b = -Infinity; ch = null; }
      D[i][j] = b; C[i][j] = ch;
    }
    const pairs = [], walk = (i, j) => { if (i >= j || D[i][j] === -Infinity) return; const [k] = C[i][j]; if (k < 0) return walk(i, j - 1); pairs.push([k, j]); walk(i, k - 1); walk(k + 1, j - 1); };
    const v = n ? D[0][n - 1] : 0; if (v > -Infinity) walk(0, n - 1);
    return { k: v, pairs: pairs.sort((a, b) => a[0] - b[0]) };
  }
  function verdict(s, pairs) {
    for (const [i, j] of pairs) if (!can(s, Math.min(i, j), Math.max(i, j))) return { bad: [i, j] };
    for (const [a, b] of pairs) for (const [c, d] of pairs) if (a < c && c < b && b < d) return { cross: [a, b] };
    return { ok: true, k: pairs.length };
  }
  function greedy(s) {
    const n = s.length, used = Array(n).fill(false), P = [];
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      for (let j = i + LOOP + 1; j < n; j++) if (!used[j] && can(s, i, j) && !P.some(([a, b]) => (a < i && i < b && b < j) || (i < a && a < j && j < b))) { P.push([i, j]); used[i] = used[j] = true; break; }
    }
    return P.length;
  }
  function make(seed) {
    let v = mix("rn" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const s = Array.from({ length: n }, () => "AUGC"[R(4)]).join(""), b = best(s).k;
        if (b < 3 || greedy(s) >= b) continue;
        return { s, best: b };
      }
      return null;
    };
    const p = one(12), q = one(16);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.pairs = []; c.pick = -1; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const s = c.ps[c.i].s; if (!(i >= 0 && i < s.length)) return null;
      const k = c.pairs.findIndex(([a, b]) => a === i || b === i);
      if (k >= 0) { c.pairs.splice(k, 1); c.pick = -1; save(); return "off"; }
      if (c.pick < 0 || c.pick === i) { c.pick = c.pick === i ? -1 : i; save(); return "pick"; }
      const a = Math.min(c.pick, i), b = Math.max(c.pick, i); c.pick = -1;
      if (!can(s, a, b)) { save(); return "no"; }
      c.pairs.push([a, b]); c.pairs.sort((x, y) => x[0] - y[0]); save(); return "pair";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.s, c.pairs);
      if (!v.ok || v.k < P.best) { c.miss++; save(); return { ...v, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("RNA 접힘 분석 알바", "RNA folding shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "rnaFold");
      K.rpg?.addXP?.(20 + stars * 12, L("RNA 접힘", "RNA folding"));
      K.emit("rnaFold", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 지금 짝 중 최대로 못 가게 막는 짝이 있으면 하나 풀고, 아니면 최대 접힘의 짝 하나를 더한다
      const ok = verdict(P.s, c.pairs).ok && best(P.s, c.pairs).k === P.best;
      if (!ok) { for (let k = 0; k < c.pairs.length; k++) { const rest = c.pairs.filter((_, x) => x !== k); if (verdict(P.s, rest).ok && best(P.s, rest).k === P.best) { const [a, b] = c.pairs[k]; c.pairs = rest; c.hinted = c.i; c.pick = -1; save(); return { off: [a, b] }; } } c.pairs = []; }
      const full = best(P.s, c.pairs).pairs, add = full.find(([a, b]) => !c.pairs.some(([x, y]) => x === a && y === b)); if (!add) return null;
      c.pairs.push(add); c.pairs.sort((x, y) => x[0] - y[0]); c.hinted = c.i; c.pick = -1; save(); return { on: add };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rnafold"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎗️ RNA 접힘 짝 맞추기", "🎗️ RNA folding pairs")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`접힘 구조가 보고서에 올라갔어요. 연구원이 "실험 결과랑 거의 똑같네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The fold goes into the report. The researcher says, "Almost identical to the experiment." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 가닥은 다 접었어요. 다음 가닥.", "This strand is folded. Next one.");
    const why = z => z.cross ? L("짝끼리 엇갈려요.", "Two pairs cross.") : z.bad ? L("짝이 안 되는 염기를 이었어요.", "Those bases can't pair.") : L(`짝이 ${z.k}개예요. ${z.best}개까지 지을 수 있어요.`, `${z.k} pairs. ${z.best} are possible.`);
    const COL = { A: "#22c55e", U: "#ef4444", G: "#f59e0b", C: "#3b82f6" };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.s.length, W = 320, step = (W - 20) / n, X = i => 10 + step * i + step / 2, base = 150;
        parts.push(el("p", "letter", L(`가닥 ${c.i + 1}/${2}. 염기 둘을 차례로 누르면 짝(A-U, G-C, G-U), 짝 지은 염기를 누르면 풀려요. 짝끼리 엇갈리면 안 되고 짝 사이엔 염기가 셋 이상 있어야 해요. 지금 ${c.pairs.length}쌍, 최대 ${P.best}쌍. 틀린 점검 ${c.miss}번.`, `Strand ${c.i + 1}/2. Tap two bases in turn to pair them (A-U, G-C, G-U). Tap a paired base to unpair. Pairs can't cross and need at least three bases between them. Now ${c.pairs.length}, max ${P.best}. Wrong checks: ${c.miss}.`)));
        const svg = sv("svg", { viewBox: `0 0 ${W} 180`, width: "100%" }); svg.style.cssText = "max-width:360px;display:block;margin:6px auto;background:#0f172a;border-radius:10px";
        const cr = verdict(P.s, c.pairs).cross;
        c.pairs.forEach(([a, b]) => { const x1 = X(a), x2 = X(b), hgt = Math.min(130, (x2 - x1) * 0.6); const bad = cr && ((cr[0] === a && cr[1] === b)); svg.append(sv("path", { d: `M${x1},${base - 14} C${x1},${base - 14 - hgt} ${x2},${base - 14 - hgt} ${x2},${base - 14}`, fill: "none", stroke: bad ? "#f87171" : "#e879f9", "stroke-width": 2.5 })); });
        for (let i = 0; i < n; i++) {
          const g = sv("g", { "data-base": i, style: "cursor:pointer" }), on = c.pairs.some(([a, b]) => a === i || b === i);
          g.append(sv("circle", { cx: X(i), cy: base, r: Math.min(10, step * 0.45), fill: COL[P.s[i]], stroke: c.pick === i ? "#fde047" : on ? "#e879f9" : "#0f172a", "stroke-width": c.pick === i ? 3 : 2 }));
          const t = sv("text", { x: X(i), y: base + 4, fill: "#fff", "font-size": 11, "font-weight": 700, "text-anchor": "middle" }); t.textContent = P.s[i]; g.append(t);
          g.addEventListener("click", () => { const r = tap(i); if (r === "no") note = L("그 둘은 짝이 안 되거나 너무 붙어 있어요.", "Those two can't pair or are too close."); open(); });
          svg.append(g);
        }
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 풀기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 짝 하나를 ${z.on ? "지었어요" : "풀었어요"}. "바깥 큰 짝 하나가 안쪽 짝 여럿을 막을 때가 있어."`, `${nm(c.friend)} ${z.on ? "adds" : "removes"} one pair. "One big outer pair can block several inner ones."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 9~12시, 정문술빌딩 바이오 연구실에서 RNA 접힘 구조를 손으로 맞춰 볼 학생을 찾아요.", "Wednesdays 09:00-12:00, a bioengineering lab needs students to work out RNA folds by hand."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 가닥은 다 접었어요. 원심분리기가 윙윙 돈다.", "This week's strands are folded. The centrifuge whirs."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("RNA 접힘 분석은 9~12시예요.", "RNA folding runs 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"가닥이 접히면서 A는 U랑, G는 C나 U랑 붙어. 짝끼리 엇갈리진 않고, 너무 가까운 염기끼린 못 붙어. 짝을 제일 많이 지은 모양을 찾아 줘.\"", "Researcher: \"As the strand folds, A pairs with U, and G with C or U. Pairs never cross, and bases too close together can't pair. Find the shape with the most pairs.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎗️ 가닥 받기", "🎗️ Take the strands"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#rnafold-card")?.remove();
      const box = el("div", "fact"); box.id = "rnafold-card";
      const b = btn(L("🎗️ RNA 접힘 분석 알바", "🎗️ RNA folding shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎗️", color: "#e879f9", t: L("RNA 접는 중", "Folding RNA"), m: L(`가닥 ${S.cur.i + 1}/2`, `Strand ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🎗️", color: "#e879f9", t: L("RNA 접힘 분석 알바", "RNA folding shift"), m: L("수 9~12시, 정문술빌딩(E16)", "Wed 09:00-12:00, E16"), go: open, later: h() < 7 };
    });
    K.rnaFold = { open, start, tap, check, reset, hint, cur, best, greedy, verdict, make, get state() { return S; } };
  });
})();
