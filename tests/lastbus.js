// 막차 놓친 밤: 시내 동네에서 새벽 버스 → 고르기 창 → 찜질방 → 첫차 시각
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lastbus.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lastBus && KRPG.transit && KRPG.player && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet?.earn?.(20000, "test"); await KRPG.transit.ride("__none__").catch(() => null); });
  await page.waitForFunction(() => KRPG.transit.places().length, null, { timeout: 30000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const q = KRPG.transit.places().find(p => p.id === "yuseong-center"); KRPG.player.pos.x = q.x + 5; KRPG.player.pos.z = q.z; KRPG.clock.setTime(0, 30); KRPG.transit.ride("noeun"); });
  await page.waitForFunction(() => document.querySelector('#lastbus[open] button[data-how="sauna"]'), null, { timeout: 15000 });
  await page.screenshot({ path: `${out}/lastbus.png` });
  await page.evaluate(() => document.querySelector('#lastbus button[data-how="sauna"]').click());
  await page.waitForFunction(() => document.querySelector("#lastbus-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.lastBus.state, h: KRPG.clock.hour }));
  if (st.s.sauna !== 1 || st.s.n !== 1 || st.h < 5.3 || st.h > 5.8) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, h: st.h };
};
