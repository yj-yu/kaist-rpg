/* campus-linebalance.js: 🧰 산업경영학동 라인 밸런싱 실습. 수요일 15~18시, E2 건물 카드에서 주마다 한 번.
   - 산업공학 실습 조교를 돕는다. 제품 셋(장난감 자동차, 작은 드론, 책상 스탠드)을 조립 라인에 올린다. 작업 여덟은 걸리는 초와 먼저 끝나야 하는 작업이 있다.
   - 사이클 타임(한 자리가 한 대에 쓸 수 있는 최대 초) 안에서 작업을 자리(스테이션)에 차례로 넣는다. 앞 작업이 다 끝난 작업만 넣을 수 있다.
   - 자리를 적게 쓸수록 좋다. 최소 자리 수는 opt(작업 집합 DP, (자리 수, 마지막 자리 쓴 초) 사전순 최소)로 정확히 구한다. 최소와 같으면 별.
   - 친구(우정 1단계)와 오면 제품마다 한 번 마지막 자리를 무를 수 있다(why linebalance, 우정 +2, 별 셋이면 +3).
   이벤트 lineBalance {stars, friend, first}
   API: KRPG.lineBalance = {open(), start(friend), add(t), next(), undo(), cur(), opt, avail, make, PRODUCTS, state}  저장 "kaist.linebalance.v1"  끄기 ?linebalance=0, 시험 ?linebalanceany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]linebalance=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.linebalance.v1", ANY = /[?&]linebalanceany=1\b/.test(location.search), CODE = "E2", N = 3;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 제품: 이름, 작업 [이름, 먼저 끝나야 하는 작업 번호들]
  const PRODUCTS = [
    [["장난감 자동차", "Toy car"], [
      [["차대 놓기", "Place chassis"], []], [["앞바퀴 축", "Front axle"], [0]], [["뒷바퀴 축", "Rear axle"], [0]], [["바퀴 넷", "Four wheels"], [1, 2]],
      [["모터 달기", "Mount motor"], [0]], [["배선", "Wiring"], [4]], [["차체 덮개", "Body shell"], [3, 5]], [["스티커와 검사", "Stickers and check"], [6]]]],
    [["작은 드론", "Mini drone"], [
      [["몸체 틀", "Frame"], []], [["모터 넷", "Four motors"], [0]], [["비행 제어 보드", "Flight board"], [0]], [["배터리 자리", "Battery mount"], [0]],
      [["배선 납땜", "Solder wiring"], [1, 2]], [["프로펠러", "Propellers"], [1]], [["덮개", "Canopy"], [3, 4]], [["시험 비행", "Test hover"], [5, 6]]]],
    [["책상 스탠드", "Desk lamp"], [
      [["받침 무게추", "Weighted base"], []], [["기둥 세우기", "Upright pole"], [0]], [["관절 팔", "Jointed arm"], [1]], [["전등갓", "Shade"], [2]],
      [["LED 판", "LED board"], []], [["스위치", "Switch"], [0]], [["전선 넣기", "Thread cable"], [2, 4, 5]], [["밝기 검사", "Brightness check"], [3, 6]]]]
  ];
  const avail = (pre, done) => pre.map((p, i) => i).filter(i => !(done >> i & 1) && pre[i].every(j => done >> j & 1));
  // 최소 자리 수: dp[mask] = [자리 수, 마지막 자리 쓴 초] 사전순 최소
  function opt(times, pre, C) {
    const n = times.length, full = (1 << n) - 1, dp = new Array(1 << n).fill(null); dp[0] = [1, 0];
    for (let m = 0; m <= full; m++) { const s = dp[m]; if (!s) continue; for (const t of avail(pre, m)) {
      const nx = s[1] + times[t] <= C ? [s[0], s[1] + times[t]] : [s[0] + 1, times[t]], k = m | (1 << t), o = dp[k];
      if (!o || nx[0] < o[0] || (nx[0] === o[0] && nx[1] < o[1])) dp[k] = nx; } }
    return dp[full][0];
  }
  // 앞에서부터 그때그때 가장 긴 작업을 넣는 흔한 방법(비교용)
  function greedy(times, pre, C) {
    let done = 0, st = 1, used = 0; const n = times.length;
    while (done !== (1 << n) - 1) { const av = avail(pre, done), fit = av.filter(t => used + times[t] <= C); if (!fit.length) { st++; used = 0; continue; } const t = fit.sort((a, b) => times[b] - times[a] || a - b)[0]; used += times[t]; done |= 1 << t; }
    return st;
  }
  function make(seed, p) {
    let v = mix("lb" + seed + p); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const pre = PRODUCTS[p][1].map(x => x[1]);
    let fallback = null;
    for (let t = 0; t < 300; t++) {
      const times = pre.map(() => 2 + R(9)), sum = times.reduce((a, b) => a + b, 0), mx = Math.max(...times);
      const C = Math.max(mx, Math.round(sum / (3 + R(2))) + R(4));
      const o = opt(times, pre, C); if (o < 3) continue;
      const z = { p, times, C, best: o };
      if (greedy(times, pre, C) > o || t > 200) return z; // 흔한 방법으로는 한 자리 더 쓰는 판을 고름
      fallback = fallback || z;
    }
    return fallback;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const rounds = [0, 1, 2].map(p => make(wk(), p)); if (rounds.some(r => !r)) return null;
      S.cur = { rounds, i: 0, st: [[]], done: 0, stars: 0, res: [], friend, undo: !!friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const R0 = () => S.cur.rounds[S.cur.i];
    const pre = () => PRODUCTS[R0().p][1].map(x => x[1]);
    const used = st => st.reduce((a, t) => a + R0().times[t], 0);
    function add(t) {
      const c = S.cur; if (!c) return null; const z = R0(), last = c.st[c.st.length - 1];
      if (!avail(pre(), c.done).includes(t) || used(last) + z.times[t] > z.C) return null;
      last.push(t); c.done |= 1 << t;
      if (c.done === (1 << z.times.length) - 1) return endRound();
      save(); return { ok: true };
    }
    function next() { const c = S.cur; if (!c || !c.st[c.st.length - 1].length) return null; c.st.push([]); save(); return c.st.length; }
    function undo() {
      const c = S.cur; if (!c || !c.undo) return null;
      let last = c.st[c.st.length - 1]; if (!last.length && c.st.length > 1) { c.st.pop(); last = c.st[c.st.length - 1]; }
      if (!last.length) return null;
      last.forEach(t => { c.done &= ~(1 << t); }); last.length = 0; c.undo = false; save(); return true;
    }
    function endRound() {
      const c = S.cur, z = R0(), n = c.st.filter(s => s.length).length, star = n <= z.best;
      if (star) c.stars++; c.res.push({ n, best: z.best }); K.clock?.advance?.(30);
      const res = { ok: true, round: { n, best: z.best, star } };
      c.i++; c.st = [[]]; c.done = 0; c.undo = !!c.friend;
      if (c.i >= N) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === N ? 3 : 2, "linebalance");
      K.rpg?.addXP?.(25 + c.stars * 15, L("라인 밸런싱 실습", "Line balancing lab"));
      K.emit("lineBalance", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "linebalance"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧰 라인 밸런싱 실습", "🧰 Line balancing lab")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const after = res => {
      const r = res.round;
      note = r.star ? L(`자리 ${r.n}개로 해냈다. 조교: "이게 최소예요. 공장이었으면 한 줄 아꼈네요."`, `Done with ${r.n} stations. TA: "That's the minimum. In a factory, you'd have saved a whole station."`)
        : L(`자리 ${r.n}개. 조교: "${r.best}개로도 돼요. 긴 작업을 언제 넣느냐가 열쇠예요."`, `${r.n} stations. TA: "It works with ${r.best}. The trick is when you place the long tasks."`);
      if (res.end) note += " " + L(`실습이 끝났다. 별 ${res.end.stars}개. 조교가 남은 장난감 자동차 하나를 기념으로 줬다.`, `The lab is over. ${res.end.stars} stars. The TA gave you a leftover toy car as a souvenir.`);
    };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = R0(), P = PRODUCTS[z.p], tasks = P[1], pr = pre(), sum = z.times.reduce((a, b) => a + b, 0);
        parts.push(el("p", "sub", L(`${c.i + 1}/${N}: ${T(P[0])}. 사이클 타임 ${z.C}초, 작업 합 ${sum}초`, `${c.i + 1}/${N}: ${T(P[0])}. Cycle time ${z.C}s, total work ${sum}s`)));
        const line = el("div"); line.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin:4px 0";
        c.st.forEach((s, k) => {
          const u = used(s), box = el("div"); box.style.cssText = "background:#0f172a;border-radius:6px;padding:4px 8px;min-width:80px"; box.dataset.st = k;
          box.append(el("div", "sub", L(`자리 ${k + 1}: ${u}/${z.C}초`, `Station ${k + 1}: ${u}/${z.C}s`)));
          s.forEach(t => box.append(el("div", null, `${t + 1}. ${T(tasks[t][0])}`)));
          const bar = el("div"); bar.style.cssText = `height:4px;border-radius:2px;background:#22c55e;width:${Math.round(u / z.C * 100)}%`; box.append(bar);
          line.append(box);
        });
        parts.push(line);
        const last = c.st[c.st.length - 1], av = avail(pr, c.done);
        parts.push(el("p", "sub", L("넣을 수 있는 작업 (앞 작업이 끝난 것)", "Tasks you can place (prerequisites done)")));
        const r = el("div", "row");
        tasks.forEach((tk, t) => {
          if (c.done >> t & 1) return;
          const ok = av.includes(t), fit = ok && used(last) + z.times[t] <= z.C;
          const need = tk[1].length ? L(` (먼저: ${tk[1].map(j => j + 1).join(", ")})`, ` (after ${tk[1].map(j => j + 1).join(", ")})`) : "";
          const b = btn(`${t + 1}. ${T(tk[0])} ${z.times[t]}${L("초", "s")}${ok ? "" : need}`, () => { const res = add(t); if (!res) return; if (res.round) after(res); open(); });
          b.dataset.task = t; if (!fit) b.disabled = true; r.append(b);
        });
        parts.push(r);
        const r2 = el("div", "row");
        if (last.length) { const b = btn(L("➡️ 다음 자리 열기", "➡️ Open next station"), () => { if (next()) open(); }); b.dataset.go = "next"; r2.append(b); }
        if (c.undo && c.friend && c.done) { const b = btn(L(`↩️ 마지막 자리 무르기(같이 온 ${nm(c.friend)})`, `↩️ Undo last station (with ${nm(c.friend)})`), () => { if (undo()) note = L(`${nm(c.friend)}: "잠깐, 이렇게 하면 한 자리 더 쓰겠는데? 다시 해 보자."`, `${nm(c.friend)}: "Wait, this way we'd need another station. Let's redo it."`); open(); }); b.dataset.undo = "1"; r2.append(b); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`실습 ${S.n}번, 별 ${S.stars}개`, `${S.n} labs, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 산업경영학동에서 라인 밸런싱 실습 조교를 도울 사람을 찾아요.", "Wednesdays 15:00-18:00, the Industrial Management building needs help with a line balancing lab."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실습은 끝났어요. 학식 줄도 라인처럼 보이기 시작했다.", "This week's lab is done. Even the cafeteria line looks like an assembly line now."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습은 15~18시예요.", "The lab runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"한 자리가 한 대에 쓸 수 있는 시간은 사이클 타임까지. 앞 작업이 끝나야 다음 작업을 해요. 자리를 최대한 적게 써 봐요.\"", "TA: \"Each station gets at most the cycle time per unit. A task can't start before its prerequisites. Use as few stations as you can.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🧰 실습 시작", "🧰 Start the lab"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#linebalance-card")?.remove();
      const box = el("div", "fact"); box.id = "linebalance-card";
      const b = btn(L("🧰 라인 밸런싱 실습", "🧰 Line balancing lab"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧰", color: "#fdba74", t: L("라인 밸런싱 실습 중", "At the line balancing lab"), m: L(`제품 ${S.cur.i + 1}/${N}`, `Product ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🧰", color: "#fdba74", t: L("라인 밸런싱 실습", "Line balancing lab"), m: L("수 15~18시, E2", "Wed 15:00-18:00, E2"), go: open, later: h() < 13 };
    });
    K.lineBalance = { open, start, add, next, undo, cur, opt, greedy, avail, make, PRODUCTS, get state() { return S; } };
  });
})();
