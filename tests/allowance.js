// 집에서 온 용돈: 14일이 지나면 지갑에 15,000원
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.allowance.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.allowance && KRPG.wallet && KRPG.allowance.state.last != null, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => KRPG.wallet.balance());
  if (await page.evaluate(() => KRPG.allowance.check())) throw Error("paid on day one");
  await page.evaluate(() => KRPG.clock.advance(14 * 1440));
  await page.waitForFunction(b => KRPG.wallet.balance() === b + 15000, b0, { timeout: 15000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
