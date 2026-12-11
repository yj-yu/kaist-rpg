// 버스가 정류장에 들어오는 장면: 찻길 찾기, 탈 때 버스 보임, 도착 뒤 떠남
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.transit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.transit && KRPG.busArrive, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load(true));
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const r = await page.evaluate(() => { const P = KRPG.player.pos; P.x = 133.1; P.z = 295 + 2; return KRPG.busArrive.roadNear(P); });
  if (!r) throw Error("no road near stop");
  await page.evaluate(() => { const P = KRPG.player; P.cam.yaw = Math.atan2(-(KRPG.busArrive.roadNear(P.pos).x - P.pos.x), -(KRPG.busArrive.roadNear(P.pos).z - P.pos.z)); window.__ride = KRPG.transit.ride("wolpyeong-galma"); });
  await page.waitForTimeout(1500);
  const vis = await page.evaluate(() => KRPG.busArrive.mesh?.visible);
  await page.screenshot({ path: `${out}/busarrive.png` });
  if (!vis) throw Error("bus not visible");
  const res = await page.evaluate(() => window.__ride);
  if (!res.ok) throw Error("ride " + JSON.stringify(res));
  await page.waitForFunction(() => !KRPG.busArrive.mesh.visible, null, { timeout: 20000 }).catch(() => { throw Error("bus still visible after depart"); });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
