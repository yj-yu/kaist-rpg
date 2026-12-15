/* campus-wirebond.js: 〰️ 나노종합기술원(E19) 칩 금선 본딩 보조 알바. 금요일 10~13시, 주마다 한 번, 건물 카드.
   - 위 줄은 칩 패드, 아래 줄은 패키지 다리. 패드마다 이어야 할 다리가 정해져 있다(같은 글자).
   - 이번 시제품은 한 층이라 금선끼리 엇갈리면 안 된다. 엇갈림 없이 가장 많은 금선을 잇는다(가장 긴 증가 부분 수열, 다리 놓기).
   - "짧은 금선부터 엇갈리지 않으면 잇기"(greedy)는 덜 잇는 판만 낸다. 판 둘(패드 8개, 11개).
   - 패드를 누르면 금선을 잇고 다시 누르면 뗀다. 엇갈린 금선은 빨갛게. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최선 쪽으로 금선 하나를 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 wireBond {stars, friend, first, pay}
   API: KRPG.wireBond = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), cross, best, greedy, make, state}
   저장 "kaist.wirebond.v1"  끄기 ?wirebond=0, 시험 ?wirebondany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wirebond=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.wirebond.v1", ANY = /[?&]wirebondany=1\b/.test(location.search), CODE = "E19";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  const ABC = "ABCDEFGHIJKL";

  // P: {p[] 위 패드 i가 이을 아래 다리 자리}, sel: 이은 패드 비트
  const crossPair = (P, i, j) => (i - j) * (P.p[i] - P.p[j]) < 0;
  function cross(P, sel) {
    let n = 0, bad = 0;
    for (let i = 0; i < P.p.length; i++) for (let j = i + 1; j < P.p.length; j++) if (sel >> i & 1 && sel >> j & 1 && crossPair(P, i, j)) { n++; bad |= 1 << i | 1 << j; }
    return { n, bad };
  }
  function best(P) {
    const n = P.p.length, f = new Array(n).fill(1);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (P.p[j] < P.p[i]) f[i] = Math.max(f[i], f[j] + 1);
    const k = Math.max(...f), sols = [];
    for (let s = 0; s < 1 << n; s++) if (bits(s) === k && !cross(P, s).n) sols.push(s);
    return { k, sols };
  }
  function greedy(P) {
    const n = P.p.length, ord = P.p.map((_, i) => i).sort((a, b) => Math.abs(a - P.p[a]) - Math.abs(b - P.p[b]) || a - b); let sel = 0;
    for (const i of ord) if (!cross(P, sel | 1 << i).n) sel |= 1 << i;
    return bits(sel);
  }
  function make(seed) {
    let v = mix("wb" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 6000; t++) {
        const p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
        const P = { p }, B = best(P);
        if (B.k < 4 || B.k > n - 3 || greedy(P) >= B.k || B.sols.length > 6) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const a = one(8), b = one(11);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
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
    function tap(i) { const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 0 && i < P.p.length)) return null; c.sel ^= 1 << i; save(); return !!(c.sel >> i & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], x = cross(P, c.sel).n, k = bits(c.sel);
      if (x || k < P.opt) { c.miss++; save(); return { x, k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("칩 금선 본딩 알바", "Chip wire bonding shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "wireBond");
      K.rpg?.addXP?.(20 + stars * 12, L("금선 본딩", "Wire bonding"));
      K.emit("wireBond", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pk = (diff & c.sel) || diff, i = 31 - Math.clz32(pk & -pk);
      c.sel ^= 1 << i; c.hinted = c.i; save(); return { i, on: !!(c.sel >> i & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wirebond"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("〰️ 칩 금선 본딩", "〰️ Chip wire bonding")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`현미경 아래 금선들이 가지런히 휘어 있다. 담당 연구원이 "한 층짜리로 이만큼이면 됐다"며 시험 지그에 칩을 꽂는다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Under the microscope the gold wires arc in neat rows. The engineer says, "That's plenty for a single layer," and clips the chip into the test jig. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 칩은 됐어요. 다음 칩.", "This chip is done. Next one.");
    const why = z => z.x ? L(`엇갈린 금선이 ${z.x}쌍 있어요. 한 층이라 닿으면 합선돼요.`, `${z.x} pairs of wires cross. On one layer they'd short.`) : L(`엇갈림은 없지만 ${z.k}가닥이에요. ${z.opt}가닥까지 이을 수 있어요.`, `No crossings, but only ${z.k} wires. You can bond ${z.opt}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.p.length, W = 320, gap = (W - 20) / n, X = i => 10 + gap * (i + 0.5), Y0 = 34, Y1 = 196, bad = cross(P, c.sel).bad;
        parts.push(el("p", "letter", L(`칩 ${c.i + 1}/2. 위 패드를 누르면 같은 글자의 아래 다리까지 금선을 잇고, 다시 누르면 떼요. 한 층이라 금선끼리 엇갈리면 안 돼요. 엇갈림 없이 가장 많이. 이은 금선 ${bits(c.sel)}가닥, 틀린 점검 ${c.miss}번.`, `Chip ${c.i + 1}/2. Tap a top pad to bond a wire down to the lead with the same letter; tap again to remove it. One layer only, so wires must not cross. Bond as many as possible. ${bits(c.sel)} wires bonded, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:230px;margin:6px auto`;
        let svg = `<svg width="${W}" height="230" style="position:absolute;left:0;top:0"><rect x="4" y="14" width="${W - 8}" height="34" rx="5" fill="#334155"/><rect x="4" y="186" width="${W - 8}" height="30" rx="4" fill="#1e293b" stroke="#475569"/>`;
        for (let i = 0; i < n; i++) {
          const on = !!(c.sel >> i & 1), x0 = X(i), x1 = X(P.p[i]);
          svg += `<path d="M${x0},${Y0 + 14} C${x0},${Y0 + 80} ${x1},${Y1 - 70} ${x1},${Y1 - 6}" fill="none" stroke="${on ? (bad >> i & 1 ? "#ef4444" : "#facc15") : "#64748b"}" stroke-width="${on ? 3 : 1}" stroke-dasharray="${on ? "" : "3 4"}"/>`;
          svg += `<rect x="${x1 - 9}" y="${Y1 - 8}" width="18" height="26" rx="2" fill="#cbd5e1"/><text x="${x1 - 4}" y="${Y1 + 10}" font-size="12" font-weight="800" fill="#0f172a">${ABC[i]}</text>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let i = 0; i < n; i++) {
          const on = !!(c.sel >> i & 1), b = el("button", null, ABC[i]); b.type = "button"; b.dataset.pad = i;
          b.style.cssText = `position:absolute;left:${X(i) - 12}px;top:${Y0 - 14}px;width:24px;height:28px;padding:0;border-radius:4px;font-size:12px;font-weight:800;color:${on ? "#1c1917" : "#f8fafc"};background:${on ? (bad >> i & 1 ? "#f87171" : "#facc15") : "#0f172a"};border:1px solid #94a3b8`;
          b.onclick = () => { tap(i); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 떼기", "🔄 Remove all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${ABC[z.i]} 금선 ${z.on ? "잇기" : "떼기"}. "짧은 것부터 이으면 긴 줄 하나가 여럿을 막아. 왼쪽부터 다리 자리가 계속 오른쪽으로만 가는 가장 긴 줄을 찾아."`, `${nm(c.friend)}: ${z.on ? "bond" : "remove"} wire ${ABC[z.i]}. "Bond the short ones first and one stray wire blocks many. Find the longest run where, going left to right, the leads only move right."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, 나노종합기술원 패키징실에서 시제품 칩 금선 본딩을 도울 학생을 찾아요.", "Fridays 10:00-13:00, the NanoFab packaging room needs a student to help wire-bond prototype chips."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 칩은 다 붙였어요. 현미경 불이 꺼져 있다.", "This week's chips are bonded. The microscope light is off."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("본딩 보조 알바는 10~13시예요.", "The bonding shift runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("패키징실 연구원: \"이번 시제품은 한 층짜리라 금선이 엇갈리면 합선이야. 못 잇는 패드는 다음 판에서 하고, 이번엔 엇갈림 없이 최대한 많이 이어 줘. 짧은 것부터 이으면 꼭 덜 붙더라.\"", "Packaging engineer: \"This prototype has one layer, so crossing wires short out. Skip pads we can't reach this round, but bond as many as you can without crossings. Doing the short ones first always ends up with fewer.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("〰️ 방진복 입고 들어가기", "〰️ Suit up and go in"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#wirebond-card")?.remove();
      const box = el("div", "fact"); box.id = "wirebond-card";
      const b = btn(L("〰️ 칩 금선 본딩 알바", "〰️ Chip wire bonding shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "〰️", color: "#facc15", t: L("금선 본딩 중", "Bonding wires"), m: L(`칩 ${S.cur.i + 1}/2`, `Chip ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "〰️", color: "#facc15", t: L("칩 금선 본딩 알바", "Chip wire bonding shift"), m: L("금 10~13시, 나노종합기술원(E19)", "Fri 10:00-13:00, E19"), go: open, later: h() < 8 };
    });
    K.wireBond = { open, start, tap, check, reset, hint, cur, cross, best, greedy, make, get state() { return S; } };
  });
})();
