// 집들이: 초대, 버스로 새 동네, 직접 만든 요리 선물, 손님 둘, 놀이 장면
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.housewarm.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&roommate=0&moving=0&hwluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.housewarm && KRPG.cooking && KRPG.transit && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(async () => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(18, 30);
    const s = KRPG.specials.state; for (const id of ["ta", "grad7", "barista"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 20, "test"); }
    KRPG.cooking.buy("kimchi"); KRPG.cooking.buy("tuna"); KRPG.cooking.cook(["kimchi", "tuna"], 3);
    KRPG.housewarm.invite("ta", "dunsan-tanbang");
    await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z;
  });
  if (await page.evaluate(() => KRPG.housewarm.gift("tissue"))) throw Error("gift far away");
  const r = await page.evaluate(() => KRPG.transit.ride("dunsan-tanbang"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const b0 = await page.evaluate(() => ({ ta: KRPG.bonds.score("ta"), h: KRPG.clock.hour }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); if (KRPG.clock.hour >= 22 || KRPG.clock.hour < 18) KRPG.clock.setTime(19, 0); KRPG.housewarm.open(); });
  await page.waitForFunction(() => document.querySelector('#housewarm button[data-gift="dish"]'), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#housewarm button[data-gift="dish"]').click());
  await page.waitForFunction(() => document.querySelector('#housewarm button[data-hw="0"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/housewarm.png` });
  const g = await page.evaluate(() => KRPG.housewarm.state.cur.guests);
  await page.evaluate(() => document.querySelector('#housewarm button[data-hw="0"]').click());
  await page.waitForFunction(() => document.querySelector("#hw-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.housewarm.state, ta: KRPG.bonds.score("ta"), dish: KRPG.bag.state.inv.dish_kimchistew || 0 }));
  if (st.s.n !== 1 || st.s.pend || st.ta - b0.ta !== 8 || st.dish !== 0 || g.length !== 2 || g.includes("ta")) throw Error("state " + JSON.stringify(st) + JSON.stringify(b0) + JSON.stringify(g));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, guests: g };
};
