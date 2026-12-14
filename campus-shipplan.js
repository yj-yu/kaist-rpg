/* campus-shipplan.js: 🚛 산업및시스템공학과(E2-2) 물류 실습 조교 알바. 수요일 15~18시, 주마다 한 번, 건물 카드.
   - 창고마다 보낼 상자 수, 매장마다 받을 상자 수가 정해져 있고, 창고에서 매장까지 상자 하나 값이 다르다.
   - 상자를 모두 보내면서 운송비가 가장 적게(수송 문제, 최소 비용 흐름으로 구함).
   - "북서쪽 모서리부터 채우기"와 "가장 싼 칸부터 채우기"(greedy) 둘 다 손해인 판만 낸다.
   - 판 둘(창고 둘 x 매장 셋, 창고 셋 x 매장 셋). 칸을 누르면 상자 하나 더(➕) 또는 빼기(➖), 모드 단추로 바꿈.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 어긋난 칸 하나를 정답 값으로 고쳐 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 shipPlan {stars, friend, first, pay}
   API: KRPG.shipPlan = {open(), start(friend), tap(i), mode(m), check(), reset(), hint(), cur(), cost, best, northwest, cheapest, make, state}
   저장 "kaist.shipplan.v1"  끄기 ?shipplan=0, 시험 ?shipplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shipplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.shipplan.v1", ANY = /[?&]shipplanany=1\b/.test(location.search), CODE = "E2-2";
  const WH = [["가 창고", "Depot A"], ["나 창고", "Depot B"], ["다 창고", "Depot C"]], ST = [["1호점", "Shop 1"], ["2호점", "Shop 2"], ["3호점", "Shop 3"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {sup[], dem[], c[i][j]}, x[i][j] 보내는 상자 수
  const cost = (P, x) => x.reduce((s, r, i) => s + r.reduce((t, v, j) => t + v * P.c[i][j], 0), 0);
  // 최소 비용 흐름(상자 하나씩 가장 싼 늘림 길, 벨만 포드)
  function best(P) {
    const m = P.sup.length, n = P.dem.length, x = P.sup.map(() => Array(n).fill(0)), su = P.sup.slice(), de = P.dem.slice();
    const total = P.sup.reduce((a, b) => a + b, 0);
    for (let u = 0; u < total; u++) {
      // 노드: 0..m-1 창고, m..m+n-1 매장. 출발은 남은 창고, 도착은 남은 매장
      const N = m + n, dist = Array(N).fill(Infinity), prev = Array(N).fill(-1);
      for (let i = 0; i < m; i++) if (su[i] > 0) dist[i] = 0;
      for (let it = 0; it < N; it++) {
        let ch = false;
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
          if (dist[i] + P.c[i][j] < dist[m + j]) { dist[m + j] = dist[i] + P.c[i][j]; prev[m + j] = i; ch = true; }
          if (x[i][j] > 0 && dist[m + j] - P.c[i][j] < dist[i]) { dist[i] = dist[m + j] - P.c[i][j]; prev[i] = m + j; ch = true; }
        }
        if (!ch) break;
      }
      let end = -1; for (let j = 0; j < n; j++) if (de[j] > 0 && (end < 0 || dist[m + j] < dist[m + end])) end = j;
      let v = m + end; de[end]--;
      while (true) { const p = prev[v]; if (p < 0) { su[v]--; break; } if (v >= m) x[p][v - m]++; else x[v][p - m]--; v = p; }
    }
    return { k: cost(P, x), x };
  }
  function northwest(P) {
    const su = P.sup.slice(), de = P.dem.slice(), x = P.sup.map(() => Array(P.dem.length).fill(0)); let i = 0, j = 0;
    while (i < su.length && j < de.length) { const q = Math.min(su[i], de[j]); x[i][j] += q; su[i] -= q; de[j] -= q; if (!su[i]) i++; else j++; }
    return cost(P, x);
  }
  function cheapest(P) {
    const su = P.sup.slice(), de = P.dem.slice(), x = P.sup.map(() => Array(P.dem.length).fill(0)), cells = [];
    P.c.forEach((r, i) => r.forEach((v, j) => cells.push([v, i, j]))); cells.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    for (const [, i, j] of cells) { const q = Math.min(su[i], de[j]); x[i][j] += q; su[i] -= q; de[j] -= q; }
    return cost(P, x);
  }
  function make(seed) {
    let v = mix("sp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (m, n, tot) => {
      for (let t = 0; t < 4000; t++) {
        const cut = k => { const s = Array(k).fill(1); for (let a = k; a < tot; a++) s[R(k)]++; return s; };
        const sup = cut(m), dem = cut(n), c = Array.from({ length: m }, () => Array.from({ length: n }, () => 1 + R(9)));
        const P = { sup, dem, c }, B = best(P);
        if (northwest(P) - B.k < 4 || cheapest(P) - B.k < 3) continue;
        return { ...P, best: B.k, sol: B.x };
      }
      return null;
    };
    const p = one(2, 3, 10), q = one(3, 3, 12);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.x = P.sup.map(() => Array(P.dem.length).fill(0)); c.minus = false; };
    const sums = (P, x) => ({ rs: x.map(r => r.reduce((a, b) => a + b, 0)), cs: P.dem.map((_, j) => x.reduce((a, r) => a + r[j], 0)) });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function mode(m) { const c = S.cur; if (!c) return null; c.minus = m == null ? !c.minus : !!m; save(); return c.minus; }
    function tap(k) {
      const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i], n = P.dem.length, i = (k / n) | 0, j = k % n;
      if (!(i >= 0 && i < P.sup.length && j >= 0 && j < n)) return null;
      if (c.minus) { if (!c.x[i][j]) return null; c.x[i][j]--; save(); return c.x[i][j]; }
      const s = sums(P, c.x); if (s.rs[i] >= P.sup[i] || s.cs[j] >= P.dem[j]) return "full";
      c.x[i][j]++; save(); return c.x[i][j];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], s = sums(P, c.x), left = P.dem.reduce((a, b) => a + b, 0) - s.cs.reduce((a, b) => a + b, 0), k = cost(P, c.x);
      if (left > 0 || k > P.best) { c.miss++; save(); return { left, k, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("물류 실습 조교 알바", "Logistics lab TA shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "shipPlan");
      K.rpg?.addXP?.(20 + stars * 12, L("물류 실습", "Logistics lab"));
      K.emit("shipPlan", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.dem.length;
      // 정답보다 많은 칸부터 줄이고, 없으면 모자란 칸을 채움
      let k = -1; for (let q = 0; q < P.sup.length * n && k < 0; q++) if (c.x[(q / n) | 0][q % n] > P.sol[(q / n) | 0][q % n]) k = q;
      if (k < 0) for (let q = 0; q < P.sup.length * n && k < 0; q++) if (c.x[(q / n) | 0][q % n] < P.sol[(q / n) | 0][q % n]) k = q;
      if (k < 0) return null; const i = (k / n) | 0, j = k % n; c.x[i][j] = P.sol[i][j]; c.hinted = c.i; save(); return { i, j, v: P.sol[i][j] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shipplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚛 물류 실습: 상자 보내기", "🚛 Logistics lab: shipping boxes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`실습 정답지가 나왔어요. 교수님이 "조교 답이 모범 답안이네" 하신다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The answer key is done. The instructor says, "The TA's answer is the model answer." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 문제는 풀었어요. 다음 문제.", "This problem is solved. Next one.");
    const why = z => z.left ? L(`아직 상자 ${z.left}개를 안 보냈어요.`, `${z.left} boxes not shipped yet.`) : L(`운송비가 ${z.k}만 원이에요. ${z.best}만 원까지 줄일 수 있어요.`, `Shipping costs ${z.k} (10k won). It can go down to ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], m = P.sup.length, n = P.dem.length, s = sums(P, c.x);
        parts.push(el("p", "letter", L(`문제 ${c.i + 1}/2. 칸 안 작은 숫자는 상자 하나 운송비(만 원). 칸을 누르면 상자를 하나 ${c.minus ? "빼요" : "더해요"}. 창고마다 다 보내고 매장마다 다 받게, 운송비는 가장 적게. 지금 ${cost(P, c.x)}만 원, 틀린 점검 ${c.miss}번.`, `Problem ${c.i + 1}/2. The small number in each cell is the cost per box (10k won). Tap a cell to ${c.minus ? "remove" : "add"} a box. Ship everything, fill every shop, at the lowest cost. Now ${cost(P, c.x)}, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:auto repeat(${n},1fr) auto;gap:3px;max-width:340px;margin:6px auto;align-items:center`;
        const lab = (t, sub) => { const b = el("div"); b.style.cssText = "font-size:12px;text-align:center;color:#e2e8f0"; b.append(el("div", null, t)); if (sub != null) b.append(el("div", "sub", sub)); return b; };
        g.append(el("div"));
        P.dem.forEach((dm, j) => g.append(lab(L(ST[j][0], ST[j][1]), `${s.cs[j]}/${dm}`)));
        g.append(el("div"));
        for (let i = 0; i < m; i++) {
          g.append(lab(L(WH[i][0], WH[i][1]), null));
          for (let j = 0; j < n; j++) {
            const k = el("button"); k.type = "button"; k.dataset.cell = i * n + j;
            k.innerHTML = `<small style="color:#64748b">${P.c[i][j]}</small><br><b style="font-size:18px">${c.x[i][j] || ""}</b>`;
            k.style.cssText = `padding:4px 0;border-radius:6px;min-height:52px;color:#0f172a;border:1px solid #475569;background:${c.x[i][j] ? "#fde68a" : "#f1f5f9"}`;
            k.onclick = () => { const r = tap(i * n + j); if (r === "full") note = L("그 창고나 매장은 이미 다 찼어요.", "That depot or shop is already full."); open(); };
            g.append(k);
          }
          g.append(lab(`${s.rs[i]}/${P.sup[i]}`, null));
        }
        parts.push(g);
        const r2 = el("div", "row");
        const mb = btn(c.minus ? L("➖ 빼기 모드", "➖ Remove mode") : L("➕ 더하기 모드", "➕ Add mode"), () => { mode(); open(); }); mb.dataset.go = "mode"; r2.append(mb);
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 비우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${L(WH[z.i][0], WH[z.i][1])}에서 ${L(ST[z.j][0], ST[z.j][1])}으로 가는 칸을 ${z.v}개로 고쳤어요. "제일 싼 칸만 먼저 꽉 채우면, 남은 상자가 비싼 길로 밀려나."`, `${nm(c.friend)} sets ${L(WH[z.i][0], WH[z.i][1])} to ${L(ST[z.j][0], ST[z.j][1])} at ${z.v}. "Fill only the cheapest cells first and the leftovers get pushed onto pricey routes."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 산업및시스템공학과 물류 실습 정답지를 만들 조교를 찾아요.", "Wednesdays 15:00-18:00, the Industrial and Systems Engineering logistics lab needs a TA to make answer keys."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 정답지는 다 만들었어요. 학생들이 벌써 채점을 기다린다.", "This week's answer key is done. Students are already waiting for grades."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("물류 실습 조교는 15~18시예요.", "The logistics lab runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("담당 교수: \"창고에서 매장으로 상자를 다 보내되 운송비를 가장 적게. 학생들은 표 왼쪽 위부터 채우거나 제일 싼 칸부터 채우는데, 둘 다 정답이 아니야. 정답지를 만들어 줘.\"", "Instructor: \"Ship every box from depots to shops at the lowest cost. Students fill from the top-left corner or from the cheapest cell, and neither is the answer. Make me the answer key.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚛 실습 문제 받기", "🚛 Take the problems"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#shipplan-card")?.remove();
      const box = el("div", "fact"); box.id = "shipplan-card";
      const b = btn(L("🚛 물류 실습 조교 알바", "🚛 Logistics lab TA shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚛", color: "#fde68a", t: L("상자 보낼 길 짜는 중", "Planning shipments"), m: L(`문제 ${S.cur.i + 1}/2`, `Problem ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🚛", color: "#fde68a", t: L("물류 실습 조교 알바", "Logistics lab TA shift"), m: L("수 15~18시, 산업및시스템공학과(E2-2)", "Wed 15:00-18:00, E2-2"), go: open, later: h() < 13 };
    });
    K.shipPlan = { open, start, tap, mode, check, reset, hint, cur, cost, best, northwest, cheapest, make, get state() { return S; } };
  });
})();
