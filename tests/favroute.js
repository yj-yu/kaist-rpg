// 길잡이가 좋아하는 길: 네 곳이 있는지, 순서 지키기(건너뛰면 안 됨), 걸어서 도착(위치 옮김), 대답 +5
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.favroute.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&favrouteany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.favRoute && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.buildings?.length && KRPG.player?.pos, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.guide = 1; for (let i = 0; i < 80 && KRPG.bonds.level("guide") < 2; i++) KRPG.bonds.add("guide", 5);
    return { b0: KRPG.bonds.score("guide"), stops: KRPG.favRoute.stops() };
  });
  if (t.stops.length !== 4) throw Error("stops " + JSON.stringify(t.stops));
  await page.waitForFunction(() => KRPG.favRoute.state.at >= 0, null, { timeout: 20000 });
  const skip = await page.evaluate(() => KRPG.favRoute.arrive(2));
  if (skip !== null) throw Error("skip allowed");
  for (const s of t.stops) {
    await page.evaluate(s => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const p = KRPG.player.pos; p.x = s.x + 10; p.z = s.z + 10; }, s);
    await page.waitForFunction(i => KRPG.favRoute.state.next > i, s.i, { timeout: 20000 });
  }
  await page.waitForSelector('#favroute button[data-mine="2"]', { timeout: 10000 });
  await page.screenshot({ path: `${out}/favroute.png` });
  await page.evaluate(() => document.querySelector('#favroute button[data-mine="2"]').click());
  await page.waitForSelector("#favroute-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.favRoute.state, b: KRPG.bonds.score("guide"), again: KRPG.favRoute.answer(0) }));
  if (!r.s.done || r.s.mine !== 2 || r.b - t.b0 !== 5 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
