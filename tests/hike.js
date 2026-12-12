// 보문산 산행: 출발, 걸음과 구간 일 고르기, 정상, 우정, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hike.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&hikeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hike && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.clock.setTime(9, 0); KRPG.hike.open(); });
  await page.waitForFunction(() => document.querySelector('#hike button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { document.querySelector('#hike button[data-mate="ta"]').click(); document.querySelector("#hike-go").click(); });
  const picks = [0, 1, 1, 0, 0];
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(() => document.querySelector('#hike button[data-pace="slow"]'), null, { timeout: 5000 });
    if (i === 2) await page.screenshot({ path: `${out}/hike.png` });
    await page.evaluate(() => document.querySelector('#hike button[data-pace="slow"]').click());
    await page.waitForFunction(() => document.querySelector("#hike button[data-ev]"), null, { timeout: 5000 });
    await page.evaluate(k => document.querySelector(`#hike button[data-ev="${k}"]`).click(), picks[i]);
  }
  await page.waitForFunction(() => document.querySelector("#hike-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.hike.state, run: KRPG.hike.run, ta: KRPG.bonds.score("ta"), again: KRPG.hike.start(null), h: KRPG.clock.hour }));
  if (st.s.top !== 1 || st.s.n !== 1 || st.run || st.again || st.ta - b0 !== 3) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  // 새벽 출발: 일출
  const dawn = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.advance(60 * 24); KRPG.clock.setTime(5, 30); const r = KRPG.hike.start(null); if (!r) return { r }; let e = null; for (let i = 0; i < 5; i++) { KRPG.hike.step("slow"); e = KRPG.hike.event(1); } return { dawn: r.dawn, e, sun: KRPG.hike.state.sunrise }; });
  if (!dawn.dawn || !dawn.e?.ok || dawn.sun !== 1) throw Error("dawn " + JSON.stringify(dawn));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, min: st.s.best, hour: st.h };
};
