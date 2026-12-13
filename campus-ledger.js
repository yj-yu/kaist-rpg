/* campus-ledger.js: 📒 가계부. 지갑에서 돈이 나가고 들어올 때마다(이벤트 wallet) 이번 주(게임 7일) 가계부에 적는다.
   - 쓴 돈을 교통, 밥, 놀거리로 나눠 보여 주고, 많이 쓴 곳 셋을 짚는다. 들어온 돈도 따로.
   - 주 예산(3만, 5만, 8만 원)을 고르면 다음 주부터 적용. 주가 끝날 때 예산 안이면 알뜰 주간(XP 30 + 연속×10), 연속 기록.
   - 휴대폰 📒 앱(나 탭). 예산의 8할을 넘기면 목표판에 한 줄.
   이벤트 ledgerWeek {under, spent, budget, streak, best}
   API: KRPG.ledger = {open(), week(), setBudget(n), cat(why), BUDGETS, state}  저장 "kaist.ledger.v1"  끄기 ?ledger=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ledger=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ledger.v1", BUDGETS = [30000, 50000, 80000];
  const CATS = [["transit", "🚌", ["교통", "Transit"]], ["food", "🍚", ["밥", "Food"]], ["fun", "🎈", ["놀거리", "Fun"]]];
  const TRANSIT = /버스|지하철|택시|타슈|요금|기차|교통|열차|bus|subway|taxi|fare|train|bike|metro/i;
  const FOOD = /밥|식사|식당|국밥|라면|빵|야식|커피|카페|음료|우유|반찬|장보기|도시락|과자|붕어|떡|치킨|meal|food|ramen|bread|coffee|cafe|snack|lunch|dinner|grocer|fish-bun|chicken/i;
  let S = { week: -1, budget: 50000, next: null, spent: { transit: 0, food: 0, fun: 0 }, earn: 0, top: {}, streak: 0, best: 0, weeks: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign(S, o); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; b.style.cssText += ";margin:3px"; return b; };
  const won = n => L(Math.round(n).toLocaleString() + "원", "₩" + Math.round(n).toLocaleString());

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const wk = () => Math.floor(d() / 7);
    const cat = why => TRANSIT.test(why || "") ? "transit" : FOOD.test(why || "") ? "food" : "fun";
    const total = () => S.spent.transit + S.spent.food + S.spent.fun;
    function roll() {
      const w = wk(); if (S.week === w) return;
      if (S.week >= 0) {
        const spent = total(), under = spent <= S.budget;
        S.weeks++;
        if (under) { S.streak++; S.best = Math.max(S.best, S.streak); K.rpg?.addXP?.(30 + S.streak * 10, L("알뜰 주간", "Thrifty week")); }
        else S.streak = 0;
        S.last = { spent, budget: S.budget, under, earn: S.earn };
        K.emit("ledgerWeek", { under, spent, budget: S.budget, streak: S.streak, best: S.best });
        K.toast?.("📒 " + (under ? L(`지난주 ${won(spent)} 씀, 예산 ${won(S.budget)} 안! 알뜰 ${S.streak}주째.`, `Spent ${won(spent)} last week, under the ${won(S.budget)} budget! ${S.streak} thrifty week(s) in a row.`) : L(`지난주 ${won(spent)} 씀, 예산 ${won(S.budget)}을 넘었다. 이번 주엔 다시.`, `Spent ${won(spent)} last week, over the ${won(S.budget)} budget. Try again this week.`)));
      }
      S.week = w; S.spent = { transit: 0, food: 0, fun: 0 }; S.earn = 0; S.top = {};
      if (S.next) { S.budget = S.next; S.next = null; }
      save();
    }
    K.on("wallet", e => {
      if (!e || !e.n) return;
      roll();
      if (e.n < 0) { const c = cat(e.why), why = String(e.why || L("기타", "Other")).slice(0, 40); S.spent[c] += -e.n; S.top[why] = (S.top[why] || 0) + -e.n; }
      else S.earn += e.n;
      save();
    });
    let tick = 0;
    K.onFrame(dt => { tick += dt; if (tick < 5) return; tick = 0; roll(); });
    const setBudget = n => { if (!BUDGETS.includes(n)) return null; if (S.week < 0) { S.budget = n; } else S.next = n; save(); return n; };
    // 예산의 8할을 넘기면 목표판에 한 줄(주 중반 이전이면 더 눈에 띄게)
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.week !== wk()) return null;
      const t = total(); if (t < S.budget * 0.8) return null;
      const over = t > S.budget;
      return { ic: "📒", color: over ? "#e76f51" : "#e9c46a", t: over ? L("가계부: 이번 주 예산 넘음", "Budget: over this week") : L("가계부: 예산 거의 다 씀", "Budget: almost spent"), m: L(`${won(t)} / ${won(S.budget)}, 남은 ${7 - d() % 7}일`, `${won(t)} / ${won(S.budget)}, ${7 - d() % 7} days left`), go: () => open(), later: d() % 7 >= 5 };
    });
    const week = () => ({ spent: { ...S.spent }, total: total(), earn: S.earn, budget: S.budget, top: Object.entries(S.top).sort((a, b) => b[1] - a[1]).slice(0, 3) });

    let dialog = null;
    function open() {
      roll();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ledger"; document.body.append(dialog); }
      const w = week(), parts = [el("h2", null, L("📒 가계부", "📒 Budget book"))];
      const left = w.budget - w.total, dayIn = d() % 7 + 1;
      parts.push(el("p", null, L(`이번 주 ${dayIn}일째. 쓴 돈 ${won(w.total)} / 예산 ${won(w.budget)}`, `Day ${dayIn} of the week. Spent ${won(w.total)} of ${won(w.budget)}`)));
      const bar = el("div"); bar.style.cssText = "display:flex;height:12px;border-radius:6px;overflow:hidden;background:#223;margin:4px 0 8px";
      const COLS = { transit: "#4cc9f0", food: "#f4a261", fun: "#b388eb" };
      for (const [k] of CATS) { const seg = el("div"); seg.style.cssText = `width:${Math.min(100, w.spent[k] / Math.max(w.budget, 1) * 100)}%;background:${COLS[k]}`; bar.append(seg); }
      parts.push(bar);
      parts.push(el("p", "sub", CATS.map(([k, ic, n]) => `${ic} ${L(n[0], n[1])} ${won(w.spent[k])}`).join("   ")));
      const m = el("p", "say"); m.id = "ledger-left";
      m.textContent = left >= 0 ? L(`남은 예산 ${won(left)}. 하루 ${won(left / (8 - dayIn))}쯤 쓰면 딱 맞아요.`, `${won(left)} left. About ${won(left / (8 - dayIn))} a day keeps you on track.`) : L(`예산을 ${won(-left)} 넘었어요. 남은 날은 걸어 다니고 학식으로.`, `Over budget by ${won(-left)}. Walk and eat at the cafeteria for the rest of the week.`);
      parts.push(m);
      if (w.top.length) { parts.push(el("p", "sub", L("많이 쓴 곳", "Biggest spends"))); w.top.forEach(([why, n]) => parts.push(el("p", "sub", `- ${why} ${won(n)}`))); }
      if (w.earn) parts.push(el("p", "sub", L(`들어온 돈 ${won(w.earn)}`, `Income ${won(w.earn)}`)));
      parts.push(el("p", "sub", L(`알뜰 연속 ${S.streak}주, 최고 ${S.best}주`, `Thrifty streak ${S.streak} week(s), best ${S.best}`) + (S.last ? L(`. 지난주 ${won(S.last.spent)} ${S.last.under ? "✅" : "❌"}`, `. Last week ${won(S.last.spent)} ${S.last.under ? "✅" : "❌"}`) : "")));
      const br = el("div"); br.append(el("span", "sub", L("다음 주 예산: ", "Next week's budget: ")));
      BUDGETS.forEach(n => { const cur = (S.next || S.budget) === n; const b = btn((cur ? "● " : "") + won(n), () => { setBudget(n); open(); }); b.dataset.budget = n; br.append(b); });
      parts.push(br);
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    K.ledger = { open, week, setBudget, cat, BUDGETS, get state() { return S; } };
  });
})();
