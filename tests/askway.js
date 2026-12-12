// 길 묻는 사람: ❓ 보행자에게 E로 말을 걸고 맞는 방향을 고르면 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.askway && KRPG.specials?.ready && KRPG.combat?.pedestrians?.length, null, { timeout: 90000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const ok = await page.waitForFunction(() => KRPG.askway.spawn(), null, { timeout: 20000 }).then(() => true).catch(() => false);
  if (!ok) throw Error("no pedestrian to ask");
  const a = await page.evaluate(() => KRPG.askway.active());
  console.log(a);
  await page.evaluate(a => { KRPG.player.pos.x = a.x + 1.2; KRPG.player.pos.z = a.z; }, a);
  await page.waitForFunction(() => { const a = KRPG.askway.active(); if (a) { KRPG.player.pos.x = a.x + 1.2; KRPG.player.pos.z = a.z; } return /길 알려 주기/.test(document.getElementById("hint").textContent); }, null, { timeout: 10000, polling: 200 });
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  await page.waitForSelector("#askway[open] .opts button");
  await page.screenshot({ path: `${out}/askway.png` });
  await page.evaluate(() => { KRPG.specials.state.q.guide = 2; });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const res = await page.evaluate(() => { const i = KRPG.askway.opts.indexOf(KRPG.askway.right); return KRPG.askway.answer(i); });
  const xp = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!res || xp - xp0 < 15) throw Error("right answer not rewarded");
  if (!await page.evaluate(() => KRPG.specials.state.done.guide)) throw Error("guide not done");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
