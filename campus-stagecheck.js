/* campus-stagecheck.js: 🔊 노천극장(W9) 겨울 버스킹 음향 점검 알바. 토요일 13~16시, 주마다 한 번, 건물 카드.
   - 공연 팀마다 무대 옆에 와 있을 수 있는 시간(30분 칸 구간)이 있다. 음향 담당이 점검을 한 번 하면 그때 와 있는 팀은 모두 점검받는다.
   - 모든 팀이 한 번은 점검받게, 점검 횟수를 가장 적게 고른다(구간 찌르기, interval stabbing). 판 둘(팀 8, 팀 11, 10~18시 16칸).
   - "아직 안 받은 팀이 가장 많이 몰린 때부터"(greedy)는 한 번 더 하는 판만 낸다.
   - 위 시각 단추로 점검을 넣고 뺀다. 점검받은 팀 막대는 초록. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최선 쪽으로 점검 시각 하나를 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 stageCheck {stars, friend, first, pay}
   API: KRPG.stageCheck = {open(), start(friend), tap(t), check(), reset(), hint(), cur(), hit, best, greedy, make, state}
   저장 "kaist.stagecheck.v1"  끄기 ?stagecheck=0, 시험 ?stagecheckany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stagecheck=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stagecheck.v1", ANY = /[?&]stagecheckany=1\b/.test(location.search), CODE = "W9", T = 16;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  const clock = t => `${10 + (t >> 1)}:${t & 1 ? "30" : "00"}`;
  const TEAMS = [["통기타 듀오", "Acoustic duo"], ["아카펠라", "A cappella"], ["재즈 트리오", "Jazz trio"], ["밴드 동아리", "Club band"], ["마술 공연", "Magic act"], ["비트박스", "Beatbox"], ["국악 동아리", "Korean music club"], ["댄스 팀", "Dance crew"], ["우쿨렐레 모임", "Ukulele circle"], ["현악 사중주", "String quartet"], ["랩 동아리", "Rap club"], ["합창 소모임", "Small choir"], ["마임", "Mime"]];

  // P: {iv: [[a, b, 팀 이름 번호]] a~b칸(포함)}, sel: 점검 시각 비트(0..15)
  const hit = (P, sel) => P.iv.map(([a, b]) => { for (let t = a; t <= b; t++) if (sel >> t & 1) return true; return false; });
  function optK(P) {
    const ord = P.iv.map((v, i) => i).sort((x, y) => P.iv[x][1] - P.iv[y][1]); let last = -1, k = 0;
    for (const i of ord) if (P.iv[i][0] > last) { last = P.iv[i][1]; k++; }
    return k;
  }
  function best(P) {
    const ord = P.iv.map((v, i) => i).sort((x, y) => P.iv[x][1] - P.iv[y][1]); let last = -1, k = 0;
    for (const i of ord) if (P.iv[i][0] > last) { last = P.iv[i][1]; k++; }
    const sols = []; for (let s = 0; s < 1 << T; s++) if (bits(s) === k && hit(P, s).every(Boolean)) sols.push(s);
    return { k, sols };
  }
  function greedy(P) {
    let sel = 0, k = 0;
    while (!hit(P, sel).every(Boolean)) {
      const h = hit(P, sel); let bt = -1, bv = 0;
      for (let t = 0; t < T; t++) { const v = P.iv.filter(([a, b], i) => !h[i] && a <= t && t <= b).length; if (v > bv) { bv = v; bt = t; } }
      sel |= 1 << bt; k++;
    }
    return k;
  }
  function make(seed) {
    let v = mix("sc" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 6000; t++) {
        const nm = Array.from({ length: TEAMS.length }, (_, i) => i); for (let i = nm.length - 1; i > 0; i--) { const j = R(i + 1); [nm[i], nm[j]] = [nm[j], nm[i]]; }
        const iv = Array.from({ length: n }, (_, i) => { const len = 1 + R(5), a = R(T - len + 1); return [a, a + len - 1, nm[i]]; }).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        const P = { iv }, k = optK(P);
        if (k < 3 || greedy(P) <= k) continue;
        const B = best(P); if (B.sols.length > 40) continue;
        return { ...P, opt: k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(8), q = one(11);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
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
    function tap(t) { const c = S.cur; t = +t; if (!c || !(t >= 0 && t < T)) return null; c.sel ^= 1 << t; save(); return !!(c.sel >> t & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = hit(P, c.sel).filter(x => !x).length, k = bits(c.sel);
      if (left || k > P.opt) { c.miss++; save(); return { left, k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("노천극장 음향 점검 알바", "Outdoor theater sound check shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "stageCheck");
      K.rpg?.addXP?.(20 + stars * 12, L("음향 점검", "Sound check"));
      K.emit("stageCheck", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pk = (diff & c.sel) || diff, k = 31 - Math.clz32(pk & -pk);
      c.sel ^= 1 << k; c.hinted = c.i; save(); return { t: k, on: !!(c.sel >> k & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stagecheck"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔊 노천극장 음향 점검", "🔊 Outdoor theater sound check")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 팀까지 마이크 소리가 깨끗하다. 입김 사이로 첫 곡이 울리자 객석에서 핫팩 든 손이 올라간다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The mic sounds clean for every team. The first song rings out through the frosty air and hands holding hand warmers go up in the seats. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 공연 날은 됐어요. 다음 날.", "This show day works. Next one.");
    const why = z => z.left ? L(`아직 점검 못 받은 팀이 ${z.left}팀 있어요.`, `${z.left} teams haven't had a check yet.`) : L(`다 받았지만 ${z.k}번 했어요. ${z.opt}번이면 돼요.`, `Everyone's checked, but it took ${z.k} checks. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], hs = hit(P, c.sel), CW = 15, LW = 64;
        parts.push(el("p", "letter", L(`공연 ${c.i + 1}/2. 막대는 팀마다 무대 옆에 와 있는 시간(10~18시, 30분 칸). 위 칸을 누르면 그 시각에 점검해요. 그때 와 있는 팀은 모두 받아요. 모든 팀이 받게, 점검은 가장 적게. 점검 ${bits(c.sel)}번, 틀린 점검 ${c.miss}번.`, `Show ${c.i + 1}/2. Bars show when each team waits by the stage (10:00-18:00, 30-minute slots). Tap a top slot to run a check then; every team present gets checked. Check everyone with as few checks as possible. ${bits(c.sel)} checks, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:${LW}px repeat(${T},${CW}px);gap:1px;justify-content:center;margin:6px auto;font-size:11px`;
        g.append(el("div"));
        for (let t = 0; t < T; t++) { const l = el("div", null, t % 4 === 0 ? String(10 + (t >> 1)) : ""); l.style.cssText = "color:#94a3b8;font-size:10px"; g.append(l); }
        g.append(el("div"));
        for (let t = 0; t < T; t++) {
          const on = !!(c.sel >> t & 1), b = el("button", null, on ? "🔊" : ""); b.type = "button"; b.dataset.slot = t; b.setAttribute("aria-label", clock(t));
          b.style.cssText = `height:24px;padding:0;font-size:11px;border-radius:3px;background:${on ? "#fde047" : "#334155"};border:1px solid #64748b`;
          b.onclick = () => { tap(t); open(); }; g.append(b);
        }
        P.iv.forEach(([a, b0, k], i) => {
          const lb = el("div", null, L(TEAMS[k][0], TEAMS[k][1])); lb.style.cssText = `white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;color:${hs[i] ? "#86efac" : "#e2e8f0"};font-weight:700;padding-right:3px`; g.append(lb);
          for (let t = 0; t < T; t++) { const q = el("div"); const inn = t >= a && t <= b0, on = c.sel >> t & 1; q.style.cssText = `height:15px;border-radius:2px;background:${inn ? (hs[i] ? "#22c55e" : "#94a3b8") : on ? "rgba(253,224,71,.18)" : "#1e293b"}`; g.append(q); }
        });
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${clock(z.t)} 점검 ${z.on ? "넣기" : "빼기"}. "사람 제일 많을 때부터 하면 일찍 가는 팀을 놓쳐. 가장 먼저 떠나는 팀이 떠나기 직전에 해."`, `${nm(c.friend)}: ${z.on ? "add" : "remove"} the ${clock(z.t)} check. "Go for the busiest moment and you miss teams who leave early. Check right before the first team to leave heads off."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 13~16시, 노천극장 겨울 버스킹 음향 점검을 도울 학생을 찾아요.", "Saturdays 13:00-16:00, the outdoor theater's winter busking needs help with sound checks."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 음향 점검은 끝났어요. 스피커에 덮개가 씌워져 있다.", "This week's sound checks are done. Covers sit on the speakers."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("음향 점검 알바는 13~16시예요.", "The sound check shift runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("공연 기획 동아리장: \"팀마다 와 있을 수 있는 시간이 다 달라. 점검 한 번 할 때마다 공연이 멈추니까 최대한 적게 해 줘. 사람 많이 몰릴 때 하자고 했더니 꼭 한 번 더 하게 되더라.\"", "Show club president: \"Every team can be here at different times. Each check pauses the show, so keep them few. We tried checking when the crowd peaks and always needed one more.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔊 큐시트 받기", "🔊 Take the cue sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#stagecheck-card")?.remove();
      const box = el("div", "fact"); box.id = "stagecheck-card";
      const b = btn(L("🔊 겨울 버스킹 음향 점검 알바", "🔊 Winter busking sound check shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔊", color: "#fde047", t: L("음향 점검 짜는 중", "Planning sound checks"), m: L(`공연 ${S.cur.i + 1}/2`, `Show ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🔊", color: "#fde047", t: L("노천극장 음향 점검 알바", "Outdoor theater sound check shift"), m: L("토 13~16시, 노천극장(W9)", "Sat 13:00-16:00, W9"), go: open, later: h() < 11 };
    });
    K.stageCheck = { open, start, tap, check, reset, hint, cur, hit, best, greedy, make, get state() { return S; } };
  });
})();
