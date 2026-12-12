// 막차 놓친 친구: 데리러 가기, 찜질방 알려 주기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pickup.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&pickupany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pickup && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.taxi, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); KRPG.pickup.ask("ta", "dunsan-tanbang"); KRPG.pickup.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#pickup button[data-how="fetch"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/pickup.png` });
  await page.evaluate(() => document.querySelector('#pickup button[data-how="fetch"]').click());
  await page.waitForFunction(() => document.getElementById("pickup-go"), null, { timeout: 5000 });
  await page.evaluate(() => document.getElementById("pickup-go").click());
  await page.waitForFunction(() => document.getElementById("pickup-done"), null, { timeout: 10000 });
  const r = await page.evaluate(() => ({ s: KRPG.pickup.state, b: KRPG.bonds.score("ta") }));
  if (r.s.fetched !== 1 || r.s.cur || r.b - s0 !== 7) throw Error("fetch " + JSON.stringify(r) + " " + s0);
  const r2 = await page.evaluate(() => { const b0 = KRPG.bonds.score("ta"); KRPG.pickup.ask("ta"); KRPG.pickup.reply("sauna"); return { d: KRPG.bonds.score("ta") - b0, s: KRPG.pickup.state }; });
  if (r2.d !== 1 || r2.s.n !== 2 || r2.s.cur) throw Error("sauna " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
