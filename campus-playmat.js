/* campus-playmat.js: 🛝 갈마동 아파트 놀이터 고무 매트 깔기 봉사. 월요일 16~19시, 주마다 한 번, 월평 갈마 300m 안.
   - 놀이터 바닥이 굵은 선 구역으로 나뉘어 있다. 구역마다 네 칸짜리 매트(L, I, T, S 모양, 돌리고 뒤집어도 됨)를 딱 하나 깐다(LITS 퍼즐).
   - 매트는 모두 이어져야 하고, 2x2로 뭉치면 물이 고여 안 되고, 같은 모양 매트끼리는 구역 경계 너머로 변이 닿으면 안 된다.
   - 판 둘(5x5, 6x6). 구역 모양만으로 답이 하나뿐인 판만 낸다(가지치기 전수).
   - 칸을 누르면 매트, 빈 땅 표시, 모름 차례. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 구역 하나의 매트를 깔아 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 playMat {stars, friend, first}
   API: KRPG.playMat = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), kind, valid, solve, make, state}
   저장 "kaist.playmat.v1"  끄기 ?playmat=0, 시험 ?playmatany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]playmat=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.playmat.v1", ANY = /[?&]playmatany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  const TC = { L: "#f97316", I: "#3b82f6", T: "#a855f7", S: "#22c55e" };
  // 네 칸 조각 모양: L, I, T, S(돌리고 뒤집은 것 포함)
  const BASE = { L: [[0, 0], [0, 1], [0, 2], [1, 2]], I: [[0, 0], [0, 1], [0, 2], [0, 3]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]] };
  const FORMS = (() => { const out = []; for (const t in BASE) { const seen = new Set(); let c = BASE[t]; for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { c = c.map(([x, y]) => [y, -x]); const mx = Math.min(...c.map(q => q[0])), my = Math.min(...c.map(q => q[1])), z = c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), k = JSON.stringify(z); if (!seen.has(k)) { seen.add(k); out.push({ t, c: z }); } } c = c.map(([x, y]) => [-x, y]); } } return out; })();
  // 모양 알아내기(칸 네 개)
  function kind(n, cells) { const xs = cells.map(p => p % n), ys = cells.map(p => (p / n) | 0), mx = Math.min(...xs), my = Math.min(...ys), z = cells.map((p, i) => [xs[i] - mx, ys[i] - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), k = JSON.stringify(z); const f = FORMS.find(q => JSON.stringify(q.c) === k); return f ? f.t : null; }
  function places(n, room, r) { const out = []; for (const f of FORMS) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cs = []; let ok = true; for (const [dx, dy] of f.c) { const xx = x + dx, yy = y + dy; if (xx >= n || yy >= n || room[yy * n + xx] !== r) { ok = false; break; } cs.push(yy * n + xx); } if (ok) out.push({ t: f.t, cs }); } return out; }
  const pool2 = (n, g) => { for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x; if (g[p] && g[p + 1] && g[p + n] && g[p + n + 1]) return true; } return false; };
  function shadedOk(n, g) { const s0 = g.findIndex(Boolean); if (s0 < 0) return false; const seen = new Set([s0]), st = [s0]; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (g[t] && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === g.filter(Boolean).length; }
  // g[p]=1 매트. 구역마다 정확히 네 칸이 L/I/T/S 모양, 같은 모양끼리 구역 너머로 안 붙음, 2x2 없음, 다 이어짐
  function valid(n, room, k, g) {
    const T = [];
    for (let r = 0; r < k; r++) { const cs = []; g.forEach((v, p) => { if (v && room[p] === r) cs.push(p); }); if (cs.length !== 4) return false; const t = kind(n, cs); if (!t) return false; const s = new Set([cs[0]]), st = [cs[0]]; while (st.length) { const u = st.pop(); for (const q of nbr(n, u)) if (cs.includes(q) && !s.has(q)) { s.add(q); st.push(q); } } if (s.size !== 4) return false; T[r] = t; }
    for (let p = 0; p < n * n; p++) if (g[p]) for (const q of nbr(n, p)) if (g[q] && room[q] !== room[p] && T[room[q]] === T[room[p]]) return false;
    return !pool2(n, g) && shadedOk(n, g);
  }
  function solve(n, room, k, lim = 2) {
    const P = []; for (let r = 0; r < k; r++) P.push(places(n, room, r));
    const ord = [...Array(k).keys()].sort((a, b) => P[a].length - P[b].length);
    const g = new Array(n * n).fill(0), T = new Array(n * n).fill(""); let cnt = 0, first = null, steps = 0;
    const go = i => {
      if (cnt >= lim) return; if (++steps > 200000) { cnt = lim; return; }
      if (i === k) { if (shadedOk(n, g)) { cnt++; if (!first) first = g.slice(); } return; }
      for (const pl of P[ord[i]]) {
        if (pl.cs.some(p => nbr(n, p).some(q => g[q] && T[q] === pl.t))) continue;
        pl.cs.forEach(p => { g[p] = 1; T[p] = pl.t; });
        let bad = false; for (const p of pl.cs) { const x = p % n, y = (p / n) | 0; for (const [ox, oy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const a = x + ox, b = y + oy; if (a >= 0 && b >= 0 && a < n - 1 && b < n - 1) { const q = b * n + a; if (g[q] && g[q + 1] && g[q + n] && g[q + n + 1]) bad = true; } } }
        if (!bad) go(i + 1);
        pl.cs.forEach(p => { g[p] = 0; T[p] = ""; });
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("lt1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const N = n * n, room = new Array(N).fill(-1), ord = [...Array(N).keys()]; let k = 0;
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const s of ord) { if (room[s] >= 0) continue; const want = 4 + R(3), cells = [s]; room[s] = k; while (cells.length < want) { const fr = []; for (const c of cells) for (const u of nbr(n, c)) if (room[u] < 0) fr.push(u); if (!fr.length) break; const c = fr[R(fr.length)]; room[c] = k; cells.push(c); } k++; }
        // 네 칸 안 되는 구역은 이웃 구역에 붙임
        for (let r = 0; r < k; r++) { const cs = []; room.forEach((x, p) => { if (x === r) cs.push(p); }); if (cs.length && cs.length < 4) { const nb = cs.flatMap(p => nbr(n, p)).find(q => room[q] !== r); if (nb == null) continue; cs.forEach(p => room[p] = room[nb]); } }
        const ids = [...new Set(room)]; const re = room.map(x => ids.indexOf(x)); const kk = ids.length;
        if (Array.from({ length: kk }, (_, r) => re.filter(x => x === r).length).some(s => s < 4 || s > 8)) continue;
        const S = solve(n, re, kk); if (S.cnt !== 1) continue;
        return { n, room: re, k: kk, sol: S.first };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  // 플레이어 칸: -1 모름, 1 돗자리, 0 빈 땅 표시
  const asG = g => g.map(x => x === 1 ? 1 : 0);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.n * P.n).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = c.g[p] < 0 ? 1 : c.g[p] === 1 ? 0 : -1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(x => x === 1)) return { blank: true };
      if (!valid(P.n, P.room, P.k, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "playMat");
      K.rpg?.addXP?.(25 + stars * 12, L("놀이터 매트 봉사", "Playground mat volunteering"));
      K.emit("playMat", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0; for (let r = 0; r < P.k; r++) { let o = 0; P.room.forEach((rr, p) => { if (rr === r && (c.g[p] === 1) !== (P.sol[p] === 1)) o++; }); if (o > bo) { bo = o; best = r; } }
      if (best < 0) return null;
      const cs = []; P.room.forEach((rr, p) => { if (rr === best) { c.g[p] = P.sol[p] ? 1 : 0; if (P.sol[p]) cs.push(p); } });
      c.hinted = c.i; save(); return { t: kind(P.n, cs) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "playmat"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛝 갈마동 아파트 놀이터", "🛝 Galma apartment playground")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`매트를 다 깔자 아이들이 매트만 밟고 놀이터를 한 바퀴 돈다. 관리소장님: "물 고일 데도 없고 모양도 예쁘네요." 별 ${z.end.stars}개, 봉사 2시간.`, `With every mat down, kids hop a full lap stepping only on mats. Building manager: "No puddle spots, and it looks great." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 놀이터는 다 깔았어요. 옆 단지 놀이터로.", "This playground is done. On to the next complex.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, lab = new Array(n * n).fill(null);
        for (let r = 0; r < P.k; r++) { const cs = []; c.g.forEach((v, p) => { if (v === 1 && P.room[p] === r) cs.push(p); }); if (cs.length === 4) { const t = kind(n, cs); if (t) cs.forEach(p => { lab[p] = t; }); } }
        parts.push(el("p", "letter", L(`놀이터 ${c.i + 1}/2. 굵은 선 구역마다 네 칸 매트(L, I, T, S 모양)를 하나씩 깔아요. 매트는 다 이어져야 하고, 2x2로 뭉치면 안 되고, 같은 모양 매트끼리는 구역 너머로 닿으면 안 돼요. 칸을 누르면 매트, 빈 땅, 모름 차례. 틀린 확인 ${c.miss}번.`, `Playground ${c.i + 1}/2. Lay one four-square mat (L, I, T or S shape) in each bold zone. All mats must connect, no 2x2 clumps, and mats of the same shape can't touch across a zone border. Tap a square: mat, open, unknown. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:0;margin:8px auto;width:max-content;background:#1e293b;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = p % n, y = (p / n) | 0, v = c.g[p], t = btn(v === 1 ? (lab[p] || "■") : v === 0 ? "○" : "", () => { cycle(p); open(); }); t.dataset.sq = p;
          const bd = (q, ok) => ok && P.room[q] === P.room[p] ? "1px solid #94a3b8" : "3px solid #0f172a";
          t.style.cssText = `width:46px;height:46px;padding:0;border-radius:0;font-size:18px;font-weight:900;color:${v === 1 ? "#fff" : "#64748b"};background:${v === 1 ? (lab[p] ? TC[lab[p]] : "#475569") : v === 0 ? "#f1f5f9" : "#cbd5e1"};border-top:${bd(p - n, y > 0)};border-bottom:${bd(p + n, y < n - 1)};border-left:${bd(p - 1, x > 0)};border-right:${bd(p + 1, x < n - 1)}`;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 아이들 불러 보기", "✅ Call the kids"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 깐 매트가 없어요.", "No mats down yet."); else if (z) note = L("아이들이 뛰어 보더니 고개를 갸웃한다. 관리소장님: \"매트가 끊겼거나 뭉쳤거나 같은 모양이 붙었나 봐요.\"", "The kids try it and tilt their heads. Manager: \"Mats broken apart, clumped, or same shapes touching.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.t} 매트 하나는 내가 깔았어. "딱 네 칸짜리 구역은 그대로 매트야. 거기서 이웃 구역 모양을 피해 가."`, `${nm(c.friend)}: I laid one ${z.t} mat. "A zone of exactly four squares is a mat as is. Work outward, avoiding the neighbor's shape."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 16~19시, 갈마동 아파트 놀이터에서 고무 매트 깔 봉사자를 찾아요.", "Mondays 16:00-19:00, a Galma apartment playground needs volunteers to lay rubber mats."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 매트는 다 깔았어요. 놀이터에 웃음소리가 가득하다.", "This week's mats are down. The playground is full of laughter."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("매트 깔기는 16~19시예요.", "Mat work runs 16:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("서구 월평, 갈마 쪽으로 가요.", "Head to Wolpyeong and Galma in Seo-gu."))); return frame(parts); }
      parts.push(el("p", null, L("관리소장님: \"구역마다 네 칸짜리 매트를 하나씩만 깔 수 있어요. 아이들이 매트만 밟고 한 바퀴 돌 수 있게 이어져야 하고, 네모로 뭉치면 물이 고여요. 같은 모양끼리 붙으면 헷갈린다고 아이들이 싫어하고요.\"", "Building manager: \"Each zone gets exactly one four-square mat. They need to connect so kids can lap the playground on mats alone, and a square clump collects water. The kids also hate it when same shapes touch; it's confusing.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛝 매트 받기", "🛝 Take the mats"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛝", color: "#ea580c", t: L("놀이터 매트 까는 중", "Laying playground mats"), m: L(`놀이터 ${S.cur.i + 1}/2`, `Playground ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🛝", color: "#ea580c", t: L("놀이터 매트 봉사", "Playground mat volunteering"), m: L("월 16~19시, 월평 갈마", "Mon 16:00-19:00, Wolpyeong Galma"), go: open, later: h() < 14 };
    });
    K.playMat = { open, start, cycle, check, reset, hint, cur, kind, valid, solve, make, get state() { return S; } };
  });
})();
