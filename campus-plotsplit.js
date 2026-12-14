/* campus-plotsplit.js: 🫛 둔산 탄방 주민 텃밭 나누기 봉사. 화요일 14~17시, 주마다 한 번, 둔산 탄방 300m 안.
   - 칸으로 된 텃밭에 집집마다 팻말(숫자)이 꽂혀 있다. 텃밭 전체를 직사각형 밭으로 나누되, 밭마다 팻말 하나, 밭 넓이 = 팻말 숫자(시카쿠).
   - 판 둘(5x5, 6x6). 답이 하나뿐인 판만 낸다.
   - 칸 하나를 누르고 다른 칸을 누르면 두 칸을 모서리로 하는 밭이 생긴다(팻말이 꼭 하나 들어가야). 겹치던 밭은 지워진다.
     같은 칸을 두 번 누르면 그 칸이 든 밭을 지운다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 밭 하나를 그어 준다(why plotSplit, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 plotSplit {stars, friend, first}
   API: KRPG.plotSplit = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), count, verdict, make, state}
   저장 "kaist.plotsplit.v1"  끄기 ?plotsplit=0, 시험 ?plotsplitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plotsplit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.plotsplit.v1", ANY = /[?&]plotsplitany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const PAL = ["#fca5a5", "#fdba74", "#fde047", "#bef264", "#86efac", "#5eead4", "#7dd3fc", "#a5b4fc", "#d8b4fe", "#f9a8d4", "#fecaca", "#fed7aa", "#d9f99d", "#99f6e4"];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {n, clues: [{i 칸, v 넓이}]}. 밭 r = [r0, c0, r1, c1]
  const inR = (r, i, n) => { const y = (i / n) | 0, x = i % n; return y >= r[0] && y <= r[2] && x >= r[1] && x <= r[3]; };
  const area = r => (r[2] - r[0] + 1) * (r[3] - r[1] + 1);
  const cells = (r, n) => { const o = []; for (let y = r[0]; y <= r[2]; y++) for (let x = r[1]; x <= r[3]; x++) o.push(y * n + x); return o; };
  // 팻말마다 놓일 수 있는 밭(다른 팻말 안 품는) 목록
  function cands(P) {
    const n = P.n;
    return P.clues.map((q, k) => {
      const out = [], y = (q.i / n) | 0, x = q.i % n;
      for (let hh = 1; hh <= q.v; hh++) { if (q.v % hh) continue; const ww = q.v / hh; if (hh > n || ww > n) continue;
        for (let r0 = y - hh + 1; r0 <= y; r0++) for (let c0 = x - ww + 1; c0 <= x; c0++) {
          if (r0 < 0 || c0 < 0 || r0 + hh > n || c0 + ww > n) continue; const r = [r0, c0, r0 + hh - 1, c0 + ww - 1];
          if (P.clues.some((o, j) => j !== k && inR(r, o.i, n))) continue; out.push(r);
        } }
      return out;
    });
  }
  function count(P, cap = 2) {
    const n = P.n, C = cands(P), used = new Uint8Array(n * n), pick = Array(P.clues.length).fill(null); let found = 0, sol = null;
    const ord = [...C.keys()].sort((a, b) => C[a].length - C[b].length);
    const go = t => {
      if (found >= cap) return;
      if (t === ord.length) { if (used.every(Boolean)) { found++; if (!sol) sol = pick.slice(); } return; }
      const k = ord[t];
      for (const r of C[k]) { const cs = cells(r, n); if (cs.some(c => used[c])) continue; cs.forEach(c => used[c] = 1); pick[k] = r; go(t + 1); cs.forEach(c => used[c] = 0); pick[k] = null; }
    };
    go(0); return { n: found, sol };
  }
  function verdict(P, rects) {
    const n = P.n, cov = new Uint8Array(n * n);
    for (let k = 0; k < P.clues.length; k++) { const r = rects[k]; if (!r) continue; if (area(r) !== P.clues[k].v) return { ok: false, area: k }; cells(r, n).forEach(c => cov[c]++); }
    if (cov.some(v => v > 1)) return { ok: false, overlap: true };
    const empty = cov.filter(v => !v).length; if (empty) return { ok: false, empty };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("ps" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, maxA) => {
      for (let t = 0; t < 3000; t++) {
        const own = new Int16Array(n * n).fill(-1), rs = []; let bad = false;
        for (let i = 0; i < n * n && !bad; i++) {
          if (own[i] >= 0) continue; const y = (i / n) | 0, x = i % n, opts = [];
          for (let hh = 1; y + hh <= n; hh++) for (let ww = 1; x + ww <= n; ww++) {
            const a = hh * ww; if (a < 2 || a > maxA) continue; const r = [y, x, y + hh - 1, x + ww - 1];
            if (cells(r, n).some(c => own[c] >= 0)) continue; opts.push(r);
          }
          if (!opts.length) { bad = true; break; }
          const r = opts[R(opts.length)]; cells(r, n).forEach(c => own[c] = rs.length); rs.push(r);
        }
        if (bad || rs.length < n + 1) continue;
        for (let u = 0; u < 6; u++) {
          const clues = rs.map(r => { const cs = cells(r, n); return { i: cs[R(cs.length)], v: area(r) }; });
          const P = { n, clues }, c = count(P);
          if (c.n === 1) return { ...P, sol: c.sol };
        }
      }
      return null;
    };
    const p = one(5, 6), q = one(6, 8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.rects = Array(c.ps[c.i].clues.length).fill(null); c.anchor = -1; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 밭 하나 놓기(겹치는 밭은 지움)
    const place = (c, k, r) => { const n = c.ps[c.i].n, cs = new Set(cells(r, n)); c.rects = c.rects.map((o, j) => j === k ? r : o && cells(o, n).some(x => cs.has(x)) ? null : o); };
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i], n = P.n; if (!(i >= 0 && i < n * n)) return null;
      if (c.anchor < 0) { c.anchor = i; save(); return "anchor"; }
      const a = c.anchor; c.anchor = -1;
      if (a === i) { const k = c.rects.findIndex(r => r && inR(r, i, n)); if (k >= 0) c.rects[k] = null; save(); return k >= 0 ? "erase" : "cancel"; }
      const ay = (a / n) | 0, ax = a % n, y = (i / n) | 0, x = i % n, r = [Math.min(ay, y), Math.min(ax, x), Math.max(ay, y), Math.max(ax, x)];
      const ks = P.clues.map((q, k) => inR(r, q.i, n) ? k : -1).filter(k => k >= 0);
      if (ks.length !== 1) { save(); return ks.length ? "many" : "none"; }
      place(c, ks[0], r); save(); return "rect";
    }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.rects);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "plotSplit");
      K.rpg?.addXP?.(25 + stars * 12, L("주민 텃밭 나누기 봉사", "Community garden plot volunteering"));
      K.emit("plotSplit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const same = (a, b) => a && b && a.every((x, q) => x === b[q]);
      const k = P.sol.findIndex((r, q) => !same(r, c.rects[q])); if (k < 0) return null;
      place(c, k, P.sol[k]); c.anchor = -1; c.hinted = c.i; save(); return { k, v: P.clues[k].v };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "plotsplit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🫛 주민 텃밭 나누기", "🫛 Community garden plots")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`밭 경계에 끈을 다 맸다. 주민센터 직원이 "올해는 다툼 없겠다"며 봉사 확인서에 도장을 찍어 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `All the plot strings are tied. The community center clerk says, "No quarrels this year," and stamps your volunteer form. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 텃밭은 다 나눴어요. 다음 텃밭.", "This garden is divided. Next one.");
    const why = z => z.area != null ? L("팻말 숫자와 넓이가 다른 밭이 있어요.", "A plot's size doesn't match its sign.") : z.overlap ? L("밭이 겹쳐요.", "Plots overlap.") : L(`아직 주인 없는 칸이 ${z.empty}개예요.`, `${z.empty} cells have no owner yet.`);
    const tapMsg = r => r === "many" ? L("밭 하나엔 팻말이 하나만 들어가야 해요.", "Each plot holds exactly one sign.") : r === "none" ? L("팻말이 없는 밭은 주인이 없어요.", "A plot without a sign has no owner.") : null;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, own = Array(n * n).fill(-1);
        c.rects.forEach((r, k) => { if (r) cells(r, n).forEach(x => own[x] = k); });
        parts.push(el("p", "letter", L(`텃밭 ${c.i + 1}/2. 칸 하나를 누르고 다른 칸을 누르면 두 칸을 모서리로 하는 밭이 생겨요. 밭마다 팻말 하나, 밭 칸 수 = 팻말 숫자. 같은 칸을 두 번 누르면 그 밭을 지워요. 틀린 점검 ${c.miss}번.`, `Garden ${c.i + 1}/2. Tap one cell, then another, to make a plot with those two corners. One sign per plot, and its cell count must equal the sign. Tap the same cell twice to erase that plot. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:2px;max-width:${n * 54}px;margin:6px auto`;
        const clueAt = {}; P.clues.forEach((q, k) => clueAt[q.i] = q.v);
        for (let x = 0; x < n * n; x++) {
          const b = el("button", null, clueAt[x] ? String(clueAt[x]) : ""); b.type = "button"; b.dataset.cell = x;
          b.style.cssText = `aspect-ratio:1;padding:0;font-size:20px;font-weight:900;border-radius:4px;color:#14532d;background:${own[x] >= 0 ? PAL[own[x] % PAL.length] : "#a16207"};border:${c.anchor === x ? "3px solid #fde047" : "1px solid #422006"}`;
          b.onclick = () => { const r = tap(x); const m = tapMsg(r); if (m) note = m; open(); }; g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.v}칸짜리 밭 하나를 그었어요. "모서리 칸부터 봐. 거기 닿을 수 있는 팻말은 몇 개 없어."`, `${nm(c.friend)} marks out a ${z.v}-cell plot. "Start from the corners. Only a few signs can reach them."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 14~17시, 탄방동 주민 텃밭에서 밭을 나눠 줄 봉사자를 찾아요.", "Tuesdays 14:00-17:00, the Tanbang community garden needs volunteers to divide the plots."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 텃밭은 다 나눴어요. 벌써 상추 모종이 줄지어 섰다.", "This week's plots are done. Lettuce seedlings already stand in rows."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("텃밭 봉사는 14~17시예요.", "Garden volunteering runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 탄방 동네로 가요.", "Head to Dunsan-Tanbang."))); return frame(parts); }
      parts.push(el("p", null, L("주민센터 직원: \"집집마다 신청한 칸 수대로 팻말을 꽂아 뒀어. 밭은 반듯한 네모로, 팻말 하나씩. 남는 칸 없이 나눠 줘. 작년엔 이거 때문에 어르신들이 한 달을 다투셨어.\"", "Community center clerk: \"Each family's sign shows how many cells they asked for. Plots must be neat rectangles, one sign each, no cells left over. Last year the elders argued about this for a month.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🫛 텃밭 도면 받기", "🫛 Take the garden map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫛", color: "#bef264", t: L("텃밭 나누는 중", "Dividing garden plots"), m: L(`텃밭 ${S.cur.i + 1}/2`, `Garden ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🫛", color: "#bef264", t: L("주민 텃밭 나누기 봉사", "Community garden plot volunteering"), m: L("화 14~17시, 둔산 탄방", "Tue 14:00-17:00, Dunsan-Tanbang"), go: open, later: h() < 12 };
    });
    K.plotSplit = { open, start, tap, check, reset, hint, cur, count, verdict, make, get state() { return S; } };
  });
})();
