// 캠퍼스 빙고: 이벤트로 칸이 찍히고 줄을 채우면 XP, 주가 바뀌면 새 판
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bingo, null, { timeout: 90000 });
  const cells = await page.evaluate(() => KRPG.bingo.cells());
  if (cells.length !== 9 || cells[4] !== "visit" || new Set(cells).size !== 9) throw Error("bad card " + cells);
  // 처음 가는 건물(가운데)
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === "E14")); KRPG.closeCard(); });
  if (!await page.evaluate(() => KRPG.bingo.state.got.visit)) throw Error("visit not marked");
  // 가운데 세로줄 채우기
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { const c = KRPG.bingo.cells(); KRPG.bingo.mark(c[1]); KRPG.bingo.mark(c[7]); });
  const st = await page.evaluate(() => ({ lines: Object.keys(KRPG.bingo.state.lines).length, xp: KRPG.rpg.state.xp }));
  if (st.lines < 1 || st.xp - xp0 < 30) throw Error("line not rewarded " + JSON.stringify(st));
  await page.evaluate(() => KRPG.bingo.open());
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${out}/bingo.png` });
  // 주 바뀜
  const n = await page.evaluate(() => { KRPG.clock.advance?.(7 * 24 * 60); return Object.keys(KRPG.bingo.cells() && KRPG.bingo.state.got).length; });
  if (n) throw Error("new week kept marks");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
