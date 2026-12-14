/* campus-muralwalk.js: 🖼️ 용전 가양 벽화 골목 사진 산책길 짜기 봉사. 화요일 15~18시, 주마다 한 번.
   - 골목이 바둑판. 칸마다 사진 점수(0~9). 왼쪽 위 입구에서 오른쪽 아래 출구까지 오른쪽, 아래로만 걷는다(언덕길이 한쪽으로만 내려감).
   - 길 점수 = 지난 칸 점수 합 - 꺾을 때마다 3(꺾는 곳마다 안내 표지판을 세워야 함). 최고점(방향 포함 DP)에 닿아야 통과.
   - "점수 큰 옆 칸으로"(greedy)나 꺾는 값을 빼고 합만 큰 길로는 최고에 못 닿는 판만 낸다.
   - 판 둘(5x5, 6x6). 칸을 누르면 길 끝에 붙고, 지난 칸을 누르면 거기까지 되돌린다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 길을 맞는 데까지 되돌리고 한 칸 더 이어 준다(why muralWalk, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 muralWalk {stars, friend, first}
   API: KRPG.muralWalk = {open(), start(friend), tap(c), check(), reset(), hint(), cur(), score, best, greedy, make, state}
   저장 "kaist.muralwalk.v1"  끄기 ?muralwalk=0, 시험 ?muralwalkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]muralwalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.muralwalk.v1", ANY = /[?&]muralwalkany=1\b/.test(location.search), PLACE = "yongjeon-gayang", TURN = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 길(칸 번호 배열)의 점수. 이어지지 않으면 null
  function score(P, path, turn = TURN) {
    const n = P.n; let s = 0, dir = -1, turns = 0;
    for (let i = 0; i < path.length; i++) {
      s += P.v[path[i]];
      if (i) { const d = path[i] - path[i - 1]; const nd = d === 1 && path[i] % n ? 0 : d === n ? 1 : -1; if (nd < 0) return null; if (dir >= 0 && nd !== dir) turns++; dir = nd; }
    }
    return s - turn * turns;
  }
  function best(P, turn = TURN) {
    const n = P.n, N = n * n, D = [Array(N).fill(-1e9), Array(N).fill(-1e9)], F = [Array(N).fill(-1), Array(N).fill(-1)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const c = y * n + x;
      if (!c) { D[0][0] = D[1][0] = P.v[0]; continue; }
      for (const dir of [0, 1]) {
        const p = dir ? c - n : c - 1; if (dir ? y === 0 : x === 0) continue;
        for (const pd of [0, 1]) { const val = D[pd][p] + P.v[c] - (p && pd !== dir ? turn : 0); if (val > D[dir][c]) { D[dir][c] = val; F[dir][c] = pd; } }
      }
    }
    let c = N - 1, dir = D[0][c] >= D[1][c] ? 0 : 1; const s = D[dir][c], path = [c];
    while (c) { const pd = F[dir][c]; c = dir ? c - n : c - 1; path.push(c); dir = pd < 0 ? dir : pd; }
    return { s, path: path.reverse() };
  }
  function greedy(P) {
    const n = P.n, path = [0]; let c = 0;
    while (c !== n * n - 1) { const x = c % n, y = (c / n) | 0, r = x < n - 1 ? c + 1 : -1, d = y < n - 1 ? c + n : -1; c = r < 0 ? d : d < 0 ? r : P.v[d] > P.v[r] ? d : r; path.push(c); }
    return score(P, path);
  }
  function make(seed) {
    let s = mix("mw" + seed); const R = m => { s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; s = (s ^ (s >>> 13)) >>> 0; return s % m; };
    const one = n => {
      for (let t = 0; t < 2000; t++) {
        const P = { n, v: Array.from({ length: n * n }, () => R(10)) }; P.v[0] = P.v[n * n - 1] = 0;
        const b = best(P), plain = best(P, 0);
        if (greedy(P) >= b.s || score(P, plain.path) >= b.s) continue;
        return { ...P, best: b.s, sol: b.path };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.path = [0]; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(c) {
      const C = S.cur; c = +c; if (!C) return null; const P = C.ps[C.i], n = P.n;
      if (!(c >= 0 && c < n * n)) return null;
      const i = C.path.indexOf(c); if (i >= 0) { C.path.length = i + 1; save(); return C.path.length; }
      const e = C.path[C.path.length - 1]; if (!((c === e + 1 && c % n) || c === e + n)) return null;
      C.path.push(c); save(); return C.path.length;
    }
    function check() {
      const C = S.cur; if (!C) return null; const P = C.ps[C.i], n = P.n, sc = score(P, C.path);
      if (C.path[C.path.length - 1] !== n * n - 1 || sc < P.best) { C.miss++; save(); return { open: C.path[C.path.length - 1] !== n * n - 1, s: sc, best: P.best, miss: C.miss }; }
      const st = C.miss <= 1 ? 1 : 0, res = { done: true, miss: C.miss, star: st };
      C.stars += st; C.i++; C.miss = 0;
      if (C.i < 2) { fresh(C); save(); return res; }
      const stars = C.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: C.friend }; save();
      if (C.friend) K.bonds?.add?.(C.friend, stars === 2 ? 3 : 2, "muralWalk");
      K.rpg?.addXP?.(25 + stars * 12, L("벽화 골목 봉사", "Mural alley volunteering"));
      K.emit("muralWalk", { stars, friend: C.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const C = S.cur; if (!C) return false; fresh(C); save(); return true; }
    function hint() {
      const C = S.cur; if (!C || !C.friend || C.hinted === C.i) return null; const P = C.ps[C.i];
      let k = 0; while (k < C.path.length && C.path[k] === P.sol[k]) k++;
      if (k >= P.sol.length) return null;
      C.path = P.sol.slice(0, k + 1); C.hinted = C.i; save(); return { at: k + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "muralwalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖼️ 벽화 골목 사진 산책길", "🖼️ Mural alley photo walk")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`안내 지도가 완성됐어요. 통장님이 "주말에 사진 찍으러 오는 사람 늘겠네" 한다. 별 ${z.end.stars}개, 봉사 2시간.`, `The guide map is done. The neighborhood head says, "More people will come take photos this weekend." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 골목 길은 다 짰어요. 다음 골목.", "This alley's route is set. Next alley.");
    const why = z => z.open ? L("아직 출구까지 안 갔어요.", "The route doesn't reach the exit yet.") : L(`길 점수 ${z.s}점이에요. ${z.best}점까지 갈 수 있어요.`, `This route scores ${z.s}. ${z.best} is possible.`);
    function open() {
      const parts = [], C = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (C) {
        const P = C.ps[C.i], n = P.n, on = new Set(C.path), last = C.path[C.path.length - 1], sc = score(P, C.path);
        parts.push(el("p", "letter", L(`골목 ${C.i + 1}/2. 입구(왼쪽 위)에서 출구(오른쪽 아래)까지 오른쪽, 아래로만. 숫자는 벽화 사진 점수, 꺾을 때마다 표지판 값 ${TURN}점을 빼요. 지금 ${sc}점, 최고 ${P.best}점. 틀린 점검 ${C.miss}번.`, `Alley ${C.i + 1}/2. From the entrance (top left) to the exit (bottom right), only right or down. Numbers are mural photo scores, and each turn costs ${TURN} for a sign. Now ${sc}, best ${P.best}. Wrong checks: ${C.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:3px;max-width:${n * 50}px;margin:6px auto`;
        for (let c = 0; c < n * n; c++) {
          const b = el("button", null, c === 0 ? "🚪" : c === n * n - 1 ? "🏁" : String(P.v[c])); b.type = "button"; b.dataset.cell = c;
          const hue = 40 + P.v[c] * 9;
          b.style.cssText = `aspect-ratio:1;padding:0;font-size:16px;font-weight:700;border-radius:6px;border:2px solid ${c === last ? "#facc15" : on.has(c) ? "#f472b6" : "#334155"};background:${on.has(c) ? "#9d174d" : `hsl(${hue},45%,${20 + P.v[c] * 3}%)`};color:#fff`;
          b.onclick = () => { tap(c); open(); };
          g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 입구로", "🔄 Back to entrance"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (C.friend && C.hinted !== C.i) { const hb = btn(L(`🙋 ${nm(C.friend)}에게 부탁`, `🙋 Ask ${nm(C.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(C.friend), "이", "가")} 길을 ${z.at}번째 칸까지 고쳐 놨어요. "좋은 벽화 하나 보려고 두 번 꺾으면 손해일 때도 있어."`, `${nm(C.friend)} fixes the route up to step ${z.at}. "Turning twice for one good mural can be a loss."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 용전 가양 주민센터에서 벽화 골목 사진 산책 지도를 만들 봉사자를 찾아요.", "Tuesdays 15:00-18:00, the Yongjeon-Gayang community center needs volunteers to make a mural alley photo walk map."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 지도는 다 만들었어요. 골목 고양이가 벽화 앞에서 포즈를 잡는다.", "This week's map is done. An alley cat poses in front of a mural."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("벽화 길 짜기는 15~18시예요.", "Route planning runs 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 동네로 가요.", "Head to Yongjeon-Gayang."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"골목이 언덕이라 내려가는 쪽으로만 걸어. 사진 잘 나오는 벽화를 많이 지나되, 꺾는 데마다 표지판을 세워야 하니까 괜히 꺾지는 말고.\"", "Neighborhood head: \"The alleys slope, so people only walk downhill. Pass as many photogenic murals as you can, but every turn needs a sign, so don't turn for nothing.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🖼️ 골목 지도 받기", "🖼️ Take the alley map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛤️", color: "#f472b6", t: L("벽화 골목 길 짜는 중", "Planning the mural walk"), m: L(`골목 ${S.cur.i + 1}/2`, `Alley ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🛤️", color: "#f472b6", t: L("벽화 골목 산책길 봉사", "Mural walk volunteering"), m: L("화 15~18시, 용전 가양", "Tue 15:00-18:00, Yongjeon-Gayang"), go: open, later: h() < 13 };
    });
    K.muralWalk = { open, start, tap, check, reset, hint, cur, score, best, greedy, make, get state() { return S; } };
  });
})();
