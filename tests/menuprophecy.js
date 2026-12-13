// 이번엔 내가 예언: 연락, 세 예언 다 맞혀 우정 +6, 수첩, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.menuprophecy.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&menuprophecyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.menuProphecy && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.oracle = 1; for (let i = 0; i < 80 && KRPG.bonds.level("oracle") < 2; i++) KRPG.bonds.add("oracle", 5);
    return { b0: KRPG.bonds.score("oracle"), right: KRPG.menuProphecy.PUZZLES.map(p => p[2]) };
  });
  await page.waitForFunction(() => KRPG.menuProphecy.state.at >= 0, null, { timeout: 20000 });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.menuProphecy.open(); });
  for (let k = 0; k < 3; k++) {
    if (k === 1) await page.screenshot({ path: `${out}/menuprophecy.png` });
    await click(`#menuprophecy button[data-pick="${t.right[k]}"]`);
  }
  await page.waitForSelector("#menuprophecy-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.menuProphecy.state, b: KRPG.bonds.score("oracle"), bag: KRPG.bag.state.inv.oracle_page || 0, item: !!KRPG.bag.ITEMS.oracle_page, again: KRPG.menuProphecy.solve([0, 0, 0]) }));
  if (!r.s.done || r.s.hits !== 3 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
