// 분실물: 하루 셋이 떨어져 있고, E로 주워 주인 건물을 살피면 돌려준다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lostfound && KRPG.specials?.ready, null, { timeout: 90000 });
  const items = await page.evaluate(() => KRPG.lostfound.items());
  console.log(items);
  if (items.length !== 3) throw Error("items " + items.length);
  const it = items[0];
  await page.evaluate(it => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.player.pos.x = it.x + 1; KRPG.player.pos.z = it.z; }, it);
  await page.waitForFunction(() => KRPG.lostfound.near === 0, null, { timeout: 5000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/lostfound-near.png` });
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  if (!await page.evaluate(() => KRPG.lostfound.state.got[0])) throw Error("not picked");
  const rows = await page.$$eval("#qn-tracker .qr .t", a => a.map(x => x.textContent));
  if (!rows.some(t => /분실물/.test(t))) throw Error("goal missing " + rows);
  await page.evaluate(() => { KRPG.specials.state.q.lostkeeper = 1; });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(code => { KRPG.closeCard(); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.d === code)); KRPG.closeCard(); }, it.owner);
  const r = await page.evaluate(() => ({ back: KRPG.lostfound.state.back[0], xp: KRPG.rpg.state.xp }));
  if (!r.back || r.xp - xp0 < 25) throw Error("not returned " + JSON.stringify(r));
  if (!await page.evaluate(() => KRPG.specials.state.done.lostkeeper)) throw Error("lostkeeper not done");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
