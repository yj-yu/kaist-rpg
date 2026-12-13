// 거위말: 연락, 넷 다 맞혀 우정 +6, 수첩, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.goosetalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&goosetalkany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gooseTalk && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.goose = 1; for (let i = 0; i < 80 && KRPG.bonds.level("goose") < 2; i++) KRPG.bonds.add("goose", 5);
    return { b0: KRPG.bonds.score("goose"), right: KRPG.gooseTalk.SCENES.map(p => p[2]) };
  });
  await page.waitForFunction(() => KRPG.gooseTalk.state.at >= 0, null, { timeout: 20000 });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gooseTalk.open(); });
  for (let k = 0; k < 4; k++) {
    if (k === 1) await page.screenshot({ path: `${out}/goosetalk.png` });
    await click(`#goosetalk button[data-pick="${t.right[k]}"]`);
  }
  await page.waitForSelector("#goosetalk-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.gooseTalk.state, b: KRPG.bonds.score("goose"), bag: KRPG.bag.state.inv.goose_dict || 0, item: !!KRPG.bag.ITEMS.goose_dict, again: KRPG.gooseTalk.solve([0, 0, 0, 0]) }));
  if (!r.s.done || r.s.hits !== 4 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
