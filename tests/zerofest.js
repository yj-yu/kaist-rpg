// 대전 0시 축제: 세 구역, 친구 취향, 0시 카운트다운
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.zerofest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&zeroany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.zeroFest && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.clock, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(21, 0); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.zeroFest.open(); return KRPG.bonds.score("ta"); });
  await page.evaluate(() => document.querySelector('#zerofest button[data-mate="ta"]').click());
  await page.evaluate(() => document.getElementById("zf-go").click());
  await page.waitForFunction(() => document.querySelector("#zerofest button[data-k]"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/zerofest.png` });
  // 구역마다 첫 단추
  for (let i = 0; i < 3; i++) await page.evaluate(() => document.querySelector("#zerofest button[data-k]").click());
  await page.waitForFunction(() => document.getElementById("zf-stay"), null, { timeout: 5000 });
  const day0 = await page.evaluate(() => KRPG.clock.day);
  await page.evaluate(() => document.getElementById("zf-stay").click());
  await page.waitForFunction(() => document.getElementById("zf-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/zerofest-done.png` });
  const st = await page.evaluate(() => ({ s: KRPG.zeroFest.state, b: KRPG.bonds.score("ta"), day: KRPG.clock.day, h: KRPG.clock.hour }));
  const add = st.b - b0;
  if (st.s.n !== 1 || st.s.midnights !== 1 || Object.keys(st.s.tried).length !== 3 || add < 4 || add > 13 || (st.day === day0 && st.h < 23.9)) throw Error("state " + JSON.stringify(st) + " b0 " + b0 + " day0 " + day0);
  // 하룻밤 한 번
  const again = await page.evaluate(() => KRPG.zeroFest.start([]));
  if (again) throw Error("twice a night");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
