/* campus-truckglow.js: 🌯 관평동 공원 화요 푸드트럭 야시장 자리 잡기 봉사. 화요일 18~21시, 주마다 한 번, 관평 전민 300m 안.
   - 공원 칸 몇 곳에 숫자 등불이 있다. 숫자는 그 등불이 비추는 칸 수(자기 칸 포함, 위아래 양옆 곧게, 푸드트럭이나 끝에서 멈춤).
   - 규칙: 등불 칸엔 트럭을 못 세운다, 트럭끼리 변으로 붙으면 안 된다(소방 통로), 빈 땅은 모두 이어진다(쿠로마스 퍼즐).
   - 판 둘(5x5 트럭 5대, 6x6 트럭 8대). 답이 하나뿐이고 등불 하나라도 빼면 답이 여럿이 되는 판만 낸다.
   - 칸을 누르면 트럭, 빈 땅 표시, 빈칸 차례로 바뀐다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 등불 하나가 비추는 줄을 다 채워 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 truckGlow {stars, friend, first}
   API: KRPG.truckGlow = {open(), start(friend), cycle(p), check(), reset(), hint(), cur(), see, valid, solve, make, state}
   저장 "kaist.truckglow.v1"  끄기 ?truckglow=0, 시험 ?truckglowany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]truckglow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.truckglow.v1", ANY = /[?&]truckglowany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // b[p]=1 천막. 칸 p에서 보이는 빈칸 수(자기 포함)
  function see(n, b, p) { const x0 = p % n, y0 = (p / n) | 0; let c = 1; for (const [dx, dy] of DIR) { let x = x0 + dx, y = y0 + dy; while (x >= 0 && y >= 0 && x < n && y < n && !b[y * n + x]) { c++; x += dx; y += dy; } } return c; }
  function valid(n, clue, b) {
    const N = n * n; for (let p = 0; p < N; p++) { if (b[p] && clue[p]) return false; if (b[p] && nbr(n, p).some(t => b[t])) return false; if (clue[p] && see(n, b, p) !== clue[p]) return false; }
    const s0 = b.findIndex(x => !x); if (s0 < 0) return false; const seen = new Set([s0]), st = [s0];
    while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (!b[t] && !seen.has(t)) { seen.add(t); st.push(t); } }
    return seen.size === b.filter(x => !x).length;
  }
  // 풀이 수(lim까지). b: -1 모름, 0 빈칸, 1 천막
  function solve(n, clue, lim = 2) {
    const N = n * n, b = clue.map(x => x ? 0 : -1), cs = []; for (let p = 0; p < N; p++) if (clue[p]) cs.push(p);
    let cnt = 0, first = null, steps = 0;
    const bounds = p => { const x0 = p % n, y0 = (p / n) | 0; let lo = 1, hi = 1; for (const [dx, dy] of DIR) { let x = x0 + dx, y = y0 + dy, sure = true; while (x >= 0 && y >= 0 && x < n && y < n) { const v = b[y * n + x]; if (v === 1) break; hi++; if (v === 0 && sure) lo++; else sure = false; x += dx; y += dy; } } return [lo, hi]; };
    const ok = () => cs.every(p => { const [lo, hi] = bounds(p); return lo <= clue[p] && clue[p] <= hi; });
    const go = k => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      while (k < N && b[k] >= 0) k++;
      if (k === N) { const bb = b.slice(); if (valid(n, clue, bb)) { cnt++; if (!first) first = bb; } return; }
      for (const v of [0, 1]) {
        if (v === 1 && nbr(n, k).some(t => b[t] === 1)) continue;
        b[k] = v; if (ok()) go(k + 1); b[k] = -1;
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("km1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, nb) => {
      for (let t = 0; t < 400; t++) {
        const N = n * n, b = new Array(N).fill(0); let k = 0, g = 0;
        while (k < nb && g++ < 200) { const p = R(N); if (b[p] || nbr(n, p).some(u => b[u])) continue; b[p] = 1; if (!valid(n, new Array(N).fill(0), b)) { b[p] = 0; continue; } k++; }
        if (k < nb) continue;
        const clue = b.map((x, p) => x ? 0 : see(n, b, p)), ord = [...Array(N).keys()];
        for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        if (solve(n, clue).cnt !== 1) continue;
        for (const p of ord) { const x = clue[p]; if (!x) continue; clue[p] = 0; if (solve(n, clue).cnt !== 1) clue[p] = x; }
        return { n, clue, sol: b };
      }
      return null;
    };
    const p = one(5, 5), q = one(6, 8);
    return p && q ? [p, q] : null;
  }

  // 플레이어 칸: 0 빈칸, 1 트럭, 2 빈 땅 표시
  const trucks = g => g.map(x => x === 1 ? 1 : 0);
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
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
      if (!valid(P.n, P.clue, trucks(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "truckGlow");
      K.rpg?.addXP?.(25 + stars * 12, L("푸드트럭 야시장 봉사", "Food truck night market volunteering"));
      K.emit("truckGlow", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = blank(c.ps[c.i]); save(); return true; }
    // 등불 p가 비추는 네 줄: 정답 기준 빈 땅 칸들과 줄 끝 트럭 칸
    function rays(P, p) {
      const n = P.n, x0 = p % n, y0 = (p / n) | 0, lit = [], stop = [];
      for (const [dx, dy] of DIR) { let x = x0 + dx, y = y0 + dy; while (x >= 0 && y >= 0 && x < n && y < n) { const q = y * n + x; if (P.sol[q]) { stop.push(q); break; } lit.push(q); x += dx; y += dy; } }
      return { lit, stop };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = null;
      for (let p = 0; p < P.n * P.n; p++) if (P.clue[p]) {
        const r = rays(P, p), off = r.lit.filter(q => !P.clue[q] && c.g[q] !== 2).length + r.stop.filter(q => c.g[q] !== 1).length;
        if (off && (!best || off > best.off)) best = { off, p, r };
      }
      if (!best) return null;
      best.r.lit.forEach(q => { if (!P.clue[q]) c.g[q] = 2; }); best.r.stop.forEach(q => { c.g[q] = 1; });
      c.hinted = c.i; save(); return { num: P.clue[best.p], trucks: best.r.stop.length };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "truckglow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌯 관평동 공원 푸드트럭 야시장", "🌯 Gwanpyeong park food truck market")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`트럭이 다 자리를 잡자 등불마다 적힌 만큼 딱 불빛이 닿는다. 상인회 총무님: "통로도 다 이어졌고 줄 서기도 편하겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `With every truck parked, each lantern lights exactly as many squares as its number says. Market secretary: "Every aisle connects, and the lines will be easy to manage." ${z.end.stars} stars, 2 volunteer hours.`) : L("이쪽 광장은 다 댔어요. 분수대 쪽 광장으로.", "This plaza is set. On to the fountain plaza.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, need = P.sol.filter(Boolean).length;
        parts.push(el("p", "letter", L(`광장 ${c.i + 1}/2, 트럭 ${need}대. 등불 숫자는 그 등불이 위아래 양옆으로 곧게 비추는 칸 수예요(자기 칸 포함, 트럭이나 끝에서 멈춤). 트럭끼리는 옆으로 붙으면 안 되고, 빈 땅은 다 이어져야 해요. 칸을 누르면 🚚 트럭, ○ 빈 땅, 빈칸 차례. 틀린 확인 ${c.miss}번.`, `Plaza ${c.i + 1}/2, ${need} trucks. A lantern's number is how many squares it lights straight up, down, left and right (counting its own, stopping at a truck or the edge). Trucks can't sit side by side, and the open ground must all connect. Tap a square: 🚚 truck, ○ open, blank. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${n},46px);gap:2px;margin:8px auto;width:max-content;background:#1e1b4b;padding:5px;border-radius:10px`;
        for (let p = 0; p < n * n; p++) {
          const x = c.g[p], fixed = !!P.clue[p], t = btn(fixed ? `${P.clue[p]}` : x === 1 ? "🚚" : x === 2 ? "○" : "", () => { cycle(p); open(); }); t.dataset.sq = p;
          t.style.cssText = `width:46px;height:46px;padding:0;border-radius:6px;font-size:${fixed ? 22 : 18}px;font-weight:900;color:${fixed ? "#422006" : "#475569"};background:${fixed ? "#fde047" : x === 1 ? "#f97316" : x === 2 ? "#cbd5e1" : "#94a3b8"};border:${fixed ? "3px solid #a16207" : "1px solid #334155"}`;
          if (fixed) t.disabled = true;
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 등 켜 보기", "✅ Light the lanterns"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 세운 트럭이 없어요.", "No trucks placed yet."); else if (z) note = L("등을 켜 보니 어딘가 불빛 칸 수가 안 맞거나 통로가 막혔다. 총무님: \"트럭 자리를 다시 봐요.\"", "With the lanterns on, some count is off or an aisle is blocked. Secretary: \"Let's look at the truck spots again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.num} 등불 둘레는 내가 맞췄어. "큰 숫자 등불은 길게 비추니까 줄에 트럭이 적고, 작은 숫자 등불 바로 옆엔 트럭이 붙어."`, `${nm(c.friend)}: I sorted out the lines around the ${z.num} lantern. "Big numbers light long lines, so few trucks there. Small numbers have trucks right beside them."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 18~21시, 관평동 공원 푸드트럭 야시장에서 트럭 자리 잡을 봉사자를 찾아요.", "Tuesdays 18:00-21:00, the Gwanpyeong park food truck market needs volunteers to place the trucks."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 야시장은 자리가 다 잡혔어요. 공원에 기름 냄새와 웃음소리가 퍼진다.", "This week's market is all set. The park fills with the smell of frying and laughter."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("자리 잡기는 18~21시예요.", "Placement runs 18:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성구 관평동 쪽 공원으로 가요.", "Head to the park in Gwanpyeong-dong, Yuseong."))); return frame(parts); }
      parts.push(el("p", null, L("상인회 총무님: \"등불마다 몇 칸을 비춰야 하는지 적어 놨어요. 트럭이 불빛을 가리니 자리를 잘 골라야 해요. 트럭끼리 붙으면 소방 통로가 막히고, 빈 땅이 끊기면 손님이 못 돌아다니고요.\"", "Market secretary: \"Each lantern says how many squares it should light. Trucks block the light, so choose spots carefully. Trucks side by side block the fire lane, and if the open ground splits, customers can't get around.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🌯 배치도 받기", "🌯 Take the layout"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌯", color: "#ea580c", t: L("야시장 트럭 자리 잡는 중", "Placing market trucks"), m: L(`광장 ${S.cur.i + 1}/2`, `Plaza ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🌯", color: "#ea580c", t: L("푸드트럭 야시장 봉사", "Food truck market volunteering"), m: L("화 18~21시, 관평 전민", "Tue 18:00-21:00, Gwanpyeong"), go: open, later: h() < 16 };
    });
    K.truckGlow = { open, start, cycle, check, reset, hint, cur, see, valid, solve, make, get state() { return S; } };
  });
})();
