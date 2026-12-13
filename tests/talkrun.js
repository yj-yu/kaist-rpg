// 이야기 5km: 연락, 천천히 둘 힘껏 둘 보통 하나로 30분, 얘기 2, 우정 +6, 끈, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.talkrun.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&friendrun=0&talkrunany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.talkRun && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.jogger = 1; for (let i = 0; i < 80 && KRPG.bonds.level("jogger") < 2; i++) KRPG.bonds.add("jogger", 5);
    return KRPG.bonds.score("jogger");
  });
  await page.waitForFunction(() => KRPG.talkRun.state.at >= 0, null, { timeout: 20000 });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.talkRun.open(); });
  const plan = [0, 2, 0, 2, 1];
  for (let k = 0; k < 5; k++) {
    if (k === 1) await page.screenshot({ path: `${out}/talkrun.png` });
    await click(`#talkrun button[data-pace="${plan[k]}"]`);
    await page.waitForFunction(n => KRPG.talkRun.state.laps.length === n, k + 1, { timeout: 8000 });
  }
  await page.waitForSelector("#talkrun-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.talkRun.state, b: KRPG.bonds.score("jogger"), bag: KRPG.bag.state.inv.jog_lace || 0, item: !!KRPG.bag.ITEMS.jog_lace, again: KRPG.talkRun.run(0) }));
  if (!r.s.done || r.s.min !== 30 || r.s.talks !== 2 || r.s.ok !== 2 || r.b - b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, b0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
