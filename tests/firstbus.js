// 첫차: 버스 타면 장면, 고르기, 하루 한 번, 안 본 장면 먼저, 지하철은 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.firstbus.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&buswallet=0&firstbusany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.firstBus && KRPG.life && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "a", to: "noeun", mode: "subway" }); });
  if (await page.evaluate(() => KRPG.firstBus.state.cur != null)) throw Error("subway counted");
  const seen = [];
  for (let k = 0; k < 3; k++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "a", to: "noeun", mode: "bus" }); });
    await page.waitForFunction(() => document.querySelector('#firstbus button[data-pick="0"]'), null, { timeout: 8000 });
    if (k === 0) await page.screenshot({ path: `${out}/firstbus.png` });
    seen.push(await page.evaluate(() => KRPG.firstBus.state.cur));
    const twice = await page.evaluate(() => { const c = KRPG.firstBus.state.cur; KRPG.emit("busRide", { from: "a", to: "noeun", mode: "bus" }); return KRPG.firstBus.state.cur === c; });
    if (!twice) throw Error("twice a day");
    await page.evaluate(() => document.querySelector('#firstbus button[data-pick="0"]').click());
    await page.waitForFunction(() => document.getElementById("firstbus-done"), null, { timeout: 8000 });
    await page.evaluate(() => KRPG.clock.advance(1440));
  }
  const r = await page.evaluate(() => ({ n: KRPG.firstBus.seen(), s: KRPG.firstBus.state }));
  if (r.n !== 3 || new Set(seen).size !== 3) throw Error("seen " + JSON.stringify({ r, seen }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
