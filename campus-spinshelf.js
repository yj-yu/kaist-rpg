/* campus-spinshelf.js: 🍑 대전역 중앙시장 나눔 장터 회전 진열대 정리 봉사. 토요일 9~12시, 주마다 한 번, 대전역 중앙시장 300m 안.
   - 위아래 두 줄, 네 칸짜리 진열대에 과일 상자 1~8번이 섞여 있다. 2x2 회전 받침 셋(왼쪽, 가운데, 오른쪽)을 돌려야만 상자가 움직인다.
   - 받침을 누르면 네 상자가 시계 방향으로 한 칸씩 돈다. 위 줄 1~4, 아래 줄 5~8 순서로 맞춘다(순열 퍼즐, 가장 짧은 수는 BFS).
   - 판 둘(가장 짧은 수 6~8, 10~12). 가장 짧은 수 + 2번까지만 돌릴 수 있다. 넘기면 틀린 한 번으로 세고 처음 모양으로. 무르기 있음.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 돌릴 받침을 짚어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 spinShelf {stars, friend, first}
   API: KRPG.spinShelf = {open(), start(friend), spin(w), undo(), reset(), hint(), cur(), dist, rot, next, make, state}
   저장 "kaist.spinshelf.v1"  끄기 ?spinshelf=0, 시험 ?spinshelfany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]spinshelf=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.spinshelf.v1", ANY = /[?&]spinshelfany=1\b/.test(location.search), PLACE = "station-market";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const FRUIT = ["🍎", "🍊", "🍋", "🍐", "🍇", "🍑", "🥝", "🍓"];

  // 칸 번호: 위 0 1 2 3, 아래 4 5 6 7. 받침 w(0~2)는 칸 w, w+1, w+5, w+4를 시계 방향으로
  const ring = w => [w, w + 1, w + 5, w + 4];
  function rot(s, w) { const r = ring(w), t = s.slice(); t[r[1]] = s[r[0]]; t[r[2]] = s[r[1]]; t[r[3]] = s[r[2]]; t[r[0]] = s[r[3]]; return t; }
  const unrot = (s, w) => rot(rot(rot(s, w), w), w);
  let D = null;
  // 맞춘 모양에서 거꾸로 BFS 한 번(8! = 40320 모양)
  function table() {
    if (D) return D; D = new Map(); const g = [0, 1, 2, 3, 4, 5, 6, 7]; D.set(g.join(""), 0); let q = [g];
    while (q.length) { const nq = []; for (const s of q) { const d = D.get(s.join("")); for (let w = 0; w < 3; w++) { const t = unrot(s, w), k = t.join(""); if (!D.has(k)) { D.set(k, d + 1); nq.push(t); } } } q = nq; }
    return D;
  }
  const dist = s => table().get(s.join(""));
  function next(s) { const d = dist(s); for (let w = 0; w < 3; w++) if (dist(rot(s, w)) === d - 1) return w; return -1; }
  function make(seed) {
    let v = mix("ss1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (lo, hi) => {
      for (let t = 0; t < 400; t++) {
        let s = [0, 1, 2, 3, 4, 5, 6, 7]; const k = hi + 4 + R(10); for (let j = 0; j < k; j++) s = rot(s, R(3));
        const o = dist(s); if (o >= lo && o <= hi) return { s, opt: o, lim: o + 2 };
      }
      return null;
    };
    const p = one(6, 8), q = one(10, 12);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ s: P.s.slice(), log: [] });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "spinShelf");
      K.rpg?.addXP?.(25 + stars * 12, L("나눔 장터 진열 봉사", "Sharing market display volunteering"));
      K.emit("spinShelf", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function spin(w) {
      const c = S.cur; w = +w; if (!c || !(w >= 0 && w < 3)) return null; const P = c.ps[c.i], b = c.b;
      b.log.push(b.s.slice()); b.s = rot(b.s, w);
      if (b.s.every((x, i) => x === i)) return finish();
      if (b.log.length >= P.lim) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      save(); return { n: b.log.length };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; c.b.s = c.b.log.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      if (c.b.log.length + dist(c.b.s) > P.lim) { back = true; c.b = fresh(P); }
      c.hinted = c.i; save(); return { w: next(c.b.s), back };
    }

    let dialog = null, note = null, mate = null;
    const wn = w => [L("왼쪽", "left"), L("가운데", "middle"), L("오른쪽", "right")][w];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "spinshelf"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍑 중앙시장 회전 진열대", "🍑 Central market spinning shelf")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`상인회 아주머니가 진열대를 보고 손뼉을 친다. "번호대로 딱 놓이니까 나눠 드리기 편하겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `The merchants' association lady claps at the shelf. "In number order, handing these out will be a breeze." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 진열대는 됐어요. 옆 진열대로.", "This shelf is done. On to the next one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b;
        parts.push(el("p", "letter", L(`진열대 ${c.i + 1}/2. 회전 받침(⟳)을 누르면 그 2x2 네 상자가 시계 방향으로 한 칸씩 돌아요. 위 줄 1~4, 아래 줄 5~8로 맞춰요. 돌린 횟수 ${b.log.length}/${P.lim}, 틀린 횟수 ${c.miss}번.`, `Shelf ${c.i + 1}/2. Tap a turntable (⟳) to rotate its 2x2 boxes one step clockwise. Arrange 1-4 on top and 5-8 below. Turns ${b.log.length}/${P.lim}, misses: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = "position:relative;width:320px;height:170px;margin:8px auto";
        for (let i = 0; i < 8; i++) {
          const x = b.s[i], ok = x === i, t = el("div", null, `${FRUIT[x]}\n${x + 1}`);
          t.style.cssText = `position:absolute;left:${(i % 4) * 80 + 4}px;top:${i < 4 ? 4 : 90}px;width:72px;height:76px;border-radius:10px;white-space:pre-line;text-align:center;padding-top:8px;font-size:22px;font-weight:800;color:#fff;background:${ok ? "#166534" : "#78350f"};border:2px solid ${ok ? "#22c55e" : "#a16207"}`;
          box.append(t);
        }
        for (let w = 0; w < 3; w++) {
          const s = el("button", null, "⟳"); s.type = "button"; s.dataset.spin = w;
          s.style.cssText = `position:absolute;left:${w * 80 + 80 - 22}px;top:63px;width:44px;height:44px;border-radius:50%;padding:0;font-size:24px;font-weight:900;color:#0f172a;background:#fde047;border:3px solid #fff;box-shadow:0 2px 6px #0008;z-index:2`;
          s.onclick = () => { const z = spin(w); if (z?.tired) note = L("팔이 저려요. 진열대를 처음 모양으로 되돌리고 다시.", "Your arms are numb. The shelf goes back to how it was. Try again."); else if (z?.done) note = doneMsg(z); open(); };
          box.append(s);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음 모양", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 횟수가 모자라. 처음부터. " : ""}${wn(z.w)} 받침을 돌려. "맞춘 상자를 다시 흩지 않으려면 한쪽 끝부터 굳혀 가."`, `${nm(c.friend)}: ${z.back ? "Not enough turns left this way. Start over. " : ""}Turn the ${wn(z.w)} one. "Lock in one end first so you don't scatter boxes you've already placed."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 9~12시, 중앙시장 상인회 나눔 장터에서 진열 봉사자를 찾아요.", "Saturdays 9:00-12:00, the Central Market sharing stall needs volunteers to set up the display."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 진열대는 번호대로 다 섰어요. 과일 향이 골목에 가득하다.", "This week's shelves are all in order. The alley smells of fruit."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장터 진열은 9~12시예요.", "Market setup runs 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역, 중앙시장 쪽으로 가요.", "Head to Daejeon Station and the Central Market."))); return frame(parts); }
      parts.push(el("p", null, L("상인회 아주머니: \"나눔 상자 번호대로 놔야 어르신들 이름표랑 맞춰 드리거든. 진열대가 회전 받침이라 넷씩 같이 돌아가. 막 돌리면 팔만 아파.\"", "Merchants' association lady: \"The sharing boxes need to be in number order to match the seniors' name tags. The shelf spins on turntables, four boxes at a time. Spin at random and you'll just tire your arms.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🍑 진열대 맡기", "🍑 Take the shelf"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍑", color: "#ea580c", t: L("진열대 정리 중", "Arranging the shelf"), m: L(`진열대 ${S.cur.i + 1}/2`, `Shelf ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🍑", color: "#ea580c", t: L("나눔 장터 진열 봉사", "Sharing market display volunteering"), m: L("토 9~12시, 중앙시장", "Sat 9:00-12:00, Central Market"), go: open, later: h() < 7 };
    });
    K.spinShelf = { open, start, spin, undo, reset, hint, cur, dist, rot, next, make, get state() { return S; } };
  });
})();
