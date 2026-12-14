/* campus-alleylamp.js: 🏮 월평 갈마 골목 정원등 달기 봉사. 목요일 18~21시, 주마다 한 번.
   - 골목 지도(칸). 검은 칸은 담장, 담장 숫자는 바로 옆(위아래 양옆)에 달 등 수. 등은 가로세로로 담장 전까지 비춘다.
   - 모든 길 칸이 밝고, 두 등이 서로 비추지 않고(눈부심), 숫자 담장이 맞으면 끝. 답은 하나뿐인 판만 낸다.
   - 판 둘(6x6, 7x7). 점검에서 한 번까지 틀리면 판마다 별 하나. 처음부터 있음.
   - 친구(우정 1단계)와 오면 판마다 한 번 잘못 단 등 하나를 떼거나 맞는 등 하나를 달아 준다(why alleyLamp, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 alleyLamp {stars, friend, first}
   API: KRPG.alleyLamp = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), verdict, count, make, state}
   저장 "kaist.alleylamp.v1"  끄기 ?alleylamp=0, 시험 ?alleylampany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]alleylamp=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.alleylamp.v1", ANY = /[?&]alleylampany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 칸 값: -2 길, -1 담장, 0~4 숫자 담장
  const adj = (i, n) => { const x = i % n, y = (i / n) | 0, o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };
  function rays(g, n) {
    const see = g.map(() => []);
    for (let i = 0; i < n * n; i++) {
      if (g[i] !== -2) continue; see[i].push(i);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let x = i % n + dx, y = ((i / n) | 0) + dy; while (x >= 0 && y >= 0 && x < n && y < n && g[y * n + x] === -2) { see[i].push(y * n + x); x += dx; y += dy; } }
    }
    return see;
  }
  function verdict(g, n, lamps) {
    const see = rays(g, n), on = new Set(lamps);
    for (const l of on) for (const j of see[l]) if (j !== l && on.has(j)) return { clash: [l, j] };
    for (let i = 0; i < n * n; i++) if (g[i] >= 0) { const c = adj(i, n).filter(j => on.has(j)).length; if (c !== g[i]) return { num: i, c }; }
    for (let i = 0; i < n * n; i++) if (g[i] === -2 && !see[i].some(j => on.has(j))) return { dark: i };
    return { ok: true };
  }
  // 답 세기(둘에서 멈춤)
  function count(g, n, lim = 2) {
    const see = rays(g, n), E = []; for (let i = 0; i < n * n; i++) if (g[i] === -2) E.push(i);
    const st = new Int8Array(n * n).fill(-1), lit = new Int16Array(n * n), nums = []; let sols = 0, found = null;
    for (let i = 0; i < n * n; i++) if (g[i] >= 0) nums.push(i);
    const numAdj = nums.map(i => adj(i, n).filter(j => g[j] === -2)), cellNums = g.map(() => []);
    nums.forEach((w, k) => numAdj[k].forEach(j => cellNums[j].push(k)));
    const numOk = k => { let on = 0, und = 0; for (const j of numAdj[k]) { if (st[j] === 1) on++; else if (st[j] === -1) und++; } const need = g[nums[k]]; return on <= need && on + und >= need; };
    const darkOk = i => { if (lit[i]) return true; for (const j of see[i]) if (st[j] === -1 && !lit[j]) return true; return false; };
    const rec = p => {
      if (sols >= lim) return;
      if (p === E.length) { for (const i of E) if (!lit[i]) return; sols++; if (!found) found = E.filter(i => st[i] === 1); return; }
      const i = E[p];
      for (const v of (lit[i] ? [0] : [1, 0])) {
        st[i] = v; if (v === 1) for (const j of see[i]) lit[j]++;
        let ok = cellNums[i].every(numOk);
        if (ok) for (const j of see[i]) if (st[j] === 0 && !darkOk(j)) { ok = false; break; }
        if (ok) rec(p + 1);
        if (v === 1) for (const j of see[i]) lit[j]--; st[i] = -1;
      }
    };
    rec(0); return { sols, found };
  }
  function make(seed) {
    let v = mix("al" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const out = [];
    for (const n of [6, 7]) {
      for (let t = 0; t < 300; t++) {
        const g = [...Array(n * n)].map(() => R(100) < 22 ? -1 : -2), see = rays(g, n), lamps = new Set(), lit = new Set();
        for (const i of shuf(g.map((_, i) => i).filter(i => g[i] === -2))) if (!lit.has(i)) { lamps.add(i); see[i].forEach(j => lit.add(j)); }
        if (lamps.size < n) continue;
        const walls = g.map((_, i) => i).filter(i => g[i] === -1), q = g.slice();
        if (walls.length < 5) continue;
        for (const w of walls) q[w] = adj(w, n).filter(j => lamps.has(j)).length;
        if (count(q, n).sols !== 1) continue;
        for (const w of shuf(walls.slice())) { const x = q[w]; q[w] = -1; if (count(q, n).sols !== 1) q[w] = x; }
        out.push({ n, g: q, sol: [...lamps].sort((a, b) => a - b) }); break;
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.on = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (P.g[i] !== -2) return null;
      c.on = c.on.includes(i) ? c.on.filter(x => x !== i) : [...c.on, i]; save(); return c.on.slice();
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.g, P.n, c.on);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "alleyLamp");
      K.rpg?.addXP?.(25 + stars * 12, L("골목 정원등 봉사", "Alley lamp volunteering"));
      K.emit("alleyLamp", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const wrong = c.on.find(x => !P.sol.includes(x));
      if (wrong != null) { c.hinted = c.i; c.on = c.on.filter(x => x !== wrong); save(); return { off: wrong }; }
      const add = P.sol.find(x => !c.on.includes(x)); if (add == null) return null;
      c.hinted = c.i; c.on = [...c.on, add]; save(); return { on: add };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "alleylamp"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏮 갈마 골목 정원등 달기", "🏮 Galma alley lamps")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`골목이 다 밝아졌어요. 담장 너머 할머니가 창문을 열고 고맙다고 손을 흔든다. 별 ${z.end.stars}개, 봉사 2시간.`, `The whole alley is lit. A grandmother opens her window and waves thanks. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 골목은 다 밝아요. 다음 골목.", "This alley is lit. Next alley.");
    const why = (v, n) => v.clash ? L("두 등이 서로 마주 비춰서 눈부셔요.", "Two lamps shine straight at each other.") : v.num != null ? L(`숫자 담장(${(v.num % n) + 1}열 ${((v.num / n) | 0) + 1}줄) 옆 등 수가 안 맞아요.`, `The numbered wall at column ${(v.num % n) + 1}, row ${((v.num / n) | 0) + 1} has the wrong lamp count.`) : L("아직 어두운 길이 있어요.", "Part of the alley is still dark.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], see = rays(P.g, P.n), on = new Set(c.on), lit = new Set(), clash = new Set();
        for (const l of on) for (const j of see[l]) { lit.add(j); if (j !== l && on.has(j)) { clash.add(l); clash.add(j); } }
        parts.push(el("p", "letter", L(`골목 ${c.i + 1}/2. 길 칸을 눌러 등을 달고 떼요. 등은 담장 전까지 가로세로로 비춰요. 숫자 담장은 바로 옆 등 수. 두 등이 서로 비추면 안 돼요. 틀린 점검 ${c.miss}번.`, `Alley ${c.i + 1}/2. Tap a path cell to hang or remove a lamp. Lamps shine along rows and columns until a wall. A numbered wall shows how many lamps touch it. No two lamps may shine on each other. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:2px;max-width:300px;margin:6px auto;padding:4px;background:#0f172a;border-radius:8px`;
        P.g.forEach((x, i) => {
          if (x !== -2) { const w = el("div", null, x >= 0 ? String(x) : ""); w.style.cssText = "aspect-ratio:1;background:#020617;border:1px solid #7c2d12;border-radius:3px;display:flex;align-items:center;justify-content:center;color:#f8fafc;font-weight:700"; box.append(w); return; }
          const b = btn(on.has(i) ? "🏮" : "", () => { tap(i); open(); }); b.dataset.cell = i;
          b.style.cssText += `;aspect-ratio:1;padding:0;min-width:0;border-radius:3px;font-size:18px;background:${clash.has(i) ? "#b91c1c" : lit.has(i) ? "#fde68a" : "#64748b"}`; box.append(b);
        });
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z, P.n); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 등 다 떼기", "🔄 Remove all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.off != null ? L(`${jo(nm(c.friend), "이", "가")} 등 하나를 뗐어요. "여긴 아니야. 숫자 담장부터 보자."`, `${nm(c.friend)} takes one lamp down. "Not here. Start from the numbered walls."`) : L(`${jo(nm(c.friend), "이", "가")} 등 하나를 달았어요. "숫자 담장 옆 자리가 꽉 차 있으면 거긴 다 달아야 해."`, `${nm(c.friend)} hangs a lamp. "If a numbered wall has exactly that many open spots, fill them all."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 18~21시, 갈마동 골목에 태양광 정원등을 달 봉사자를 찾아요.", "Thursdays 18:00-21:00, Galma-dong needs volunteers to hang solar lamps in its alleys."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 골목은 다 밝혔어요. 담장 위 등들이 노랗게 깜빡인다.", "This week's alleys are lit. The lamps glow yellow along the walls."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("등 달기는 해 질 무렵 18~21시예요.", "Lamp hanging is at dusk, 18:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평 갈마 동네로 가요.", "Head to Wolpyeong-Galma."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"골목이 어두우면 밤길이 무섭잖아. 등은 넉넉지 않고, 두 개가 마주 비추면 창문으로 빛이 들어간다고 민원이 와. 담장에 적힌 숫자는 그 집 주인이 허락한 개수야.\"", "Neighborhood head: \"Dark alleys make the walk home scary. We don't have many lamps, and two facing each other shine into windows and get complaints. The number on a wall is how many the owner agreed to.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏮 골목 지도 받기", "🏮 Take the alley map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌠", color: "#fde68a", t: L("골목 등 다는 중", "Hanging alley lamps"), m: L(`골목 ${S.cur.i + 1}/2`, `Alley ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🌠", color: "#fde68a", t: L("갈마 골목 정원등 봉사", "Galma alley lamps"), m: L("목 18~21시, 월평 갈마", "Thu 18:00-21:00, Wolpyeong-Galma"), go: open, later: h() < 16 };
    });
    K.alleyLamp = { open, start, tap, check, reset, hint, cur, verdict, count, make, get state() { return S; } };
  });
})();
