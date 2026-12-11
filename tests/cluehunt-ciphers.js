// Two recorded courses cover a numeric suffix and two identical English answer labels.
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  for (const [lang, date, step, miss] of [["ko", "2026-12-18", 0, 0], ["en", "2027-03-05", 2, 2]]) {
    const touch = lang === "en";
    const page = await browser.newPage({ viewport: { width: touch ? 390 : 1000, height: 760 },
      isMobile: touch, hasTouch: touch, timezoneId: "Asia/Seoul" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    try {
      await page.clock.setFixedTime(new Date(date + "T12:00:00Z"));
      await page.addInitScript(({ step, miss }) => {
        localStorage.setItem("kaist.worldLetter.v1", "1");
        if (localStorage.getItem("kaist.cluehunt.v1")) return;
        const d = new Date(), day = Math.floor((+d - d.getTimezoneOffset() * 60000) / 864e5);
        localStorage.setItem("kaist.cluehunt.v1", JSON.stringify({
          week: Math.floor((day + 3) / 7), step, miss, solved: true,
          weeks: 3, best: 22, keep: { "거위 발자국 도장": 2 }
        }));
      }, { step, miss });
      await page.goto(base + "?gfx=low&play=off&lang=" + lang, { waitUntil: "commit" });
      await page.waitForFunction(() => window.KRPG?.cluehunt && KRPG.rpg, null, { timeout: 120000 });
      await page.locator("#loading").waitFor({ state: "detached", timeout: 90000 });
      await page.evaluate(() => { KRPG.renderer.setSize(80, 64, false); KRPG.closeCard(); });
      const select = async b => {
        if (touch) await b.tap();
        else { await b.focus(); await page.keyboard.press("Enter"); }
      };
      await select(page.locator("#hx-cat-play"));
      await select(page.locator("#hx-cluehunt"));
      const panel = page.locator("#cluehunt");
      const choices = panel.locator(".opts button");
      const labels = await choices.allTextContents();
      assert.equal(labels.length, 3);
      assert.equal(new Set(labels).size, 3);
      if (!touch) {
        assert.match(await panel.locator(".note").innerText(), /W\(1 \+ 0\)-2/);
        assert(labels.every(label => /^[A-Z]\d+(?:-\d+)? /.test(label)));
        await select(panel.getByRole("button", { name: /^W1-2 / }));
        assert.equal(await page.evaluate(() => KRPG.cluehunt.state.step), 1);
        assert.equal(await page.evaluate(() => KRPG.cluehunt.state.miss), 0);
        await page.reload({ waitUntil: "commit" });
        await page.waitForFunction(() => window.KRPG?.cluehunt, null, { timeout: 120000 });
        assert.equal(await page.evaluate(() => KRPG.cluehunt.state.step), 1);
      } else {
        assert.match(await panel.locator(".note").innerText(), /Initials: M S H/);
        const matchesClue = labels.filter(label => label.split(/\s+/).map(w => w[0]).join("").toUpperCase() === "MSH");
        assert.deepEqual(matchesClue, ["Married Students Housing"]);
        const right = panel.getByRole("button", { name: matchesClue[0], exact: true });
        // This page stays open through Monday. The old visible answer cannot score a new note.
        await page.clock.setFixedTime(new Date("2027-03-08T00:01:00+09:00"));
        await select(right);
        const state = await page.evaluate(() => KRPG.cluehunt.state);
        assert.deepEqual([state.step, state.miss, state.solved, state.weeks, state.best], [0, 0, false, 3, 22]);
        assert.deepEqual(state.keep, { "거위 발자국 도장": 2 });
        assert.match(await panel.locator(".note").innerText(), /Where the first note hides/);
        const mondayStart = await page.evaluate(() => KRPG.cluehunt.course()[0]);
        await page.clock.setFixedTime(new Date(date + "T12:00:00Z"));
        await page.evaluate(() => {
          const state = KRPG.cluehunt.state;
          localStorage.setItem("kaist.cluehunt.v1", JSON.stringify({ ...state, week: state.week - 1, done: true, step: 4 }));
        });
        await page.reload({ waitUntil: "commit" });
        await page.waitForFunction(() => window.KRPG?.cluehunt && KRPG.rpg, null, { timeout: 120000 });
        assert.equal(await page.evaluate(() => KRPG.cluehunt.state.done), true);
        await page.clock.setFixedTime(new Date("2027-03-08T00:01:00+09:00"));
        await page.evaluate(code => KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === code)), mondayStart);
        const first = await page.evaluate(() => KRPG.cluehunt.state);
        assert.deepEqual([first.step, first.solved, first.done, first.weeks], [0, true, false, 3]);
      }
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  }
};
