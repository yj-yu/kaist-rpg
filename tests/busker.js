// 캠퍼스 버스킹: 명당 판정, 박자 놀이, 관객과 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busker.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busker, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForFunction(() => KRPG.busker.SPOTS.some(s => s.id === "pond"), null, { timeout: 15000 });
  // 명당 밖이면 목록
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 600; P.z = 600; KRPG.busker.open(); });
  await page.waitForTimeout(400);
  const away = await page.$$eval("#busker .opts button", a => a.length);
  if (away < 5) throw Error("spot list " + away);
  // 노천극장 앞으로
  await page.evaluate(() => { document.getElementById("busker").close(); const B = KRPG.buildings.find(B => B.b.d === "W9"); const P = KRPG.player.pos; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 6, z + dz / l * 6]; if (!KRPG.buildingAt(q[0], q[1], true)) { P.x = q[0]; P.z = q[1]; break; } } });
  await page.waitForTimeout(600);
  if (await page.evaluate(() => KRPG.busker.spot()) !== "W9") throw Error("spot " + await page.evaluate(() => KRPG.busker.spot()));
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { KRPG.busker.open(); });
  await page.waitForTimeout(300);
  if (!(await page.evaluate(() => KRPG.busker.start("mid")))) throw Error("start");
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/busker-play.png` });
  // 맞히기 6번, 놓치기 2번
  for (let i = 0; i < 8; i++) {
    await page.evaluate(i => { const g = KRPG.busker.game; g.wait = 0; g.t = i < 6 ? (g.zone[0] + g.zone[1]) / 2 : (g.zone[1] < .5 ? .95 : .02); KRPG.busker.press(); }, i);
  }
  await page.waitForFunction(() => !KRPG.busker.game, null, { timeout: 5000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/busker.png` });
  const s = await page.evaluate(() => ({ st: KRPG.busker.state, xp: KRPG.rpg.state.xp }));
  if (s.st.today !== 1 || !(s.xp - xp0 >= 10 + 30 + 10)) throw Error("result " + JSON.stringify(s) + " " + xp0);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
