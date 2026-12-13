// 폭염: 날짜 범위, 생수 없으면 기운 감소, 있으면 마심, 이웃 안부(마음 +1), 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.heat.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dust=0&heatgrade=2", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.heat && KRPG.townfolk && KRPG.bag?.ITEMS?.water && KRPG.life, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.clock.setTime(13, 0);
    const e0 = KRPG.life.need("energy");
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" });
    const e1 = KRPG.life.need("energy");
    KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "bus" });
    const e2 = KRPG.life.need("energy");
    return { e0, e1, e2, hit: KRPG.heat.state.hit, day: KRPG.clock.day };
  });
  if (a.hit !== a.day || !(a.e1 < a.e0) || a.e2 !== a.e1) throw Error("drain " + JSON.stringify(a));
  // 다음 날: 이웃 마음 1 만들고 생수 들고 그 동네
  const b = await page.evaluate(() => {
    KRPG.clock.advance(1440); KRPG.clock.setTime(13, 0);
    const f = KRPG.townfolk.list()[0]; KRPG.townfolk.state.heart[f.id] = 1;
    const who = KRPG.heat.check(); KRPG.bag.add("water", 2);
    const h0 = KRPG.townfolk.state.heart[who.id];
    KRPG.emit("busRide", { from: "kaist", to: who.id, mode: "bus" });
    return { id: who.id, h0, h1: KRPG.townfolk.state.heart[who.id], left: KRPG.bag.state.inv.water, again: KRPG.heat.check(), drank: KRPG.heat.state.drank === KRPG.clock.day };
  });
  if (b.h1 !== b.h0 + 1 || b.left !== 0 || b.again !== null || !b.drank) throw Error("check " + JSON.stringify(b));
  // 철 아닌 날(고정 해제는 못 하므로 grade 함수만): 3월 초 날짜는 고정값이 이김 → 범위는 소스 규칙으로 확인
  const pl = await page.evaluate(() => JSON.stringify(KRPG.planner.day(1)));
  if (!/생수 챙기기/.test(pl)) throw Error("planner " + pl);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
