// 고향 친구: 대전역 마중, 캠퍼스 코스(오리연못, 장영실상) 도착 장면, 대전역 배웅
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hometown.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&cityask=0&hometownday=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hometown && KRPG.transit && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(10, 30); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  if (await page.evaluate(() => KRPG.hometown.meet("campus"))) throw Error("met away from the station");
  const r = await page.evaluate(() => KRPG.transit.ride("station-market"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hometown.open(); });
  await page.waitForFunction(() => document.querySelector('#hometown button[data-plan="campus"]'), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#hometown button[data-plan="campus"]').click());
  if (!(await page.evaluate(() => KRPG.hometown.state.cur && KRPG.hometown.state.cur.plan === "campus"))) throw Error("no tour");
  for (const k of ["pond", "statue"]) {
    await page.evaluate(k => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.hometown.STOPS[k]; KRPG.player.pos.x = s.x + 5; KRPG.player.pos.z = s.z; }, k);
    await page.waitForFunction(() => document.querySelector('#hometown[open] button[data-opt="0"]'), null, { timeout: 8000 });
    if (k === "statue") await page.screenshot({ path: `${out}/hometown.png` });
    await page.evaluate(() => document.querySelector('#hometown button[data-opt="0"]').click());
  }
  const c = await page.evaluate(() => KRPG.hometown.state.cur);
  if (!c || c.step !== 2 || c.close !== 6) throw Error("cur " + JSON.stringify(c));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  const r2 = await page.evaluate(() => KRPG.transit.ride("station-market"));
  if (!r2.ok) throw Error("ride2 " + JSON.stringify(r2));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.hometown.open(); });
  await page.waitForFunction(() => KRPG.hometown.state.n === 1, null, { timeout: 5000 });
  const st = await page.evaluate(() => KRPG.hometown.state);
  if (st.cur || st.close !== 6) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
