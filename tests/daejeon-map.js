// 큰 지도(M)가 대전 시내 전체를 보여 주는지: 바탕 칸, 시내 확대 벡터, 장소 검색, 시내에서 연 지도 가운데.
// node tests/run.js tests/daejeon-map.js /tmp/out
const assert = require("node:assert/strict");

module.exports = async ({ browser, base, out }) => {
  for (const phone of [false, true]) {
    const page = await browser.newPage(phone ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1400, height: 900 } });
    const tag = phone ? "phone" : "desktop";
    try {
      await page.addInitScript(() => { localStorage.setItem("kaist.worldLetter.v1", "1"); performance.setResourceTimingBufferSize(100000); });
      await page.goto(base + "?gfx=low", { waitUntil: "commit" });
      await page.waitForFunction(() => window.__g?.gwanakUI, null, { timeout: 120000 });
      await page.evaluate(() => { const K = __g; K.closeCard(); K.gwanakUI.openMap(); });
      const cv = page.locator("#gk-map-canvas");
      const box = await cv.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      for (let i = 0; i < 26; i++) await page.mouse.wheel(0, 100);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${out}/map-city-${tag}.png` });
      const tiles = await page.evaluate(() => performance.getEntriesByType("resource").filter(r => r.name.includes("/map/0/")).length);
      assert.ok(tiles >= 4, "overview tiles requested: " + tiles);
      // 검색: 시청역, 가게
      await page.fill("#gk-map-search", "시청");
      await page.waitForFunction(() => [...document.querySelectorAll("#gk-map-results button")].some(b => b.textContent.includes("시청역")), null, { timeout: 30000 });
      const names = await page.$$eval("#gk-map-results button", b => b.map(x => x.textContent));
      console.log(tag, "search:", names.slice(0, 6).join(" | "));
      await page.locator("#gk-map-results button", { hasText: "시청역" }).first().click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `${out}/map-cityhall-${tag}.png` });
      const vec = await page.evaluate(() => performance.getEntriesByType("resource").filter(r => /\/tiles\/-?\d+_-?\d+\.json/.test(r.name)).length);
      assert.ok(vec > 0, "vector tiles fetched");
      // 시내에 있을 때 연 지도는 내 자리가 가운데.
      await page.evaluate(() => { const K = __g; K.gwanakUI.closeMap(); K.player.pos.x = 7300; K.player.pos.z = 4300; K.gwanakUI.openMap(); });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${out}/map-station-${tag}.png` });
    } finally { await page.close(); }
  }
};
