// 대중교통 마일리지: 버스 타면 점수, 버스 창에서 커피로 바꾸기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tpoints.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.transitPoints && KRPG.transit && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (let i = 0; i < 9; i++) KRPG.emit("busRide", { mode: "bus", to: "noeun" }); KRPG.emit("busRide", { mode: "taxi", to: "noeun" }); KRPG.emit("busRide", { mode: "bike", to: "noeun" }); });
  const p = await page.evaluate(() => KRPG.transitPoints.points());
  if (p !== 105) throw Error("points " + p);
  await page.evaluate(async () => { await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; KRPG.transit.open(); });
  await page.waitForSelector('#tpoints-row button[data-reward="coffee"]:not([disabled])', { timeout: 8000, state: "attached" });
  const c0 = await page.evaluate(() => KRPG.bag.state.inv.coffee || 0);
  await page.evaluate(() => document.querySelector('#tpoints-row button[data-reward="coffee"]').click());
  await page.waitForFunction(c => (KRPG.bag.state.inv.coffee || 0) === c + 1 && KRPG.transitPoints.points() === 5, c0, { timeout: 5000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
