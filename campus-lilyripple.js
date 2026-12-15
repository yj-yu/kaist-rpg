/* campus-lilyripple.js: 🐸 가양동 공원 연못 수련 화분 번호 달기 봉사. 월요일 10~13시, 주마다 한 번, 용전 가양 300m 안.
   - 연못 칸이 굵은 선으로 묶여 있다. 묶음 크기가 k면 그 안 화분에 1~k 번호를 하나씩 단다.
   - 같은 줄(가로, 세로)에 같은 번호 d가 또 있으면 그 사이에 칸이 d개 이상 있어야 한다(물결 퍼즐, Ripple Effect). 큰 수련일수록 물결이 넓다.
   - 판 둘(5x5 묶음 크기 1~4, 6x6 묶음 크기 1~5). 답이 하나뿐이고 미리 단 번호 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 번호가 1부터 묶음 크기까지, 빈칸 차례로 바뀐다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 묶음 하나를 다 채워 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 lilyRipple {stars, friend, first}
   API: KRPG.lilyRipple = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), okCell, valid, solve, make, state}
   저장 "kaist.lilyripple.v1"  끄기 ?lilyripple=0, 시험 ?lilyrippleany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lilyripple=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lilyripple.v1", ANY = /[?&]lilyrippleany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // reg[p] 구역 번호. g[p] 1..구역 크기. 같은 구역 숫자 다름, 같은 줄 같은 숫자 d는 사이 칸이 d개 이상
  function okCell(n, reg, sz, g, p) {
    const v = g[p]; if (!v) return true; if (v > sz[reg[p]]) return false;
    for (let q = 0; q < n * n; q++) if (q !== p && reg[q] === reg[p] && g[q] === v) return false;
    const x = p % n, y = (p / n) | 0;
    for (let k = 1; k <= v; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < n && yy < n && g[yy * n + xx] === v) return false; }
    return true;
  }
  const valid = (n, reg, sz, g) => g.every((v, p) => v > 0 && okCell(n, reg, sz, g, p));
  function solve(n, reg, sz, clue, lim = 2) {
    const g = clue.slice(); let cnt = 0, first = null, steps = 0;
    for (let p = 0; p < n * n; p++) if (g[p] && !okCell(n, reg, sz, g, p)) return { cnt: 0 };
    const go = () => {
      if (cnt >= lim) return; if (++steps > 200000) { cnt = lim; return; }
      // 고를 수 가장 적은 빈칸
      let bp = -1, bo = null;
      for (let p = 0; p < n * n; p++) if (!g[p]) { const o = []; for (let v = 1; v <= sz[reg[p]]; v++) { g[p] = v; if (okCell(n, reg, sz, g, p)) o.push(v); g[p] = 0; } if (!o.length) return; if (!bo || o.length < bo.length) { bo = o; bp = p; if (o.length === 1) break; } }
      if (bp < 0) { cnt++; if (!first) first = g.slice(); return; }
      for (const v of bo) { g[bp] = v; go(); g[bp] = 0; }
    };
    go(); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("rp1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, mx) => {
      for (let t = 0; t < 500; t++) {
        const reg = new Array(n * n).fill(-1), sz = [], ord = [...Array(n * n).keys()]; let k = 0;
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const s of ord) { if (reg[s] >= 0) continue; const want = 1 + R(mx), cells = [s]; reg[s] = k; while (cells.length < want) { const fr = []; for (const c of cells) for (const u of nbr(n, c)) if (reg[u] < 0) fr.push(u); if (!fr.length) break; const c = fr[R(fr.length)]; reg[c] = k; cells.push(c); } sz.push(cells.length); k++; }
        if (sz.filter(x => x === 1).length > 2) continue;
        // 무작위 답 하나 찾기
        const g = new Array(n * n).fill(0); let found = null, steps = 0;
        const fill = p => { if (found || ++steps > 50000) return; if (p === n * n) { found = g.slice(); return; } const vs = []; for (let x = 1; x <= sz[reg[p]]; x++) vs.push(x); for (let i = vs.length - 1; i > 0; i--) { const j = R(i + 1); [vs[i], vs[j]] = [vs[j], vs[i]]; } for (const x of vs) { g[p] = x; if (okCell(n, reg, sz, g, p)) fill(p + 1); g[p] = 0; if (found) return; } };
        fill(0); if (!found) continue;
        const clue = found.slice(); for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const x = clue[p]; clue[p] = 0; if (solve(n, reg, sz, clue).cnt !== 1) clue[p] = x; }
        return { n, reg, sz, clue, sol: found };
      }
      return null;
    };
    const p = one(5, 4), q = one(6, 5);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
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
    function cycle(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.clue[p]) return null; const m = P.sz[P.reg[p]]; c.g[p] = c.g[p] >= m ? 0 : c.g[p] + 1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(x => !x)) return { blank: true };
      if (!valid(P.n, P.reg, P.sz, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = c.ps[c.i].clue.slice(); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lilyRipple");
      K.rpg?.addXP?.(25 + stars * 12, L("연못 수련 화분 봉사", "Pond lily volunteering"));
      K.emit("lilyRipple", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = c.ps[c.i].clue.slice(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 틀린 칸이 가장 많은 묶음(크기가 큰 것 먼저)
      let best = -1, bo = 0;
      P.sz.forEach((s, r) => { let o = 0; P.reg.forEach((rr, p) => { if (rr === r && c.g[p] !== P.sol[p]) o++; }); if (o > bo || (o && o === bo && s > P.sz[best])) { bo = o; best = r; } });
      if (best < 0) return null;
      P.reg.forEach((rr, p) => { if (rr === best) c.g[p] = P.sol[p]; });
      c.hinted = c.i; save(); return { size: P.sz[best] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lilyripple"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐸 가양동 공원 연못", "🐸 Gayang park pond")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`번호를 다 달자 수련 화분이 물결 겹치지 않게 연못에 자리 잡는다. 공원 관리인: "여름에 꽃 피면 사진 찍으러 와요." 별 ${z.end.stars}개, 봉사 2시간.`, `With every tag on, the lily pots settle into the pond without their ripples overlapping. Park keeper: "Come take pictures when they bloom this summer." ${z.end.stars} stars, 2 volunteer hours.`) : L("이쪽 연못은 다 달았어요. 정자 앞 연못으로.", "This pond is tagged. On to the pond by the pavilion.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`연못 ${c.i + 1}/2. 굵은 선 묶음이 k칸이면 1~k 번호를 하나씩 달아요. 같은 줄에 같은 번호 d가 또 있으면 사이에 칸이 d개 이상 있어야 해요. 굵은 숫자는 관리인이 미리 단 번호. 칸을 누르면 번호가 바뀌어요. 틀린 확인 ${c.miss}번.`, `Pond ${c.i + 1}/2. A bold-outlined group of k squares gets tags 1 to k, one each. If the same tag d appears twice in a row or column, at least d squares must sit between them. Bold numbers are the keeper's tags. Tap to change a tag. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:0;margin:8px auto;width:max-content;background:#0c4a6e;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = p % n, y = (p / n) | 0, v = c.g[p], fixed = !!P.clue[p], t = btn(v ? `${v}` : "", () => { cycle(p); open(); }); t.dataset.sq = p;
          const bd = (q, ok) => ok && P.reg[q] === P.reg[p] ? "1px solid #7dd3fc" : "3px solid #082f49";
          t.style.cssText = `width:46px;height:46px;padding:0;border-radius:0;font-size:${fixed ? 22 : 19}px;font-weight:${fixed ? 900 : 600};color:${fixed ? "#14532d" : "#0f172a"};background:${v ? "#bbf7d0" : "#bae6fd"};border-top:${bd(p - n, y > 0)};border-bottom:${bd(p + n, y < n - 1)};border-left:${bd(p - 1, x > 0)};border-right:${bd(p + 1, x < n - 1)}`;
          if (fixed) t.disabled = true;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 물에 띄워 보기", "✅ Float them"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 번호 없는 화분이 있어요.", "Some pots still have no tag."); else if (z) note = L("화분을 띄우자 어딘가 물결이 겹친다. 관리인: \"같은 번호끼리 너무 가깝거나 묶음 안에 같은 번호가 있어요.\"", "Floating the pots, some ripples overlap. Keeper: \"Same tags too close together, or a repeat inside a group.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.size}칸 묶음 하나는 내가 달았어. "1칸 묶음은 무조건 1이고, 바로 옆 칸끼리는 같은 번호가 절대 못 와."`, `${nm(c.friend)}: I tagged one ${z.size}-square group. "A one-square group is always 1, and neighbors can never share a tag."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 10~13시, 가양동 공원 연못에서 수련 화분 번호 달 봉사자를 찾아요.", "Mondays 10:00-13:00, the Gayang park pond needs volunteers to tag lily pots."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 화분은 다 달았어요. 연못에 잔물결만 인다.", "This week's pots are tagged. Only small ripples cross the pond."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("화분 번호 달기는 10~13시예요.", "Tagging runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("동구 용전, 가양 쪽으로 가요.", "Head to Yongjeon and Gayang in Dong-gu."))); return frame(parts); }
      parts.push(el("p", null, L("공원 관리인: \"수련 화분을 구역마다 번호 매겨 띄워요. 번호가 클수록 잎이 넓게 퍼지니, 같은 번호끼리는 그 번호만큼 떨어져야 해요. 몇 개는 제가 달아 놨어요.\"", "Park keeper: \"We number the lily pots in each section before floating them. Bigger numbers spread wider leaves, so matching numbers need that many squares between them. I've tagged a few already.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🐸 번호표 받기", "🐸 Take the tags"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐸", color: "#0e7490", t: L("수련 화분 번호 다는 중", "Tagging lily pots"), m: L(`연못 ${S.cur.i + 1}/2`, `Pond ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🐸", color: "#0e7490", t: L("연못 수련 화분 봉사", "Pond lily volunteering"), m: L("월 10~13시, 용전 가양", "Mon 10:00-13:00, Yongjeon Gayang"), go: open, later: h() < 8 };
    });
    K.lilyRipple = { open, start, cycle, check, reset, hint, cur, okCell, valid, solve, make, get state() { return S; } };
  });
})();
