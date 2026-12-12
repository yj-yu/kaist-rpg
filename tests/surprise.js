// 깜짝 생일 파티: ta 생일 전날 준비(도울 친구 둘, 오리연못), 당일 19시 연못에서 파티
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.surprise.v1"); localStorage.removeItem("kaist.birthdays.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.surprise && KRPG.birthdays && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.specials.state; for (const id of ["ta", "grad7", "satellite"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, id === "ta" ? 120 : 30, "test"); } const bd = KRPG.birthdays.dayOf("ta"); const want = (bd + 27) % 28; while (KRPG.clock.day % 28 !== want) KRPG.clock.advance(1440); KRPG.clock.setTime(12, 0); KRPG.surprise.open(); });
  const tgt = await page.evaluate(() => ({ t: KRPG.surprise.target(), lv: KRPG.bonds.level("ta") }));
  if (tgt.t !== "ta") throw Error("target " + JSON.stringify(tgt));
  await page.waitForFunction(() => document.querySelector("#sp-go"), null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelector('#surprise .pick[data-mate="grad7"]').click(); document.querySelector('#surprise .pick[data-mate="satellite"]').click(); document.querySelector("#sp-go").click(); });
  if (!(await page.evaluate(() => KRPG.surprise.state.cur))) throw Error("not prepared");
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.clock.setTime(19, 0); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.player.pos.x = 142; KRPG.player.pos.z = 218; KRPG.surprise.open(); });
  await page.waitForFunction(() => KRPG.surprise.state.n === 1, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/surprise.png` });
  const b1 = await page.evaluate(() => KRPG.bonds.score("ta"));
  if (b1 - b0 < 10) throw Error("bond " + b0 + " -> " + b1);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
