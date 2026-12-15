/* campus-mealrun.js: ⏲️ 둔산 탄방 복지관 따끈한 도시락 배달 봉사. 금요일 11~14시, 주마다 한 번, 둔산 탄방 300m 안.
   - 복지관은 한 줄로 뻗은 골목 가운데에 있다. 집마다 도시락이 식기 전에 닿아야 하는 시각(분)이 있다. 한 칸 걷는 데 1분.
   - 집을 차례로 골라 모두 제시간에 닿게 한다(직선 위 마감 있는 배달 순서).
   - 판 둘(집 6, 8). "가장 가까운 집부터"와 "마감 이른 집부터"(greedy 둘)로는 꼭 늦는 집이 생기는 판만 낸다.
   - 집을 누르면 걸어간다. 늦거나 이제 어떻게 가도 늦는 집이 생기면 틀린 한 번으로 세고 처음부터. 한 걸음 무르기 있음.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 집을 짚어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 mealRun {stars, friend, first}
   API: KRPG.mealRun = {open(), start(friend), go(house), undo(), reset(), hint(), cur(), plan, nearest, edf, make, state}
   저장 "kaist.mealrun.v1"  끄기 ?mealrun=0, 시험 ?mealrunany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mealrun=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.mealrun.v1", ANY = /[?&]mealrunany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {x[] 집 자리, dl[] 마감}. 상태: 지금 자리 at, 시각 t, 들른 집들
  const doomed = (P, at, t, seen) => P.x.some((x, j) => !seen.includes(j) && t + Math.abs(x - at) > P.dl[j]);
  // 지금 상태에서 제시간에 다 도는 순서 하나(없으면 null)
  function plan(P, at = 0, t = 0, seen = []) {
    const n = P.x.length, memo = new Set();
    const go = (at, t, seen) => {
      if (seen.length === n) return [];
      const key = seen.slice().sort((a, b) => a - b).join(",") + "|" + at + "|" + t; if (memo.has(key)) return null;
      for (let j = 0; j < n; j++) {
        if (seen.includes(j)) continue; const t2 = t + Math.abs(P.x[j] - at); if (t2 > P.dl[j]) continue;
        const s2 = seen.concat(j); if (doomed(P, P.x[j], t2, s2)) continue;
        const r = go(P.x[j], t2, s2); if (r) return [j, ...r];
      }
      memo.add(key); return null;
    };
    return go(at, t, seen);
  }
  const run = (P, pick) => { let at = 0, t = 0; const seen = []; while (seen.length < P.x.length) { const j = pick(at, t, seen); t += Math.abs(P.x[j] - at); at = P.x[j]; if (t > P.dl[j]) return false; seen.push(j); } return true; };
  const nearest = P => run(P, (at, t, seen) => { let b = -1; P.x.forEach((x, j) => { if (!seen.includes(j) && (b < 0 || Math.abs(x - at) < Math.abs(P.x[b] - at))) b = j; }); return b; });
  const edf = P => run(P, (at, t, seen) => { let b = -1; P.dl.forEach((d, j) => { if (!seen.includes(j) && (b < 0 || d < P.dl[b])) b = j; }); return b; });
  function make(seed) {
    let v = mix("mr1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 5000; t++) {
        const xs = []; while (xs.length < n) { const x = R(21) - 10; if (x && xs.every(y => Math.abs(y - x) >= 2)) xs.push(x); }
        xs.sort((a, b) => a - b);
        // 숨은 순서대로 걸으면 닿는 시각 + 여유
        const ord = [...xs.keys()]; for (let k = n - 1; k > 0; k--) { const j = R(k + 1); [ord[k], ord[j]] = [ord[j], ord[k]]; }
        const dl = new Array(n); let at = 0, tt = 0; for (const j of ord) { tt += Math.abs(xs[j] - at); at = xs[j]; dl[j] = tt + R(3); }
        const P = { x: xs, dl };
        if (nearest(P) || edf(P) || !plan(P)) continue;
        if (tt > (n <= 6 ? 40 : 56)) continue;
        return { ...P, sol: plan(P) };
      }
      return null;
    };
    const p = one(6), q = one(8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 12, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 11 && h() < 14);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = () => ({ at: 0, t: 0, seen: [], log: [] });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.b = fresh();
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "mealRun");
      K.rpg?.addXP?.(25 + stars * 12, L("도시락 배달 봉사", "Meal delivery volunteering"));
      K.emit("mealRun", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function go(j) {
      const c = S.cur; j = +j; if (!c) return null; const P = c.ps[c.i], b = c.b; if (!(j >= 0 && j < P.x.length) || b.seen.includes(j)) return null;
      b.log.push({ at: b.at, t: b.t }); b.t += Math.abs(P.x[j] - b.at); b.at = P.x[j]; b.seen.push(j);
      if (b.t > P.dl[j] || doomed(P, b.at, b.t, b.seen)) {
        const late = b.t > P.dl[j] ? j : P.x.findIndex((x, k) => !b.seen.includes(k) && b.t + Math.abs(x - b.at) > P.dl[k]);
        c.miss++; c.b = fresh(); save(); return { late, miss: c.miss };
      }
      if (b.seen.length === P.x.length) return finish();
      save(); return { t: b.t };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; const z = c.b.log.pop(); c.b.at = z.at; c.b.t = z.t; c.b.seen.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b; let back = false;
      let p = plan(P, b.at, b.t, b.seen); if (!p) { back = true; c.b = fresh(); p = P.sol; }
      c.hinted = c.i; save(); return { j: p[0], back };
    }

    let dialog = null, note = null, mate = null;
    const hn = j => L(`${j + 1}번 집`, `house ${j + 1}`);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mealrun"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⏲️ 따끈한 도시락 배달", "⏲️ Hot meal delivery")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 집 할아버지가 뚜껑을 열자 김이 모락 올라온다. "아직 뜨끈하네, 고마워요." 별 ${z.end.stars}개, 봉사 2시간.`, `At the last house, steam rises as the grandfather opens the lid. "Still warm. Thank you." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 골목은 다 돌렸어요. 다음 골목 도시락을 받아요.", "This street is done. Take the next street's meals.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, n = P.x.length;
        parts.push(el("p", "letter", L(`골목 ${c.i + 1}/2. 복지관(🏠)은 골목 가운데예요. 한 칸에 1분. 집마다 도시락이 식기 전(분)까지 닿아야 해요. 집을 누르면 걸어가요. 지금 ${b.t}분, 배달 ${b.seen.length}/${n}, 틀린 횟수 ${c.miss}번.`, `Street ${c.i + 1}/2. The center (🏠) is in the middle of the street. One step takes a minute. Each house must get its meal before the minute shown. Tap a house to walk there. Now: ${b.t} min, delivered ${b.seen.length}/${n}, misses: ${c.miss}.`)));
        const W = 340, px = x => W / 2 + x * 15.5, box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:118px;margin:6px auto;background:#1e293b;border-radius:10px`;
        const road = el("div"); road.style.cssText = `position:absolute;left:8px;right:8px;top:56px;height:6px;background:#64748b;border-radius:3px`; box.append(road);
        const hq = el("div", null, "🏠"); hq.style.cssText = `position:absolute;left:${px(0) - 8}px;top:48px;font-size:15px`; box.append(hq);
        const me = el("div", null, "🧑"); me.style.cssText = `position:absolute;left:${px(b.at) - 9}px;top:44px;font-size:18px;z-index:2`; box.append(me);
        P.x.forEach((x, j) => {
          const done = b.seen.includes(j), left = P.dl[j] - b.t - Math.abs(x - b.at), t = el("button", null, done ? "✅" : `${j + 1}\n${P.dl[j]}${L("분", "m")}`); t.type = "button"; t.dataset.house = j;
          t.style.cssText = `position:absolute;left:${px(x) - 15}px;top:${j % 2 ? 66 : 0}px;width:30px;height:${done ? 28 : 46}px;padding:0;white-space:pre-line;font-size:11px;font-weight:800;border-radius:6px;color:#fff;background:${done ? "#166534" : left < 2 ? "#b91c1c" : "#92400e"};border:2px solid #fde68a`;
          t.onclick = () => { const z = go(j); if (z?.late != null) note = L(`${hn(z.late)} 도시락이 식어 버려요. 복지관으로 돌아가 새로 데워서 처음부터.`, `The meal for ${hn(z.late)} will go cold. Back to the center to reheat and start over.`); else if (z?.done) note = doneMsg(z); open(); };
          box.append(t);
        });
        parts.push(box);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 걸음 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이 길로는 늦는 집이 생겨. 처음부터. " : ""}다음은 ${hn(z.j)}. "가까운 집만 쫓다가 반대편 끝을 놓치고, 마감만 쫓다가 골목을 왔다 갔다 해. 한쪽을 쓸고 넘어갈 때를 봐."`, `${nm(c.friend)}: ${z.back ? "This way someone gets a cold meal. Start over. " : ""}Next: ${hn(z.j)}. "Chasing the nearest misses the far end, and chasing deadlines zigzags the street. Look for when to sweep one side and cross."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 11~14시, 둔산 탄방 복지관이 어르신 도시락 배달 봉사자를 찾아요.", "Fridays 11:00-14:00, the Dunsan-Tanbang welfare center needs volunteers to deliver meals to seniors."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 도시락은 다 따끈하게 닿았어요. 보온 가방이 걸이에 걸려 있다.", "This week's meals all arrived warm. The insulated bags hang on their hooks."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("도시락 배달은 11~14시예요.", "Meal delivery runs 11:00-14:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산, 탄방 동네로 가요.", "Head to Dunsan and Tanbang."))); return frame(parts); }
      parts.push(el("p", null, L("복지관 선생님: \"집마다 적힌 시각 안에 닿아야 도시락이 안 식어요. 가까운 집부터 가면 반대편 끝 어르신이 식은 밥을 드시고, 급한 집부터 가면 골목만 왔다 갔다 해요.\"", "Center staff: \"Each house needs its meal by the minute written there or it goes cold. Go nearest first and the far end gets a cold lunch. Go most urgent first and you just pace back and forth.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⏲️ 보온 가방 받기", "⏲️ Take the insulated bag"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⏲️", color: "#dc2626", t: L("도시락 배달 중", "Delivering meals"), m: L(`골목 ${S.cur.i + 1}/2`, `Street ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 14) return null;
      return { ic: "⏲️", color: "#dc2626", t: L("도시락 배달 봉사", "Meal delivery volunteering"), m: L("금 11~14시, 둔산 탄방", "Fri 11:00-14:00, Dunsan-Tanbang"), go: open, later: h() < 9 };
    });
    K.mealRun = { open, start, go, undo, reset, hint, cur, plan, nearest, edf, make, get state() { return S; } };
  });
})();
