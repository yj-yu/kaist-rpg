/* campus-washrun.js: 🫧 가양동 빨래방 대행 알바. 일요일 9~13시, 용전 가양 동네에서 주마다 한 번.
   - 동네 세탁소 사장님 대신 빨래방에서 맡은 빨랫감 여섯 보따리를 처리한다. 세탁기 하나, 건조기 하나.
     보따리마다 세탁 시간과 건조 시간이 있다. 세탁이 끝난 보따리만 건조기에 넣을 수 있고, 기계는 한 번에 하나씩.
   - 돌릴 순서를 정한다. 마지막 건조가 끝나는 시각이 가장 이르면 별 둘, 10분 안쪽으로 늦으면 별 하나.
   - make는 "맡은 순서대로"와 "세탁 짧은 것부터" 둘 다 손해인 판만 낸다(답은 존슨 규칙: 세탁이 건조보다 짧은 것은 세탁 짧은 순으로 앞에, 나머지는 건조 긴 순으로 뒤에).
   - 친구(우정 1단계)와 오면 한 번, 다음에 넣을 보따리를 골라 준다(why washRun, 우정 +2, 별 둘이면 +3). 일당 15,000원 + 별마다 2,000원.
   이벤트 washRun {stars, mins, friend, first}
   API: KRPG.washRun = {open(), start(friend), add(job), undo(), submit(), hint(), cur(), span, johnson, make, state}  저장 "kaist.washrun.v1"  끄기 ?washrun=0, 시험 ?washrunany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]washrun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.washrun.v1", ANY = /[?&]washrunany=1\b/.test(location.search), PLACE = "yongjeon-gayang", N = 6;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const BAGS = [["🛏️ 이불", "🛏️ Duvet"], ["🧸 인형", "🧸 Plush toys"], ["👕 운동복", "👕 Sportswear"], ["🧥 패딩", "🧥 Puffer coat"], ["🧦 양말 한 짐", "🧦 A pile of socks"], ["🪟 커튼", "🪟 Curtains"], ["🐕 강아지 담요", "🐕 Dog blanket"], ["🏃 러닝화", "🏃 Running shoes"], ["👔 셔츠 묶음", "👔 Shirts"]];
  // 순서 ord에 따른 세탁, 건조 시작과 끝
  function span(P, ord) {
    let w = 0, dr = 0; const rows = [];
    for (const j of ord) { const ws = w; w += P.j[j].w; const ds = Math.max(w, dr); dr = ds + P.j[j].d; rows.push({ j, ws, we: w, ds, de: dr }); }
    return { end: dr, rows };
  }
  function johnson(P) {
    const ids = [...Array(N).keys()], A = ids.filter(i => P.j[i].w < P.j[i].d).sort((x, y) => P.j[x].w - P.j[y].w || x - y), B = ids.filter(i => P.j[i].w >= P.j[i].d).sort((x, y) => P.j[y].d - P.j[x].d || x - y);
    return [...A, ...B];
  }
  function make(seed) {
    let v = mix("wr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const pool = [...Array(BAGS.length).keys()], j = [];
      for (let i = 0; i < N; i++) j.push({ b: pool.splice(R(pool.length), 1)[0], w: 20 + R(5) * 10, d: 20 + R(6) * 10 });
      const P = { j }, best = span(P, johnson(P)).end;
      const asIs = span(P, [...Array(N).keys()]).end, spt = span(P, [...Array(N).keys()].sort((x, y) => j[x].w - j[y].w || x - y)).end;
      if (asIs < best + 20 || spt < best + 10) continue;
      P.best = best; return P;
    }
    return null;
  }
  const hm = m => { const t = 540 + m; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, ord: [], lockN: 0, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function add(j) { const c = S.cur; if (!c || !(j >= 0 && j < N) || c.ord.includes(j)) return false; c.ord.push(j); save(); return true; }
    function undo() { const c = S.cur; if (!c || c.ord.length <= c.lockN) return false; c.ord.pop(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted || c.ord.length >= N) return null;
      // 지금 순서 뒤를 존슨 규칙으로 채웠을 때 다음 보따리
      const rest = johnson(c.P).filter(j => !c.ord.includes(j)), j = rest[0];
      c.ord.push(j); c.lockN = c.ord.length; c.hinted = true; save(); return j;
    }
    function submit() {
      const c = S.cur; if (!c || c.ord.length < N) return null;
      const m = span(c.P, c.ord).end, st = m <= c.P.best ? 2 : m <= c.P.best + 10 ? 1 : 0, pay = 15000 + 2000 * st;
      S.cur = null; S.n++; S.stars += st; S.earned += pay; S.last = { day: d(), stars: st, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("빨래방 대행", "Laundromat run"));
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "washRun");
      K.rpg?.addXP?.(25 + st * 12, L("빨래방 대행", "Laundromat run"));
      K.emit("washRun", { stars: st, mins: m, friend: c.friend, first: S.n === 1 });
      return { mins: m, best: c.P.best, stars: st, pay };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "washrun"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🫧 빨래방 대행", "🫧 Laundromat run")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const COL = ["#fca5a5", "#fdba74", "#fde68a", "#86efac", "#7dd3fc", "#c4b5fd"];
    function gantt(c) {
      const z = span(c.P, c.ord), total = Math.max(z.end, c.P.best + 40), sx = 300 / total;
      const s = mk("svg", { viewBox: "0 0 330 64" }); s.style.cssText = "width:100%;display:block;background:#f5f5f4;border-radius:6px;margin:4px 0";
      const lab = (y, t) => { const n = mk("text", { x: 2, y, "font-size": 11, fill: "#44403c" }); n.textContent = t; s.append(n); };
      lab(22, "🫧"); lab(50, "🔥");
      z.rows.forEach(r => {
        const k = c.ord.indexOf(r.j);
        s.append(mk("rect", { x: 26 + r.ws * sx, y: 8, width: (r.we - r.ws) * sx, height: 20, fill: COL[r.j], stroke: "#44403c" }));
        s.append(mk("rect", { x: 26 + r.ds * sx, y: 36, width: (r.de - r.ds) * sx, height: 20, fill: COL[r.j], stroke: "#44403c" }));
        [[r.ws, 22], [r.ds, 50]].forEach(([x0, y]) => { const n = mk("text", { x: 30 + x0 * sx, y, "font-size": 11 }); n.textContent = String(k + 1); s.append(n); });
      });
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, z = span(P, c.ord);
        parts.push(el("p", "letter", L(`세탁기(🫧) 하나, 건조기(🔥) 하나. 9:00 시작. 넣을 순서대로 보따리를 누르세요. ${c.ord.length === N ? `마지막 건조 끝 ${hm(z.end)}.` : ""}`, `One washer (🫧), one dryer (🔥). Start 9:00. Tap bundles in the order to run them. ${c.ord.length === N ? `Last dry ends ${hm(z.end)}.` : ""}`)));
        parts.push(gantt(c));
        P.j.forEach((x, j) => {
          const k = c.ord.indexOf(j), b = btn(`${k >= 0 ? `${k + 1}. ` : ""}${T(BAGS[x.b])} 🫧${x.w} 🔥${x.d}`, () => { add(j); open(); });
          b.dataset.job = j; b.style.cssText += `;display:block;width:100%;text-align:left;margin:2px 0;border-left:8px solid ${COL[j]}`; if (k >= 0) b.disabled = true; parts.push(b);
        });
        const r2 = el("div", "row");
        if (c.ord.length > c.lockN) { const u = btn(L("↩️ 하나 빼기", "↩️ Undo"), () => { undo(); open(); }); u.dataset.go = "undo"; r2.append(u); }
        if (c.friend && !c.hinted && c.ord.length < N) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const j = hint(); if (j != null) note = L(`${nm(c.friend)}: "다음은 ${T(BAGS[c.P.j[j].b])}. 건조가 길면 앞으로, 짧으면 뒤로."`, `${nm(c.friend)}: "Next, the ${T(BAGS[c.P.j[j].b])}. Long dry goes early, short dry goes late."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        if (c.ord.length === N) { const go = btn(L("✅ 다 돌렸어요", "✅ All done"), () => { const z2 = submit(); if (!z2) return; note = (z2.stars === 2 ? L(`세탁소 사장님: "${hm(z2.mins)}에 끝났다고? 기계가 한 번도 안 놀았네!"`, `Laundry owner: "Done by ${hm(z2.mins)}? The machines never sat idle!"`) : L(`세탁소 사장님: "수고했어. 순서 잘 짜면 ${hm(z2.best)}에도 끝나." (${hm(z2.mins)})`, `Laundry owner: "Good work. A better order finishes by ${hm(z2.best)}." (${hm(z2.mins)})`)) + " " + L(`별 ${z2.stars}개, 일당 ${z2.pay.toLocaleString()}원.`, `${z2.stars} stars, pay ₩${z2.pay.toLocaleString()}.`); open(); }); go.dataset.go = "done"; r2.append(go); }
        if (r2.children.length) parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ₩${S.earned.toLocaleString()} earned`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 9~13시, 가양동 세탁소 사장님이 빨래방 대행 일손을 찾아요.", "Sundays 9:00-13:00, the Gayang laundry owner needs a hand at the laundromat."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 빨래는 끝났어요. 섬유 유연제 냄새가 아직 난다.", "This week's laundry is done. You still smell of fabric softener."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("빨래방 대행은 9~13시예요.", "The laundromat run is 9:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 동네로 가야 해요. 버스를 타 보세요.", "Head to Yongjeon-Gayang. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("세탁소 사장님: \"맡은 순서대로 넣으면 건조기가 놀고, 세탁 짧은 것만 앞에 두면 끝에 건조기가 밀려. 두 기계가 같이 바쁘게 해 봐.\"", "Laundry owner: \"Run them as they came and the dryer sits idle. Put only the short washes first and the dryer jams at the end. Keep both machines busy.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🫧 빨랫감 받기", "🫧 Take the bundles"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫧", color: "#e0f2fe", t: L("빨래 돌리는 중", "Running the laundry"), m: L("가양동 빨래방", "Gayang laundromat"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🫧", color: "#e0f2fe", t: L("빨래방 대행 알바", "Laundromat run"), m: L("일 9~13시, 용전 가양", "Sun 9:00-13:00, Yongjeon-Gayang"), go: open, later: h() < 7 };
    });
    K.washRun = { open, start, add, undo, submit, hint, cur, span, johnson, make, get state() { return S; } };
  });
})();
