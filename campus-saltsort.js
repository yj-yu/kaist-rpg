/* campus-saltsort.js: 🛁 유성 온천 거리 입욕 소금 공방 색 소금 병 정리. 토요일 13~17시, 유성 도심 동네에서 주마다 한 번.
   - 병마다 색 소금이 네 층까지 쌓여 있다. 맨 위 층을 다른 병에 부을 수 있다: 받는 병이 비었거나 맨 위 색이 같을 때만, 들어갈 만큼 같은 색 층이 함께 넘어간다.
   - 병마다 한 색만 가득(또는 빈 병)이 되면 끝. 판 둘(색 셋, 넷, 빈 병 둘). 가장 적은 붓기(BFS)보다 2번 안이면 판마다 별 하나(최대 둘).
   - 판은 가장 짧은 길이 판 k마다 7+2k번 이상인 것만 낸다. 한 번 무르기와 처음부터 있음.
   - 친구(우정 1단계)와 오면 판마다 한 번 다음 붓기를 대신 해 준다(why saltSort, 우정 +2, 별 둘 +3). 수고비 13000 + 별마다 2500.
   이벤트 saltSort {stars, friend, first, pay}
   API: KRPG.saltSort = {open(), start(friend), pour(i, j), undo(), reset(), hint(), cur(), can, apply, solve, make, state}
   저장 "kaist.saltsort.v1"  끄기 ?saltsort=0, 시험 ?saltsortany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]saltsort=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.saltsort.v1", ANY = /[?&]saltsortany=1\b/.test(location.search), PLACE = "yuseong-center", CAP = 4;
  const COL = ["#f472b6", "#60a5fa", "#facc15", "#4ade80"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 병은 아래에서 위로 쌓인 색 번호 배열
  const top = t => t[t.length - 1];
  const can = (B, i, j) => i !== j && B[i] && B[j] && B[i].length > 0 && B[j].length < CAP && (!B[j].length || top(B[j]) === top(B[i])) && !(B[i].length === CAP && B[i].every(x => x === B[i][0]));
  function apply(B, i, j) {
    if (!can(B, i, j)) return null;
    const N = B.map(t => t.slice()), c = top(N[i]);
    while (N[i].length && top(N[i]) === c && N[j].length < CAP) N[j].push(N[i].pop());
    return N;
  }
  const done = B => B.every(t => !t.length || (t.length === CAP && t.every(x => x === t[0])));
  const key = B => B.map(t => t.join("")).sort().join("|");
  // 가장 적은 붓기 길([i, j] 목록). 못 풀면 null
  function solve(B0) {
    if (done(B0)) return [];
    const prev = new Map([[key(B0), null]]), q = [B0];
    for (let h = 0; h < q.length && q.length < 200000; h++) {
      const B = q[h], kb = key(B);
      for (let i = 0; i < B.length; i++) for (let j = 0; j < B.length; j++) {
        const N = apply(B, i, j); if (!N) continue; const kn = key(N); if (prev.has(kn)) continue;
        prev.set(kn, [kb, i, j, B]);
        if (done(N)) {
          // 뒤에서부터 실제 병 번호로 길을 되살린다(병 순서는 바뀌지 않는다)
          const path = []; let k = kn; while (prev.get(k)) { const [pk, a, b] = prev.get(k); path.unshift([a, b]); k = pk; }
          return path;
        }
        q.push(N);
      }
    }
    return null;
  }
  function make(seed) {
    let v = mix("ss" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      const nc = 3 + k;
      for (let t = 0; t < 200; t++) {
        const all = []; for (let c = 0; c < nc; c++) for (let j = 0; j < CAP; j++) all.push(c);
        for (let i = all.length - 1; i > 0; i--) { const j = R(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
        const B = []; for (let c = 0; c < nc; c++) B.push(all.slice(c * CAP, c * CAP + CAP)); B.push([], []);
        if (B.some(tb => tb.length && tb.every(x => x === tb[0]))) continue;
        const p = solve(B); if (!p || p.length < 7 + 2 * k) continue;
        out.push({ B, best: p.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.B = c.ps[c.i].B.map(t => t.slice()); c.moves = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pour(i, j) {
      const c = S.cur; if (!c) return null; const N = apply(c.B, +i, +j); if (!N) return null;
      c.hist.push(c.B); if (c.hist.length > 60) c.hist.shift(); c.B = N; c.moves++; save();
      if (!done(N)) return { moves: c.moves };
      const best = c.ps[c.i].best, st = c.moves <= best + 2 ? 1 : 0, res = { done: true, moves: c.moves, best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 13000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("입욕 소금 공방", "Bath salt workshop"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "saltSort");
      K.rpg?.addXP?.(20 + stars * 12, L("색 소금 정리", "Salt sorting"));
      K.emit("saltSort", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; c.B = c.hist.pop(); c.moves = Math.max(0, c.moves - 1); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.B); if (!p || !p.length) return null;
      c.hinted = c.i; return { m: p[0], z: pour(p[0][0], p[0][1]) };
    }

    let dialog = null, note = null, mate = null, sel = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "saltsort"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛁 입욕 소금 공방", "🛁 Bath salt workshop")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`다 정리했어요. ${z.moves}번(가장 적게 ${z.best}). 사장님이 라벤더 소금 한 봉을 챙겨 준다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `All sorted. ${z.moves} pours (fewest ${z.best}). The owner tucks in a bag of lavender salt. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`다 정리했어요. ${z.moves}번(가장 적게 ${z.best}). 다음 선반.`, `All sorted. ${z.moves} pours (fewest ${z.best}). Next shelf.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`선반 ${c.i + 1}/2. 병을 누르고 부을 병을 누르세요. 빈 병이나 맨 위 색이 같은 병에만 부을 수 있어요. 병마다 한 색이 되면 끝. 부은 횟수 ${c.moves}.`, `Shelf ${c.i + 1}/2. Tap a jar, then the jar to pour into. Only onto an empty jar or the same top color. Done when each jar holds one color. Pours: ${c.moves}.`)));
        const row = el("div"); row.style.cssText = "display:flex;gap:8px;justify-content:center;align-items:flex-end;margin:10px 0";
        c.B.forEach((t, i) => {
          const j = el("button"); j.type = "button"; j.dataset.jar = i;
          j.style.cssText = `width:46px;height:${CAP * 30 + 12}px;padding:4px 3px;display:flex;flex-direction:column-reverse;gap:2px;border:2px solid ${sel === i ? "#fde047" : "#cbd5e1"};border-top:none;border-radius:0 0 12px 12px;background:#1e293b;transform:${sel === i ? "translateY(-8px)" : "none"}`;
          t.forEach(x => { const s = el("div"); s.style.cssText = `height:28px;border-radius:4px;background:${COL[x]}`; j.append(s); });
          j.onclick = () => { if (sel == null) sel = t.length ? i : null; else if (sel === i) sel = null; else { const z = pour(sel, i); sel = null; if (z?.done) note = doneMsg(z); } open(); };
          row.append(j);
        });
        parts.push(row);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); sel = null; open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); sel = null; open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); sel = null; if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${z.m[0] + 1}번 병을 ${z.m[1] + 1}번 병에 부었어요. "빈 병은 아껴 써."`, `${nm(c.friend)} pours jar ${z.m[0] + 1} into jar ${z.m[1] + 1}. "Save the empty jars."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 13~17시, 유성 온천 거리 입욕 소금 공방에서 진열 병 정리를 도울 사람을 찾아요.", "Saturdays 13:00-17:00, the bath salt workshop on Yuseong's spa street needs help sorting display jars."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 병 정리는 끝났어요. 진열장이 무지개처럼 반짝인다.", "This week's jars are sorted. The shelf glows like a rainbow."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("공방 일은 13~17시예요.", "Workshop hours are 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 도심 동네로 가야 해요. 지하철 유성온천역에서 가까워요.", "Head to downtown Yuseong. It's near Yuseong Spa station."))); return frame(parts); }
      parts.push(el("p", null, L(`공방 사장님: "체험 온 아이들이 소금을 다 섞어 놨어. 병마다 한 색씩 다시 담아 줘. 빈 병은 둘뿐이니까 아무 데나 붓지 말고."`, `Workshop owner: "The kids from the class mixed all the salts. Put one color back in each jar. There are only two empty jars, so don't pour just anywhere."`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛁 앞치마 입기", "🛁 Put on an apron"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛁", color: "#f9a8d4", t: L("색 소금 병 정리 중", "Sorting salt jars"), m: L(`선반 ${S.cur.i + 1}/2`, `Shelf ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🛁", color: "#f9a8d4", t: L("입욕 소금 공방", "Bath salt workshop"), m: L("토 13~17시, 유성 도심", "Sat 13:00-17:00, downtown Yuseong"), go: open, later: h() < 11 };
    });
    K.saltSort = { open, start, pour, undo, reset, hint, cur, can, apply, solve, make, get state() { return S; } };
  });
})();
