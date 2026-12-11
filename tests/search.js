// 장소 검색: / 키로 열기, 이름과 초성, 영어, 동네, Enter로 길 안내
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.search && KRPG.transit && KRPG.buildings?.length, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); document.activeElement?.blur?.(); });
  await page.keyboard.press("/");
  await page.waitForSelector("#search[open] input");
  await page.keyboard.type("ㄷㅅㄱ");
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/search.png` });
  const hits = await page.$$eval("#search li .go", b => b.map(x => x.textContent));
  if (!hits.some(t => /도서관/.test(t))) throw Error("chosung " + hits.slice(0, 5));
  const r = await page.evaluate(() => [KRPG.search.find("noeun").map(o => o.kind), KRPG.search.find("GS25").length, KRPG.search.find("E3").length]);
  if (!r[0].includes("place") || !(r[1] > 3) || !(r[2] > 0)) throw Error("find " + JSON.stringify(r));
  await page.fill("#search input", "노은");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.querySelector("#search[open]"), null, { timeout: 5000 });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
