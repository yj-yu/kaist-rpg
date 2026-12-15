/* campus-fieldditch.js: 🥒 유성천 둔치 주말농장 물길 내기 봉사. 수요일 9~12시, 주마다 한 번, 유성 도심 300m 안.
   - 밭 칸 몇 곳에 숫자 말뚝이 있다. 말뚝 숫자는 그 밭 한 뙈기의 칸 수. 나머지는 물길로 판다(누리카베 퍼즐).
   - 규칙: 밭 한 뙈기에는 말뚝이 꼭 하나, 다른 밭끼리는 변으로 붙지 않는다, 물길은 모두 이어진다, 물길이 2x2로 고이면 안 된다.
   - 판 둘(5x5 밭 크기 1~4, 6x6 밭 크기 1~5). 답이 하나뿐이고 3칸 넘는 밭이 둘 이상인 판만 낸다.
   - 칸을 누르면 물길, 밭 표시, 빈칸 차례로 바뀐다. 빈칸과 밭 표시는 밭으로 본다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 밭 한 뙈기와 그 둘레 물길을 파 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 fieldDitch {stars, friend, first}
   API: KRPG.fieldDitch = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), valid, solve, make, state}
   저장 "kaist.fieldditch.v1"  끄기 ?fieldditch=0, 시험 ?fieldditchany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fieldditch=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.fieldditch.v1", ANY = /[?&]fieldditchany=1\b/.test(location.search), PLACE = "yuseong-center";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // w[p]=1 물길, 0 밭. 규칙대로인지
  function valid(n, clue, w) {
    const N = n * n, seen = new Array(N).fill(false);
    for (let p = 0; p < N; p++) if (!w[p] && !seen[p]) {
      const st = [p], cells = []; seen[p] = true;
      while (st.length) { const u = st.pop(); cells.push(u); for (const t of nbr(n, u)) if (!w[t] && !seen[t]) { seen[t] = true; st.push(t); } }
      const cs = cells.filter(c => clue[c]); if (cs.length !== 1 || clue[cs[0]] !== cells.length) return false;
    }
    let s0 = -1, ns = 0; for (let p = 0; p < N; p++) if (w[p]) { ns++; if (s0 < 0) s0 = p; }
    if (ns) { const sn = new Set([s0]), st = [s0]; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (w[t] && !sn.has(t)) { sn.add(t); st.push(t); } } if (sn.size !== ns) return false; }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x; if (w[p] && w[p + 1] && w[p + n] && w[p + n + 1]) return false; }
    return true;
  }
  // 단서 하나가 가질 수 있는 밭 모양 전부(다른 단서 칸, 그 이웃은 빼고)
  function shapes(n, clue, c) {
    const s = clue[c], bad = new Set();
    for (let p = 0; p < n * n; p++) if (clue[p] && p !== c) { bad.add(p); nbr(n, p).forEach(t => bad.add(t)); }
    if (bad.has(c)) return [];
    const out = new Map();
    const grow = set => {
      if (set.length === s) { const k = set.slice().sort((a, b) => a - b).join(","); if (!out.has(k)) out.set(k, set.slice()); return; }
      const fr = new Set(); for (const u of set) for (const t of nbr(n, u)) if (!set.includes(t) && !bad.has(t)) fr.add(t);
      for (const t of fr) { set.push(t); const k = set.slice().sort((a, b) => a - b).join(","); if (!seenP.has(k)) { seenP.add(k); grow(set); } set.pop(); }
    };
    const seenP = new Set(); grow([c]);
    return [...out.values()];
  }
  function solve(n, clue, lim = 2) {
    const N = n * n, cs = []; for (let p = 0; p < N; p++) if (clue[p]) cs.push(p);
    const sh = cs.map(c => shapes(n, clue, c).map(a => { const m = new Set(a), halo = new Set(); a.forEach(u => nbr(n, u).forEach(t => { if (!m.has(t)) halo.add(t); })); return { a, halo }; }));
    if (sh.some(x => !x.length)) return { cnt: 0 };
    const ord = cs.map((_, i) => i).sort((i, j) => sh[i].length - sh[j].length);
    const land = new Array(N).fill(0), block = new Array(N).fill(0); let cnt = 0, first = null, steps = 0;
    const go = k => {
      if (cnt >= lim) return; if (++steps > 200000) { cnt = lim; return; }
      if (k === ord.length) { const w = land.map(x => x ? 0 : 1); if (valid(n, clue, w)) { cnt++; if (!first) first = w; } return; }
      for (const s of sh[ord[k]]) {
        if (s.a.some(u => land[u] || block[u])) continue;
        if (s.a.some(u => [...nbr(n, u)].some(t => land[t]))) continue;
        s.a.forEach(u => land[u] = 1); s.halo.forEach(t => block[t]++);
        go(k + 1);
        s.a.forEach(u => land[u] = 0); s.halo.forEach(t => block[t]--);
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("fd1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, mx) => {
      for (let t = 0; t < 3000; t++) {
        const N = n * n, own = new Array(N).fill(-1), clue = new Array(N).fill(0); let k = 0, fails = 0;
        while (fails < 60) {
          const pool = []; for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x; [p, p + 1, p + n, p + n + 1].forEach(q => { if (own[q] < 0 && !nbr(n, q).some(u => own[u] >= 0) && [p, p + 1, p + n, p + n + 1].every(z => own[z] < 0)) pool.push(q); }); }
          if (!pool.length) break;
          const s = pool[R(pool.length)];
          const want = 1 + R(mx), cells = [s]; own[s] = k;
          while (cells.length < want) { const fr = []; for (const c of cells) for (const u of nbr(n, c)) if (own[u] < 0 && !nbr(n, u).some(z => own[z] >= 0 && own[z] !== k)) fr.push(u); if (!fr.length) break; const c = fr[R(fr.length)]; own[c] = k; cells.push(c); }
          clue[cells[R(cells.length)]] = cells.length; k++;
        }
        const w = own.map(x => x < 0 ? 1 : 0);
        if (!valid(n, clue, w)) continue;
        const big = clue.filter(x => x >= 3).length; if (big < 2) continue;
        if (solve(n, clue).cnt !== 1) continue;
        return { n, clue, sol: w };
      }
      return null;
    };
    const p = one(5, 4), q = one(6, 5);
    return p && q ? [p, q] : null;
  }

  // 플레이어 칸: 0 빈칸, 1 물길, 2 밭 표시
  const wet = g => g.map(x => x === 1 ? 1 : 0);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.clue[p]) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(x => x === 1)) return { blank: true };
      if (!valid(P.n, P.clue, wet(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fieldDitch");
      K.rpg?.addXP?.(25 + stars * 12, L("주말농장 물길 봉사", "Allotment ditch volunteering"));
      K.emit("fieldDitch", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      // 아직 덜 맞은 밭 하나: 그 밭은 밭 표시, 둘레는 물길
      let best = null;
      for (let p = 0; p < n * n; p++) if (P.clue[p]) {
        const cells = [p], seen = new Set([p]); for (let k = 0; k < cells.length; k++) for (const t of nbr(n, cells[k])) if (!P.sol[t] && !seen.has(t)) { seen.add(t); cells.push(t); }
        const halo = new Set(); cells.forEach(u => nbr(n, u).forEach(t => { if (P.sol[t]) halo.add(t); }));
        const off = cells.filter(u => !P.clue[u] && c.g[u] !== 2).length + [...halo].filter(t => c.g[t] !== 1).length;
        if (off && (!best || off > best.off)) best = { off, cells, halo, size: P.clue[p] };
      }
      if (!best) return null;
      best.cells.forEach(u => { if (!P.clue[u]) c.g[u] = 2; }); best.halo.forEach(t => { c.g[t] = 1; });
      c.hinted = c.i; save(); return { size: best.size, cells: best.cells };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fieldditch"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥒 유성천 둔치 주말농장", "🥒 Yuseongcheon riverside allotments")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 물길을 트자 유성천 물이 고랑을 따라 밭마다 돌아 나간다. 농장 반장님: "고인 데 없이 쫙 도네. 올해 오이 잘 되겠어." 별 ${z.end.stars}개, 봉사 2시간.`, `The last ditch opens and creek water runs around every plot. Allotment leader: "No puddles anywhere. The cucumbers will love this." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 구획은 물길이 다 났어요. 옆 구획으로.", "This block's ditches are done. On to the next block.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`구획 ${c.i + 1}/2. 말뚝 숫자는 밭 한 뙈기의 칸 수예요. 밭마다 말뚝 하나, 다른 밭끼리는 붙으면 안 되고, 물길은 다 이어져야 하고, 2x2로 고이면 안 돼요. 칸을 누르면 💧 물길, 🟫 밭, 빈칸 차례. 빈칸은 밭으로 쳐요. 틀린 확인 ${c.miss}번.`, `Block ${c.i + 1}/2. A stake's number is the size of its plot. One stake per plot, plots can't touch each other, all ditches must connect, and no 2x2 puddles. Tap a square: 💧 ditch, 🟫 plot, blank. Blanks count as plot. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:2px;margin:8px auto;width:max-content;background:#3f2d1c;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = c.g[p], fixed = !!P.clue[p], t = btn(fixed ? `${P.clue[p]}` : x === 1 ? "💧" : x === 2 ? "🟫" : "", () => { cycle(p); open(); }); t.dataset.sq = p;
          t.style.cssText = `width:46px;height:46px;padding:0;border-radius:6px;font-size:${fixed ? 22 : 18}px;font-weight:900;color:#1c1917;background:${fixed ? "#d9f99d" : x === 1 ? "#7dd3fc" : x === 2 ? "#a16207" : "#e7e5e4"};border:${fixed ? "3px solid #365314" : "1px solid #78716c"}`;
          if (fixed) t.disabled = true;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 물 대 보기", "✅ Let the water in"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 판 물길이 없어요.", "No ditches dug yet."); else if (z) note = L("수문을 열자 어딘가 물이 고이거나 끊긴다. 반장님: \"밭 크기나 물길 이음새를 다시 봐요.\"", "Water pools or stops somewhere when the gate opens. Leader: \"Check the plot sizes and where the ditches join.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.size}칸 밭 하나는 둘레까지 내가 팠어. "1 말뚝은 사방이 물길이고, 두 말뚝 사이 칸도 물길이야. 거기서 시작해."`, `${nm(c.friend)}: I dug around one ${z.size}-square plot. "A 1 stake is surrounded by ditch, and a square between two stakes is ditch too. Start there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 9~12시, 유성천 둔치 주말농장에서 물길 낼 봉사자를 찾아요.", "Wednesdays 9:00-12:00, the Yuseongcheon riverside allotments need volunteers to dig ditches."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 물길은 다 났어요. 고랑마다 물소리가 난다.", "This week's ditches are dug. Water burbles down every furrow."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("물길 내기는 9~12시예요.", "Ditch digging runs 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 도심 쪽 유성천 둔치로 가요.", "Head to the Yuseongcheon riverbank downtown in Yuseong."))); return frame(parts); }
      parts.push(el("p", null, L("농장 반장님: \"분양받은 집마다 말뚝에 밭 크기를 적어 뒀어요. 나머지는 다 물길로 파야 하는데, 물길이 끊기면 끝까지 물이 안 가고 네모로 고이면 모기가 끓어요. 밭끼리 붙으면 누구 밭인지 싸움 나고요.\"", "Allotment leader: \"Every family wrote their plot size on a stake. Everything else gets dug as ditch. If a ditch breaks off, water won't reach the end, and a square puddle breeds mosquitoes. And if two plots touch, people argue over whose is whose.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥒 삽 받기", "🥒 Take a shovel"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥒", color: "#65a30d", t: L("주말농장 물길 내는 중", "Digging allotment ditches"), m: L(`구획 ${S.cur.i + 1}/2`, `Block ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🥒", color: "#65a30d", t: L("주말농장 물길 봉사", "Allotment ditch volunteering"), m: L("수 9~12시, 유성 도심", "Wed 9:00-12:00, Yuseong downtown"), go: open, later: h() < 7 };
    });
    K.fieldDitch = { open, start, cycle, check, reset, hint, cur, valid, solve, make, get state() { return S; } };
  });
})();
