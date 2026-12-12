// 전공: 7일째 전산학부 고르기, 지력 경험 +20%, N1 카드 과제 다섯 걸음(하루씩) → 캡스톤
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.major.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.major && KRPG.skills && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  if (await page.evaluate(() => KRPG.major.pick("cs"))) throw Error("picked too early");
  await page.evaluate(() => { KRPG.clock.advance(1440 * 7); KRPG.clock.setTime(10, 0); KRPG.major.open(); });
  await page.waitForFunction(() => document.querySelector('#major button[data-major="cs"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/major.png` });
  await page.evaluate(() => document.querySelector('#major button[data-major="cs"]').click());
  const g = await page.evaluate(() => { const a = KRPG.skills.stat("int"); KRPG.skills.gain("int", 10); const b = KRPG.skills.stat("int"); KRPG.skills.gain("str", 10); return { d: b - a, id: KRPG.major.state.id }; });
  if (g.id !== "cs" || g.d !== 12) throw Error("bonus " + JSON.stringify(g));
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.d === "N1"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
    await page.waitForFunction(() => document.querySelector("#major-open"), null, { timeout: 5000 });
    await page.evaluate(() => document.querySelector("#major-open").click());
    await page.waitForFunction(() => document.querySelector('#major button[data-opt="0"]'), null, { timeout: 5000 });
    await page.evaluate(() => document.querySelector('#major button[data-opt="0"]').click());
    await page.evaluate(() => KRPG.clock.advance(1440));
  }
  const s = await page.evaluate(() => KRPG.major.state);
  if (s.n !== 5 || !s.done.cs) throw Error("state " + JSON.stringify(s));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
