// 하람의 첫 안내: 연락, 연습(셋 맞히고 하나 틀림) +3, 안내 지켜보기 +5, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.haramtour.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&haramany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.haramTour && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.freshman = 1; for (let i = 0; i < 80 && KRPG.bonds.level("freshman") < 2; i++) KRPG.bonds.add("freshman", 5);
    return { b0: KRPG.bonds.score("freshman") };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#haramtour-start");
  const ans = await page.evaluate(() => KRPG.haramTour.quiz().map(i => KRPG.haramTour.QS[i][1]));
  for (let k = 0; k < 4; k++) {
    await page.waitForFunction(n => document.querySelector("#haramtour .sub")?.textContent.includes(n + "/4"), k + 1, { timeout: 8000 });
    if (k === 0) await page.screenshot({ path: `${out}/haramtour.png` });
    await page.evaluate(([a, wrong]) => { const bs = [...document.querySelectorAll("#haramtour button[data-ans]")]; (wrong ? bs.find(b => b.dataset.ans !== a) : bs.find(b => b.dataset.ans === a)).click(); }, [ans[k], k === 3]);
  }
  const p = await page.evaluate(() => ({ s: KRPG.haramTour.state, b: KRPG.bonds.score("freshman") }));
  if (!p.s.practiced || p.s.score !== 3 || p.b - t.b0 !== 3) throw Error("practice " + JSON.stringify({ p, t }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.haramTour.open(); });
  await click("#haramtour-watch");
  await page.waitForSelector("#haramtour-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.haramTour.state, b: KRPG.bonds.score("freshman"), again: KRPG.haramTour.tour(), off: KRPG.haramTour.offer() }));
  if (!r.s.done || r.b - p.b !== 5 || r.again !== null || r.off) throw Error("tour " + JSON.stringify({ r, p }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
