// 친구 SOS: 시내 동네로 가면 도움, 쓴 돈은 다음 날 갚음, 늦으면 사라짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sos.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sos && KRPG.specials?.ready && KRPG.bonds && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(async () => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.goose = 1; KRPG.bonds.add("goose", 20, "test");
    if (KRPG.sos.start("goose", "noeun")) throw Error("started before city data");
    await KRPG.transit.load(); KRPG.clock.setTime(12, 0);
  });
  if (!(await page.evaluate(() => KRPG.sos.start("goose", "noeun")))) throw Error("start");
  await page.screenshot({ path: out + "/sos.png" });
  const b0 = await page.evaluate(() => KRPG.bonds.score("goose"));
  // 노은으로 타고 간다
  await page.evaluate(() => { const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; KRPG.transit.ride("noeun"); });
  await page.waitForFunction(() => !KRPG.sos.cur(), null, { timeout: 30000 });
  if (await page.evaluate(() => KRPG.bonds.score("goose")) < b0 + 10) throw Error("bond");
  // 늦으면 사라진다
  await page.evaluate(() => { KRPG.sos.start("goose", "dunsan-tanbang"); KRPG.sos.state.cur.until = 0; });
  await page.waitForFunction(() => !KRPG.sos.cur(), null, { timeout: 5000 });
  if (await page.evaluate(() => KRPG.sos.state.total) !== 1) throw Error("late counted");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
