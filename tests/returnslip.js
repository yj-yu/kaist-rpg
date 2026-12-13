// 책 속 물건: 연락, 넷 다 맞혀 우정 +6, 수첩, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.returnslip.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&returnslipany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.returnSlip && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.returner = 1; for (let i = 0; i < 80 && KRPG.bonds.level("returner") < 2; i++) KRPG.bonds.add("returner", 5);
    return { b0: KRPG.bonds.score("returner"), right: KRPG.returnSlip.ITEMS.map(p => p[4]) };
  });
  await page.waitForFunction(() => KRPG.returnSlip.state.at >= 0, null, { timeout: 20000 });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.returnSlip.open(); });
  for (let k = 0; k < 4; k++) {
    if (k === 1) await page.screenshot({ path: `${out}/returnslip.png` });
    await click(`#returnslip button[data-who="${t.right[k]}"]`);
  }
  await page.waitForSelector("#returnslip-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.returnSlip.state, b: KRPG.bonds.score("returner"), bag: KRPG.bag.state.inv.ret_card || 0, item: !!KRPG.bag.ITEMS.ret_card, again: KRPG.returnSlip.solve([0, 0, 0, 0]) }));
  if (!r.s.done || r.s.hits !== 4 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
