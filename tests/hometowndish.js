// 버디의 고향 국수: 연락, 장보기 셋 다 맞게, 저녁 +6, 레시피
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hometowndish.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&hometowndishany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hometownDish && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.buddy = 1; for (let i = 0; i < 80 && KRPG.bonds.level("buddy") < 2; i++) KRPG.bonds.add("buddy", 5);
    return { b0: KRPG.bonds.score("buddy"), right: KRPG.hometownDish.NEEDS.map(n => n[2]) };
  });
  await page.waitForFunction(() => KRPG.hometownDish.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hometownDish.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (let k = 0; k < 3; k++) { if (k === 1) await page.screenshot({ path: `${out}/hometowndish.png` }); await click(`#hometowndish button[data-pick="${t.right[k]}"]`); }
  await page.waitForSelector("#hometowndish-shop", { timeout: 8000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hometownDish.open(); });
  await click("#hometowndish-eat");
  await page.waitForSelector("#hometowndish-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.hometownDish.state, b: KRPG.bonds.score("buddy"), bag: KRPG.bag.state.inv.buddy_recipe || 0, item: !!KRPG.bag.ITEMS.buddy_recipe, again: KRPG.hometownDish.dinner() }));
  if (!r.s.done || r.s.hits !== 3 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
