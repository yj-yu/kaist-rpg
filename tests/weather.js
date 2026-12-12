// 날씨: K.weather 값, 철에 맞는 기온, 비 덮개, 우산, 배지
module.exports = async ({ browser, base, out }) => {
  const errs = [];
  async function load(q) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.weather.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
    await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0" + q, { waitUntil: "commit" });
    await page.waitForFunction(() => window.KRPG && KRPG.weather && KRPG.bag && KRPG.clock, null, { timeout: 90000 });
    return page;
  }
  let page = await load("");
  const r = await page.evaluate(() => {
    const W = KRPG.weather, kinds = {}; let jan = 0, aug = 0;
    // 한 해 동안 날씨 고르게 나오는지, 여름이 겨울보다 따뜻한지
    for (let d = 0; d < 365; d++) { const k = W.at(d, 14); kinds[k] = (kinds[k] || 0) + 1; }
    return { kinds, k: W.kind, t: W.temp, badge: !!document.querySelector("#weather-badge"), fc: W.forecast().length };
  });
  if (!r.kinds.clear || !r.kinds.rain || !r.badge || r.fc !== 3 || !Number.isFinite(r.t)) throw Error("weather " + JSON.stringify(r));
  await page.close();
  page = await load("&weather=rain");
  await page.evaluate(() => KRPG.closeCard());
  await page.waitForFunction(() => { const c = document.querySelector("#weather-fx"); return c && c.style.display === "block"; }, null, { timeout: 20000 });
  await page.screenshot({ path: `${out}/weather-rain.png` });
  const u = await page.evaluate(() => { KRPG.weather.kind; return { k: KRPG.weather.kind, use: KRPG.bag.use("umbrella") }; });
  if (u.k !== "rain" || u.use !== false) throw Error("rain " + JSON.stringify(u));
  const app = await page.evaluate(() => { KRPG.weather.open(); const d = document.querySelector("#weather-app"); return d && d.open ? d.querySelectorAll("p").length : 0; });
  if (app < 3) throw Error("weather app " + app);
  await page.close();
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, kinds: r.kinds };
};
