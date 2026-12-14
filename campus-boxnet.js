/* campus-boxnet.js: ✂️ 디자인센터 상자 전개도 검수. 목요일 14~18시, LOTTE-KAIST 디자인센터(N25-1) 건물 카드에서 주마다 한 번.
   - 시제품 상자(면마다 무늬 하나)를 보고, 인쇄소에 넘길 전개도 넷 가운데 접으면 그 상자가 되는 것을 고른다. 판 둘.
     판 1은 상자를 한 방향에서, 판 2는 두 방향에서 본 그림을 준다(둘 다 맞아야 한다).
   - 첫 번에 맞히면 별 하나씩(최대 둘). 틀리면 그 전개도를 접었을 때 어디가 어긋나는지 알려 준다.
   - make는 "세 무늬가 전개도에서 붙어 있나만 보기"로는 못 고르는 판만 낸다(펼친 그림에서 붙어 있는데 접으면 방향이 뒤집히는 오답을 넣는다).
   - 친구(우정 1단계)와 오면 한 번, 오답 하나를 지워 준다(why boxNet, 우정 +2, 별 둘이면 +3). 수고비 15,000원 + 별마다 2,500원.
   이벤트 boxNet {stars, friend, first}
   API: KRPG.boxNet = {open(), start(friend), pick(k), hint(), cur(), fold, fits, make, NETS, state}  저장 "kaist.boxnet.v1"  끄기 ?boxnet=0, 시험 ?boxnetany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]boxnet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.boxnet.v1", ANY = /[?&]boxnetany=1\b/.test(location.search), CODE = "N25-1";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SYM = ["🌙", "⭐", "🍀", "❤️", "🔷", "🐥", "🍊", "⚡"];
  // 정육면체 전개도(칸 [x, y], y는 아래로)
  const NETS = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) NETS.push([[a, 0], [0, 1], [1, 1], [2, 1], [3, 1], [b, 2]]);
  for (let b = 1; b < 4; b++) NETS.push([[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [b, 2]]);
  NETS.push([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]);
  NETS.push([[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]);
  const neg = v => v.map(x => -x), eq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // 접기: 칸마다 바깥 법선. 첫 칸이 앞(+z), 화면 오른쪽 +x, 화면 위 +y. 이웃 칸으로 가면 그쪽 모서리를 접어 내린다.
  function fold(cells) {
    const key = c => c[0] + "," + c[1], at = new Map(cells.map((c, i) => [key(c), i])), F = Array(cells.length).fill(null);
    F[0] = { n: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0] }; const q = [0];
    while (q.length) {
      const i = q.shift(), f = F[i], [x, y] = cells[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const j = at.get(key([x + dx, y + dy])); if (j == null || F[j]) continue;
        F[j] = dx === 1 ? { n: f.r, r: neg(f.n), u: f.u } : dx === -1 ? { n: neg(f.r), r: f.n, u: f.u } : dy === -1 ? { n: f.u, r: f.r, u: neg(f.n) } : { n: neg(f.u), r: f.r, u: f.n };
        q.push(j);
      }
    }
    return F.map(f => f.n);
  }
  // 상자 그림 하나: 앞 a, 위 b, 오른쪽 c. 법선이 n이면 위 x 앞 = 오른쪽
  function fits(net, view) {
    const N = fold(net.cells), n = s => { const i = net.sym.indexOf(s); return i < 0 ? null : N[i]; };
    const [a, b, c] = view.map(n); if (!a || !b || !c) return false;
    return eq(cross(b, a), c);
  }
  const flatAdj = (net, s1, s2) => { const p = net.cells[net.sym.indexOf(s1)], q = net.cells[net.sym.indexOf(s2)]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1; };
  // 펼친 그림에서 보이는 세 무늬가 붙어 있나만 보는 쉬운 길
  const naiveOk = (net, view) => flatAdj(net, view[0], view[1]) || flatAdj(net, view[1], view[2]) || flatAdj(net, view[0], view[2]);
  function transform(cells, t) {
    let c = cells.map(([x, y]) => t & 4 ? [-x, y] : [x, y]);
    for (let k = 0; k < (t & 3); k++) c = c.map(([x, y]) => [-y, x]);
    const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1]));
    return c.map(([x, y]) => [x - mx, y - my]);
  }
  function make(seed) {
    let v = mix("bn" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const rounds = [];
    for (let rd = 0; rd < 2; rd++) {
      for (let t = 0; t < 400; t++) {
        const pool = shuffle([...SYM]).slice(0, 6);
        const good = { cells: transform(NETS[R(NETS.length)], R(8)), sym: shuffle([...pool]) };
        const N = fold(good.cells);
        // 보이는 세 면 고르기(꼭짓점 하나)
        const view = () => { const a = R(6); let b; do b = R(6); while (b === a || eq(N[b], neg(N[a]))); const cn = cross(N[b], N[a]), c = N.findIndex(n => eq(n, cn)); return [good.sym[a], good.sym[b], good.sym[c]]; };
        const views = [view()]; if (rd === 1) { let w; do w = view(); while (w[0] === views[0][0]); views.push(w); }
        if (!views.every(w => fits(good, w))) continue;
        const ok = net => views.every(w => fits(net, w));
        const bad = []; let guard = 0;
        while (bad.length < 3 && guard++ < 200) {
          const cand = guard % 2 ? { cells: good.cells, sym: (() => { const s = [...good.sym], i = R(6); let j; do j = R(6); while (j === i); [s[i], s[j]] = [s[j], s[i]]; return s; })() } : { cells: transform(NETS[R(NETS.length)], R(8)), sym: shuffle([...pool]) };
          if (ok(cand) || bad.some(b => b.sym.join() === cand.sym.join() && b.cells.join() === cand.cells.join())) continue;
          if (rd === 1 && !fits(cand, views[0]) && bad.filter(b => fits(b, views[0])).length < 2) continue; // 판 2는 한 그림만 맞는 오답을 둘 넣는다
          bad.push(cand);
        }
        if (bad.length < 3) continue;
        // 쉬운 길로는 못 고르게: 붙어 보이는데 틀린 오답이 하나 이상
        if (!bad.some(b => naiveOk(b, views[0]))) continue;
        const opts = shuffle([good, ...bad]);
        rounds.push({ views, opts, ans: opts.indexOf(good) });
        break;
      }
    }
    return rounds.length === 2 ? rounds : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const rs = make(wk()); if (!rs) return null;
      S.cur = { rs, i: 0, tries: 0, stars: 0, gone: [], friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; const r = c.rs[c.i], k = r.opts.findIndex((_, j) => j !== r.ans && !c.gone.includes(j)); if (k < 0) return null; c.gone.push(k); c.hinted = true; save(); return k; }
    function pick(k) {
      const c = S.cur; if (!c || !(k >= 0 && k < 4) || c.gone.includes(k)) return null;
      const r = c.rs[c.i];
      if (k !== r.ans) { c.tries++; c.gone.push(k); save(); const bad = r.views.findIndex(w => !fits(r.opts[k], w)); return { ok: false, view: bad }; }
      const st = c.tries === 0 ? 1 : 0; c.stars += st; c.i++; c.tries = 0; c.gone = [];
      if (c.i < 2) { save(); return { ok: true, star: st }; }
      const stars = c.stars, pay = 15000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("전개도 검수", "Box net check"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "boxNet");
      K.rpg?.addXP?.(25 + stars * 12, L("전개도 검수", "Box net check"));
      K.emit("boxNet", { stars, friend: c.friend, first: S.n === 1 });
      return { ok: true, star: st, end: { stars, pay } };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "boxnet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("✂️ 상자 전개도 검수", "✂️ Box net check")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const txt = (s, x, y, t, sz) => { const n = mk("text", { x, y, "font-size": sz || 18, "text-anchor": "middle", "dominant-baseline": "central", "pointer-events": "none" }); n.textContent = t; s.append(n); };
    function cubeSvg(w) {
      // 앞(왼쪽 아래), 오른쪽(오른쪽 아래), 위
      const s = mk("svg", { viewBox: "0 0 100 96" }); s.style.cssText = "width:96px;display:inline-block;margin:2px 6px";
      const poly = (pts, f) => s.append(mk("polygon", { points: pts, fill: f, stroke: "#44403c", "stroke-width": 1.5 }));
      poly("10,30 50,48 50,92 10,74", "#fde68a"); poly("50,48 90,30 90,74 50,92", "#fcd34d"); poly("10,30 50,12 90,30 50,48", "#fef3c7");
      txt(s, 30, 62, w[0]); txt(s, 70, 62, w[2]); txt(s, 50, 30, w[1]);
      return s;
    }
    function netSvg(net, k, gone) {
      const C = 26, W = Math.max(...net.cells.map(c => c[0])) + 1, H = Math.max(...net.cells.map(c => c[1])) + 1;
      const s = mk("svg", { viewBox: `-2 -2 ${W * C + 4} ${H * C + 4}`, "data-net": k }); s.style.cssText = `width:${Math.min(150, W * 30)}px;height:${H * 30}px;cursor:pointer;opacity:${gone ? 0.25 : 1}`;
      net.cells.forEach(([x, y], i) => { s.append(mk("rect", { x: x * C, y: y * C, width: C, height: C, fill: "#fef3c7", stroke: "#44403c", "stroke-width": 1.5 })); txt(s, x * C + C / 2, y * C + C / 2, net.sym[i], 15); });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const r = c.rs[c.i];
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 시제품 상자를 ${r.views.length === 2 ? "두 방향에서" : "한 방향에서"} 본 그림이에요. 접으면 이 상자가 되는 전개도를 고르세요.`, `Round ${c.i + 1}/2. The prototype box seen from ${r.views.length === 2 ? "two sides" : "one side"}. Pick the net that folds into it.`)));
        const vw = el("div"); vw.style.textAlign = "center"; r.views.forEach(w => vw.append(cubeSvg(w))); parts.push(vw);
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;justify-items:center;align-items:center;margin:6px 0";
        r.opts.forEach((net, k) => { const box = el("div"); box.style.cssText = "background:#292524;border-radius:6px;padding:4px;text-align:center"; const sv = netSvg(net, k, c.gone.includes(k)); sv.addEventListener("click", () => act(k)); box.append(el("div", "sub", "ABCD"[k]), sv); g.append(box); });
        parts.push(g);
        const r2 = el("div", "row");
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const k = hint(); if (k != null) note = L(`${jo(nm(c.friend), "이", "가")} 종이를 접어 보더니 "${"ABCD"[k]}는 아니야." 하고 치웠어요.`, `${nm(c.friend)} folds a paper copy: "Not ${"ABCD"[k]}," and sets it aside.`); open(); }); hb.dataset.go = "hint"; r2.append(hb); parts.push(r2); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~18시, 디자인센터에서 인쇄소에 넘길 상자 전개도를 검수할 학생을 찾아요.", "Thursdays 14:00-18:00, the Design Center needs a student to check box nets before they go to print."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 검수는 끝났어요. 인쇄소 트럭이 떠났다.", "This week's check is done. The print shop van has left."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("검수는 14~18시예요.", "Checks run 14:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("디자이너 선배: \"펼친 그림에서 붙어 있다고 접어도 그 자리일 거라 믿으면 안 돼. 머릿속에서 한 번 접어 봐.\"", "Senior designer: \"Don't trust that faces touching on the flat net stay that way folded. Fold it once in your head.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("✂️ 검수 시작", "✂️ Start checking"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    function act(k) {
      const z = pick(k); if (!z) return;
      if (!z.ok) note = L(`접어 보니 ${z.view === 1 ? "두 번째" : "첫 번째"} 그림과 달라요. 무늬 방향이 뒤집히거나 마주 보는 면에 가요.`, `Folded, it doesn't match the ${z.view === 1 ? "second" : "first"} view. A face flips or lands opposite.`);
      else if (z.end) note = L(`디자이너 선배: "이대로 인쇄 넘길게!" 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Senior designer: "Sending this to print!" ${z.end.stars} stars, pay ₩${z.end.pay.toLocaleString()}.`);
      else note = z.star ? L("한 번에 맞혔어요! 다음 상자.", "First try! Next box.") : L("맞았어요. 다음 상자.", "Correct. Next box.");
      open();
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#boxnet-card")?.remove();
      const box = el("div", "fact"); box.id = "boxnet-card";
      const b = btn(L("✂️ 상자 전개도 검수", "✂️ Box net check"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "✂️", color: "#fef3c7", t: L("전개도 검수 중", "Checking box nets"), m: L(`판 ${S.cur.i + 1}/2`, `Round ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "✂️", color: "#fef3c7", t: L("상자 전개도 검수", "Box net check"), m: L("목 14~18시, N25-1", "Thu 14:00-18:00, N25-1"), go: open, later: h() < 12 };
    });
    K.boxNet = { open, start, pick, hint, cur, fold, fits, make, NETS, get state() { return S; } };
  });
})();
