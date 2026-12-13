// 연금술사의 잠 계획: 연락, 밤 셋(하루 한 번), 다 맞혀 A+, 우정 3+5, 비약
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sleepplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&sleepplanany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sleepPlan && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.alchemist = 1; for (let i = 0; i < 80 && KRPG.bonds.level("alchemist") < 2; i++) KRPG.bonds.add("alchemist", 5);
    return { b0: KRPG.bonds.score("alchemist"), right: KRPG.sleepPlan.NIGHTS.map(n => n[1]) };
  });
  await page.waitForFunction(() => KRPG.sleepPlan.state.at >= 0, null, { timeout: 20000 });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (let k = 0; k < 3; k++) {
    await page.evaluate(() => { KRPG.sleepPlan.state.day = -5; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sleepPlan.open(); });
    if (k === 1) await page.screenshot({ path: `${out}/sleepplan.png` });
    await click(`#sleepplan button[data-plan="${t.right[k]}"]`);
    await page.waitForSelector(k < 2 ? "#sleepplan-night" : "#sleepplan-done", { timeout: 8000 });
    if (k === 0) { const again = await page.evaluate(() => KRPG.sleepPlan.plan(0)); if (again !== null) throw Error("twice a day"); }
  }
  const r = await page.evaluate(() => ({ s: KRPG.sleepPlan.state, b: KRPG.bonds.score("alchemist"), bag: KRPG.bag.state.inv.alch_potion || 0, item: !!KRPG.bag.ITEMS.alch_potion }));
  if (!r.s.done || r.s.grade !== "A+" || r.b - t.b0 !== 3 + 5 || r.bag !== 1 || !r.item) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
