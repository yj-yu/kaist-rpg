const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  for (const touch of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: touch ? 390 : 960, height: 780 }, hasTouch: touch, isMobile: touch
    });
    try {
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(() => {
        const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = fn => fn.name === "frame" ? 0 : raf(fn);
        localStorage.setItem("kaist.worldLetter.v1", "1");
        localStorage.setItem("kaist.worldclock.v1", JSON.stringify({ minute: 7 * 1440 - 1, speed: 0 }));
        localStorage.setItem("kaist.photocontest.v1", JSON.stringify({ week: 0, best: { taeul: { s: 82 } } }));
      });
      await page.goto(base + "?gfx=low&play=off&avatar=classic&lang=" + (touch ? "en" : "ko"), { waitUntil: "commit" });
      await page.waitForFunction(() => window.KRPG?.journal && KRPG.news && KRPG.bingo && KRPG.photoContest, null, { timeout: 120000 });
      const activate = button => touch ? button.tap() : button.press("Enter");
      const close = panel => activate(page.locator(panel).getByRole("button", { name: /^(Close|닫기)$/ }));
      const photo = page.locator("#journal li").filter({ hasText: /사진 공모전|Photo contest/ });
      const bingo = page.locator("#journal li").filter({ hasText: /캠퍼스 빙고|Campus bingo/ });
      await page.evaluate(() => {
        KRPG.closeCard();
        KRPG.bingo.cells().slice(0, 3).forEach(id => KRPG.bingo.mark(id));
        window.contestAwards = [];
        KRPG.on("xp", e => { if (/사진 공모전|Photo contest/.test(e.why)) window.contestAwards.push(e.n); });
        KRPG.journal.open();
      });
      assert.equal(await photo.locator(".v").innerText(), "82/300");
      assert.match(await bingo.locator(".v").innerText(), /3\/9.*1/);
      await close("#journal");

      await page.evaluate(() => { KRPG.clock.advance(2); KRPG.journal.open(); });
      assert.equal(await photo.locator(".v").innerText(), "0/300");
      assert.match(await bingo.locator(".v").innerText(), /0\/9.*0/);
      await close("#journal");
      await page.evaluate(() => KRPG.news.open());
      assert.match(await page.locator("#news li").filter({ hasText: /사진 공모전|Photo contest/ }).innerText(), /0\/300/);
      assert.match(await page.locator("#news li").filter({ hasText: /캠퍼스 빙고|Campus bingo/ }).innerText(), /0\/9.*0/);
      await close("#news");
      const oldRecord = await page.evaluate(() => ({
        photo: JSON.parse(localStorage.getItem("kaist.photocontest.v1")).week,
        bingo: JSON.parse(localStorage.getItem("kaist.bingo.v1")).week,
        awards: window.contestAwards
      }));
      assert.deepEqual(oldRecord, { photo: 0, bingo: 0, awards: [] });

      for (let i = 0; i < 2; i++) {
        await page.evaluate(() => KRPG.journal.open());
        await activate(photo.getByRole("button"));
        assert.match(await page.locator("#photocontest .sub").innerText(), /0\/300/);
        await close("#photocontest");
      }
      assert.deepEqual(await page.evaluate(() => window.contestAwards), [41]);
      await page.evaluate(() => KRPG.journal.open());
      await activate(bingo.getByRole("button"));
      assert.equal(await page.locator("#bingo .grid > div").count(), 9);
      assert.equal(await page.locator("#bingo .grid .on").count(), 0);
      assert.equal(await page.evaluate(() => KRPG.bingo.state.week), 1);
      assert.deepEqual(errors, []);
      console.log(touch ? "Touch" : "Keyboard", "week 0 to 1, 82 points, 3 squares, 1 line, 41 XP paid once");
    } finally { await page.close(); }
  }
};
