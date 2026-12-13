// 한파: 핫팩 없으면 기운 감소, 있으면 뜯음, 이웃 안부(마음 +1), 친구 나눔, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cold.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dust=0&heat=0&coldgrade=2", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cold && KRPG.townfolk?.list?.().length && KRPG.bag?.ITEMS?.hotpack && KRPG.life, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.clock.setTime(8, 0);
    const e0 = KRPG.life.need("energy");
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" });
    const e1 = KRPG.life.need("energy");
    KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "bus" });
    const e2 = KRPG.life.need("energy");
    return { e0, e1, e2, hit: KRPG.cold.state.hit, day: KRPG.clock.day };
  });
  if (a.hit !== a.day || !(a.e1 < a.e0) || a.e2 !== a.e1) throw Error("drain " + JSON.stringify(a));
  const b = await page.evaluate(() => {
    KRPG.clock.advance(1440); KRPG.clock.setTime(19, 0);
    const f = KRPG.townfolk.list()[0]; KRPG.townfolk.state.heart[f.id] = 1;
    const who = KRPG.cold.check(); KRPG.bag.add("hotpack", 2);
    const h0 = KRPG.townfolk.state.heart[who.id];
    KRPG.emit("busRide", { from: "kaist", to: who.id, mode: "bus" });
    return { id: who.id, h0, h1: KRPG.townfolk.state.heart[who.id], left: KRPG.bag.state.inv.hotpack, again: KRPG.cold.check(), warm: KRPG.cold.state.drank === KRPG.clock.day };
  });
  if (b.h1 !== b.h0 + 1 || b.left !== 0 || b.again !== null || !b.warm) throw Error("check " + JSON.stringify(b));
  // 친구 나눔: 핫팩 셋, 직접 만남 → 하나 줄고 why hotpack
  const c = await page.evaluate(() => new Promise(res => {
    KRPG.clock.advance(1440); KRPG.clock.setTime(14, 0);
    const s = KRPG.specials.list()[0]; KRPG.specials.state.met[s.id] = 1;
    const why = []; KRPG.on("bondPts", e => why.push(e.why));
    KRPG.bag.add("hotpack", 3);
    KRPG.bonds.add(s.id, 2, "meal");
    KRPG.bonds.add(s.id, 2, "meal");
    setTimeout(() => res({ left: KRPG.bag.state.inv.hotpack, why, given: KRPG.cold.state.given, rm: KRPG.remarkHooks.map(f => { try { return f(s.id); } catch (e) { return null; } }).filter(Boolean).join("|") }), 50);
  }));
  if (c.left !== 2 || c.given !== 1 || !c.why.includes("hotpack") || !/핫팩/.test(c.rm)) throw Error("give " + JSON.stringify(c));
  const pl = await page.evaluate(() => JSON.stringify(KRPG.planner.day(1)));
  if (!/핫팩 챙기기/.test(pl)) throw Error("planner " + pl);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
