/* campus-trailsplit.js: 🚮 관평천 둘레길 정화 구간 나누기 봉사. 토요일 9~12시, 주마다 한 번, 관평 전민 300m 안.
   - 둘레길이 차례로 이어진 구간들(구간마다 치울 쓰레기 양)로 나뉜다. 조 k개가 이어진 구간을 나눠 맡는다(순서는 못 바꿈).
   - 가장 많이 맡은 조의 양을 가장 적게(구간 나누기, linear partition). 판 둘(구간 9개를 셋, 12개를 넷).
   - "평균만큼 찰 때까지 담고 다음 조로"(greedy)는 마지막 조에 몰려 최소보다 2 이상 많은 판만 낸다.
   - 구간 사이 틈을 누르면 칸막이를 놓거나 치운다(k-1개). 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 칸막이 하나를 맞는 자리로 옮겨 준다(why trailSplit, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 trailSplit {stars, friend, first}
   API: KRPG.trailSplit = {open(), start(friend), tap(j), check(), reset(), hint(), cur(), loads, best, greedy, make, state}
   저장 "kaist.trailsplit.v1"  끄기 ?trailsplit=0, 시험 ?trailsplitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]trailsplit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.trailsplit.v1", ANY = /[?&]trailsplitany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const COL = ["#fca5a5", "#93c5fd", "#86efac", "#fde047"];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {w[] 구간 양, k 조}. cut: 칸막이 자리 j(j번 구간 뒤) 목록 → 조마다 합
  const loads = (P, cut) => { const cs = [...cut].sort((a, b) => a - b), out = []; let s = 0, c = 0; P.w.forEach((x, i) => { s += x; if (cs[c] === i) { out.push(s); s = 0; c++; } }); out.push(s); return out; };
  function best(P) {
    const n = P.w.length; let bk = Infinity, sols = [];
    const go = (st, cut) => {
      if (cut.length === P.k - 1) { const m = Math.max(...loads(P, cut)); if (m < bk) { bk = m; sols = []; } if (m === bk) sols.push(cut.slice()); return; }
      for (let j = st; j < n - 1; j++) { cut.push(j); go(j + 1, cut); cut.pop(); }
    };
    go(0, []); return { k: bk, sols };
  }
  function greedy(P) {
    const tot = P.w.reduce((a, b) => a + b, 0), tgt = Math.ceil(tot / P.k), cut = []; let s = 0;
    P.w.forEach((x, i) => { if (cut.length < P.k - 1 && s > 0 && s + x > tgt) { cut.push(i - 1); s = 0; } s += x; });
    return Math.max(...loads(P, cut));
  }
  function make(seed) {
    let v = mix("tr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, k) => {
      for (let t = 0; t < 4000; t++) {
        const w = Array.from({ length: n }, () => 1 + R(9)), P = { w, k }, B = best(P);
        if (greedy(P) - B.k < 2) continue;
        return { ...P, best: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(9, 3), q = one(12, 4);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, cut: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(j) {
      const c = S.cur; j = +j; if (!c) return null; const P = c.ps[c.i]; if (!(j >= 0 && j < P.w.length - 1)) return null;
      const at = c.cut.indexOf(j); if (at >= 0) { c.cut.splice(at, 1); save(); return "off"; }
      if (c.cut.length >= P.k - 1) return "full";
      c.cut.push(j); save(); return "on";
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], need = P.k - 1 - c.cut.length, m = need ? Infinity : Math.max(...loads(P, c.cut));
      if (need || m > P.best) { c.miss++; save(); return { need, max: m, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.cut = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "trailSplit");
      K.rpg?.addXP?.(25 + stars * 12, L("관평천 정화 봉사", "Gwanpyeong stream cleanup"));
      K.emit("trailSplit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.cut = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bo = -1; for (const s of best(P).sols) { const o = s.filter(x => c.cut.includes(x)).length; if (o > bo) { bo = o; t = s; } }
      const add = t.find(x => !c.cut.includes(x)); if (add == null) return null;
      const drop = c.cut.length >= P.k - 1 ? c.cut.find(x => !t.includes(x)) : null;
      if (drop != null) c.cut.splice(c.cut.indexOf(drop), 1);
      c.cut.push(add); c.hinted = c.i; save(); return { add, drop };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "trailsplit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚮 관평천 둘레길 정화", "🚮 Gwanpyeong stream cleanup")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`조마다 거의 같이 끝나 다리 밑에 모였다. 동 주민센터 직원이 생수를 나눠 주며 봉사 확인서에 도장을 찍는다. 별 ${z.end.stars}개, 봉사 2시간.`, `The teams finish almost together under the bridge. The community center clerk hands out water and stamps your volunteer form. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 길은 나눴어요. 다음 길.", "This stretch is split. Next one.");
    const why = z => z.need ? L(`칸막이를 ${z.need}개 더 놓아야 해요.`, `Place ${z.need} more dividers.`) : L(`가장 바쁜 조가 ${z.max}만큼 치워요. ${z.best}까지 줄일 수 있어요.`, `The busiest team clears ${z.max}. It can be ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], ld = loads(P, c.cut), cs = [...c.cut].sort((a, b) => a - b), team = i => cs.filter(j => j < i).length, mx = Math.max(...ld);
        parts.push(el("p", "letter", L(`길 ${c.i + 1}/2. 숫자는 구간마다 치울 쓰레기 양. 구간 사이 틈을 눌러 칸막이 ${P.k - 1}개를 놓으면 조 ${P.k}개가 이어진 구간을 나눠 맡아요. 가장 바쁜 조의 양을 가장 적게. 틀린 점검 ${c.miss}번.`, `Trail ${c.i + 1}/2. Numbers are the trash in each stretch. Tap gaps to place ${P.k - 1} dividers so ${P.k} teams take consecutive stretches. Make the busiest team's load as small as possible. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = "display:flex;flex-wrap:wrap;gap:2px;justify-content:center;align-items:center;margin:6px auto;max-width:360px";
        P.w.forEach((x, i) => {
          const s = el("div", null, String(x)); s.dataset.seg = i; s.style.cssText = `min-width:30px;padding:10px 0;text-align:center;font-weight:900;font-size:17px;border-radius:5px;color:#0f172a;background:${COL[team(i) % COL.length]}`; g.append(s);
          if (i < P.w.length - 1) { const on = c.cut.includes(i), b = el("button", null, on ? "┃" : "¦"); b.type = "button"; b.dataset.gap = i; b.style.cssText = `width:16px;padding:10px 0;font-weight:900;border-radius:4px;color:${on ? "#fde047" : "#64748b"};background:${on ? "#334155" : "transparent"};border:none`; b.onclick = () => { if (tap(i) === "full") note = L(`칸막이는 ${P.k - 1}개뿐이에요. 하나를 치우고 놓아요.`, `Only ${P.k - 1} dividers. Remove one first.`); open(); }; g.append(b); }
        });
        parts.push(g);
        const t = el("div", "row"); ld.forEach((x, q) => { const b = el("span", null, L(`${q + 1}조: ${x}`, `Team ${q + 1}: ${x}`)); b.style.cssText = `padding:2px 8px;border-radius:10px;font-weight:800;color:#0f172a;background:${COL[q % COL.length]};${x === mx && c.cut.length === P.k - 1 ? "outline:2px solid #ef4444" : ""}`; t.append(b); }); parts.push(t);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 치우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 칸막이 하나를 ${z.drop != null ? "옮겼어요" : "놓았어요"}. "앞 조부터 평균까지 꽉 채우면 마지막 조가 독박 써. 가장 바쁜 조의 양을 하나 정해 두고 거꾸로 맞춰 봐."`, `${nm(c.friend)} ${z.drop != null ? "moves" : "places"} a divider. "Fill the first teams to the average and the last team gets stuck. Pick a cap for the busiest team and work back from it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 9~12시, 관평천 둘레길 정화 활동에서 조마다 구간을 나눠 줄 봉사자를 찾아요.", "Saturdays 9:00-12:00, the Gwanpyeong stream trail cleanup needs a volunteer to split the stretches among teams."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 정화는 끝났어요. 냇물 소리가 한결 맑다.", "This week's cleanup is done. The stream sounds clearer."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("정화 봉사는 9~12시예요.", "The cleanup runs 9:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 동네로 가요.", "Head to Gwanpyeong-Jeonmin."))); return frame(parts); }
      parts.push(el("p", null, L("주민센터 직원: \"둘레길을 조마다 이어진 구간으로 나눠 맡을 거야. 구간 순서는 못 바꿔. 다 같이 끝나야 점심을 먹으니, 가장 바쁜 조의 양을 가장 적게 해 줘.\"", "Community center clerk: \"Each team takes a run of consecutive stretches, and the order can't change. Lunch waits until everyone is done, so keep the busiest team's load as small as possible.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚮 구간표 받기", "🚮 Take the trail map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚮", color: "#86efac", t: L("정화 구간 나누는 중", "Splitting cleanup stretches"), m: L(`길 ${S.cur.i + 1}/2`, `Trail ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🚮", color: "#86efac", t: L("관평천 정화 봉사", "Gwanpyeong stream cleanup"), m: L("토 9~12시, 관평 전민", "Sat 9:00-12:00, Gwanpyeong-Jeonmin"), go: open, later: h() < 7 };
    });
    K.trailSplit = { open, start, tap, check, reset, hint, cur, loads, best, greedy, make, get state() { return S; } };
  });
})();
