// 나의 KAIST 기록: 여러 놀거리 진행이 한 장에 모이고 열기 단추가 그 창을 연다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.journal && KRPG.specials?.ready && KRPG.legends?.ready, null, { timeout: 90000 });
  const rows = await page.evaluate(() => KRPG.journal.rows());
  console.log(rows.map(r => r.join(" ")).join("\n"));
  if (rows.length < 9) throw Error("too few rows");
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.journal.open(); });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/journal.png` });
  await page.click("#journal li:has-text('낚시 도감') button");
  if (!await page.evaluate(() => document.getElementById("fishing")?.open)) throw Error("open button failed");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
