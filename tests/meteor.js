// 유성우: 별 보는 동아리원 미리 골라짐, 15초 동안 ☄️ 누르기, 소원, 우정 3+2, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.meteor.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&meteorany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.meteor && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.stargazer = 1; for (let i = 0; i < 40 && KRPG.bonds.level("stargazer") < 1; i++) KRPG.bonds.add("stargazer", 5);
    KRPG.meteor.open(); return { b0: KRPG.bonds.score("stargazer") };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#meteor-go");
  let hits = 0;
  for (let i = 0; i < 3; i++) { await page.waitForFunction(() => { const m = document.querySelector("#meteor-sky .meteor-star"); if (!m) return false; m.click(); return true; }, null, { timeout: 8000, polling: 50 }); hits++; }
  await page.screenshot({ path: `${out}/meteor.png` });
  await page.waitForSelector('#meteor button[data-wish="0"]', { timeout: 20000 });
  await click('#meteor button[data-wish="0"]');
  await page.waitForSelector("#meteor-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.meteor.state, b: KRPG.bonds.score("stargazer"), again: KRPG.meteor.watch([], 3, 0) }));
  if (r.s.n !== 1 || r.s.best !== hits || r.b - t.b0 !== 5 || r.again !== null) throw Error("done " + JSON.stringify({ r, t, hits }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
