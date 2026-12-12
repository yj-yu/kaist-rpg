// 시간대 버스 장면: 목록에 더해짐, 시각에 맞는 장면만, 다섯 가지 보면 기록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busscenes2.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&weather=clear", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busScenes && KRPG.busScenes2 && KRPG.busScenes.SCENES.some(s => s.id === "dawn_clean"), null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); const dawn = [], noon = [];
    KRPG.clock.setTime(5, 30); for (let i = 0; i < 40; i++) { dawn.push(KRPG.busScenes.show()); document.querySelector("#busscene").close(); }
    KRPG.clock.setTime(13, 0); for (let i = 0; i < 40; i++) { noon.push(KRPG.busScenes.show()); document.querySelector("#busscene").close(); }
    const timed = new Set(KRPG.busScenes2.MORE.map(s => s.id));
    for (const id of ["dawn_clean", "dawn_market", "dawn_nurse", "rush_lean", "night_study"]) KRPG.busScenes.pick(id, 0, true);
    return { dawnTimed: dawn.filter(id => timed.has(id)).length, dawnWrong: dawn.filter(id => timed.has(id) && !/^dawn_(clean|market)$/.test(id)).length, noonTimed: noon.filter(id => timed.has(id)).length, seen: Object.keys(KRPG.busScenes2.state.seen).length };
  });
  if (r.dawnTimed < 10 || r.dawnWrong || r.noonTimed || r.seen !== 5) throw Error(JSON.stringify(r));
  // 날씨 장면은 그 날씨에만
  const w = await page.evaluate(() => { KRPG.clock.setTime(13, 0); const k0 = KRPG.weather.kind; KRPG.weather.kind = "rain"; KRPG.weather.at = () => "rain"; let n = 0; const orig = Object.getOwnPropertyDescriptor(KRPG.weather, "kind"); for (let i = 0; i < 30; i++) { if (KRPG.busScenes.show() === "rain_share") n++; document.querySelector("#busscene").close(); KRPG.weather.kind = "rain"; } return n; });
  if (w < 3) throw Error("rain scene " + w);
  await page.screenshot({ path: `${out}/busscenes2.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r };
};
