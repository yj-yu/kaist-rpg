// 딴짓 도감: 가만히 서 있기, 연속 놓치기 같은 행동이 걸리면 도감에 오른다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.quirks, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); for (let i = 0; i < 3; i++) KRPG.emit("fishMiss", {}); KRPG.emit("photoContest", { score: 0 }); });
  await page.evaluate(() => { KRPG.emit("busk", { hits: 0, crowd: 0 }); KRPG.emit("chosung", { right: 0, score: 0 }); for (let i = 0; i < 3; i++) KRPG.emit("lecture", { ok: false }); for (let i = 0; i < 3; i++) KRPG.emit("rallyStart", {}); });
  const s = await page.evaluate(() => KRPG.quirks.state.got);
  if (!s.pondmiss || !s.zeroshot) throw Error("event quirks " + JSON.stringify(s));
  for (const k of ["silentbusk", "allskip", "guess3", "quitter"]) if (!s[k]) throw Error("new quirk " + k);
  // 새벽 네 시 바깥
  await page.evaluate(() => KRPG.clock.setTime(4, 10));
  await page.waitForFunction(() => KRPG.quirks.state.got.dawn, null, { timeout: 12000 });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (await page.evaluate(() => KRPG.quirks.hit("dawn"))) throw Error("double hit");
  await page.evaluate(() => KRPG.quirks.open());
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${out}/quirks.png` });
  const n = await page.$$eval("#quirks li", a => a.length);
  if (n < 3) throw Error("rows " + n);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
