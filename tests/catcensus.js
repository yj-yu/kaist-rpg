// 고양이 명부: 특징 둘이 고양이 하나만 가리키는지, 다섯 다 맞혀 +6, 명부 복사본
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.catcensus.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&catcensusany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.catCensus && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.catkeeper = 1; for (let i = 0; i < 80 && KRPG.bonds.level("catkeeper") < 2; i++) KRPG.bonds.add("catkeeper", 5);
    return { b0: KRPG.bonds.score("catkeeper"), right: KRPG.catCensus.ROSTER.map(r => r[2]) };
  });
  if (new Set(t.right).size !== 5) throw Error("roster " + t.right);
  await page.waitForFunction(() => KRPG.catCensus.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.catCensus.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#catcensus-go");
  for (let k = 0; k < 5; k++) { if (k === 2) await page.screenshot({ path: `${out}/catcensus.png` }); await click(`#catcensus button[data-cat="${t.right[k]}"]`); }
  await page.waitForSelector("#catcensus-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.catCensus.state, b: KRPG.bonds.score("catkeeper"), bag: KRPG.bag.state.inv.cat_roster || 0, item: !!KRPG.bag.ITEMS.cat_roster, again: KRPG.catCensus.finish([0, 1, 2, 3, 4]) }));
  if (!r.s.done || r.s.hits !== 5 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
