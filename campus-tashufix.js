/* campus-tashufix.js: 🛻 타슈 재배치 새벽 알바. 평일 6~9시, 둔산(dunsan-tanbang 400m) 타슈 정비소에서 하루 한 번.
   - 출근 전에 자전거를 옮겨 놓는다. 트럭(한 번에 10대)으로 대여소 여섯 곳을 정해진 순서로 한 바퀴 돈다.
     대여소마다 지금 자전거 수와 아침에 있어야 할 수(목표)가 있다. 목표에서 한 대 차이까지는 맞춘 걸로 친다.
   - 먼저 정비소에서 몇 대를 싣고 나갈지 정한다(0~10). 대여소에서는 내리거나 싣고 다음으로 간다. 되돌아갈 수 없다.
     앞쪽 대여소가 모자라면 처음부터 실어 가야 하고, 트럭이 꽉 차면 남는 곳에서 못 싣는다.
   - 대여소 칸은 12대. 판은 숨은 풀이 하나를 거꾸로 돌려 만든다(make(seed)), 그래서 늘 여섯 곳 다 맞출 수 있다.
   - 일당 8,000원 + 맞춘 곳마다 1,500원, 다 맞추면 3,000원 더. 체력 능력치, XP.
   - make(seed) -> {st: [{b, t}], start}, run(st, start, moves) -> {b, load, ok, bad} 순수 함수. moves[i] = 그 대여소에 내린 수(음수면 실음).
   이벤트 tashuFix {ok, of, pay, first}
   API: KRPG.tashuFix = {open(), start(), setLoad(n), move(k), next(), cur(), make, run, state}  저장 "kaist.tashufix.v1"  끄기 ?tashufix=0, 시험 ?tashufixany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tashufix=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.tashufix.v1", ANY = /[?&]tashufixany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const CAP = 10, DOCK = 12, N = 6, BASE = 8000, PER = 1500, ALL = 3000;
  const NAMES = [["시청역 1번 출구", "City Hall Stn. Exit 1"], ["둔산 아파트 정문", "Dunsan apartment gate"], ["정부청사 북문", "Government Complex north gate"], ["탄방역", "Tanbang Station"], ["보라매 공원", "Boramae Park"], ["둔산 학원가", "Dunsan cram-school street"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 숨은 풀이(start, d[])를 먼저 정하고 거꾸로 지금 자전거 수를 만든다
  function make(seed) {
    for (let salt = 0; salt < 200; salt++) {
      const r = k => mix(seed + ":" + salt + ":" + k);
      const start = r(0) % (CAP + 1); let load = start; const st = [], d = [];
      let fine = true;
      for (let i = 0; i < N; i++) {
        let di = (r(10 + i) % 11) - 5; if (!di) di = i % 2 ? -2 : 2;
        if (load - di < 0 || load - di > CAP) di = load - (r(30 + i) % (CAP + 1));
        const t = 3 + r(20 + i) % 7, b = t - di;
        if (b < 0 || b > DOCK || !di) { fine = false; break; }
        load -= di; d.push(di); st.push({ b, t });
      }
      // 너무 쉬운 판(처음 0대로 그냥 되는 판)은 반쯤 거른다
      if (fine && (start >= 3 || salt > 100)) return { st, start, d };
    }
    return null;
  }
  function run(st, start, moves) {
    let load = start; const b = st.map(s => s.b); let bad = null;
    for (let i = 0; i < st.length; i++) {
      const m = moves[i] || 0;
      if (m > load || -m > b[i] || b[i] + m > DOCK || load - m > CAP) { bad = i; break; }
      b[i] += m; load -= m;
    }
    const ok = st.map((s, i) => Math.abs(b[i] - s.t) <= 1).filter(Boolean).length;
    return { b, load, ok, bad };
  }
  let S = { day: null, n: 0, perfect: 0, earned: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 7, d = () => K.clock?.day ?? 0;
    const isDay = () => ANY || (cal().weekday >= 1 && cal().weekday <= 5);
    const isTime = () => ANY || (isDay() && h() >= 6 && h() < 9);
    const near = () => { if (ANY) return true; const p = K.player?.pos, q = (K.transit?.places?.() || []).find(x => x.id === PLACE); return !!p && !!q && Math.hypot(q.x - p.x, q.z - p.z) < 400; };
    const key = () => ANY ? "any" + d() : d();
    function start() {
      if (S.cur || S.day === key() || !near() || !isTime()) return null;
      const m = make("tf" + key()); if (!m) return null;
      S.cur = { st: m.st, b: m.st.map(s => s.b), load: 0, i: -1, moves: [] };
      S.day = key(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function setLoad(n) { const c = S.cur; if (!c || c.i !== -1) return null; c.load = Math.max(0, Math.min(CAP, n)); save(); return c.load; }
    function move(k) {
      const c = S.cur; if (!c || c.i < 0) return null;
      const i = c.i, m = (c.moves[i] || 0) + k;
      const b0 = c.st[i].b, load0 = c.load + (c.moves[i] || 0);
      if (m > load0 || -m > b0 || b0 + m > DOCK || load0 - m > CAP) return { full: true };
      c.moves[i] = m; c.b[i] = b0 + m; c.load = load0 - m; save(); return { b: c.b[i], load: c.load };
    }
    function next() {
      const c = S.cur; if (!c) return null;
      if (c.i === -1) { c.start = c.load; c.i = 0; save(); return { i: 0 }; }
      K.clock?.advance?.(6);
      if (c.i < N - 1) { c.i++; save(); return { i: c.i }; }
      return { done: end() };
    }
    function end() {
      const c = S.cur, r = run(c.st, c.start, c.moves); S.cur = null;
      const pay = BASE + r.ok * PER + (r.ok === N ? ALL : 0);
      S.n++; S.earned += pay; if (r.ok === N) S.perfect++; if (r.ok > S.best) S.best = r.ok;
      S.last = { day: d(), ok: r.ok, pay, left: r.load }; save();
      K.wallet?.earn?.(pay, L("타슈 재배치 알바", "Tashu rebalancing shift"));
      K.rpg?.addXP?.(30 + r.ok * 8, L("타슈 재배치", "Bike rebalancing"));
      K.emit("tashuFix", { ok: r.ok, of: N, pay, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tashufix"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛻 타슈 재배치 새벽 알바", "🛻 Dawn bike-rebalancing shift")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = n => L(`${n.toLocaleString()}원`, `₩${n.toLocaleString()}`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const table = el("div"); table.style.cssText = "display:grid;grid-template-columns:1fr auto auto;gap:2px 10px;margin:6px 0;font-size:14px";
        c.st.forEach((s, i) => {
          const here = i === c.i, okk = Math.abs(c.b[i] - s.t) <= 1;
          const n = el("span", null, `${here ? "▶ " : i < c.i ? "✓ " : "  "}${L(NAMES[i][0], NAMES[i][1])}`); if (here) n.style.fontWeight = "700";
          table.append(n, el("span", null, `🚲 ${c.b[i]}`), el("span", null, L(`목표 ${s.t}`, `goal ${s.t}`) + (okk ? " ✅" : "")));
        });
        parts.push(table);
        parts.push(el("p", "sub", L(`트럭에 ${c.load}/${CAP}대. 목표에서 한 대 차이까지는 맞춘 걸로 쳐요. 되돌아갈 수 없어요.`, `Truck: ${c.load}/${CAP} bikes. Within one of the goal counts. No turning back.`)));
        const r = el("div", "row");
        if (c.i === -1) {
          parts.push(el("p", "letter", L("반장님: \"앞쪽 대여소가 비어 있으면 정비소에서 미리 싣고 나가야 해. 몇 대 실을래?\"", "The crew chief: \"If the first stations are short, load up here first. How many are you taking?\"")));
          [[-3, "-3"], [-1, "-1"], [1, "+1"], [3, "+3"]].forEach(([k, t]) => { const b = btn(t, () => { setLoad(c.load + k); open(); }); b.dataset.load = k; r.append(b); });
          const go = btn(L("🛻 출발", "🛻 Head out"), () => { next(); open(); }); go.dataset.next = "1"; r.append(go);
        } else {
          [[2, L("내리기 2", "Unload 2")], [1, L("내리기 1", "Unload 1")], [-1, L("싣기 1", "Load 1")], [-2, L("싣기 2", "Load 2")]].forEach(([k, t]) => { const b = btn(t, () => { const z = move(k); if (z?.full) note = k > 0 ? L("트럭에 그만큼 없어요.", "Not that many on the truck.") : L("트럭이 꽉 찼거나 대여소에 그만큼 없어요.", "The truck is full or the station doesn't have that many."); open(); }); b.dataset.move = k; r.append(b); });
          const go = btn(c.i < N - 1 ? L("다음 대여소 ▶", "Next station ▶") : L("정비소로 돌아가기", "Back to the depot"), () => { const z = next(); if (z?.done) note = z.done.ok === N ? L(`여섯 곳 다 맞췄다! 출근길 사람들이 자전거를 하나씩 빼 간다. 일당 ${won(z.done.pay)}.`, `All six balanced! Commuters start pulling out bikes. Pay: ${won(z.done.pay)}.`) : L(`${z.done.ok}곳을 맞췄다. 일당 ${won(z.done.pay)}.`, `Balanced ${z.done.ok} stations. Pay: ${won(z.done.pay)}.`); open(); }); go.dataset.next = "1"; r.append(go);
        }
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`일한 날 ${S.n}번, 다 맞춘 날 ${S.perfect}번, 번 돈 ${won(S.earned)}`, `${S.n} shifts, ${S.perfect} perfect, earned ${won(S.earned)}`)));
      if (!isDay()) { parts.push(el("p", null, L("평일 6~9시, 둔산 타슈 정비소에서 출근 전 자전거 재배치 알바를 해요.", "Weekdays 6:00-9:00, the Dunsan Tashu depot hires help moving bikes before rush hour."))); return frame(parts); }
      if (S.day === key()) { parts.push(el("p", null, L("오늘 재배치는 끝났어요. 손에 체인 기름 냄새가 남았다.", "Today's run is done. Your hands smell of chain oil."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("재배치는 출근 전 6~9시예요.", "Rebalancing runs 6:00-9:00, before rush hour."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산으로 가요. 시청 뒤 타슈 정비소에서 트럭이 기다려요.", "Head to Dunsan. The truck waits at the Tashu depot behind City Hall."))); return frame(parts); }
      parts.push(el("p", null, L("반장님: \"아파트 쪽은 밤새 자전거가 쌓이고 역 앞은 텅 비어. 출근 전에 고르게 해 놔야 해.\"", "The crew chief: \"Bikes pile up by the apartments overnight and the stations empty out. Even them out before rush hour.\"")));
      const go = btn(L("🛻 트럭 열쇠 받기", "🛻 Take the truck keys"), () => { start(); open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛻", color: "#2a9d8f", t: L("타슈 재배치 중", "Rebalancing bikes"), m: S.cur.i < 0 ? L("싣고 나갈 수 정하기", "Choose your starting load") : L(`대여소 ${S.cur.i + 1}/${N}`, `Station ${S.cur.i + 1}/${N}`), go: open, urgent: true };
      if (ANY || !isDay() || S.day === key() || h() >= 9 || h() < 5) return null;
      return { ic: "🛻", color: "#2a9d8f", t: L("타슈 재배치 새벽 알바", "Dawn bike-rebalancing shift"), m: L("평일 6~9시, 둔산", "Weekdays 6:00-9:00, Dunsan"), go: open, later: true };
    });
    K.tashuFix = { open, start, setLoad, move, next, cur, make, run, CAP, get state() { return S; } };
  });
})();
