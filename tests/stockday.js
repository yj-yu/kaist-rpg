// 창고 재고 조사: 연락, 4x4 선반에서 넷 찾기(한 번 헛짚음), 물건 고르기, +5, 가방
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stockday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&stockdayany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stockDay && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.warehouse = 1; for (let i = 0; i < 80 && KRPG.bonds.level("warehouse") < 2; i++) KRPG.bonds.add("warehouse", 5);
    return { b0: KRPG.bonds.score("warehouse") };
  });
  await page.waitForFunction(() => KRPG.stockDay.state.at >= 0, null, { timeout: 20000 });
  const w = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stockDay.open(); return KRPG.stockDay.want(); });
  if (new Set(w).size !== 4) throw Error("want " + JSON.stringify(w));
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  const wrong = [...Array(16).keys()].find(c => !w.includes(c));
  await click(`#stockday button[data-cell="${wrong}"]`);
  await page.waitForSelector("#stockday-miss", { timeout: 8000 });
  await page.screenshot({ path: `${out}/stockday.png` });
  for (const c of w) await click(`#stockday button[data-cell="${c}"]:not([disabled])`);
  await click('#stockday button[data-take="0"]');
  await page.waitForSelector("#stockday-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.stockDay.state, b: KRPG.bonds.score("warehouse"), bag: KRPG.bag.state.inv.stock_0 || 0, item: !!KRPG.bag.ITEMS.stock_0, again: KRPG.stockDay.take(1) }));
  if (!r.s.done || r.s.miss !== 1 || r.s.found.join() !== w.join() || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t, w }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
