// 학부연구생: E13 카드에서 지원, 출근 8번(하루씩 넘기며), 포스터 발표
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.urp.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&weekly=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.urp && KRPG.specials && KRPG.specials.ready && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E13"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#urp-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#urp-open").click());
  await page.waitForSelector("#urp-join", { timeout: 5000, state: "attached" });
  await page.evaluate(() => document.querySelector("#urp-join").click());
  for (let i = 0; i < 8; i++) {
    await page.waitForSelector("#urp button[data-opt]", { timeout: 5000, state: "attached" });
    if (i === 0) await page.screenshot({ path: `${out}/urp-shift.png` });
    await page.evaluate(() => document.querySelector('#urp button[data-opt="0"]').click());
    await page.waitForFunction(n => KRPG.urp.cur().n === n, i + 1, { timeout: 5000 });
    if (await page.evaluate(() => !!KRPG.urp.shift())) throw Error("second shift same day");
    await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.urp.open("sat"); });
  }
  await page.waitForSelector("#urp-poster", { timeout: 5000, state: "attached" });
  await page.evaluate(() => document.querySelector("#urp-poster").click());
  await page.waitForSelector("#urp .award", { timeout: 5000, state: "attached" });
  await page.screenshot({ path: `${out}/urp-poster.png` });
  const st = await page.evaluate(() => KRPG.urp.state);
  if (st.cur || !st.done.sat || st.letters !== 1) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, award: st.done.sat };
};
