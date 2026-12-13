// 가계부: wallet 이벤트를 교통, 밥, 놀거리로 나눔, 많이 쓴 곳, 예산은 다음 주부터, 주 넘어가면 알뜰 판정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ledger.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ledger && KRPG.wallet && KRPG.phone, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const W = KRPG.wallet; W.earn(100000, "알바");
    W.spend(1500, "버스 요금"); W.spend(9000, "국밥"); W.spend(15000, "클라이밍장"); W.spend(4000, "Taxi"); W.spend(3000, "Ramen");
    return KRPG.ledger.week();
  });
  if (a.spent.transit !== 5500 || a.spent.food !== 12000 || a.spent.fun !== 15000 || a.total !== 32500 || a.earn < 100000 || a.top[0][0] !== "클라이밍장") throw Error("week " + JSON.stringify(a));
  const g = await page.evaluate(() => { KRPG.wallet.spend(10000, "노래방"); return (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).filter(x => x && x.ic === "📒").map(x => x.t); });
  if (g.length !== 1) throw Error("goal " + JSON.stringify(g));
  await page.evaluate(() => KRPG.phone.open());
  await page.click('#phone [data-app="ledger"]');
  await page.waitForSelector("#ledger[open] #ledger-left");
  await page.click('#ledger button[data-budget="30000"]');
  await page.screenshot({ path: `${out}/ledger.png` });
  const b = await page.evaluate(() => ({ budget: KRPG.ledger.state.budget, next: KRPG.ledger.state.next, left: document.querySelector("#ledger-left").textContent }));
  if (b.budget !== 50000 || b.next !== 30000) throw Error("budget " + JSON.stringify(b));
  // 다음 주로: 32500 <= 50000 알뜰 1주, 새 예산 30000
  const c = await page.evaluate(() => new Promise(res => { let ev = null; KRPG.on("ledgerWeek", e => { ev = e; }); KRPG.clock.advance(7 * 1440); KRPG.ledger.open(); setTimeout(() => res({ ev, st: KRPG.ledger.state, w: KRPG.ledger.week() }), 300); }));
  if (!c.ev || !c.ev.under || c.ev.spent !== 42500 || c.st.streak !== 1 || c.st.budget !== 30000 || c.w.total !== 0) throw Error("roll " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
