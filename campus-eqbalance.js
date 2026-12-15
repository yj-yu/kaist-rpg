/* campus-eqbalance.js: ⚛️ 자연과학동(E6) 일반화학 실험 예습 퀴즈 채점 보조 알바. 월요일 13~16시, 주마다 한 번, 건물 카드.
   - 새내기 예습지에 나올 화학 반응식의 계수를 맞춘다. 원소마다 왼쪽과 오른쪽 원자 수가 같고, 계수는 가장 작은 자연수(공약수 1)여야 한다.
   - 판 둘: 쉬운 식(물질 3~5개) 하나, 어려운 식(물질 4~5개) 하나. 답은 하나뿐(배수 빼고).
   - 물질마다 − + 단추로 계수를 바꾼다. 아래 원소 표가 양쪽 수를 보여 준다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 계수 하나를 맞게 고쳐 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 eqBalance {stars, friend, first, pay}
   API: KRPG.eqBalance = {open(), start(friend), step(k, d), check(), reset(), hint(), cur(), parse, tally, solve, make, EQS, state}
   저장 "kaist.eqbalance.v1"  끄기 ?eqbalance=0, 시험 ?eqbalanceany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]eqbalance=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.eqbalance.v1", ANY = /[?&]eqbalanceany=1\b/.test(location.search), CODE = "E6", MAXC = 13;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // [왼쪽 물질들, 오른쪽 물질들]
  const EASY = [[["H2", "O2"], ["H2O"]], [["N2", "H2"], ["NH3"]], [["CH4", "O2"], ["CO2", "H2O"]], [["Fe", "O2"], ["Fe2O3"]], [["Al", "O2"], ["Al2O3"]], [["C3H8", "O2"], ["CO2", "H2O"]], [["KClO3"], ["KCl", "O2"]], [["Mg", "HCl"], ["MgCl2", "H2"]], [["Na", "H2O"], ["NaOH", "H2"]], [["CaCO3", "HCl"], ["CaCl2", "H2O", "CO2"]], [["P4", "O2"], ["P2O5"]], [["H2O2"], ["H2O", "O2"]]];
  const HARD = [[["C2H6", "O2"], ["CO2", "H2O"]], [["C6H12O6", "O2"], ["CO2", "H2O"]], [["Fe2O3", "CO"], ["Fe", "CO2"]], [["Al", "HCl"], ["AlCl3", "H2"]], [["NH3", "O2"], ["NO", "H2O"]], [["C4H10", "O2"], ["CO2", "H2O"]], [["Cu", "HNO3"], ["Cu(NO3)2", "NO", "H2O"]], [["Ca(OH)2", "H3PO4"], ["Ca3(PO4)2", "H2O"]], [["Al", "CuSO4"], ["Al2(SO4)3", "Cu"]], [["C2H5OH", "O2"], ["CO2", "H2O"]], [["Fe", "H2O"], ["Fe3O4", "H2"]], [["Pb(NO3)2"], ["PbO", "NO2", "O2"]]];
  const EQS = { EASY, HARD };

  function parse(f) {
    let i = 0;
    const num = () => { let s = ""; while (i < f.length && /\d/.test(f[i])) s += f[i++]; return s ? +s : 1; };
    const group = () => {
      const out = {};
      while (i < f.length && f[i] !== ")") {
        if (f[i] === "(") { i++; const g = group(); i++; const n = num(); for (const k in g) out[k] = (out[k] || 0) + g[k] * n; }
        else { let e = f[i++]; while (i < f.length && /[a-z]/.test(f[i])) e += f[i++]; const n = num(); out[e] = (out[e] || 0) + n; }
      }
      return out;
    };
    return group();
  }
  // 원소별 [왼쪽, 오른쪽] 원자 수
  function tally(Q, co) {
    const t = {}, sp = [...Q[0], ...Q[1]];
    sp.forEach((f, k) => { const side = k < Q[0].length ? 0 : 1, a = parse(f); for (const e in a) { t[e] = t[e] || [0, 0]; t[e][side] += a[e] * co[k]; } });
    return t;
  }
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const balanced = (Q, co) => Object.values(tally(Q, co)).every(([l, r]) => l === r);
  function solve(Q) {
    const n = Q[0].length + Q[1].length, co = new Array(n).fill(1); let found = null;
    const go = k => { if (found) return; if (k === n) { if (balanced(Q, co) && co.reduce(gcd) === 1) found = co.slice(); return; } for (let v = 1; v <= MAXC && !found; v++) { co[k] = v; go(k + 1); } };
    go(0);
    return found;
  }
  const solved = new Map();
  const answer = Q => { const k = JSON.stringify(Q); if (!solved.has(k)) solved.set(k, solve(Q)); return solved.get(k); };
  function make(seed) {
    let v = mix("eq" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    return [EASY[R(EASY.length)], HARD[R(HARD.length)]].map(Q => ({ q: Q, sol: answer(Q) }));
  }
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  const pretty = f => f.replace(/\d/g, x => SUB[+x]);

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const blank = P => new Array(P.q[0].length + P.q[1].length).fill(1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps || ps.some(p => !p.sol)) return null;
      S.cur = { ps, i: 0, co: blank(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function step(k, dv) { const c = S.cur; if (!c || !(k >= 0 && k < c.co.length)) return null; c.co[k] = Math.max(1, Math.min(MAXC, c.co[k] + dv)); save(); return c.co[k]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], t = tally(P.q, c.co), off = Object.keys(t).filter(e => t[e][0] !== t[e][1]), g = c.co.reduce(gcd);
      if (off.length || g > 1) { c.miss++; save(); return { off, g, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.co = blank(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("화학 예습지 채점 알바", "Chem prelab grading shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "eqBalance");
      K.rpg?.addXP?.(20 + stars * 12, L("반응식 계수 맞추기", "Balancing equations"));
      K.emit("eqBalance", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.co = blank(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const k = P.sol.findIndex((s, j) => s !== c.co[j]); if (k < 0) return null;
      c.co[k] = P.sol[k]; c.hinted = c.i; save(); return { k, v: P.sol[k], f: [...P.q[0], ...P.q[1]][k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "eqbalance"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⚛️ 반응식 계수 맞추기", "⚛️ Balancing equations")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`예습지 정답란이 다 찼다. 실험 조교가 "이제 새내기들이 덜 헷갈리겠다"며 커피 한 잔을 건넨다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The prelab answer key is complete. The lab TA hands you a coffee: "The freshmen will be less lost now." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 식은 맞아요. 다음 식.", "This one balances. Next equation.");
    const why = z => z.off.length ? L(`아직 안 맞는 원소: ${z.off.join(", ")}`, `Elements still off: ${z.off.join(", ")}`) : L(`맞긴 한데 모든 계수가 ${z.g}로 나뉘어요. 가장 작은 수로 줄여요.`, `It balances, but every coefficient divides by ${z.g}. Reduce to the smallest numbers.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], sp = [...P.q[0], ...P.q[1]], t = tally(P.q, c.co);
        parts.push(el("p", "letter", L(`식 ${c.i + 1}/2. 물질마다 − + 로 계수를 바꿔요. 원소마다 왼쪽과 오른쪽 원자 수가 같고, 계수는 가장 작은 자연수로. 틀린 점검 ${c.miss}번.`, `Equation ${c.i + 1}/2. Use − + to set each coefficient. Every element needs the same atom count on both sides, with the smallest whole numbers. Wrong checks: ${c.miss}.`)));
        const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;margin:8px 0";
        sp.forEach((f, k) => {
          if (k === P.q[0].length) row.append(el("span", null, "→"));
          else if (k > 0) row.append(el("span", null, "+"));
          const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;align-items:center;background:#1e293b;border:1px solid #475569;border-radius:8px;padding:3px 4px";
          const up = btn("+", () => { step(k, 1); open(); }); up.dataset.up = k; up.style.cssText = "padding:0 8px;font-size:14px;line-height:18px";
          const dn = btn("−", () => { step(k, -1); open(); }); dn.dataset.dn = k; dn.style.cssText = "padding:0 8px;font-size:14px;line-height:18px";
          const lab = el("div", null, `${c.co[k] > 1 ? c.co[k] : ""}${pretty(f)}`); lab.dataset.sp = k; lab.style.cssText = "font-size:15px;font-weight:800;color:#fef3c7;padding:2px 0;min-width:30px;text-align:center";
          box.append(up, lab, dn); row.append(box);
        });
        parts.push(row);
        const tb = el("div"); tb.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;justify-content:center";
        Object.keys(t).forEach(e => { const [l, r] = t[e], ok = l === r, s = el("span", null, `${e} ${l} : ${r}`); s.dataset.el = e; s.style.cssText = `padding:3px 8px;border-radius:10px;font-size:13px;font-weight:700;background:${ok ? "#166534" : "#7f1d1d"};color:#f8fafc`; tb.append(s); });
        parts.push(tb);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 모두 1로", "🔄 All to 1"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${pretty(z.f)} 계수는 ${z.v}. "한 군데에만 나오는 원소부터 맞추고, 산소나 수소처럼 여기저기 나오는 건 맨 나중에."`, `${nm(c.friend)}: the coefficient for ${pretty(z.f)} is ${z.v}. "Balance elements that appear in just one place first. Save oxygen and hydrogen, which show up everywhere, for last."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 13~16시, 자연과학동 일반화학 실험실이 예습지 정답을 맞춰 줄 학생을 찾아요.", "Mondays 13:00-16:00, the general chemistry lab in E6 needs a student to work out the prelab answer key."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 예습지는 끝났어요. 실험대 위에 비커가 엎어져 말라 간다.", "This week's prelab is done. Beakers dry upside down on the bench."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("채점 보조 알바는 13~16시예요.", "The grading shift runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("일반화학 실험 조교: \"이번 주 예습지에 반응식이 두 개 나가. 정답 계수 좀 맞춰 줘. 배수로 맞춘 건 오답 처리하니까 꼭 가장 작은 수로.\"", "General chem TA: \"Two equations go out on this week's prelab. Please work out the answer key. Multiples count as wrong, so use the smallest numbers.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⚛️ 예습지 받기", "⚛️ Take the prelab sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#eqbalance-card")?.remove();
      const box = el("div", "fact"); box.id = "eqbalance-card";
      const b = btn(L("⚛️ 화학 예습지 채점 알바", "⚛️ Chem prelab grading shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⚛️", color: "#a78bfa", t: L("반응식 계수 맞추는 중", "Balancing equations"), m: L(`식 ${S.cur.i + 1}/2`, `Equation ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "⚛️", color: "#a78bfa", t: L("화학 예습지 채점 알바", "Chem prelab grading shift"), m: L("월 13~16시, 자연과학동(E6)", "Mon 13:00-16:00, E6"), go: open, later: h() < 11 };
    });
    K.eqBalance = { open, start, step, check, reset, hint, cur, parse, tally, solve, make, EQS, get state() { return S; } };
  });
})();
