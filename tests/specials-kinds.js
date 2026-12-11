// 특수 인물 횟수형 부탁: 버스킹(통기타 선배), 강의(조교 선배)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.specials.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    const S = KRPG.specials.state; S.met.busker = 1; S.met.ta = 1; S.q.busker = 0; S.q.ta = 0;
    KRPG.emit("busk", { hits: 5, crowd: 2 }); KRPG.emit("busk", { hits: 5, crowd: 2 });
    for (let i = 0; i < 3; i++) KRPG.emit("lecture", { ok: true });
    return { b: !!S.done.busker, t: !!S.done.ta, info: KRPG.specials.info("ta") };
  });
  if (!r.b || !r.t || !r.info?.name) throw Error(JSON.stringify(r));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
