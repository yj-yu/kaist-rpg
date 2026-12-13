// 편의점 밤 알바: 손님 다섯, 정답 넷 + 오답 하나, 돈, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.nightstore.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&storeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.nightStore && KRPG.wallet, null, { timeout: 90000 });
  const w0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.nightStore.open(); return KRPG.wallet.balance(); });
  for (let i = 0; i < 5; i++) {
    const want = i === 2 ? 1 : 0;
    await page.waitForFunction(k => document.querySelector(`#nightstore button[data-pick="${k}"]`), want, { timeout: 8000 });
    if (i === 1) await page.screenshot({ path: `${out}/nightstore.png` });
    await page.evaluate(k => document.querySelector(`#nightstore button[data-pick="${k}"]`).click(), want);
  }
  await page.waitForFunction(() => document.getElementById("nightstore-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.nightStore.state, w: KRPG.wallet.balance(), again: KRPG.nightStore.serve([0, 0, 0, 0, 0]) }));
  if (r.s.n !== 1 || r.s.best !== 4 || r.w - w0 < 38000 || r.again !== null) throw Error("done " + JSON.stringify({ r, w0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
