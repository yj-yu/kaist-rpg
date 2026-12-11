// K.inside: 실내 공간 안이면 true, 바깥이면 false
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.interiors?.entries?.length && "inside" in KRPG, null, { timeout: 90000 });
  await page.waitForTimeout(1000);
  if (await page.evaluate(() => KRPG.inside)) throw Error("inside at spawn");
  const r = await page.evaluate(() => { for (const e of KRPG.interiors.entries) { const g = e.group.position; for (const [dx, dz] of [[0, 0], [3, 3], [-3, 3], [3, -3], [-3, -3], [6, 0], [0, 6]]) { if (KRPG.interiors.roomAt(g.x + dx, g.z + dz)) return { x: g.x + dx, z: g.z + dz }; } } return null; });
  if (!r) throw Error("no room point");
  await page.evaluate(r => { KRPG.player.pos.x = r.x; KRPG.player.pos.z = r.z; }, r);
  await page.waitForTimeout(800);
  await page.waitForFunction(() => KRPG.inside === true, null, { timeout: 10000 });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
