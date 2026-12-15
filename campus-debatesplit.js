/* campus-debatesplit.js: 🆚 도룡 신성 엑스포 과학공원 청소년 과학 토론 대회 편 가르기 봉사. 목요일 15~18시, 주마다 한 번, 도룡 신성 300m 안.
   - 참가 학생들이 "이 사람이랑 맞붙어 보고 싶다"고 적어 낸 짝이 있다(선 위 숫자 = 얼마나 원하는지 1~3).
   - 학생을 찬성, 반대 두 편으로 나눠, 서로 다른 편이 된 짝의 숫자 합이 가장 크게 한다(가중 최대 절단, max cut). 판 둘(학생 8, 10).
   - "한 명씩 차례로 지금까지 더 많이 맞붙는 편에 넣기"(greedy)는 덜 맞붙는 판만 낸다.
   - 학생을 누르면 편이 바뀐다. 다른 편이 된 짝 선은 초록. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최선 쪽으로 학생 하나의 편을 바꿔 준다(why debateSplit, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 debateSplit {stars, friend, first}
   API: KRPG.debateSplit = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), cut, best, greedy, make, state}
   저장 "kaist.debatesplit.v1"  끄기 ?debatesplit=0, 시험 ?debatesplitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]debatesplit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.debatesplit.v1", ANY = /[?&]debatesplitany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  const NAMES = [["가람", "Garam"], ["나래", "Narae"], ["다솜", "Dasom"], ["라온", "Raon"], ["마루", "Maru"], ["바다", "Bada"], ["새봄", "Saebom"], ["아라", "Ara"], ["지오", "Jio"], ["하늘", "Haneul"]];

  // P: {n, e: [[a, b, w]]}, side 비트: 1이면 반대편
  const cut = (P, side) => P.e.reduce((s, [a, b, w]) => s + ((side >> a & 1) !== (side >> b & 1) ? w : 0), 0);
  function best(P) {
    let bv = -1, sols = []; const full = (1 << P.n) - 1;
    for (let s = 0; s < 1 << P.n; s++) { const v = cut(P, s); if (v > bv) { bv = v; sols = []; } if (v === bv) sols.push(s); }
    return { v: bv, sols, full };
  }
  function greedy(P) {
    let side = 0;
    for (let a = 1; a < P.n; a++) {
      let same = 0, other = 0;
      for (const [x, y, w] of P.e) { const o = x === a && y < a ? y : y === a && x < a ? x : -1; if (o < 0) continue; if (side >> o & 1) other += w; else same += w; }
      if (same > other) side |= 1 << a;
    }
    return cut(P, side);
  }
  function make(seed) {
    let v = mix("ds" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, ne) => {
      for (let t = 0; t < 6000; t++) {
        const seen = new Set(), e = [];
        while (e.length < ne) { let a = R(n), b = R(n); if (a === b) continue; if (a > b) [a, b] = [b, a]; if (seen.has(a * n + b)) continue; seen.add(a * n + b); e.push([a, b, 1 + R(3)]); }
        const deg = new Array(n).fill(0); e.forEach(([a, b]) => { deg[a]++; deg[b]++; }); if (deg.some(x => x === 0)) continue;
        const P = { n, e }, B = best(P), tot = e.reduce((s, x) => s + x[2], 0);
        if (B.v >= tot || greedy(P) >= B.v) continue;
        return { ...P, opt: B.v, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(8, 13), q = one(10, 17);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const who = k => L(NAMES[k][0], NAMES[k][1]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, side: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(k) { const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i]; if (!(k >= 0 && k < P.n)) return null; c.side ^= 1 << k; save(); return !!(c.side >> k & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = cut(P, c.side);
      if (v < P.opt) { c.miss++; save(); return { v, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.side = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "debateSplit");
      K.rpg?.addXP?.(25 + stars * 12, L("청소년 과학 토론 대회 봉사", "Youth science debate volunteering"));
      K.emit("debateSplit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.side = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], B = best(P);
      let t = P.sol, bd = 99; for (const s of B.sols) { const dd = bits(s ^ c.side); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.side; if (!diff) return null;
      const k = 31 - Math.clz32(diff & -diff);
      c.side ^= 1 << k; c.hinted = c.i; save(); return { k, con: !!(c.side >> k & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "debatesplit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🆚 과학 토론 대회 편 가르기", "🆚 Science debate sides")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`대진표가 붙자 학생들이 "드디어 쟤랑 붙는다" 하며 자료를 다시 펼친다. 심사 선생님이 엄지를 든다. 별 ${z.end.stars}개, 봉사 2시간.`, `The bracket goes up and students reopen their notes: "Finally, I get to face them." A judge gives a thumbs-up. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 조는 됐어요. 다음 조.", "This group works. Next one.");
    const why = z => L(`맞붙는 짝 점수: 지금 ${z.v}. ${z.opt}까지 돼요.`, `Matchup score: ${z.v} now. ${z.opt} is possible.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], W = 300, R0 = 116, cx = W / 2, cy = W / 2, v = cut(P, c.side);
        const xy = a => [cx + R0 * Math.sin(2 * Math.PI * a / P.n), cy - R0 * Math.cos(2 * Math.PI * a / P.n)];
        parts.push(el("p", "letter", L(`${c.i + 1}/2조. 선은 맞붙고 싶다고 적어 낸 짝, 숫자는 얼마나 원하는지예요. 학생을 누르면 찬성(파랑)과 반대(빨강)를 오가요. 다른 편이 된 짝(초록 선)의 숫자 합이 가장 크게. 지금 ${v}점, 틀린 점검 ${c.miss}번.`, `Group ${c.i + 1}/2. Lines join students who asked to face each other; numbers say how much. Tap a student to switch between pro (blue) and con (red). Maximize the total on lines across sides (green). ${v} points now, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto`;
        let svg = `<svg width="${W}" height="${W}" style="position:absolute;left:0;top:0">`;
        for (const [a, b, w] of P.e) {
          const [x1, y1] = xy(a), [x2, y2] = xy(b), on = (c.side >> a & 1) !== (c.side >> b & 1);
          svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? "#22c55e" : "#64748b"}" stroke-width="${on ? 1 + w : 1.4}"/>`;
          const mx = x1 + (x2 - x1) * 0.42, my = y1 + (y2 - y1) * 0.42;
          svg += `<circle cx="${mx}" cy="${my}" r="8" fill="#0f172a"/><text x="${mx - 3.5}" y="${my + 4}" font-size="11" font-weight="800" fill="${on ? "#86efac" : "#cbd5e1"}">${w}</text>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let a = 0; a < P.n; a++) {
          const [x, y] = xy(a), con = !!(c.side >> a & 1), b = el("button", null, who(a)); b.type = "button"; b.dataset.who = a;
          b.style.cssText = `position:absolute;left:${x - 22}px;top:${y - 14}px;width:44px;height:28px;padding:0;border-radius:14px;font-size:12px;font-weight:800;color:#fff;background:${con ? "#dc2626" : "#2563eb"};border:2px solid #e2e8f0`;
          b.onclick = () => { tap(a); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const q = check(); if (q?.done) note = doneMsg(q); else if (q) note = why(q); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 모두 찬성으로", "🔄 All to pro"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const q = hint(); if (q) note = L(`${nm(c.friend)}: ${who(q.k)} ${q.con ? "반대편으로" : "찬성편으로"}. "한 명씩 앞에서부터 정하면 뒤에 온 사람이 손해를 다 떠안아. 편을 바꿔서 점수가 오르는 사람이 없을 때까지 하나씩 뒤집어 봐."`, `${nm(c.friend)}: move ${who(q.k)} to ${q.con ? "con" : "pro"}. "Deciding one by one from the front leaves the last few stuck. Keep flipping anyone whose switch raises the score until nobody does."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 15~18시, 엑스포 과학공원 청소년 과학 토론 대회가 찬반 편을 가를 봉사자를 찾아요.", "Thursdays 15:00-18:00, the youth science debate at Expo Science Park needs helpers to split pro and con sides."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 대진표는 다 짰어요. 토론장에 이름표가 놓여 있다.", "This week's brackets are done. Name cards sit on the debate tables."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("토론 대회 봉사는 15~18시예요.", "Debate volunteering runs 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡, 신성 동네로 가요.", "Head to Doryong and Sinseong."))); return frame(parts); }
      parts.push(el("p", null, L("대회 운영 선생님: \"학생들이 꼭 맞붙어 보고 싶은 상대를 적어 냈어. 맞붙고 싶은 사람끼리 최대한 다른 편이 되게 찬성, 반대를 나눠 줘. 명단 순서대로 정했더니 마지막 몇 명이 다 같은 편에 몰리더라.\"", "Debate coordinator: \"The students wrote down who they really want to face. Split them into pro and con so those pairs land on opposite sides as much as possible. When we went down the list in order, the last few all ended up together.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🆚 참가 신청서 받기", "🆚 Take the entry forms"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🆚", color: "#60a5fa", t: L("토론 대회 편 가르는 중", "Splitting debate sides"), m: L(`${S.cur.i + 1}/2조`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🆚", color: "#60a5fa", t: L("청소년 과학 토론 대회 봉사", "Youth science debate volunteering"), m: L("목 15~18시, 도룡 신성", "Thu 15:00-18:00, Doryong-Sinseong"), go: open, later: h() < 13 };
    });
    K.debateSplit = { open, start, tap, check, reset, hint, cur, cut, best, greedy, make, get state() { return S; } };
  });
})();
