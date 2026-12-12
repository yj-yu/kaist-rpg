// 축제 달력: 날짜에 맞춰 깃발이 서고, E로 참여, timing과 memory 미니게임 보상
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.festival && KRPG.rpg, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.festival.setDate("06-15"); });
  if (await page.evaluate(() => KRPG.festival.active() || KRPG.festival.site())) throw Error("no festival expected in June");
  // 기말 야식 나눔(memory)
  await page.evaluate(() => { KRPG.festival.setDate("12-10"); const s = KRPG.festival.site(); KRPG.player.pos.x = s.x + 3; KRPG.player.pos.z = s.z; });
  await page.waitForFunction(() => document.getElementById("hint").textContent.includes("야식"), null, { timeout: 15000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("act"); });
  await page.waitForFunction(() => document.getElementById("festival")?.open, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/festival-card.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.click("#festival button:has-text('참여하기')");
  for (let r = 0; r < 3; r++) {
    await page.waitForSelector("#festival .pad button", { timeout: 8000 });
    const seq = await page.evaluate(() => KRPG.festival.game.seq);
    for (const e of seq) await page.click(`#festival .pad button:text-is("${e}")`);
    await page.waitForTimeout(900);
  }
  await page.waitForFunction(() => document.querySelector("#festival .desc")?.textContent.includes("3/3"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/festival-done.png` });
  const xp = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xp - xp0 !== 105) throw Error("memory reward " + (xp - xp0));
  // 봄 축제(timing): 깃발이 옮겨 가고 게임이 끝까지 돈다
  await page.evaluate(() => { document.getElementById("festival").close(); KRPG.festival.setDate("05-20"); KRPG.festival.play(); });
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(300); await page.click("#festival button:has-text('응원 박자')"); }
  await page.waitForFunction(() => /\d\/3/.test(document.querySelector("#festival .desc")?.textContent || ""), null, { timeout: 5000 });
  if (!(await page.evaluate(() => KRPG.festival.state.rec.spring.day))) throw Error("timing not recorded");
  // catch: 학위수여식 학사모 받기, 맞는 줄을 여섯 번 누르면 3점
  await page.evaluate(() => { document.getElementById("festival").close(); KRPG.festival.setDate("02-21"); KRPG.festival.play(); });
  for (let i = 0; i < 6; i++) {
    await page.waitForFunction(() => KRPG.festival.game?.live, null, { timeout: 5000 });
    await page.evaluate(() => { const g = KRPG.festival.game; if (g.live) g.lanes[g.lane].click(); });
  }
  await page.screenshot({ path: `${out}/festival-catch.png` });
  await page.waitForFunction(() => /\d\/3/.test(document.querySelector("#festival .desc")?.textContent || ""), null, { timeout: 5000 });
  if (!(await page.evaluate(() => KRPG.festival.state.rec.commence.day))) throw Error("catch not recorded");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
