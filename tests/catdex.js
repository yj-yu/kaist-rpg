// 고양이 도감: 급식소 고양이 쓰다듬은 날 세기, 별명, 무릎냥, 도감 창
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.catdex.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.catDex, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const r = await page.evaluate(() => {
    KRPG.emit("propAction", { kind: "cat", i: 2 }); const a = KRPG.catDex.level(2);
    KRPG.emit("propAction", { kind: "cat", i: 2 }); const same = KRPG.catDex.state.c[2].n; // 같은 날은 한 번
    for (let d = 0; d < 6; d++) { KRPG.clock.advance(1440); KRPG.emit("propAction", { kind: "cat", i: 2 }); }
    return { a, same, lv: KRPG.catDex.level(2), n: KRPG.catDex.state.c[2].n };
  });
  if (r.a !== 1 || r.same !== 1 || r.n !== 7 || r.lv !== 3) throw Error("pet " + JSON.stringify(r));
  await page.evaluate(() => KRPG.catDex.open());
  await page.waitForFunction(() => { const li = document.querySelector('#catdex li[data-cat="2"]'); return li && !li.classList.contains("no"); }, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/catdex.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
