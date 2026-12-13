// 창밖 진짜 대전: 날씨 앱에 실제 날씨 칸(가짜 응답), 미세먼지 나쁨이면 마스크 줄, 실패하면 안내
module.exports = async ({ browser, base, out }) => {
  const errs = [];
  const run = async (ok) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on("pageerror", e => errs.push(e.message));
    await page.route("**/api.open-meteo.com/**", r => ok ? r.fulfill({ contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ current: { temperature_2m: 2.4, apparent_temperature: -1.2, weather_code: 61 } }) }) : r.abort());
    await page.route("**/air-quality-api.open-meteo.com/**", r => ok ? r.fulfill({ contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ current: { pm10: 95, pm2_5: 20 } }) }) : r.abort());
    await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
    await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
    await page.waitForFunction(() => window.KRPG && KRPG.weather?.__live && KRPG.liveWeather, null, { timeout: 90000 });
    await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.weather.open(); });
    await page.waitForFunction(() => document.querySelector("#liveweather")?.dataset.ok, null, { timeout: 10000 });
    const t = await page.evaluate(() => ({ ok: document.querySelector("#liveweather").dataset.ok, txt: document.querySelector("#liveweather").innerText }));
    if (ok) await page.screenshot({ path: `${out}/liveweather.png` });
    await page.close();
    return t;
  };
  const a = await run(true);
  if (a.ok !== "1" || !/🌧️/.test(a.txt) || !/2°/.test(a.txt) || !/나쁨 95/.test(a.txt) || !/보통 20/.test(a.txt) || !/마스크/.test(a.txt)) throw Error("ok " + JSON.stringify(a));
  const b = await run(false);
  if (b.ok !== "0" || !/못 불러왔어요/.test(b.txt)) throw Error("fail " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
