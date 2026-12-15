/* campus-spongecube.js: 🧽 월평 갈마 어린이 물감 놀이터 바닥 정리 봉사. 화요일 14~17시, 주마다 한 번, 월평 갈마 동네 300m 안.
   - 큰 스펀지 주사위를 한 칸씩 굴린다. 굴러간 칸에 물감 자국이 있고 바닥 면이 깨끗하면 그 면이 물감을 빨아들인다(면마다 한 번).
   - 판 둘(4x4 물감 넷, 5x5 물감 여섯). 가까운 자국부터 도는 쉬운 길보다 최소 굴림이 3번 이상 긴 판만(너비 우선 탐색으로 최소 굴림 계산).
   - 다 빨아들였을 때 굴림 수가 최소 + 2 안이면 판마다 별 하나. 처음부터 다시 할 수 있다.
   - 친구(우정 1단계)와 오면 판마다 한 번 지금 자리에서 가장 짧은 길로 세 번 굴려 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 spongeCube {stars, friend, first}
   API: KRPG.spongeCube = {open(), start(friend), move(d), tap(p), reset(), hint(), cur(), roll, step, best, make, state}
   저장 "kaist.spongecube.v1"  끄기 ?spongecube=0, 시험 ?spongecubeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]spongecube=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.spongecube.v1", ANY = /[?&]spongecubeany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 스펀지 주사위 굴리기: 면 0 위, 1 바닥, 2 북, 3 남, 4 동, 5 서(비트가 1이면 물감 묻은 면).
  // 굴러간 칸에 물감이 있고 바닥 면이 깨끗하면 바닥 면이 물감을 빨아들인다. 물감을 다 빨아들이면 끝.
  const MV = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 북 동 남 서
  // 굴림마다 새 면 = 옛 면 [위, 바닥, 북, 남, 동, 서]
  const ROLL = [[3, 2, 0, 1, 4, 5], [5, 4, 2, 3, 0, 1], [2, 3, 1, 0, 4, 5], [4, 5, 2, 3, 1, 0]];
  function roll(f, d) { let o = 0; const R = ROLL[d]; for (let i = 0; i < 6; i++) if (f >> R[i] & 1) o |= 1 << i; return o; }
  // 한 걸음: {p, f, s(남은 물감 비트, spills 순서)} -> 새 상태 또는 null(판 밖)
  function step(P, st, d) {
    const n = P.n, x = st.p % n + MV[d][0], y = ((st.p / n) | 0) + MV[d][1]; if (x < 0 || y < 0 || x >= n || y >= n) return null;
    const p = y * n + x; let f = roll(st.f, d), s = st.s; const i = P.spills.indexOf(p);
    if (i >= 0 && (s >> i & 1) && !(f & 2)) { f |= 2; s &= ~(1 << i); }
    return { p, f, s };
  }
  // 가장 적은 굴림 수와 그 길(방향들)
  function best(P, from) {
    const st0 = from || { p: P.start, f: 0, s: (1 << P.spills.length) - 1 }, key = s => (s.p * 64 + s.f) * 64 + s.s;
    const seen = new Map([[key(st0), null]]), q = [st0];
    for (let i = 0; i < q.length; i++) {
      const s = q[i]; if (!s.s) { const path = []; let k = key(s); while (seen.get(k)) { const [pk, d] = seen.get(k); path.unshift(d); k = pk; } return { moves: path.length, path }; }
      for (let d = 0; d < 4; d++) { const t = step(P, s, d); if (!t) continue; const k = key(t); if (seen.has(k)) continue; seen.set(k, [key(s), d]); q.push(t); }
    }
    return null;
  }
  function make(seed) {
    let s0 = mix("sc1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = (n, k) => {
      const N = n * n;
      for (let t = 0; t < 1500; t++) {
        const start = R(N), spills = [];
        while (spills.length < k) { const p = R(N); if (p !== start && !spills.includes(p)) spills.push(p); }
        const P = { n, k, start, spills }, b = best(P); if (!b) continue;
        // 가까운 물감부터 맨해튼 거리로 도는 길이(쉬운 어림)보다 최소 굴림이 3 이상 길어야
        let at = start, left = spills.slice(), naive = 0;
        while (left.length) { left.sort((a, c) => (Math.abs(a % n - at % n) + Math.abs(((a / n) | 0) - ((at / n) | 0))) - (Math.abs(c % n - at % n) + Math.abs(((c / n) | 0) - ((at / n) | 0)))); const q = left.shift(); naive += Math.abs(q % n - at % n) + Math.abs(((q / n) | 0) - ((at / n) | 0)); at = q; }
        if (b.moves < naive + 3 || b.moves > naive + 9) continue;
        return { ...P, opt: b.moves };
      }
      return null;
    };
    const p = one(4, 4), q = one(5, 6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ p: P.start, f: 0, s: (1 << P.spills.length) - 1 });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, st: fresh(ps[0]), moves: 0, stars: 0, friend, hinted: -1, tries: 1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 판 끝: 별 판정, 다음 판 또는 마침
    function finish() {
      const c = S.cur, P = c.ps[c.i], st = c.moves <= P.opt + 2 ? 1 : 0, res = { done: true, moves: c.moves, opt: P.opt, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { c.st = fresh(c.ps[c.i]); c.moves = 0; c.tries = 1; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "spongeCube");
      K.rpg?.addXP?.(25 + stars * 12, L("물감 놀이터 정리 봉사", "Paint playground cleanup volunteering"));
      K.emit("spongeCube", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function move(dir) {
      const c = S.cur; dir = +dir; if (!c || !(dir >= 0 && dir < 4)) return null; const P = c.ps[c.i];
      const t = step(P, c.st, dir); if (!t) return null;
      const soaked = t.s !== c.st.s; c.st = t; c.moves++;
      if (!t.s) return finish();
      save(); return { soaked };
    }
    // 이웃 칸을 누르면 그쪽으로 굴림
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const n = c.ps[c.i].n, dx = p % n - c.st.p % n, dy = ((p / n) | 0) - ((c.st.p / n) | 0); const dir = dy === -1 && !dx ? 0 : dx === 1 && !dy ? 1 : dy === 1 && !dx ? 2 : dx === -1 && !dy ? 3 : -1; return dir < 0 ? null : move(dir); }
    function reset() { const c = S.cur; if (!c) return false; c.st = fresh(c.ps[c.i]); c.moves = 0; c.tries++; save(); return true; }
    // 친구는 지금 자리에서 가장 짧은 길로 세 번 굴려 준다(굴림 수에 들어감)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const b = best(c.ps[c.i], c.st); if (!b || !b.path.length) return null;
      c.hinted = c.i; let z = null; const i0 = c.i;
      for (const dir of b.path.slice(0, 3)) { z = move(dir); if (c.i !== i0 || !S.cur) break; }
      save(); return { rolled: Math.min(3, b.path.length), z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "spongecube"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧽 갈마 물감 놀이터", "🧽 Galma paint playground")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 4 ? 58 : 46, M = 6, W = Z * n + 2 * M, NW = 3 * 22 + 8, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W + NW} ${W}`); sv.setAttribute("width", W + NW); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#ecfccb;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const st = c.st;
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, i = P.spills.indexOf(p), wet = i >= 0 && (st.s >> i & 1);
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { const z = tap(p); if (z?.done) note = doneMsg(z); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 4, fill: "#f7fee7", stroke: "#a3e635", "stroke-width": 1 }, g);
        if (wet) add("ellipse", { cx: X + Z / 2, cy: Y + Z / 2, rx: Z * 0.34, ry: Z * 0.24, fill: "#3b82f6", opacity: 0.85 }, g);
        if (p === st.p) { add("rect", { x: X + Z * 0.16, y: Y + Z * 0.16, width: Z * 0.68, height: Z * 0.68, rx: 6, fill: st.f & 1 ? "#60a5fa" : "#fde047", stroke: "#a16207", "stroke-width": 2 }, g); add("text", { x: X + Z / 2, y: Y + Z / 2 + 7, "text-anchor": "middle", "font-size": 18 }, g).textContent = "🧽"; }
      }
      // 주사위 전개도: 북 위, 서 위 동, 남, 바닥
      const fx = W + 4, cell = 22, face = (i, cx, cy, lab) => { add("rect", { x: fx + cx * cell, y: 10 + cy * cell, width: cell - 2, height: cell - 2, rx: 3, fill: st.f >> i & 1 ? "#3b82f6" : "#fef9c3", stroke: "#65a30d" }); add("text", { x: fx + cx * cell + (cell - 2) / 2, y: 10 + cy * cell + 15, "text-anchor": "middle", "font-size": 10, fill: st.f >> i & 1 ? "#fff" : "#365314" }).textContent = lab; };
      face(2, 1, 0, L("북", "N")); face(5, 0, 1, L("서", "W")); face(0, 1, 1, L("위", "T")); face(4, 2, 1, L("동", "E")); face(3, 1, 2, L("남", "S")); face(1, 1, 3, L("밑", "B"));
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 물감 자국까지 빨아들이자 놀이터 바닥이 말끔하다. 놀이터 선생님: "아이들이 이 주사위 굴리기를 더 좋아하겠네요." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last paint spot soaked up, the playground floor is spotless. Teacher: "The kids will love rolling this die more than painting." ${z.end.stars} stars, 2 volunteer hours.`) : L(`이 바닥은 끝. ${z.moves}번 굴렸어요(가장 적게는 ${z.opt}번). 옆 놀이방으로.`, `This floor is done in ${z.moves} rolls (best is ${z.opt}). On to the next room.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], left = P.spills.filter((_, i) => c.st.s >> i & 1).length;
        parts.push(el("p", "letter", L(`놀이방 ${c.i + 1}/2. 스펀지 주사위를 옆 칸으로 굴려요. 굴러간 칸에 물감이 있고 밑면이 깨끗하면 그 면이 빨아들여요. 한 면은 한 번만 빨 수 있어요. 오른쪽 전개도에서 파란 면은 이미 젖은 면이에요. 남은 자국 ${left}개, 굴림 ${c.moves}번(${P.opt + 2}번 안이면 별).`, `Room ${c.i + 1}/2. Roll the sponge die to a neighboring square. If that square has paint and the bottom face is clean, the face soaks it up. Each face soaks only once. Blue faces on the net at right are already wet. Spots left: ${left}, rolls: ${c.moves} (star within ${P.opt + 2}).`)));
        parts.push(board(c));
        const ar = el("div", "row");
        [["⬆️", 0], ["⬅️", 3], ["⬇️", 2], ["➡️", 1]].forEach(([t, dir]) => { const b = btn(t, () => { const z = move(dir); if (z?.done) note = doneMsg(z); open(); }); b.dataset.go = "d" + dir; ar.append(b); });
        parts.push(ar);
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음 자리로", "🔄 Back to start"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${nm(c.friend)}: 세 번은 내가 굴렸어. "젖은 면이 밑으로 오면 자국 위를 지나가도 소용없어. 자국 앞에서 마른 면이 밑에 오게 미리 돌려 둬."`, `${nm(c.friend)}: I rolled three for you. "A wet bottom face does nothing over a spot. Turn a dry face under before you reach it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 14~17시, 갈마 어린이 물감 놀이터에서 바닥 정리 봉사자를 찾아요.", "Tuesdays 14:00-17:00, the Galma kids' paint playground needs volunteers to clean the floor."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 바닥은 다 닦았어요. 스펀지 주사위가 햇볕에 말라 간다.", "This week's floors are clean. The sponge die is drying in the sun."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("놀이터 정리는 14~17시예요.", "Cleanup runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평 갈마 놀이터 쪽으로 가요.", "Head to the Wolpyeong Galma playground."))); return frame(parts); }
      parts.push(el("p", null, L("놀이터 선생님: \"물감 놀이 끝나고 바닥 닦는 데 이 큰 스펀지 주사위를 써요. 굴려서 밑면으로 빨아들이는데, 한 번 젖은 면은 더 못 빨아요. 덜 굴릴수록 아이들 낮잠 시간이 지켜져요.\"", "Teacher: \"After paint time we clean the floor with this big sponge die. Roll it and the bottom face soaks up paint, but a wet face can't soak again. Fewer rolls means nap time stays on schedule.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧽 주사위 받기", "🧽 Take the die"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧽", color: "#65a30d", t: L("놀이터 바닥 닦는 중", "Cleaning the playground floor"), m: L(`놀이방 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🧽", color: "#65a30d", t: L("물감 놀이터 정리 봉사", "Paint playground cleanup"), m: L("화 14~17시, 월평 갈마", "Tue 14:00-17:00, Wolpyeong Galma"), go: open, later: h() < 12 };
    });
    K.spongeCube = { open, start, move, tap, reset, hint, cur, roll, step, best, make, get state() { return S; } };
  });
})();
