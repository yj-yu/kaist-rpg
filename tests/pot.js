// 창가 화분: 기숙사 카드, 해바라기 심기, 하루 한 번 물, 시듦, 수확, 꽃다발 선물
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pot && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(10, 0); const s = KRPG.specials.state; s.met.ta = 1; const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#pot-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#pot-open").click());
  await page.waitForFunction(() => document.querySelector('#pot button[data-seed="sun"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#pot button[data-seed="sun"]').click());
  await page.waitForFunction(() => document.querySelector("#pot-water"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#pot-water").click());
  const a = await page.evaluate(() => ({ st: KRPG.pot.state.stage, again: KRPG.pot.water() }));
  if (a.st !== 1 || a.again) throw Error("water " + JSON.stringify(a));
  // 하루씩 넘기며 물 주기, 중간에 나흘 비우면 시듦
  const b = await page.evaluate(() => { const P = KRPG.pot; KRPG.clock.advance(1440); P.water(); KRPG.clock.advance(1440 * 4); const r = P.water(); return { st: P.state.stage, wilt: r.wilted }; });
  if (b.wilt !== 2 || b.st !== 1) throw Error("wilt " + JSON.stringify(b));
  await page.evaluate(() => { const P = KRPG.pot; for (let i = 0; i < 5; i++) { KRPG.clock.advance(1440); P.water(); } KRPG.pot.open(); });
  await page.waitForFunction(() => document.querySelector("#pot-harvest"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/pot-grown.png` });
  await page.evaluate(() => document.querySelector("#pot-harvest").click());
  await page.waitForFunction(() => document.querySelector('#pot button[data-gift-to="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => document.querySelector('#pot button[data-gift-to="ta"]').click());
  const st = await page.evaluate(() => ({ s: KRPG.pot.state, ta: KRPG.bonds.score("ta") }));
  if (st.s.n !== 1 || st.s.bouquet !== 0 || st.s.gifts !== 1 || st.ta - b0 < 10 || st.s.kind) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
