/* campus-gearbox.js: 🏎️ 자동차기술대학원 실험동(N7-5) 감속기 시제품 조립 알바. 목요일 14~17시, 주마다 한 번, 건물 카드.
   - 모터 축은 분당 720번 돈다. 축과 축 사이 거리가 정해져 있어 맞물리는 두 기어의 톱니 수 합은 늘 60이어야 한다.
   - 단마다 앞 축에 거는 기어(톱니 a)와 뒤 축에 거는 기어(톱니 b)를 골라 속도가 a/b배가 된다. 바구니 기어로 바퀴 축을 목표 속도에 맞춘다(기어비 퍼즐).
   - 판 둘(2단, 3단). 바구니에 미끼 기어가 섞여 있고, 단 묶음으로 맞는 답이 하나뿐인 판만 낸다(1:1 단이나 서로 되돌리는 두 단은 정답에 없음).
   - 바구니 기어를 고르고 빈 자리를 눌러 건다. 건 기어를 누르면 뺀다. 확인에서 틀리면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 단 하나를 걸어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 gearBox {stars, friend, first, pay}
   API: KRPG.gearBox = {open(), start(friend), pick(j), slot(k), check(), reset(), hint(), cur(), rpm, ways, make, state}
   저장 "kaist.gearbox.v1"  끄기 ?gearbox=0, 시험 ?gearboxany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gearbox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.gearbox.v1", ANY = /[?&]gearboxany=1\b/.test(location.search), CODE = "N7-5";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TEETH = [12, 15, 18, 20, 24, 30, 36, 40, 42, 45, 48], SUM = 60, IN = 720;

  // 단 목록 st = [[a, b], ...]에서 마지막 축 rpm(나눠떨어지지 않으면 소수)
  const rpm = st => st.reduce((v, [a, b]) => v * a / b, IN);
  // 바구니 tray로 k단을 만들어 target이 되는 서로 다른 단 묶음(순서 무시) 모음
  function ways(tray, k, target) {
    const out = new Set(), used = new Array(tray.length).fill(false), cur = [];
    const go = (s, num, den) => {
      if (s === k) { if (IN * num === target * den) out.add(cur.map(p => p.join(":")).sort().join(",")); return; }
      for (let i = 0; i < tray.length; i++) if (!used[i]) for (let j = 0; j < tray.length; j++) if (j !== i && !used[j] && tray[i] + tray[j] === SUM) {
        used[i] = used[j] = true; cur.push([tray[i], tray[j]]); go(s + 1, num * tray[i], den * tray[j]); cur.pop(); used[i] = used[j] = false;
      }
    };
    go(0, 1, 1); return out;
  }
  function make(seed) {
    let v = mix("gb1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const pairs = TEETH.filter(a => a * 2 !== SUM && TEETH.includes(SUM - a)).map(a => [a, SUM - a]);
    const one = (k, extra) => {
      for (let t = 0; t < 3000; t++) {
        const sol = []; for (let s = 0; s < k; s++) sol.push(pairs[R(pairs.length)]);
        if (sol.some(([a, b], x) => sol.some(([c, d], y) => y > x && a === d && b === c))) continue;
        let num = IN, den = 1; sol.forEach(([a, b]) => { num *= a; den *= b; }); if (num % den) continue;
        const target = num / den; if (target === IN || target > 3000 || target < 20) continue;
        const tray = sol.flat(); for (let e = 0; e < extra; e++) tray.push(TEETH[R(TEETH.length)]);
        for (let i = tray.length - 1; i > 0; i--) { const j = R(i + 1); [tray[i], tray[j]] = [tray[j], tray[i]]; }
        if (ways(tray, k, target).size === 1) return { k, tray, target, sol };
      }
      return null;
    };
    const p = one(2, 3), q = one(3, 4);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ at: new Array(P.k * 2).fill(-1), sel: -1 });
    const stages = (P, b) => { const o = []; for (let s = 0; s < P.k; s++) { const x = b.at[s * 2], y = b.at[s * 2 + 1]; o.push(x < 0 || y < 0 ? null : [P.tray[x], P.tray[y]]); } return o; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(j) { const c = S.cur; j = +j; if (!c) return null; const b = c.b; if (!(j >= 0 && j < c.ps[c.i].tray.length) || b.at.includes(j)) return null; b.sel = b.sel === j ? -1 : j; save(); return b.sel; }
    function slot(k) {
      const c = S.cur; k = +k; if (!c) return null; const b = c.b; if (!(k >= 0 && k < b.at.length)) return null;
      if (b.sel < 0) { if (b.at[k] < 0) return null; b.at[k] = -1; save(); return { off: true }; }
      b.at[k] = b.sel; b.sel = -1; save(); return { on: true };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], st = stages(P, c.b);
      if (st.some(x => !x)) return { blank: true };
      const slip = st.filter(([a, b]) => a + b !== SUM).length, out = rpm(st), hit = IN * st.reduce((v, x) => v * x[0], 1) === P.target * st.reduce((v, x) => v * x[1], 1);
      if (slip || !hit) { c.miss++; save(); return { slip, out, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("감속기 조립 알바", "Gearbox assembly shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "gearBox");
      K.rpg?.addXP?.(20 + stars * 12, L("감속기 조립", "Gearbox assembly"));
      K.emit("gearBox", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b, st = stages(P, b);
      // 아직 정답 단이 걸리지 않은 정답 단 하나를, 아직 맞게 걸리지 않은 자리에
      const left = P.sol.map(p => p.join(":")); st.forEach(x => { if (x) { const k = left.indexOf(x.join(":")); if (k >= 0) left.splice(k, 1); } });
      if (!left.length) return null; const [ta, tb] = left[0].split(":").map(Number);
      let s = st.findIndex(x => !x || !P.sol.some(p => p.join(":") === x.join(":"))); if (s < 0) return null;
      b.at[s * 2] = -1; b.at[s * 2 + 1] = -1;
      const take = t => { let j = P.tray.findIndex((x, q) => x === t && !b.at.includes(q)); if (j < 0) { const k = b.at.findIndex(q => q >= 0 && P.tray[q] === t); if (k >= 0) { j = b.at[k]; b.at[k] = -1; } } return j; };
      const ja = take(ta); b.at[s * 2] = ja; const jb = take(tb); b.at[s * 2 + 1] = jb; b.sel = -1;
      c.hinted = c.i; save(); return { s, a: ta, b: tb };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gearbox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏎️ 자동차 실험동 감속기", "🏎️ N7-5 gearbox")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const fmt = x => Number.isInteger(x) ? `${x}` : x.toFixed(1);
    const doneMsg = z => z.end ? L(`모터를 켜자 바퀴 축이 목표 속도로 부드럽게 돈다. 대학원생 선배: "소리 좋다. 기어 하나 안 갈리네." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The motor starts and the wheel shaft spins smoothly at the target speed. Grad student: "Sounds great. Not a single gear grinding." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("바퀴 축이 목표 속도로 돈다. 다음 시제품은 3단이에요.", "The wheel shaft hits the target speed. The next prototype has three stages.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, st = stages(P, b);
        parts.push(el("p", "letter", L(`시제품 ${c.i + 1}/2. 모터 ${IN}rpm, 바퀴 축 목표 ${P.target}rpm. 맞물리는 두 기어 톱니 합은 ${SUM}. 단마다 앞 축 기어 톱니 a, 뒤 축 기어 톱니 b면 속도가 a/b배. 틀린 확인 ${c.miss}번.`, `Prototype ${c.i + 1}/2. Motor ${IN} rpm, wheel shaft target ${P.target} rpm. Meshing gears' teeth must add to ${SUM}. Each stage multiplies speed by a/b (front gear a teeth, back gear b). Wrong checks: ${c.miss}.`)));
        const line = el("div"); line.style.cssText = "display:flex;flex-direction:column;gap:6px;margin:6px 0";
        let v = IN;
        for (let s = 0; s < P.k; s++) {
          const row = el("div"); row.style.cssText = "display:flex;align-items:center;gap:6px;padding:6px;border-radius:10px;background:#1e293b";
          const ax = el("div", null, L(`축${s} ${fmt(v)}rpm`, `Shaft ${s} ${fmt(v)} rpm`)); ax.style.cssText = "width:92px;font-size:12px;color:#94a3b8"; row.append(ax);
          [0, 1].forEach(q => {
            const k = s * 2 + q, j = b.at[k], t = btn(j < 0 ? (q ? L("뒤", "back") : L("앞", "front")) : `⚙${P.tray[j]}`, () => { slot(k); open(); });
            t.dataset.slot = k; t.style.cssText += `;width:64px;height:44px;padding:0;font-size:${j < 0 ? 13 : 17}px;font-weight:800;background:${j < 0 ? "#0f172a" : "#475569"};border:2px ${j < 0 ? "dashed #64748b" : "solid #cbd5e1"}`;
            row.append(t);
          });
          const x = st[s], ok = x && x[0] + x[1] === SUM; if (x && ok) v = v * x[0] / x[1];
          const m = el("div", null, !x ? "" : ok ? `x${x[0]}/${x[1]}` : L("안 맞물림", "won't mesh")); m.style.cssText = `font-size:12px;color:${!x ? "#94a3b8" : ok ? "#86efac" : "#fca5a5"}`; row.append(m);
          line.append(row);
        }
        const fin = st.every(x => x && x[0] + x[1] === SUM);
        const o = el("div", null, L(`바퀴 축: ${fin ? fmt(v) + "rpm" : "?"} / 목표 ${P.target}rpm`, `Wheel shaft: ${fin ? fmt(v) + " rpm" : "?"} / target ${P.target} rpm`)); o.style.cssText = `font-weight:800;color:${fin && Math.abs(v - P.target) < 1e-6 ? "#86efac" : "#fde68a"}`; line.append(o);
        parts.push(line);
        const tray = el("div", "row"); tray.style.cssText = "flex-wrap:wrap;gap:6px;justify-content:center";
        P.tray.forEach((x, j) => {
          const used = b.at.includes(j), t = btn(`⚙${x}`, () => { pick(j); open(); }); t.dataset.tray = j; t.disabled = used;
          t.style.cssText += `;min-width:54px;opacity:${used ? 0.3 : 1};background:${b.sel === j ? "#ca8a04" : "#334155"};border:2px solid ${b.sel === j ? "#fde047" : "#475569"}`;
          tray.append(t);
        });
        parts.push(tray);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 시운전", "✅ Test run"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈 자리가 있어요.", "Some slots are still empty."); else if (z?.slip) note = L("드르륵. 맞물리지 않는 단이 있어 기어가 헛돈다.", "Grrrk. A stage doesn't mesh and the gears slip."); else if (z) note = L(`바퀴 축이 ${fmt(z.out)}rpm으로 돈다. 목표랑 다르다.`, `The wheel shaft spins at ${fmt(z.out)} rpm. Not the target.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.a}:${z.b} 단은 내가 걸었어. "목표 속도를 모터 속도로 나눠서 분수로 봐. 단마다 곱해지는 분수로 쪼개면 돼."`, `${nm(c.friend)}: I hung the ${z.a}:${z.b} stage. "Write target over motor speed as a fraction, then split it into one fraction per stage."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, 자동차기술대학원 실험동에서 감속기 시제품 조립을 도울 학생을 찾아요.", "Thursdays 14:00-17:00, the N7-5 automotive lab needs a student to help assemble gearbox prototypes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시제품은 다 조립했어요. 실험동에 기름 냄새만 남았다.", "This week's prototypes are built. Only the smell of oil is left."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조립 알바는 14~17시예요.", "The assembly shift runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("대학원생 선배: \"축 간격이 고정이라 맞물리는 기어 둘의 톱니 합이 60이어야 해. 바구니엔 다른 시제품 기어도 섞여 있으니까 조심하고. 바퀴 축 속도만 딱 맞추면 돼.\"", "Grad student: \"The shaft spacing is fixed, so two meshing gears have to add up to 60 teeth. The bin has gears from other prototypes mixed in, so be careful. Just get the wheel shaft speed exactly right.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏎️ 기어 바구니 받기", "🏎️ Take the gear bin"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#gearbox-card")?.remove();
      const box = el("div", "fact"); box.id = "gearbox-card";
      const b = btn(L("🏎️ 감속기 조립 알바", "🏎️ Gearbox assembly shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏎️", color: "#b91c1c", t: L("감속기 조립 중", "Assembling a gearbox"), m: L(`시제품 ${S.cur.i + 1}/2`, `Prototype ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🏎️", color: "#b91c1c", t: L("감속기 조립 알바", "Gearbox assembly shift"), m: L("목 14~17시, 자동차 실험동(N7-5)", "Thu 14:00-17:00, N7-5"), go: open, later: h() < 12 };
    });
    K.gearBox = { open, start, pick, slot, check, reset, hint, cur, rpm, ways, make, get state() { return S; } };
  });
})();
