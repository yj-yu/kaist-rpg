// 포스터 속 내 이름: 연락, 시안(+2), 이레 뒤 한 번 틀리고 두 번째 찾기(+5, 가방)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.festposter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&festposterany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.festPoster && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.festprep = 1; for (let i = 0; i < 80 && KRPG.bonds.level("festprep") < 2; i++) KRPG.bonds.add("festprep", 5);
    return { b0: KRPG.bonds.score("festprep") };
  });
  await page.waitForFunction(() => KRPG.festPoster.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.festPoster.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click('#festposter button[data-art="1"]'); await click('#festposter button[data-color="2"]');
  await page.waitForSelector("#festposter-draft", { timeout: 8000 });
  const sp = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.festPoster.open(); return { spot: KRPG.festPoster.spot(), s: KRPG.festPoster.state, b: KRPG.bonds.score("festprep") }; });
  if (sp.s.art !== 1 || sp.s.color !== 2 || sp.b - t.b0 !== 2) throw Error("draft " + JSON.stringify(sp));
  const wrong = (sp.spot + 1) % 6;
  await click(`#festposter button[data-spot="${wrong}"]`);
  await page.waitForSelector("#festposter-miss", { timeout: 8000 });
  await page.screenshot({ path: `${out}/festposter.png` });
  await click(`#festposter button[data-spot="${sp.spot}"]`);
  await page.waitForSelector("#festposter-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.festPoster.state, b: KRPG.bonds.score("festprep"), bag: KRPG.bag.state.inv.walkphoto_poster || 0, item: !!KRPG.bag.ITEMS.walkphoto_poster, again: KRPG.festPoster.guess(0) }));
  if (!r.s.done || !r.s.ok || r.s.tries !== 2 || r.b - t.b0 !== 7 || r.bag !== 1 || !r.item || r.again !== null) throw Error("found " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
