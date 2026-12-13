// 교통비 환급: 버스 지하철만 셈, 요금은 지출 이유로 더함(환불은 뺌), 열다섯 넘으면 다음 달 30%, 못 넘으면 0
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.farerefund.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&busfriend=0&busbuddy=0&lostcard=0&stoppetition=0&fogdoodle=0&stationquiz=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fareRefund && KRPG.wallet, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.wallet.earn(50000, "test");
    for (let i = 0; i < 16; i++) { KRPG.wallet.spend(1500, "버스: 노은"); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: i % 2 ? "subway" : "bus" }); }
    KRPG.emit("busRide", { mode: "taxi" }); KRPG.emit("busRide", { mode: "bike" }); KRPG.wallet.spend(5000, "택시: 노은");
    KRPG.wallet.spend(1500, "버스: 유성"); KRPG.wallet.earn(1500, "버스 요금 환불");
    return { cur: KRPG.fareRefund.cur(), b0: KRPG.wallet.balance() };
  });
  if (a.cur.rides !== 16 || a.cur.fare !== 24000) throw Error("count " + JSON.stringify(a));
  const b = await page.evaluate(() => { const c = KRPG.clock.calendar; const left = new Date(c.year, c.month, 0).getDate() - c.date + 1; KRPG.clock.advance(1440 * left); return KRPG.fareRefund.settle(); });
  const z = await page.evaluate(() => ({ b1: KRPG.wallet.balance(), cur: KRPG.fareRefund.cur() }));
  // 24000 * 0.3 = 7200
  if (!b || b.back !== 7200 || z.b1 - a.b0 !== 7200 || z.cur.rides !== 0) throw Error("settle " + JSON.stringify({ b, z, a }));
  const c = await page.evaluate(() => { for (let i = 0; i < 3; i++) { KRPG.wallet.spend(1500, "버스: 노은"); KRPG.emit("busRide", { mode: "bus" }); } const cl = KRPG.clock.calendar; KRPG.clock.advance(1440 * (new Date(cl.year, cl.month, 0).getDate() - cl.date + 1)); return KRPG.fareRefund.settle(); });
  if (!c || c.back !== 0 || c.rides !== 3) throw Error("small " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
