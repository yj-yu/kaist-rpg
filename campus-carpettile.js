/* campus-carpettile.js: 🟧 메타융합관(W13) 새 라운지 카펫 타일 깔기 알바. 수요일 10~13시, 주마다 한 번, 건물 카드.
   - 라운지 바닥(기둥 칸은 빼고)을 잘라 온 카펫 조각(3~4칸 폴리오미노)으로 빈틈없이, 겹치지 않게 덮는다(폴리오미노 채우기).
   - 판 둘: 5x5에 기둥 하나(조각 6개), 6x6에 기둥 둘(조각 8~11개). 조각은 돌리고 뒤집을 수 있다.
   - 조각을 고르고 바닥 칸을 누르면 조각의 맨 윗줄 왼쪽 칸이 거기 오게 놓인다. 놓인 조각을 누르면 다시 걷는다.
   - "다 걷기"를 한 번까지만 쓰고 끝내면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 맞는 자리에 조각 하나를 깔아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 carpetTile {stars, friend, first, pay}
   API: KRPG.carpetTile = {open(), start(friend), pick(k), rot(), flip(), place(cell), lift(cell), reset(), hint(), cur(), norm, cellsOf, make, state}
   저장 "kaist.carpettile.v1"  끄기 ?carpettile=0, 시험 ?carpettileany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]carpettile=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.carpettile.v1", ANY = /[?&]carpettileany=1\b/.test(location.search), CODE = "W13";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COL = ["#f97316", "#22c55e", "#3b82f6", "#eab308", "#a855f7", "#ec4899", "#14b8a6", "#ef4444", "#84cc16", "#06b6d4", "#f59e0b"];

  // 모양: [[r, c]...] 정규화(맨 위 줄, 그 줄 맨 왼쪽이 [0, x] 순서로 정렬, 최소 r, c가 0)
  function norm(sh) {
    const r0 = Math.min(...sh.map(p => p[0])), c0 = Math.min(...sh.map(p => p[1]));
    return sh.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  const rotate = sh => norm(sh.map(([r, c]) => [c, -r]));
  const mirror = sh => norm(sh.map(([r, c]) => [r, -c]));
  // 모양의 첫 칸을 cell에 두었을 때 덮는 칸들(밖이면 null)
  function cellsOf(n, sh, cell) {
    const R = (cell / n) | 0, C = cell % n, [ar, ac] = sh[0], out = [];
    for (const [r, c] of sh) { const y = R + r - ar, x = C + c - ac; if (y < 0 || y >= n || x < 0 || x >= n) return null; out.push(y * n + x); }
    return out;
  }
  function make(seed) {
    let v = mix("ct" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, np) => {
      for (let t = 0; t < 4000; t++) {
        const own = new Array(n * n).fill(-1), holes = new Set();
        while (holes.size < np) holes.add(R(n * n));
        holes.forEach(x => own[x] = -2);
        const pieces = []; let bad = false;
        for (let s = 0; s < n * n && !bad; s++) {
          if (own[s] !== -1) continue;
          const want = 3 + R(2), cells = [s]; own[s] = pieces.length;
          while (cells.length < want) {
            const fr = []; for (const a of cells) for (const b of [a - n, a + n, a % n ? a - 1 : -1, a % n < n - 1 ? a + 1 : -1]) if (b >= 0 && b < n * n && own[b] === -1) fr.push(b);
            if (!fr.length) break; const b = fr[R(fr.length)]; own[b] = pieces.length; cells.push(b);
          }
          if (cells.length < 3) bad = true; else pieces.push(cells);
        }
        if (bad) continue;
        const shapes = pieces.map(cs => { let sh = norm(cs.map(x => [(x / n) | 0, x % n])); const k = R(4); for (let i = 0; i < k; i++) sh = rotate(sh); if (R(2)) sh = mirror(sh); return sh; });
        if (new Set(shapes.map(s => JSON.stringify(s))).size < shapes.length - 2) continue;
        return { n, holes: [...holes].sort((a, b) => a - b), shapes, sol: pieces };
      }
      return null;
    };
    const a = one(5, 1), b = one(6, 2);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const board = P => ({ at: new Array(P.n * P.n).fill(-1), sh: P.shapes.map(s => s.slice()), sel: 0 });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: board(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const placed = (B, k) => B.at.includes(k);
    function pick(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.b.sh.length) || placed(c.b, k)) return false; c.b.sel = k; save(); return true; }
    function rot() { const c = S.cur; if (!c || c.b.sel < 0) return false; c.b.sh[c.b.sel] = rotate(c.b.sh[c.b.sel]); save(); return true; }
    function flip() { const c = S.cur; if (!c || c.b.sel < 0) return false; c.b.sh[c.b.sel] = mirror(c.b.sh[c.b.sel]); save(); return true; }
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = board(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("라운지 카펫 깔기 알바", "Lounge carpet tiling shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "carpetTile");
      K.rpg?.addXP?.(20 + stars * 12, L("카펫 타일 깔기", "Carpet tiling"));
      K.emit("carpetTile", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    const nextFree = B => B.sh.findIndex((_, k) => !placed(B, k));
    function place(cell) {
      const c = S.cur; cell = +cell; if (!c) return null; const P = c.ps[c.i], B = c.b, k = B.sel;
      if (k < 0 || placed(B, k)) return { no: "pick" };
      const cs = cellsOf(P.n, B.sh[k], cell);
      if (!cs || cs.some(x => B.at[x] !== -1 || P.holes.includes(x))) return { no: "fit" };
      cs.forEach(x => B.at[x] = k); B.sel = nextFree(B);
      if (B.sel < 0) return finish();
      save(); return { ok: true };
    }
    function lift(cell) { const c = S.cur; if (!c) return false; const B = c.b, k = B.at[+cell]; if (k < 0) return false; B.at = B.at.map(x => x === k ? -1 : x); B.sel = k; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = board(c.ps[c.i]); c.miss++; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], B = c.b;
      // 해답 조각 가운데 아직 제자리에 없는 것 하나를 해답 자리에 깐다(걸리는 조각은 걷는다)
      let k = P.sol.findIndex((cs, j) => !cs.every(x => B.at[x] === j)); if (k < 0) return null;
      const cs = P.sol[k];
      B.at = B.at.map(x => x === k ? -1 : x);
      cs.forEach(x => { const o = B.at[x]; if (o >= 0) B.at = B.at.map(y => y === o ? -1 : y); });
      cs.forEach(x => B.at[x] = k); B.sh[k] = norm(cs.map(x => [(x / P.n) | 0, x % P.n]));
      c.hinted = c.i; B.sel = nextFree(B);
      if (B.sel < 0) return { k, z: finish() };
      save(); return { k };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "carpettile"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🟧 라운지 카펫 타일", "🟧 Lounge carpet tiles")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`빈틈 하나 없이 깔렸다. 시설팀 반장님이 맨발로 한 바퀴 걸어 보더니 "푹신하네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Not a single gap. The facilities lead walks a lap barefoot: "Nice and soft." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 방은 다 깔았어요. 다음 방.", "This room is done. Next room.");
    const mini = (sh, color, sz) => { const w = Math.max(...sh.map(p => p[1])) + 1, hh = Math.max(...sh.map(p => p[0])) + 1, g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${w},${sz}px);grid-template-rows:repeat(${hh},${sz}px);gap:1px`; const on = new Set(sh.map(([r, c]) => r * w + c)); for (let i = 0; i < w * hh; i++) { const q = el("div"); q.style.background = on.has(i) ? color : "transparent"; q.style.borderRadius = "2px"; g.append(q); } return g; };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], B = c.b, n = P.n, G = 46;
        parts.push(el("p", "letter", L(`방 ${c.i + 1}/2. 아래 조각을 고르고 바닥 칸을 누르면 조각의 맨 윗줄 왼쪽 칸이 거기 놓여요. 🔄 돌리기, ↔️ 뒤집기. 놓인 조각을 누르면 걷어요. 기둥(⬛)은 빼고 빈틈없이. 다 걷기 ${c.miss}번.`, `Room ${c.i + 1}/2. Pick a piece below and tap a floor cell; the piece's top-left cell lands there. 🔄 rotate, ↔️ flip. Tap a placed piece to lift it. Cover everything but the pillars (⬛) with no gaps. Clear-alls: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},${G}px);gap:2px;justify-content:center;margin:6px auto`;
        for (let x = 0; x < n * n; x++) {
          const hole = P.holes.includes(x), k = B.at[x], q = el("button", null, hole ? "⬛" : ""); q.type = "button"; q.dataset.cell = x;
          q.style.cssText = `height:${G}px;padding:0;border-radius:4px;font-size:18px;background:${hole ? "#0f172a" : k >= 0 ? COL[k % COL.length] : "#57534e"};border:1px solid ${k >= 0 ? "#fff7" : "#78716c"}`;
          if (!hole) q.onclick = () => { if (B.at[x] >= 0) lift(x); else { const z = place(x); if (z?.no === "fit") note = L("거기엔 안 들어가요.", "It doesn't fit there."); if (z?.done) note = doneMsg(z); } open(); };
          g.append(q);
        }
        parts.push(g);
        const tray = el("div"); tray.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0";
        B.sh.forEach((sh, k) => { if (placed(B, k)) return; const b = el("button"); b.type = "button"; b.dataset.piece = k; b.style.cssText = `padding:4px;border-radius:6px;background:#1e293b;border:2px solid ${B.sel === k ? "#fde047" : "#475569"}`; b.append(mini(sh, COL[k % COL.length], 11)); b.onclick = () => { pick(k); open(); }; tray.append(b); });
        parts.push(tray);
        const r2 = el("div", "row");
        const ro = btn(L("🔄 돌리기", "🔄 Rotate"), () => { rot(); open(); }); ro.dataset.go = "rot"; r2.append(ro);
        const fl = btn(L("↔️ 뒤집기", "↔️ Flip"), () => { flip(); open(); }); fl.dataset.go = "flip"; r2.append(fl);
        const rs = btn(L("🧹 다 걷기", "🧹 Clear all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${nm(c.friend)}: 조각 하나 제자리에 깔기. "구석이랑 기둥 옆처럼 들어갈 데가 적은 칸부터 채워. 넓은 가운데는 나중에."`, `${nm(c.friend)}: one piece laid in place. "Fill the cells with few options first, like corners and next to pillars. Leave the open middle for later."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 메타융합관 새 라운지에 카펫 타일을 깔 학생을 찾아요.", "Wednesdays 10:00-13:00, the new W13 lounge needs a student to lay carpet tiles."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 라운지는 다 깔았어요. 새 카펫 냄새가 난다.", "This week's lounge is done. It smells of new carpet."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("카펫 알바는 10~13시예요.", "The carpet shift runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("시설팀 반장님: \"남은 카펫 조각만으로 라운지를 다 덮어야 해. 자르면 안 되고 돌리거나 뒤집는 건 괜찮아. 기둥 자리는 비워 두고.\"", "Facilities lead: \"We have to cover the lounge with just these leftover pieces. No cutting, but rotating or flipping is fine. Leave the pillar spots empty.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🟧 카펫 조각 받기", "🟧 Take the carpet pieces"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#carpettile-card")?.remove();
      const box = el("div", "fact"); box.id = "carpettile-card";
      const b = btn(L("🟧 라운지 카펫 깔기 알바", "🟧 Lounge carpet tiling shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🟧", color: "#f97316", t: L("카펫 타일 까는 중", "Laying carpet tiles"), m: L(`방 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🟧", color: "#f97316", t: L("라운지 카펫 깔기 알바", "Lounge carpet tiling shift"), m: L("수 10~13시, 메타융합관(W13)", "Wed 10:00-13:00, W13"), go: open, later: h() < 8 };
    });
    K.carpetTile = { open, start, pick, rot, flip, place, lift, reset, hint, cur, norm, cellsOf, make, get state() { return S; } };
  });
})();
