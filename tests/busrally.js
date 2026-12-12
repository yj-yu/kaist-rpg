// 대중교통 랠리: 캠퍼스 정류장 버스 창에서 시작, 동네 셋 찍고 KAIST로 돌아오면 완주
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busrally.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&busscenes=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busRally && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(9, 0); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; KRPG.transit.open(); });
  await page.waitForSelector("#busrally-start", { timeout: 8000, state: "attached" });
  await page.screenshot({ path: `${out}/busrally-start.png` });
  await page.evaluate(() => document.querySelector("#busrally-start").click());
  const ids = await page.evaluate(() => KRPG.busRally.cur().ids);
  for (const id of [...ids, "kaist"]) {
    const r = await page.evaluate(id => KRPG.transit.ride(id), id);
    if (!r.ok) throw Error("ride " + id + " " + JSON.stringify(r));
    await page.waitForTimeout(400);
  }
  await page.waitForFunction(() => KRPG.busRally.state.total === 1, null, { timeout: 8000 });
  const st = await page.evaluate(() => KRPG.busRally.state);
  if (st.cur || st.best == null) throw Error("state " + JSON.stringify(st));
  if (await page.evaluate(() => KRPG.busRally.start())) throw Error("second start");
  if (errs.length) throw Error(errs.join("\n"));
  if (!Object.keys(st.medals).length) throw Error("no medal " + JSON.stringify(st));
  return { ok: true, ids, st };
};
