// 병문안: 친구 감기 연락, 기숙사 카드 단추, 가방 요리 건네기, 우정, 고맙다는 연락
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sickday.v1"); localStorage.setItem("kaist.bag.v1", JSON.stringify({ inv: { dish_kimchistew: 1, milk: 2 }, eq: {}, souv: {} })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&sicknow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sickDay && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); KRPG.clock.setTime(10, 0); });
  await page.waitForFunction(() => KRPG.sickDay.cur, null, { timeout: 30000 });
  const id = await page.evaluate(() => { const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 20; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return KRPG.sickDay.cur.id; });
  await page.waitForFunction(() => document.querySelector("#sick-open"), null, { timeout: 5000 });
  const b0 = await page.evaluate(i => { document.querySelector("#sick-open").click(); return KRPG.bonds.score(i); }, id);
  await page.waitForFunction(() => document.querySelector('#sickday button[data-item="dish_kimchistew"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/sickday.png` });
  await page.evaluate(() => document.querySelector('#sickday button[data-item="dish_kimchistew"]').click());
  await page.waitForFunction(() => document.querySelector("#sick-done"), null, { timeout: 5000 });
  const st = await page.evaluate(i => ({ s: KRPG.sickDay.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score(i) }), id);
  if (st.s.n !== 1 || st.s.cur || st.inv.dish_kimchistew || st.inv.milk !== 2 || st.b - b0 !== 10 || !st.s.thank) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  await page.evaluate(() => KRPG.clock.advance(60 * 24));
  await page.waitForFunction(() => !KRPG.sickDay.state.thank, null, { timeout: 15000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, id };
};
