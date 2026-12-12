// 오 기사님: 버스 탈 때마다 한 장, 대답, 롤링페이퍼 셋, 마지막 운행
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busdriver.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&drivernow=1&busscene=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busDriver && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  for (let ch = 0; ch < 5; ch++) {
    if (ch === 4) await page.evaluate(() => { for (let i = 0; i < 3; i++) KRPG.emit("pedTalk", { idx: i }); });
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus", first: false }); });
    await page.waitForFunction(() => document.querySelector('#busdriver[open] button[data-drv="0"]'), null, { timeout: 15000 });
    if (ch === 1) await page.screenshot({ path: `${out}/busdriver.png` });
    await page.evaluate(() => document.querySelector('#busdriver button[data-drv="0"]').click());
  }
  await page.waitForFunction(() => document.querySelector("#driver-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.busDriver.state, inv: KRPG.bag.state.inv }));
  if (!st.s.done || st.s.ch !== 5 || st.s.sign !== 3 || st.s.warm !== 5 || !st.inv.driverpin) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
