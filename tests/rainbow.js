// 무지개: 비 그치면 뜨고, 사진, 40분 뒤 사라짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rainbow.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rainbow && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.scene, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(14, 0);
    KRPG.emit("weather", { kind: "clear", prev: "cloudy" }); const a = KRPG.rainbow.active();
    KRPG.emit("weather", { kind: "clear", prev: "rain" }); const b = KRPG.rainbow.active() && !!KRPG.scene.getObjectByName("rainbow");
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    const s0 = KRPG.bonds.score("ta"); KRPG.rainbow.open(); return { a, b, s0 };
  });
  if (r.a || !r.b) throw Error("show " + JSON.stringify(r));
  await page.evaluate(() => document.querySelector('#rainbow button[data-to="ta"]').click());
  const s = await page.evaluate(() => ({ st: KRPG.rainbow.state, s: KRPG.bonds.score("ta"), again: KRPG.rainbow.snap("ta") }));
  if (s.st.snaps !== 1 || s.s - r.s0 !== 2 || s.again) throw Error("snap " + JSON.stringify(s));
  await page.evaluate(() => KRPG.clock.advance(45));
  await page.waitForFunction(() => !KRPG.rainbow.active() && !KRPG.scene.getObjectByName("rainbow"), null, { timeout: 15000, polling: 200 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
