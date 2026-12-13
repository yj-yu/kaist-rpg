// 진열장 맨 앞자리: 연락, 찍기(+2), 사흘 뒤 진열(취향 둘 다 맞춰 +7, 가방)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.shelfphoto.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&shelfphotoany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shelfPhoto && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.nupcollector = 1; for (let i = 0; i < 80 && KRPG.bonds.level("nupcollector") < 2; i++) KRPG.bonds.add("nupcollector", 5);
    return { b0: KRPG.bonds.score("nupcollector"), lk: KRPG.shelfPhoto.likes() };
  });
  await page.waitForFunction(() => KRPG.shelfPhoto.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shelfPhoto.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#shelfphoto button[data-spot="${t.lk.spot}"]`); await click(`#shelfphoto button[data-pose="${t.lk.pose}"]`);
  await page.waitForSelector("#shelfphoto-shot", { timeout: 8000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shelfPhoto.open(); });
  await click('#shelfphoto button[data-frame="2"]');
  await page.screenshot({ path: `${out}/shelfphoto.png` });
  await click('#shelfphoto button[data-tag="1"]');
  await page.waitForSelector("#shelfphoto-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.shelfPhoto.state, b: KRPG.bonds.score("nupcollector"), bag: KRPG.bag.state.inv.walkphoto_shelf || 0, item: !!KRPG.bag.ITEMS.walkphoto_shelf, again: KRPG.shelfPhoto.shelf(0, 0) }));
  if (!r.s.done || r.s.frame !== 2 || r.s.tag !== 1 || r.b - t.b0 !== 2 + 7 || r.bag !== 1 || !r.item || r.again !== null) throw Error("shelf " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
