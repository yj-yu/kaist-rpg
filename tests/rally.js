// 스탬프 랠리: 코스 시작, 건물 카드(visit)로 도장, 완주 XP와 기록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rally.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rally, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const ids = await page.evaluate(() => KRPG.rally.COURSES);
  if (ids.length !== 5) throw Error("courses " + ids);
  await page.evaluate(() => KRPG.rally.start("food"));
  const visit = code => page.evaluate(code => { const B = KRPG.buildings.find(B => B.b.d === code); KRPG.emit("visit", { B, first: false }); }, code);
  await visit("E14"); await visit("N11"); await visit("N11");
  const g = await page.evaluate(() => Object.keys(KRPG.rally.state.cur.got));
  if (g.join() !== "N11") throw Error("got " + g);
  await page.evaluate(() => KRPG.rally.open());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/rally.png` });
  await page.evaluate(() => document.getElementById("rally").close());
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  for (const c of ["N12", "W2", "E5"]) await visit(c);
  const s = await page.evaluate(() => ({ st: KRPG.rally.state, xp: KRPG.rpg.state.xp }));
  if (s.st.cur || !s.st.done.food || s.st.best.food == null || s.xp - xp0 < 110) throw Error("finish " + JSON.stringify(s));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
