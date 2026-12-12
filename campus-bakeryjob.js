/* campus-bakeryjob.js: 🧑‍🍳 달빛제과 아침 알바. 은행동 동네(daeheung-eunhaeng-seonhwa, 260m)에서 평일 6~9시, 하루 한 번(campus-bakery 빵집과 같은 가게).
   - 손님 다섯. 주문(빵 2~4개)이 2.5초 보였다가 사라지면 진열대에서 기억해 고른다. 다 맞으면 3천 원 팁, 하나 틀리면 팁 없음.
   - 기본 시급 1만 2천 원 + 팁. 다섯 번 일하면 사장님이 '우리 집 식구'라며 그 뒤로 일하는 날마다 빵 하나(가방).
   이벤트 bakeryJob {right, pay, shifts}
   API: KRPG.bakeryJob = {open(), start(), order(), serve(list), state, cur}  저장 "kaist.bakeryjob.v1"  끄기 ?bakeryjob=0, 시험 ?bjany=1(동네, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bakeryjob=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.bakeryjob.v1", ANY = /[?&]bjany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa", BASE = 12000, TIP = 3000, SHOW = 2500;
  let S = { day: -1, shifts: 0, best: 0, earned: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const SHELF = { salt: ["🥐", ["소금빵", "Salt roll"]], croq: ["🥟", ["고로케", "Croquette"]], redbean: ["🍞", ["단팥빵", "Red bean bun"]], cream: ["🧁", ["크림빵", "Cream bun"]], baguette: ["🥖", ["바게트", "Baguette"]], pretzel: ["🥨", ["프레첼", "Pretzel"]] };
  const KS = Object.keys(SHELF);
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 7, wd = () => K.clock?.calendar?.weekday ?? 1;
    const hours = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 6 && h() < 9);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    let R = null, dialog = null, timer = 0;
    function start() {
      if (R || S.day === d() || !near() || !hours()) return null;
      R = { i: 0, right: 0, tips: 0, want: null }; S.day = d(); save(); return R;
    }
    function order() {
      if (!R || R.want) return R?.want || null;
      const n = 2 + Math.min(2, Math.floor(R.i / 2)), want = [];
      for (let k = 0; k < n; k++) want.push(KS[Math.floor(Math.random() * KS.length)]);
      R.want = want; return want;
    }
    function serve(list) {
      if (!R || !R.want) return null;
      const a = [...R.want].sort().join(), b = [...(list || [])].sort().join(), ok = a === b;
      if (ok) { R.right++; R.tips += TIP; }
      R.want = null; R.i++;
      if (R.i >= 5) return { ok, end: finish() };
      return { ok };
    }
    function finish() {
      const r = R; R = null; S.shifts++; const pay = BASE + r.tips; S.earned += pay; if (r.right > S.best) S.best = r.right; save();
      K.wallet?.earn?.(pay, L("달빛제과 알바", "Dalbit Bakery shift"));
      K.rpg?.addXP?.(20 + r.right * 4, L("빵집 알바", "Bakery shift"));
      K.clock?.advance?.(120); K.life?.add?.("energy", -15);
      let bread = null; if (S.shifts > 5) { const k = ["salt", "croq", "redbean", "cream"][S.shifts % 4]; if (K.bakery?.BREADS?.[k] && K.bag?.ITEMS?.["bread_" + k]) { K.bag.add("bread_" + k, 1); bread = k; } }
      K.emit("bakeryJob", { right: r.right, pay, shifts: S.shifts });
      return { right: r.right, pay, bread, family: S.shifts === 5 };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bakeryjob"; dialog.addEventListener("close", () => clearTimeout(timer)); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🧑‍🍳 달빛제과 아침 알바", "🧑‍🍳 Dalbit Bakery Morning Shift"));
    function showOrder() {
      const want = order(); if (!want) return;
      const ord = el("p", null, want.map(k => SHELF[k][0]).join("  ")); ord.id = "bj-order"; ord.style.cssText = "font-size:34px;text-align:center;margin:12px 0";
      frame([title(), el("p", "sub", L(`손님 ${R.i + 1}/5: "이거 주세요."`, `Customer ${R.i + 1}/5: "I'll have these."`)), ord]);
      clearTimeout(timer); timer = setTimeout(pickView, SHOW);
    }
    function pickView() {
      if (!R?.want) return;
      const picked = [], tray = el("p", null, L("쟁반: (비어 있음)", "Tray: (empty)")); tray.style.fontSize = "20px";
      const draw = () => { tray.textContent = L("쟁반: ", "Tray: ") + (picked.length ? picked.map(k => SHELF[k][0]).join(" ") : L("(비어 있음)", "(empty)")); };
      const parts = [title(), el("p", "sub", L(`손님 ${R.i + 1}/5. 뭐였더라?`, `Customer ${R.i + 1}/5. What was it again?`)), tray];
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const k of KS) { const b = btn(`${SHELF[k][0]} ${P(SHELF[k][1])}`, () => { if (picked.length < 4) picked.push(k); draw(); }); b.dataset.shelf = k; box.append(b); }
      const undo = btn(L("↩️ 하나 빼기", "↩️ Remove one"), () => { picked.pop(); draw(); });
      const go = btn(L("🛍️ 봉투에 담아 드리기", "🛍️ Bag it up"), () => { const r = serve(picked); if (!r) return; if (r.end) return endView(r); K.toast?.(r.ok ? L("😊 \"딱 이거예요!\" 팁 3천 원", "😊 \"Exactly right!\" ₩3,000 tip") : L("😅 \"어... 하나 다른데, 괜찮아요.\"", "😅 \"Uh, one's different, but it's fine.\"")); showOrder(); }); go.id = "bj-serve";
      parts.push(box, undo, go); frame(parts);
    }
    function endView(r) {
      const e = r.end, h3 = el("h3", null, L(`가게 문 닫을 때까지 ${e.right}/5 정확`, `${e.right}/5 orders exactly right`)); h3.id = "bj-done";
      const parts = [title(), h3, el("p", null, L(`오늘 번 돈 ${e.pay.toLocaleString()}원.`, `Earned ₩${e.pay.toLocaleString()} today.`))];
      if (e.family) parts.push(el("p", null, L("사장님: \"다섯 번 나왔으면 이제 우리 집 식구지. 다음부턴 갈 때 빵 하나씩 챙겨 가.\"", "Owner: \"Five shifts makes you family. From now on, take a bread home each time.\"")));
      if (e.bread) parts.push(el("p", "sub", L(`사장님이 ${P(K.bakery.BREADS[e.bread][1])} 하나를 봉투에 넣어 줬다.`, `The owner slips a ${P(K.bakery.BREADS[e.bread][1])} into your bag.`)));
      frame(parts);
    }
    function open() {
      if (R) return R.want ? pickView() : showOrder();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘 근무는 끝났어요.", "Today's shift is done."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 달빛제과예요. 첫차 타고 가요.`, `Dalbit Bakery is in ${pname()}. Catch an early bus.`))); return frame(parts); }
      if (!hours()) { parts.push(el("p", null, L("평일 아침 6시부터 9시까지 일손이 필요해요.", "They need hands on weekdays, 6 to 9 a.m."))); return frame(parts); }
      parts.push(el("p", null, L(`손님 다섯의 주문을 기억해서 담아요. 시급 ${BASE.toLocaleString()}원, 다 맞히면 손님마다 팁 ${TIP.toLocaleString()}원. 지금까지 ${S.shifts}번.`, `Remember five customers' orders. Base ₩${BASE.toLocaleString()}, ₩${TIP.toLocaleString()} tip per perfect order. Shifts so far: ${S.shifts}.`)));
      const b = btn(L("🧑‍🍳 앞치마 매기", "🧑‍🍳 Put on the apron"), () => { if (start()) showOrder(); }); b.id = "bj-start"; parts.push(b);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (R) return { ic: "🧑‍🍳", color: "#c9894a", t: L("빵집 알바 중", "Bakery shift"), m: L(`손님 ${R.i + 1}/5`, `Customer ${R.i + 1}/5`), go: () => open() };
      if (ANY || S.day === d() || !hours() || !near()) return null;
      return { ic: "🧑‍🍳", color: "#c9894a", t: L("달빛제과 아침 알바", "Dalbit Bakery morning shift"), m: L("9시까지", "Until 9:00"), go: () => open() };
    });
    K.bakeryJob = { open, start, order, serve, get state() { return S; }, get cur() { return R; } };
  });
})();
