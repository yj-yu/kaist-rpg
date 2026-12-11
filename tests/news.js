// 오늘의 소식: 여러 기능 상태를 한 장에, 영어판도
module.exports = async ({ browser, base, out }) => {
  for (const lang of ["ko", "en"]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
    page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
    await page.goto(base + "index.html?gfx=low&lang=" + lang, { waitUntil: "commit" });
    await page.waitForFunction(() => window.KRPG && KRPG.news && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
    await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(21, 0); KRPG.festival.setDate("12-10"); KRPG.role.set("visitor"); KRPG.news.open(); });
    const n = await page.$$eval("#news li", l => l.length);
    console.log(lang, "items", n);
    await page.screenshot({ path: `${out}/news-${lang}.png` });
    if (n < 6) throw Error("too few news items " + n);
    if (errs.length) throw Error("errors: " + errs.join(" | "));
    await page.close();
  }
};
