/* campus-fairbooths.js: 🛖 대전역 중앙시장 연말 나눔 장터 부스 고르기 봉사. 일요일 10~13시, 주마다 한 번, 대전역, 중앙시장 300m 안.
   - 부스마다 걷힐 기부금(만원)이 있고, 부스를 열려면 빌려야 할 장비(천막, 발전기, 난로 등)가 있다. 장비는 여러 부스가 같이 쓴다.
   - 기부금 합에서 빌린 장비 값을 뺀 남는 돈이 가장 크게 부스를 고른다(최대 닫힌 집합, project selection). 판 둘(부스 7과 장비 5, 부스 9와 장비 7).
   - "기부금 큰 부스부터 보고 남는 게 있으면 연다"(greedy)는 덜 남는 판만 낸다. 혼자선 손해인 부스도 장비를 나눠 쓰면 남는다.
   - 부스를 누르면 열고 닫는다. 필요한 장비는 저절로 빌린다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최선 쪽으로 부스 하나를 바꿔 준다(why fairBooths, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 fairBooths {stars, friend, first}
   API: KRPG.fairBooths = {open(), start(friend), tap(b), check(), reset(), hint(), cur(), value, best, greedy, make, state}
   저장 "kaist.fairbooths.v1"  끄기 ?fairbooths=0, 시험 ?fairboothsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fairbooths=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.fairbooths.v1", ANY = /[?&]fairboothsany=1\b/.test(location.search), PLACE = "station-market";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const W = x => (x * 10000).toLocaleString();
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };
  const BOOTHS = [["붕어빵", "Fish-shaped buns"], ["군고구마", "Roasted sweet potatoes"], ["어묵", "Fish cake skewers"], ["뜨개 목도리", "Knitted scarves"], ["헌책", "Used books"], ["손글씨 카드", "Handwritten cards"], ["귤", "Tangerines"], ["호떡", "Sweet pancakes"], ["팥죽", "Red bean porridge"], ["털양말", "Wool socks"], ["식혜", "Sweet rice drink"], ["가래떡", "Rice cake sticks"]];
  const GEAR = [["⛺", "천막", "Tent"], ["🔌", "발전기", "Generator"], ["🔥", "가스 버너", "Gas burner"], ["♨️", "난로", "Heater"], ["🪑", "긴 탁자", "Long table"], ["💡", "전구 줄", "String lights"], ["🧊", "보냉 상자", "Cooler box"]];

  // P: {bs: [{p 기부금, need 장비 비트, nm 이름 번호}], eq: [{c 값, g 장비 번호}]}, sel: 연 부스 비트
  function value(P, sel) {
    let p = 0, need = 0; P.bs.forEach((b, i) => { if (sel >> i & 1) { p += b.p; need |= b.need; } });
    let c = 0; P.eq.forEach((e, j) => { if (need >> j & 1) c += e.c; });
    return { p, c, v: p - c, need };
  }
  function best(P) {
    let bv = -1e9, sols = [];
    for (let s = 0; s < 1 << P.bs.length; s++) { const v = value(P, s).v; if (v > bv) { bv = v; sols = []; } if (v === bv) sols.push(s); }
    return { v: bv, sols };
  }
  function greedy(P) {
    const ord = P.bs.map((b, i) => i).sort((a, b) => P.bs[b].p - P.bs[a].p || a - b); let sel = 0;
    for (const i of ord) if (value(P, sel | 1 << i).v > value(P, sel).v) sel |= 1 << i;
    return value(P, sel).v;
  }
  function make(seed) {
    let v = mix("fb" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const pick = (n, k) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
    const one = (nb, ne) => {
      for (let t = 0; t < 6000; t++) {
        const names = pick(BOOTHS.length, nb), gs = pick(GEAR.length, ne).sort((a, b) => a - b);
        const eq = gs.map(g => ({ c: 4 + R(9), g }));
        const bs = names.map(nm => { let need = 0; const k = 1 + R(3); while (bits(need) < k) need |= 1 << R(ne); return { p: 4 + R(11), need, nm }; });
        let all = 0; bs.forEach(b => all |= b.need); if (all !== (1 << ne) - 1) continue;
        const P = { bs, eq }, B = best(P);
        if (B.v < 5 || greedy(P) >= B.v || value(P, (1 << nb) - 1).v >= B.v) continue;
        const sb = B.sols[0]; if (bits(sb) < 3 || bits(sb) === nb) continue;
        return { ...P, opt: B.v, sol: sb };
      }
      return null;
    };
    const p = one(7, 5), q = one(9, 7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const bname = b => L(BOOTHS[b.nm][0], BOOTHS[b.nm][1]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(b) { const c = S.cur; b = +b; if (!c) return null; const P = c.ps[c.i]; if (!(b >= 0 && b < P.bs.length)) return null; c.sel ^= 1 << b; save(); return !!(c.sel >> b & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], z = value(P, c.sel);
      if (z.v < P.opt) { c.miss++; save(); return { v: z.v, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fairBooths");
      K.rpg?.addXP?.(25 + stars * 12, L("중앙시장 나눔 장터 봉사", "Central Market charity fair volunteering"));
      K.emit("fairBooths", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pk = (diff & ~c.sel) || diff, b = 31 - Math.clz32(pk & -pk);
      c.sel ^= 1 << b; c.hinted = c.i; save(); return { b, on: !!(c.sel >> b & 1), name: bname(P.bs[b]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fairbooths"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛖 중앙시장 나눔 장터", "🛖 Central Market charity fair")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`상인회장님이 모금함을 흔들며 "올해 연탄은 넉넉하겠다" 한다. 붕어빵 한 봉지가 손에 들려 있다. 별 ${z.end.stars}개, 봉사 2시간.`, `The merchants' association head shakes the donation box: "Plenty of coal briquettes this year." Somehow a bag of fish-shaped buns ends up in your hands. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 장터 계획은 맞아요. 다음 장터.", "This fair plan is right. Next one.");
    const why = z => L(`남는 돈: 지금 ${z.v}만원. ${z.opt}만원까지 남길 수 있어요.`, `Net: ${W(z.v)} won now. You can reach ${W(z.opt)} won.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], z = value(P, c.sel);
        parts.push(el("p", "letter", L(`장터 ${c.i + 1}/2. 부스를 누르면 열고 닫아요. 부스마다 걷힐 기부금과 필요한 장비가 있고, 장비는 한 번 빌리면 여러 부스가 같이 써요. 기부금에서 장비 값을 뺀 남는 돈이 가장 크게. 틀린 점검 ${c.miss}번.`, `Fair ${c.i + 1}/2. Tap a booth to open or close it. Each booth brings donations and needs some gear; rented gear is shared by every booth. Maximize donations minus gear cost. Wrong checks: ${c.miss}.`)));
        const sum = el("p", "sub", L(`기부금 ${z.p}만원, 장비 ${z.c}만원, 남는 돈: ${z.v}만원`, `Donations ${W(z.p)}, gear ${W(z.c)}, net: ${W(z.v)} won`)); sum.style.fontWeight = "800"; parts.push(sum);
        const gr = el("div"); gr.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0";
        P.eq.forEach((e, j) => { const on = !!(z.need >> j & 1), t = el("span", null, `${GEAR[e.g][0]} ${L(GEAR[e.g][1], GEAR[e.g][2])} ${e.c}`); t.dataset.gear = j; t.style.cssText = `padding:3px 7px;border-radius:10px;font-size:13px;font-weight:700;background:${on ? "#fbbf24" : "#334155"};color:${on ? "#1c1917" : "#cbd5e1"}`; gr.append(t); });
        parts.push(gr);
        const bl = el("div"); bl.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:5px;max-width:340px;margin:6px auto";
        P.bs.forEach((b, i) => {
          const on = !!(c.sel >> i & 1), gs = P.eq.map((e, j) => b.need >> j & 1 ? GEAR[e.g][0] : "").join("");
          const x = el("button", null, `${on ? "✅" : "▫️"} ${bname(b)} +${b.p}\n${gs}`); x.type = "button"; x.dataset.booth = i;
          x.style.cssText = `white-space:pre-line;padding:6px 4px;font-size:13px;font-weight:700;border-radius:8px;color:#f8fafc;background:${on ? "#b45309" : "#1e293b"};border:1px solid ${on ? "#fbbf24" : "#475569"}`;
          x.onclick = () => { tap(i); open(); }; bl.append(x);
        });
        parts.push(bl);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const q = check(); if (q?.done) note = doneMsg(q); else if (q) note = why(q); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 닫기", "🔄 Close all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const q = hint(); if (q) note = L(`${nm(c.friend)}: ${q.name} 부스 ${q.on ? "열기" : "닫기"}. "혼자선 손해인 부스도 이미 빌린 장비를 같이 쓰면 남아. 장비 하나씩 놓고 그걸 쓰는 부스들을 묶어서 봐."`, `${nm(c.friend)}: ${q.on ? "open" : "close"} the ${q.name} booth. "A booth that loses money alone can pay off when it shares gear you already rented. Look at each piece of gear and the booths that use it together."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 10~13시, 중앙시장 상인회가 연말 나눔 장터 부스를 같이 고를 봉사자를 찾아요.", "Sundays 10:00-13:00, the Central Market merchants need helpers to plan booths for the year-end charity fair."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 장터 계획은 끝났어요. 천막 아래로 김이 피어오른다.", "This week's fair is planned. Steam rises under the tents."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장터 준비 봉사는 10~13시예요.", "Fair prep runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역, 중앙시장 동네로 가요.", "Head to Daejeon Station and Central Market."))); return frame(parts); }
      parts.push(el("p", null, L("상인회장님: \"모은 돈은 전부 연탄 사는 데 써. 부스마다 걷힐 돈은 대충 아는데, 천막이랑 발전기 빌리는 값이 만만찮아. 큰 부스부터 따져 보면 꼭 덜 남더라고.\"", "Merchants' association head: \"Every won goes to coal briquettes for winter. We roughly know what each booth brings, but tents and generators cost a lot. Sizing up the big booths first always leaves us with less.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛖 장터 계획표 받기", "🛖 Take the fair plans"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛖", color: "#fbbf24", t: L("나눔 장터 부스 고르는 중", "Planning fair booths"), m: L(`장터 ${S.cur.i + 1}/2`, `Fair ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🛖", color: "#fbbf24", t: L("중앙시장 나눔 장터 봉사", "Central Market charity fair volunteering"), m: L("일 10~13시, 대전역, 중앙시장", "Sun 10:00-13:00, Daejeon Station"), go: open, later: h() < 8 };
    });
    K.fairBooths = { open, start, tap, check, reset, hint, cur, value, best, greedy, make, get state() { return S; } };
  });
})();
