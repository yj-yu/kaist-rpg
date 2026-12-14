/* campus-tentplot.js: ⛺ 도안 갑천 캠핑장 텐트 자리 배정 알바. 일요일 9~13시, 도안 관저 동네에서 주마다 한 번.
   - 6x6 잔디밭에 나무가 있다. 나무마다 바로 옆(위아래 양옆) 텐트 하나씩 짝을 지어 친다. 텐트끼리는 대각선까지 붙으면 안 된다.
   - 줄과 칸 끝 숫자는 그 줄 텐트 수. 답은 하나뿐인 판만 낸다(전수로 둘째 답이 없는지 확인).
   - 칸을 누르면 빈칸, 텐트, 잔디 표시가 돈다. 확인을 누르면 맞았는지 알려 준다. 첫 확인에 맞으면 별 둘, 두 번째면 별 하나.
   - 친구(우정 1단계)와 오면 한 번, 아직 안 친 텐트 자리 하나를 쳐 준다(why tentPlot, 우정 +2, 별 둘 +3). 수고비 13000 + 별마다 2500.
   이벤트 tentPlot {stars, friend, first, pay, checks}
   API: KRPG.tentPlot = {open(), start(friend), tap(i), check(), hint(), cur(), solveAll, valid, make, state}
   저장 "kaist.tentplot.v1"  끄기 ?tentplot=0, 시험 ?tentplotany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tentplot=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.tentplot.v1", ANY = /[?&]tentplotany=1\b/.test(location.search), PLACE = "doan-gwanjeo", W = 6, N = 36;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nb4 = i => { const x = i % W, y = (i / W) | 0, o = []; if (y > 0) o.push(i - W); if (y < W - 1) o.push(i + W); if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); return o; };
  const touch = (a, b) => Math.abs(a % W - b % W) <= 1 && Math.abs(((a / W) | 0) - ((b / W) | 0)) <= 1;
  // 나무와 텐트가 하나씩 짝이 되는지(이분 매칭)
  function paired(trees, tents) {
    if (trees.length !== tents.length) return false;
    const match = new Map();
    const aug = (t, seen) => { for (const c of nb4(t)) { if (!tents.includes(c) || seen.has(c)) continue; seen.add(c); if (!match.has(c) || aug(match.get(c), seen)) { match.set(c, t); return true; } } return false; };
    return trees.every(t => aug(t, new Set()));
  }
  // 판 P = {trees, rows, cols}. 텐트 목록이 규칙에 맞는지
  function valid(P, tents) {
    const T = [...tents].sort((a, b) => a - b);
    for (let i = 0; i < T.length; i++) { if (P.trees.includes(T[i])) return false; for (let j = i + 1; j < T.length; j++) if (touch(T[i], T[j])) return false; }
    for (let r = 0; r < W; r++) if (T.filter(t => ((t / W) | 0) === r).length !== P.rows[r]) return false;
    for (let c = 0; c < W; c++) if (T.filter(t => t % W === c).length !== P.cols[c]) return false;
    return paired(P.trees, T);
  }
  // 답을 limit개까지 찾는다
  function solveAll(P, limit = 2) {
    const cand = []; for (let i = 0; i < N; i++) if (!P.trees.includes(i) && nb4(i).some(j => P.trees.includes(j))) cand.push(i);
    const out = [], pick = [], rc = Array(W).fill(0), cc = Array(W).fill(0);
    const rowLeft = r => cand.filter(i => ((i / W) | 0) === r);
    (function go(k) {
      if (out.length >= limit) return;
      if (k === cand.length) { if (rc.every((v, r) => v === P.rows[r]) && cc.every((v, c) => v === P.cols[c]) && paired(P.trees, pick)) out.push(pick.slice()); return; }
      const i = cand[k], r = (i / W) | 0, c = i % W;
      // 이 줄 마지막 후보를 지나면 줄 수가 맞아야
      const lastInRow = rowLeft(r).pop() === i;
      if (rc[r] < P.rows[r] && cc[c] < P.cols[c] && !pick.some(t => touch(t, i))) {
        pick.push(i); rc[r]++; cc[c]++;
        if (!lastInRow || rc[r] === P.rows[r]) go(k + 1);
        pick.pop(); rc[r]--; cc[c]--;
      }
      if (!lastInRow || rc[r] === P.rows[r]) go(k + 1);
    })(0);
    return out;
  }
  function make(seed) {
    let v = mix("tp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 300; t++) {
      const want = 6 + R(2), tents = [];
      for (let j = 0; j < 200 && tents.length < want; j++) { const c = R(N); if (!tents.some(x => touch(x, c))) tents.push(c); }
      if (tents.length < want) continue;
      const trees = []; let ok = true;
      for (const c of tents) { const opts = nb4(c).filter(x => !tents.includes(x) && !trees.includes(x)); if (!opts.length) { ok = false; break; } trees.push(opts[R(opts.length)]); }
      if (!ok) continue;
      const P = { trees: trees.sort((a, b) => a - b), rows: Array(W).fill(0), cols: Array(W).fill(0) };
      tents.forEach(c => { P.rows[(c / W) | 0]++; P.cols[c % W]++; });
      const sols = solveAll(P, 2); if (sols.length !== 1) continue;
      return { ...P, ans: sols[0].sort((a, b) => a - b) };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, mark: Array(N).fill(0), checks: 0, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 0 빈칸, 1 텐트, 2 잔디
    function tap(i) {
      const c = S.cur; i = +i; if (!c || !(i >= 0 && i < N) || c.P.trees.includes(i)) return null;
      c.mark[i] = (c.mark[i] + 1) % 3; save(); return c.mark[i];
    }
    const tents = c => c.mark.map((m, i) => m === 1 ? i : -1).filter(i => i >= 0);
    function check() {
      const c = S.cur; if (!c) return null; c.checks++;
      if (!valid(c.P, tents(c))) { save(); return { ok: false, checks: c.checks }; }
      const stars = c.checks === 1 ? 2 : c.checks === 2 ? 1 : 0, pay = 13000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("캠핑장 텐트 배정", "Campsite tent plots"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "tentPlot");
      K.rpg?.addXP?.(20 + stars * 12, L("텐트 자리 배정", "Tent plots"));
      K.emit("tentPlot", { stars, friend: c.friend, first: S.n === 1, pay, checks: c.checks });
      return { ok: true, stars, pay, checks: c.checks };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const i = c.P.ans.find(x => c.mark[x] !== 1); if (i == null) return null;
      c.hinted = true; c.mark[i] = 1; save(); return { i };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tentplot"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⛺ 갑천 캠핑장 텐트 자리", "⛺ Gapcheon campsite plots")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, cnt = tents(c);
        parts.push(el("p", "letter", L(`나무마다 바로 옆에 텐트 하나. 텐트끼리는 대각선도 붙으면 안 돼요. 끝 숫자는 그 줄 텐트 수. 칸을 누르면 텐트, 잔디, 빈칸 차례. 텐트 ${cnt.length}/${P.trees.length}, 확인 ${c.checks}번.`, `One tent right beside each tree. Tents can't touch, not even diagonally. Edge numbers count tents in that line. Tap a cell to cycle tent, grass, empty. Tents ${cnt.length}/${P.trees.length}, checks ${c.checks}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${W + 1},44px);gap:3px;justify-content:center;margin:6px 0`;
        const num = (x, okv) => { const s = el("div", null, String(x)); s.style.cssText = `width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;color:${okv ? "#4ade80" : "#fde68a"}`; return s; };
        for (let r = 0; r < W; r++) {
          for (let x = 0; x < W; x++) {
            const i = r * W + x, tree = P.trees.includes(i), m = c.mark[i], b = el("button"); b.type = "button";
            b.textContent = tree ? "🌳" : m === 1 ? "⛺" : m === 2 ? "🌱" : "";
            if (!tree) b.dataset.cell = i;
            b.style.cssText = `width:44px;height:44px;border-radius:6px;font-size:22px;border:1px solid #365314;background:${tree ? "#14532d" : m === 2 ? "#4d7c0f" : m === 1 ? "#fef3c7" : "#3f6212"}`;
            if (!tree) b.onclick = () => { tap(i); open(); };
            g.append(b);
          }
          g.append(num(P.rows[r], cnt.filter(t => ((t / W) | 0) === r).length === P.rows[r]));
        }
        for (let x = 0; x < W; x++) g.append(num(P.cols[x], cnt.filter(t => t % W === x).length === P.cols[x]));
        g.append(el("span"));
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 확인", "✅ Check"), () => { const z = check(); note = !z ? null : z.ok ? L(`딱 맞았어요! 확인 ${z.checks}번. 관리소장님이 배치도를 게시판에 붙인다. 별 ${z.stars}개, 수고비 ${z.pay.toLocaleString()}원.`, `Spot on! ${z.checks} checks. The manager pins the plan to the board. ${z.stars} stars, ${z.pay.toLocaleString()} won.`) : L("어딘가 틀렸어요. 나무 짝, 줄 숫자, 텐트끼리 붙은 데가 없는지 다시 보세요.", "Something's off. Recheck tree pairs, line counts, and touching tents."); open(); });
        cb.dataset.go = "check"; r2.append(cb);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 말뚝 하나를 박았어요. "여긴 이거 말고 답이 없어."`, `${nm(c.friend)} drives in one stake. "Nothing else works here."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 9~13시, 도안 갑천 캠핑장에서 텐트 자리 배정을 도울 사람을 찾아요.", "Sundays 09:00-13:00, the Gapcheon campsite in Doan needs help assigning tent plots."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배치도는 끝났어요. 텐트들이 나무 그늘마다 하나씩 서 있다.", "This week's plan is done. A tent stands in every tree's shade."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배정 일은 9~13시예요. 오후 손님 오기 전에.", "Plot work runs 09:00-13:00, before afternoon guests."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 관저 동네로 가야 해요. 버스를 타 보세요.", "Head to Doan-Gwanjeo. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("관리소장님: \"손님마다 나무 그늘 하나씩은 줘야 해. 텐트끼리 붙으면 밤새 싸우니까 대각선도 띄우고. 줄마다 들어갈 수는 내가 적어 놨어.\"", "Manager: \"Every group gets one tree's shade. Keep tents apart, even diagonally, or they argue all night. I wrote how many go in each line.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⛺ 배치도 받기", "⛺ Take the plan"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⛺", color: "#bef264", t: L("텐트 자리 배정 중", "Assigning tent plots"), m: L(`확인 ${S.cur.checks}번`, `${S.cur.checks} checks`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "⛺", color: "#bef264", t: L("갑천 캠핑장 텐트 배정", "Campsite tent plots"), m: L("일 9~13시, 도안 관저", "Sun 09:00-13:00, Doan-Gwanjeo"), go: open, later: h() < 7 };
    });
    K.tentPlot = { open, start, tap, check, hint, cur, solveAll, valid, make, get state() { return S; } };
  });
})();
