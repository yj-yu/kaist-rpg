// 특수 인물 이번 주 작은 부탁: 큰 부탁을 끝낸 인물에게 주마다 하나, 방문으로 끝나고 다음 주에 다시 열린다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.specials?.ready, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.done.oracle = 1; KRPG.specials.open("oracle"); });
  await page.click("#specials button:has-text('이번 주 작은 부탁')");
  const f = await page.evaluate(() => KRPG.specials.state.wk.oracle);
  console.log(f);
  if (!f?.on || f.kind !== "visit" || !f.site) throw Error("favor not accepted");
  await page.waitForTimeout(2500);
  const rows = await page.$$eval("#qn-tracker .qr .t", a => a.map(x => x.textContent));
  if (!rows.some(t => /작은 부탁/.test(t))) throw Error("favor not on goals " + rows);
  await page.screenshot({ path: `${out}/specials-weekly.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(site => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.d === site)); KRPG.closeCard(); }, f.site);
  const r = await page.evaluate(() => ({ done: KRPG.specials.state.wk.oracle.done, xp: KRPG.rpg.state.xp }));
  if (!r.done || r.xp - xp0 < 40) throw Error("favor not finished " + JSON.stringify(r));
  await page.evaluate(() => { KRPG.clock.advance?.(7 * 24 * 60); KRPG.specials.open("oracle"); });
  if (!await page.$("#specials button:has-text('이번 주 작은 부탁')")) throw Error("no new favor next week");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
