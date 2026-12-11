// 별보기: 밤에만 관측, 별자리 순서대로 잇기, 틀린 별, 도감과 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stargaze && KRPG.rpg, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(13, 0); const s = KRPG.stargaze.site(); KRPG.player.pos.x = s.x + 1.5; KRPG.player.pos.z = s.z; });
  await page.waitForFunction(() => document.getElementById("hint").textContent.includes("망원경"), null, { timeout: 15000 });
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  await page.waitForFunction(() => document.getElementById("stargaze")?.open, null, { timeout: 5000 });
  if (!(await page.$eval("#stargaze .grid button", b => b.disabled))) throw Error("daytime should not allow observing");
  await page.evaluate(() => { KRPG.clock.setTime(22, 0); KRPG.stargaze.open(); });
  await page.click("#stargaze .grid button:has-text('북두칠성')");
  await page.waitForTimeout(2300);
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const box = await page.$eval("#stargaze canvas", c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const pts = await page.evaluate(() => KRPG.stargaze.game.uniq), order = await page.evaluate(() => KRPG.stargaze.game.order);
  const tap = i => page.mouse.click(box.x + pts[i][0] * box.w, box.y + pts[i][1] * box.h);
  await tap(order[3]); // 첫 별은 이미 켜져 있다. 하나 틀림
  const g1 = await page.evaluate(() => ({ k: KRPG.stargaze.game.k, miss: KRPG.stargaze.game.miss, show: KRPG.stargaze.game.show })); if (g1.miss !== 1) throw Error("miss not counted " + JSON.stringify(g1) + JSON.stringify(box));
  for (let k = 1; k < order.length; k++) await tap(order[k]);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/stargaze.png` });
  const r = await page.evaluate(() => ({ seen: KRPG.stargaze.state.seen.dipper, xp: KRPG.rpg.state.xp }));
  if (!r.seen || r.xp - xp0 !== 40) throw Error("finish " + JSON.stringify(r) + " xp0 " + xp0);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
