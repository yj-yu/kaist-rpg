/* campus-gardenhose.js: 🚿 관평 전민 마을 텃밭 호스 잇기 봉사. 월요일 15~18시, 주마다 한 번, 관평 전민 300m 안.
   - 칸 지도에 수도(🚰)와 텃밭(🥬)이 있고, 바위와 창고 칸은 못 지난다. 호스 칸을 깔아 수도와 텃밭을 모두 한 줄기로 잇는다.
   - 호스 칸 수가 가장 적은 연결(격자 슈타이너 나무, 드레퓌스-바그너)에 닿아야 통과.
   - "이미 깐 호스에서 가장 가까운 텃밭부터 잇기"(greedy)로는 칸이 남는 판만 낸다. 가운데서 갈라지는 자리를 찾아야 한다.
   - 판 둘(7x7 텃밭 셋, 8x8 텃밭 넷). 칸을 누르면 호스를 깔거나 걷는다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 군더더기 호스 하나를 걷거나 맞는 호스 하나를 깔아 준다(why gardenHose, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 gardenHose {stars, friend, first}
   API: KRPG.gardenHose = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), steiner, greedy, linked, make, state}
   저장 "kaist.gardenhose.v1"  끄기 ?gardenhose=0, 시험 ?gardenhoseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gardenhose=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.gardenhose.v1", ANY = /[?&]gardenhoseany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, v) => { const x = v % n, y = (v / n) | 0, o = []; if (x > 0) o.push(v - 1); if (x < n - 1) o.push(v + 1); if (y > 0) o.push(v - n); if (y < n - 1) o.push(v + n); return o; };

  // 판: n, rock(Set 칸), ts(수도 먼저, 텃밭). 호스 칸 수가 가장 적은 연결 {k, cells}
  function steiner(n, rock, ts) {
    const N = n * n, T = ts.length, F = 1 << T, INF = 1e9, isT = new Set(ts), w = v => isT.has(v) ? 0 : 1;
    const dp = Array.from({ length: F }, () => new Array(N).fill(INF)), bk = Array.from({ length: F }, () => new Array(N).fill(null));
    ts.forEach((t, i) => { dp[1 << i][t] = 0; bk[1 << i][t] = ["b"]; });
    for (let S = 1; S < F; S++) {
      for (let v = 0; v < N; v++) {
        if (rock.has(v)) continue;
        for (let A = (S - 1) & S; A > 0; A = (A - 1) & S) {
          if (A < (S ^ A)) continue; const c = dp[A][v] + dp[S ^ A][v] - w(v);
          if (c < dp[S][v]) { dp[S][v] = c; bk[S][v] = ["m", A]; }
        }
      }
      // 같은 S 안에서 퍼뜨리기(가중치 0/1 이라 단순 반복 완화)
      const q = []; for (let v = 0; v < N; v++) if (dp[S][v] < INF) q.push(v);
      while (q.length) {
        q.sort((a, b) => dp[S][b] - dp[S][a]); const v = q.pop();
        for (const u of nbr(n, v)) { if (rock.has(u)) continue; const c = dp[S][v] + w(u); if (c < dp[S][u]) { dp[S][u] = c; bk[S][u] = ["e", v]; q.push(u); } }
      }
    }
    const full = F - 1, root = ts[0]; if (dp[full][root] >= INF) return null;
    const cells = new Set(), go = (S, v) => { const b = bk[S][v]; if (!isT.has(v)) cells.add(v); if (b[0] === "m") { go(b[1], v); go(S ^ b[1], v); } else if (b[0] === "e") go(S, b[1]); };
    go(full, root);
    return { k: dp[full][root], cells: [...cells].sort((a, b) => a - b) };
  }
  // 이미 깐 호스에서 가장 가까운 텃밭부터 잇기: 깐 칸 수(못 이으면 Infinity)
  function greedy(n, rock, ts) {
    const tree = new Set([ts[0]]), left = ts.slice(1), isT = new Set(ts); let k = 0;
    while (left.length) {
      const prev = new Map(), dist = new Map(); let dq = [];
      tree.forEach(v => { dist.set(v, 0); dq.push(v); });
      while (dq.length) { const nx = []; for (const v of dq) for (const u of nbr(n, v)) { if (rock.has(u) || dist.has(u)) continue; dist.set(u, dist.get(v) + 1); prev.set(u, v); nx.push(u); } dq = nx; }
      let bi = -1; left.forEach((t, i) => { if (dist.has(t) && (bi < 0 || dist.get(t) < dist.get(left[bi]))) bi = i; });
      if (bi < 0) return Infinity;
      let v = left[bi]; left.splice(bi, 1);
      while (!tree.has(v)) { tree.add(v); if (!isT.has(v)) k++; v = prev.get(v); }
    }
    return k;
  }
  // 호스와 수도, 텃밭이 모두 한 줄기인가
  function linked(n, rock, ts, hose) {
    const on = new Set([...ts, ...hose]), seen = new Set([ts[0]]), q = [ts[0]];
    while (q.length) { const v = q.pop(); for (const u of nbr(n, v)) if (on.has(u) && !seen.has(u)) { seen.add(u); q.push(u); } }
    return ts.every(t => seen.has(t));
  }
  function make(seed) {
    let v = mix("gh" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, plots, rocks) => {
      for (let t = 0; t < 400; t++) {
        const rock = new Set(); while (rock.size < rocks) rock.add(R(n * n));
        const ts = []; while (ts.length < plots + 1) { const c = R(n * n); if (!rock.has(c) && !ts.includes(c) && ts.every(o => Math.abs(o % n - c % n) + Math.abs(((o / n) | 0) - ((c / n) | 0)) >= 3)) ts.push(c); }
        const s = steiner(n, rock, ts); if (!s || s.k < 6) continue;
        const g = greedy(n, rock, ts); if (!(g > s.k)) continue;
        return { n, rock: [...rock].sort((a, b) => a - b), ts, best: s.k, sol: s.cells, greedy: g };
      }
      return null;
    };
    const p = one(7, 3, 7), q = one(8, 4, 10);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.hose = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i];
      if (!(x >= 0 && x < P.n * P.n) || P.rock.includes(x) || P.ts.includes(x)) return null;
      const k = c.hose.indexOf(x); if (k >= 0) { c.hose.splice(k, 1); save(); return "off"; }
      c.hose.push(x); save(); return "on";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], ok = linked(P.n, new Set(P.rock), P.ts, c.hose), k = c.hose.length;
      if (!ok || k > P.best) { c.miss++; save(); return { ok, k, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "gardenHose");
      K.rpg?.addXP?.(25 + stars * 12, L("마을 텃밭 호스 봉사", "Community garden hose volunteering"));
      K.emit("gardenHose", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const extra = c.hose.find(x => !P.sol.includes(x));
      if (extra != null) { c.hose.splice(c.hose.indexOf(extra), 1); c.hinted = c.i; save(); return { off: extra }; }
      const add = P.sol.find(x => !c.hose.includes(x)); if (add == null) return null;
      c.hose.push(add); c.hinted = c.i; save(); return { on: add };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gardenhose"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚿 텃밭 호스 잇기", "🚿 Garden hose layout")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`물이 콸콸 텃밭마다 들어가요. 텃밭 반장님이 "호스 남은 걸로 내년에 하나 더 깔겠네" 하신다. 별 ${z.end.stars}개, 봉사 2시간.`, `Water gushes into every plot. The garden captain says, "With the hose we saved, we can lay another line next year." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 텃밭은 다 이었어요. 다음 구역.", "This plot group is connected. Next section.");
    const why = z => !z.ok ? L("아직 물이 안 닿는 곳이 있어요. 호스가 끊겼어요.", "Water doesn't reach everywhere yet. The hose is broken somewhere.") : L(`다 이었지만 호스가 ${z.k}칸이에요. ${z.best}칸으로도 돼요.`, `Everything is connected, but with ${z.k} hose cells. ${z.best} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`구역 ${c.i + 1}/2. 칸을 누르면 호스를 깔거나 걷어요. 수도(🚰)에서 모든 텃밭(🥬)까지 물이 닿게, 바위(🪨)는 피해서. 지금 호스 ${c.hose.length}칸, 최소 ${P.best}칸. 틀린 점검 ${c.miss}번.`, `Section ${c.i + 1}/2. Tap a cell to lay or lift hose. Get water from the tap (🚰) to every plot (🥬), around the rocks (🪨). Hose now: ${c.hose.length}, minimum ${P.best}. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:3px;max-width:${P.n * 42}px;margin:6px auto;background:#3f6212;padding:6px;border-radius:10px`;
        for (let x = 0; x < P.n * P.n; x++) {
          const ti = P.ts.indexOf(x), rk = P.rock.includes(x), on = c.hose.includes(x);
          const k = el("button", null, ti === 0 ? "🚰" : ti > 0 ? "🥬" : rk ? "🪨" : ""); k.type = "button"; k.dataset.cell = x;
          k.style.cssText = `aspect-ratio:1;padding:0;font-size:18px;border-radius:6px;border:1px solid #1a2e05;background:${on ? "#38bdf8" : ti >= 0 ? "#bef264" : rk ? "#57534e" : "#65a30d"}`;
          k.onclick = () => { tap(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 물 틀기", "✅ Turn on water"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 걷기", "🔄 Lift all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 호스 한 칸을 ${z.on != null ? "깔았어요" : "걷었어요"}. "꼭 텃밭에서 텃밭으로 곧장 갈 필요 없어. 가운데서 갈라지게 해 봐."`, `${nm(c.friend)} ${z.on != null ? "lays" : "lifts"} one hose cell. "It doesn't have to run plot to plot. Try branching in the middle."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 15~18시, 관평 전민 마을 텃밭에서 호스를 깔아 줄 봉사자를 찾아요.", "Mondays 15:00-18:00, the Gwanpyeong-Jeonmin community garden needs volunteers to lay hoses."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 호스는 다 깔았어요. 상추가 반짝인다.", "This week's hoses are laid. The lettuce glistens."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("텃밭 호스 봉사는 15~18시예요.", "Garden hose volunteering is 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가요.", "Head to Gwanpyeong-Jeonmin."))); return frame(parts); }
      parts.push(el("p", null, L("텃밭 반장님: \"호스가 귀해. 수도에서 텃밭마다 다 닿게 하되 제일 적게 써 줘. 가까운 텃밭부터 하나씩 이어 가면 꼭 몇 칸이 남더라.\"", "Garden captain: \"Hose is precious. Reach every plot from the tap, but use as little as you can. Linking the nearest plot one by one always wastes a few cells.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚿 호스 받기", "🚿 Take the hose"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚿", color: "#38bdf8", t: L("텃밭 호스 까는 중", "Laying garden hose"), m: L(`구역 ${S.cur.i + 1}/2`, `Section ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🚿", color: "#38bdf8", t: L("마을 텃밭 호스 봉사", "Community garden hose volunteering"), m: L("월 15~18시, 관평 전민", "Mon 15:00-18:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 13 };
    });
    K.gardenHose = { open, start, tap, check, reset, hint, cur, steiner, greedy, linked, make, get state() { return S; } };
  });
})();
