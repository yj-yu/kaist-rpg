/* campus-markerpanel.js: 🧷 생명과학과(E6-3) 미생물 실습 조교 알바. 화요일 9~12시, 주마다 한 번, 건물 카드.
   - 균주 여럿과 생화학 검사 후보(젖당, 포도당, 운동성, 카탈레이스 ...). 검사마다 어느 균주가 양성(+)인지 표로 나온다.
   - 검사를 골라 모든 균주의 +/- 줄이 서로 다르게, 검사 수는 가장 적게(시험 덮개, test cover). 판 둘(균주 6 x 검사 7, 균주 8 x 검사 9).
   - "지금 가장 많이 가르는 검사부터" 고르는 쉬운 길(greedy)이 최소보다 하나 이상 더 쓰는 판만 낸다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 검사 하나를 정답 쪽으로 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 markerPanel {stars, friend, first, pay}
   API: KRPG.markerPanel = {open(), start(friend), tap(j), check(), reset(), hint(), cur(), patterns, best, greedy, verdict, make, state}
   저장 "kaist.markerpanel.v1"  끄기 ?markerpanel=0, 시험 ?markerpanelany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]markerpanel=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.markerpanel.v1", ANY = /[?&]markerpanelany=1\b/.test(location.search), CODE = "E6-3";
  const TESTS = [["젖당", "Lac"], ["포도당", "Glu"], ["운동성", "Mot"], ["카탈", "Cat"], ["옥시", "Oxi"], ["인돌", "Ind"], ["H2S", "H2S"], ["시트르", "Cit"], ["요소", "Ure"]];
  const STR = "ABCDEFGH";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };

  // P: {n 균주 수, t[j] 검사 j에 양성인 균주 비트}. sel: 고른 검사 비트
  const patterns = (P, sel) => Array.from({ length: P.n }, (_, i) => P.t.map((m, j) => (sel >> j & 1) ? (m >> i & 1 ? "+" : "-") : "").join(""));
  const splits = (P, sel) => new Set(patterns(P, sel)).size === P.n;
  function best(P) {
    const M = P.t.length; let bk = M + 1, all = [];
    for (let s = 0; s < 1 << M; s++) { const k = bits(s); if (k > bk || !splits(P, s)) continue; if (k < bk) { bk = k; all = []; } all.push(s); }
    return { k: bk, sols: all };
  }
  // 지금 같은 줄로 묶인 균주 쌍을 가장 많이 가르는 검사부터(같으면 앞 검사)
  function greedy(P) {
    let sel = 0;
    const pairs = s => { const p = patterns(P, s); let c = 0; for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) if (p[a] === p[b]) c++; return c; };
    while (!splits(P, sel)) {
      let bj = -1, bv = Infinity; for (let j = 0; j < P.t.length; j++) { if (sel >> j & 1) continue; const v = pairs(sel | 1 << j); if (v < bv) { bv = v; bj = j; } }
      if (bj < 0) return Infinity; sel |= 1 << bj;
    }
    return bits(sel);
  }
  function verdict(P, sel) {
    const p = patterns(P, sel);
    for (let a = 0; a < P.n; a++) for (let b = a + 1; b < P.n; b++) if (p[a] === p[b]) return { ok: false, same: [a, b] };
    const k = bits(sel), o = best(P).k; if (k > o) return { ok: false, more: k, opt: o };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("mk" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, M) => {
      for (let t = 0; t < 3000; t++) {
        const tt = Array.from({ length: M }, () => { let m; do { m = R(1 << n); } while (bits(m) < 2 || bits(m) > n - 2); return m; });
        if (new Set(tt).size < M) continue;
        const P = { n, t: tt }; if (!splits(P, (1 << M) - 1)) continue;
        const B = best(P); if (greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(6, 7), q = one(8, 9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(j) { const c = S.cur; j = +j; if (!c || !(j >= 0 && j < c.ps[c.i].t.length)) return null; c.sel ^= 1 << j; save(); return !!(c.sel >> j & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.sel);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("미생물 실습 조교 알바", "Microbiology lab TA shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "markerPanel");
      K.rpg?.addXP?.(20 + stars * 12, L("미생물 실습", "Microbiology lab"));
      K.emit("markerPanel", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 지금 고른 것과 가장 가까운 최소 답 하나로 한 칸: 남는 검사를 먼저 빼고, 없으면 빠진 검사를 넣음
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const extra = c.sel & diff, pick = extra || diff, j = 31 - Math.clz32(pick & -pick);
      c.sel ^= 1 << j; c.hinted = c.i; save(); return { j, on: !!(c.sel >> j & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "markerpanel"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧷 미생물 실습: 균주 가르기", "🧷 Microbiology lab: telling strains apart")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const tn = j => L(TESTS[j][0], TESTS[j][1]);
    const doneMsg = z => z.end ? L(`실습 검사표가 나왔어요. 조교 선생님이 "시약 값 아꼈다"며 웃는다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The lab test sheet is done. The head TA grins, "You saved on reagents." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 판은 맞아요. 다음 판.", "This sheet is right. Next one.");
    const why = z => z.same ? L(`균주 ${STR[z.same[0]]}, ${STR[z.same[1]]}의 결과 줄이 똑같아요. 둘을 가를 검사가 필요해요.`, `Strains ${STR[z.same[0]]} and ${STR[z.same[1]]} have the same results. You need a test that splits them.`) : L(`다 갈렸지만 검사 ${z.more}개예요. ${z.opt}개로도 돼요.`, `All split, but with ${z.more} tests. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], M = P.t.length, p = patterns(P, c.sel), dup = new Set(p.filter((x, a) => p.indexOf(x) !== a));
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 위 단추로 검사를 고르면 그 줄만 켜져요. 균주마다 오른쪽 결과 줄이 모두 다르게, 검사는 가장 적게. 빨간 줄은 아직 안 갈린 균주. 고른 검사 ${bits(c.sel)}개, 틀린 점검 ${c.miss}번.`, `Sheet ${c.i + 1}/2. Pick tests with the top buttons. Make every strain's result line on the right different, with the fewest tests. Red rows are not split yet. ${bits(c.sel)} tests picked, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:22px repeat(${M},1fr) 64px;gap:2px;max-width:360px;margin:6px auto;align-items:center;font-size:12px`;
        g.append(el("div"));
        for (let j = 0; j < M; j++) {
          const on = !!(c.sel >> j & 1), b = el("button", null, tn(j)); b.type = "button"; b.dataset.test = j;
          b.style.cssText = `padding:6px 0;font-size:10px;border-radius:5px;writing-mode:vertical-rl;min-height:48px;color:${on ? "#0f172a" : "#e2e8f0"};background:${on ? "#a7f3d0" : "#334155"};border:1px solid #475569`;
          b.onclick = () => { tap(j); open(); }; g.append(b);
        }
        g.append(el("div", "sub", L("결과", "Result")));
        for (let i = 0; i < P.n; i++) {
          const bad = dup.has(p[i]), lab = el("div", null, STR[i]); lab.style.cssText = `font-weight:800;text-align:center;color:${bad ? "#fca5a5" : "#e2e8f0"}`; g.append(lab);
          for (let j = 0; j < M; j++) {
            const on = !!(c.sel >> j & 1), pos = !!(P.t[j] >> i & 1), q = el("div", null, pos ? "+" : "-");
            q.style.cssText = `text-align:center;border-radius:4px;font-weight:800;padding:3px 0;color:${on ? (pos ? "#065f46" : "#7f1d1d") : "#64748b"};background:${on ? (pos ? "#d1fae5" : "#fee2e2") : "transparent"}`; g.append(q);
          }
          const r = el("div", null, p[i] || "?"); r.dataset.row = i; r.style.cssText = `font-family:monospace;font-weight:800;text-align:center;border-radius:4px;color:#0f172a;background:${bad ? "#fca5a5" : "#e0f2fe"}`; g.append(r);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 끄기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${jo(tn(z.j), "을", "를")} ${z.on ? "켰어요" : "껐어요"}. "처음에 많이 가르는 검사가 끝까지 좋은 건 아니야. 마지막에 남는 쌍을 같이 봐."`, `${nm(c.friend)} turns ${tn(z.j)} ${z.on ? "on" : "off"}. "The test that splits the most at first isn't always best. Look at the pairs left at the end."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 9~12시, 생명과학과 미생물 실습 검사표를 짤 조교를 찾아요.", "Tuesdays 9:00-12:00, the Biological Sciences microbiology lab needs a TA to plan test sheets."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 검사표는 다 짰어요. 배양기 안에서 균주들이 자라는 중.", "This week's test sheets are done. The strains are growing in the incubator."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("미생물 실습 조교는 9~12시예요.", "The microbiology lab runs 9:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("실습 담당 조교: \"이름표가 떨어진 균주들이야. 생화학 검사로 하나하나 가려내야 하는데 시약이 비싸. 다 가를 수 있는 가장 적은 검사 묶음을 골라 줘. 많이 가르는 것부터 집으면 꼭 하나가 남더라.\"", "Head TA: \"These strains lost their labels. We tell them apart with biochemical tests, but reagents are pricey. Pick the smallest set of tests that splits them all. Grabbing the one that splits the most first always leaves one extra.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧷 검사표 받기", "🧷 Take the sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#markerpanel-card")?.remove();
      const box = el("div", "fact"); box.id = "markerpanel-card";
      const b = btn(L("🧷 미생물 실습 조교 알바", "🧷 Microbiology lab TA shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧷", color: "#a7f3d0", t: L("균주 가를 검사 고르는 중", "Picking strain tests"), m: L(`판 ${S.cur.i + 1}/2`, `Sheet ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🧷", color: "#a7f3d0", t: L("미생물 실습 조교 알바", "Microbiology lab TA shift"), m: L("화 9~12시, 생명과학과(E6-3)", "Tue 9:00-12:00, E6-3"), go: open, later: h() < 7 };
    });
    K.markerPanel = { open, start, tap, check, reset, hint, cur, patterns, best, greedy, verdict, make, get state() { return S; } };
  });
})();
