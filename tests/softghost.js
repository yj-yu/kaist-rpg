// 안 무서운 괴담: 연락, 괴담 고르고 대목 셋 뒤집기(따뜻 둘, 웃김 하나) +1, 금요일 날짜, 낭독 +5, 대본
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.softghost.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&softghostany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.softGhost && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ghostclub = 1; for (let i = 0; i < 80 && KRPG.bonds.level("ghostclub") < 2; i++) KRPG.bonds.add("ghostclub", 5);
    return { b0: KRPG.bonds.score("ghostclub") };
  });
  await page.waitForFunction(() => KRPG.softGhost.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.softGhost.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click('#softghost button[data-tale="1"]');
  for (const f of [0, 1, 0]) await click(`#softghost button[data-flip="${f}"]`);
  await page.waitForSelector("#softghost-written", { timeout: 8000 });
  const w = await page.evaluate(() => { const r = KRPG.softGhost.readDay(), d = KRPG.clock.day, wd = KRPG.clock.calendar.weekday; return { gap: r - d, wd: (wd + r - d) % 7, s: KRPG.softGhost.state }; });
  if (w.s.tale !== 1 || w.s.picks.join() !== "0,1,0" || w.gap < 1 || w.gap > 7 || w.wd !== 5) throw Error("write " + JSON.stringify(w));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.softGhost.open(); });
  await page.screenshot({ path: `${out}/softghost.png` });
  await click("#softghost-read");
  await page.waitForSelector("#softghost-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.softGhost.state, b: KRPG.bonds.score("ghostclub"), bag: KRPG.bag.state.inv.ghost_script || 0, item: !!KRPG.bag.ITEMS.ghost_script, again: KRPG.softGhost.read() }));
  if (!r.s.done || r.s.warm !== 2 || r.b - t.b0 !== 1 + 5 || r.bag !== 1 || !r.item || r.again !== null) throw Error("read " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
