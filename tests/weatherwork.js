// 날씨 따라 쉬기: 비 오는 날 공사장 크레인이 멈춘다
module.exports = async ({ browser, base }) => {
  const errs = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&weather=rain", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.constructionSites?.idle && KRPG.weather?.kind, null, { timeout: 90000 });
  const r = await page.evaluate(() => ({ idle: KRPG.constructionSites.idle(), kind: KRPG.weather.kind }));
  if (r.kind !== "rain" || r.idle !== true) throw Error(JSON.stringify(r));
  const r2 = await page.evaluate(() => { KRPG.weather.kind = "clear"; KRPG.weather.temp = 20; const c = KRPG.clock; return { wd: c.calendar?.weekday, h: c.hour, idle: KRPG.constructionSites.idle() }; });
  const expect = r2.wd === 0 || r2.h < 7 || r2.h >= 18;
  if (r2.idle !== expect) throw Error("clear " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
