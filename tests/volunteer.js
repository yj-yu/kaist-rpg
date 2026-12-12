// 시내 봉사: 오늘의 봉사처(?volsite=meals)로 버스, 친구와 두 장면, 봉사 시간과 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.volunteer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&volsite=meals", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.volunteer && KRPG.transit && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(10, 0); const s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 5; await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  if (await page.evaluate(() => KRPG.volunteer.start(null))) throw Error("started far away");
  const r = await page.evaluate(() => KRPG.transit.ride("daeheung-eunhaeng-seonhwa"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const lv = await page.evaluate(() => KRPG.bonds.level("ta"));
  const b0 = await page.evaluate(() => KRPG.bonds.score ? KRPG.bonds.score("ta") : 0);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.volunteer.open(); });
  await page.waitForFunction(() => document.querySelector("#vol-go"), null, { timeout: 8000 });
  await page.evaluate(() => { document.querySelector('#volunteer .pick[data-mate="ta"]')?.click(); document.querySelector("#vol-go").click(); });
  for (let i = 0; i < 2; i++) {
    await page.waitForFunction(n => KRPG.volunteer.state.cur && KRPG.volunteer.state.cur.i === n && document.querySelector('#volunteer button[data-opt="0"]'), i, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/volunteer.png` });
    await page.evaluate(() => document.querySelector('#volunteer button[data-opt="0"]').click());
  }
  await page.waitForFunction(() => KRPG.volunteer.state.n === 1, null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.volunteer.state, b: KRPG.bonds.score ? KRPG.bonds.score("ta") : 0, again: KRPG.volunteer.start(null) }));
  if (st.s.hours < 2 || st.s.at.meals !== 1 || st.again) throw Error("state " + JSON.stringify(st));
  if (lv >= 1 && st.s.last.mate !== "ta") throw Error("mate " + JSON.stringify(st.s.last) + " lv " + lv);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, lv, b0, b: st.b, hours: st.s.hours };
};
