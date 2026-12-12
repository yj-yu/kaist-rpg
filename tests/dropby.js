// 먼저 찾아오는 친구: 단짝이 걸어와 인사하고 E로 창이 열린다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dropby.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dropBy && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.barista = 1; KRPG.bonds.add("barista", 45, "test"); });
  if (await page.evaluate(() => KRPG.dropBy.start("goose"))) throw Error("not a friend");
  const b0 = await page.evaluate(() => { KRPG.dropBy.start("barista"); return KRPG.bonds.score("barista"); });
  await page.waitForFunction(() => KRPG.dropBy.cur()?.arrived, null, { timeout: 20000 });
  await page.screenshot({ path: out + "/dropby.png" });
  if (await page.evaluate(() => KRPG.bonds.score("barista")) !== b0 + 2) throw Error("bond");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 시작 자리 옆에 세워 둔 차가 E를 먼저 가져가므로 이 고리를 직접 부른다
  await page.evaluate(() => { KRPG.closeCard(); const it = KRPG.interactors.find(i => i.priority === 2.5); if (!/이야기|Talk/.test(it.prompt())) throw Error("prompt " + it.prompt()); it.interact(); });
  await page.waitForSelector("#specials[open]", { timeout: 4000 });
  if (await page.evaluate(() => KRPG.dropBy.cur())) throw Error("not ended");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
