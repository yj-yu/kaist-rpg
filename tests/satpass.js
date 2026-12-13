// 위성 패스: 알림, 시각 앞뒤 8분 안에 보기, 우정 +3, 같은 패스 두 번 안 됨, 셋째에 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.satpass.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&satany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.satPass && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.satellite = 1; for (let i = 0; i < 40 && KRPG.bonds.level("satellite") < 1; i++) KRPG.bonds.add("satellite", 5);
    return { b0: KRPG.bonds.score("satellite") };
  });
  await page.waitForFunction(() => KRPG.satPass.cur()?.told, null, { timeout: 20000 });
  const early = await page.evaluate(() => { const c = KRPG.satPass.cur(); const keep = c.m; c.m = (Math.floor(KRPG.clock.minutes) % 1440) + 30; const r = KRPG.satPass.look(); c.m = keep; return r; });
  await page.evaluate(() => KRPG.satPass.open());
  await page.waitForSelector("#satpass-look", { timeout: 8000 });
  await page.screenshot({ path: `${out}/satpass.png` });
  await page.evaluate(() => document.getElementById("satpass-look").click());
  await page.waitForSelector("#satpass-done", { timeout: 8000 });
  const r = await page.evaluate(() => {
    const S = KRPG.satPass.state, b = KRPG.bonds.score("satellite"), again = KRPG.satPass.look();
    const m = Math.floor(KRPG.clock.minutes) % 1440; KRPG.satPass.plan(KRPG.clock.day, m); KRPG.satPass.look(); KRPG.satPass.plan(KRPG.clock.day, m); const third = KRPG.satPass.look();
    return { n: S.n, b, again, third, next: S.next, day: KRPG.clock.day };
  });
  if (early !== null || r.n !== 3 || r.b - t.b0 !== 3 || r.again !== null || !r.third?.tale || r.next <= r.day) throw Error("done " + JSON.stringify({ r, t, early }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
