/* campus-bloomplot.js: 🪻 송촌 아파트 단지 꽃밭 모종 심기 봉사. 토요일 14~17시, 주마다 한 번, 대덕 송촌 300m 안.
   - 꽃밭 칸마다 숫자 팻말을 세운다. 같은 숫자가 이어진 무리는 칸 수가 그 숫자와 같아야 하고(3이면 세 칸짜리 무리), 크기가 같은 무리끼리는 붙으면 안 된다(필오미노 퍼즐).
   - 관리소장님이 몇 칸에만 팻말을 꽂아 두었다. 나머지를 채운다. 판 둘(5x5, 6x6, 숫자 1~5). 답이 하나뿐이고 팻말 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 숫자가 1~5, 빈칸 차례로 바뀐다. 다 채우고 확인. 틀리면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 무리 하나를 통째로 채워 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 bloomPlot {stars, friend, first}
   API: KRPG.bloomPlot = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), valid, solve, make, state}
   저장 "kaist.bloomplot.v1"  끄기 ?bloomplot=0, 시험 ?bloomplotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bloomplot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bloomplot.v1", ANY = /[?&]bloomplotany=1\b/.test(location.search), PLACE = "daedeok-songchon", M = 5;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const BG = ["#f1f5f9", "#fde68a", "#fbcfe8", "#c4b5fd", "#93c5fd", "#86efac"];

  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 칸 p가 속한 같은 숫자 무리: 크기, 빈 이웃 유무, 칸 목록
  function region(n, g, p) { const v = g[p], seen = new Set([p]), st = [p]; let open = false; while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) { if (!g[t]) open = true; else if (g[t] === v && !seen.has(t)) { seen.add(t); st.push(t); } } } return { size: seen.size, open, cells: [...seen] }; }
  const valid = (n, g) => g.every((v, p) => v > 0 && region(n, g, p).size === v);
  function okAt(n, g, p) {
    const v = g[p], r = region(n, g, p); if (r.size > v || (!r.open && r.size < v)) return false;
    for (const t of nbr(n, p)) if (g[t] && g[t] !== v) { const q = region(n, g, t); if (!q.open && q.size !== g[t]) return false; }
    return true;
  }
  // 풀이 수(lim까지). 너무 오래 걸리면 lim(답 여럿)으로 친다
  function solve(n, clue, lim = 2) {
    const g = clue.slice(); let cnt = 0, steps = 0, first = null;
    for (let p = 0; p < n * n; p++) if (g[p] && !okAt(n, g, p)) return { cnt: 0 };
    const go = k => {
      if (cnt >= lim) return; if (++steps > 60000) { cnt = lim; return; }
      while (k < n * n && g[k]) k++;
      if (k === n * n) { if (valid(n, g)) { cnt++; if (!first) first = g.slice(); } return; }
      for (let v = 1; v <= M; v++) { g[k] = v; if (okAt(n, g, k)) go(k + 1); g[k] = 0; }
    };
    go(0); return { cnt, first };
  }
  function make(seed) {
    let v = mix("bp1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const id = new Array(n * n).fill(-1), sz = [], ord = [...Array(n * n).keys()]; let k = 0;
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const s of ord) {
          if (id[s] >= 0) continue; const want = 1 + R(M), cells = [s]; id[s] = k;
          while (cells.length < want) { const fr = []; for (const c of cells) for (const t2 of nbr(n, c)) if (id[t2] < 0) fr.push(t2); if (!fr.length) break; const c = fr[R(fr.length)]; id[c] = k; cells.push(c); }
          sz.push(cells.length); k++;
        }
        const sol = id.map(i => sz[i]); if (!valid(n, sol)) continue;
        const clue = sol.slice(); for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const x = clue[p]; clue[p] = 0; if (solve(n, clue).cnt !== 1) clue[p] = x; }
        return { n, clue, sol };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: ps[0].clue.slice(), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.clue[p]) return null; c.g[p] = c.g[p] >= M ? 0 : c.g[p] + 1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(x => !x)) return { blank: true };
      if (!valid(P.n, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = c.ps[c.i].clue.slice(); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bloomPlot");
      K.rpg?.addXP?.(25 + stars * 12, L("단지 꽃밭 심기 봉사", "Flower bed volunteering"));
      K.emit("bloomPlot", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = c.ps[c.i].clue.slice(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 아직 다 맞지 않은 정답 무리 하나(틀린 칸이 있는 무리부터)
      let p = c.g.findIndex((x, k) => x && x !== P.sol[k]); if (p < 0) p = c.g.findIndex((x, k) => x !== P.sol[k]); if (p < 0) return null;
      const cells = region(P.n, P.sol, p).cells; cells.forEach(k => { c.g[k] = P.sol[k]; });
      c.hinted = c.i; save(); return { size: P.sol[p], cells };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bloomplot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪻 송촌 단지 꽃밭", "🪻 Songchon flower beds")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`모종을 다 심자 꽃밭이 색색으로 나뉜다. 관리소장님: "숫자대로 딱딱 맞으니 봄에 예쁘겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `With every seedling in, the bed splits into neat patches of color. Building manager: "Right by the numbers. This will be lovely in spring." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 꽃밭은 다 심었어요. 옆 동 꽃밭으로.", "This bed is planted. On to the next building's bed.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`꽃밭 ${c.i + 1}/2. 같은 숫자로 이어진 무리는 그 숫자만큼 칸이어야 하고, 크기가 같은 무리끼리는 붙으면 안 돼요. 굵은 숫자는 관리소장님 팻말. 칸을 누르면 1~5가 바뀌어요. 틀린 확인 ${c.miss}번.`, `Bed ${c.i + 1}/2. Each connected group of the same number must have exactly that many squares, and two groups of the same size can't touch. Bold numbers are the manager's signs. Tap a square to cycle 1-5. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:2px;margin:8px auto;width:max-content;background:#713f12;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = c.g[p], fixed = !!P.clue[p], t = btn(x ? `${x}` : "", () => { cycle(p); open(); }); t.dataset.sq = p;
          t.style.cssText = `width:46px;height:46px;padding:0;border-radius:6px;font-size:${fixed ? 22 : 19}px;font-weight:${fixed ? 900 : 600};color:#1c1917;background:${BG[x] || BG[0]};border:${fixed ? "3px solid #1c1917" : "1px solid #a8a29e"}`;
          if (fixed) t.disabled = true;
          box.append(t);
        }
        parts.push(box);
        parts.push(el("p", "sub", L("1 🌼, 2 🌸, 3 🪻, 4 💠, 5 🌿 모종이 들어가요.", "1 🌼, 2 🌸, 3 🪻, 4 💠, 5 🌿 seedlings go in.")));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 확인", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈칸이 있어요.", "Some squares are still empty."); else if (z) note = L("관리소장님이 팻말을 세어 보더니 고개를 젓는다. \"무리 크기가 숫자랑 안 맞는 데가 있어요.\"", "The manager counts the signs and shakes their head. \"Some group's size doesn't match its number.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.size}칸 무리 하나는 내가 심었어. "1은 혼자 있어야 하고, 같은 숫자가 둘러싸면 크기가 넘쳐. 숫자 큰 팻말 주변부터 넓혀 봐."`, `${nm(c.friend)}: I planted one ${z.size}-square group. "A 1 stands alone, and same numbers bunched together overflow. Grow outward from the big-number signs."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 14~17시, 송촌 아파트 단지 관리소에서 꽃밭 모종 심기 봉사자를 찾아요.", "Saturdays 14:00-17:00, the Songchon apartment office needs volunteers to plant the flower beds."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 꽃밭은 다 심었어요. 흙 냄새가 단지에 퍼진다.", "This week's beds are planted. The smell of soil drifts through the complex."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("꽃밭 심기는 14~17시예요.", "Planting runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕구 송촌동 쪽으로 가요.", "Head to Songchon in Daedeok."))); return frame(parts); }
      parts.push(el("p", null, L("관리소장님: \"꽃 종류마다 모여 심을 칸 수가 정해져 있어요. 같은 수짜리 무리끼리 붙으면 경계가 안 보여서 안 되고요. 팻말 몇 개 꽂아 뒀으니 나머지를 채워 줘요.\"", "Building manager: \"Each kind of flower gets planted in a patch of a set size. Two patches of the same size can't touch, or you can't see where one ends. I put in a few signs; can you fill in the rest?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪻 모종 받기", "🪻 Take the seedlings"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪻", color: "#7c3aed", t: L("꽃밭 심는 중", "Planting flower beds"), m: L(`꽃밭 ${S.cur.i + 1}/2`, `Bed ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🪻", color: "#7c3aed", t: L("단지 꽃밭 심기 봉사", "Flower bed volunteering"), m: L("토 14~17시, 송촌", "Sat 14:00-17:00, Songchon"), go: open, later: h() < 12 };
    });
    K.bloomPlot = { open, start, cycle, check, reset, hint, cur, valid, solve, make, get state() { return S; } };
  });
})();
