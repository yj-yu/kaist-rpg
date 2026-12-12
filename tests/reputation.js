// 캠퍼스 평판: 관계 활동과 우정이 쌓이면 단계가 오르고 혜택이 bag.bonus에 더해진다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.reputation.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.reputation && KRPG.bonds && KRPG.bag, null, { timeout: 90000 });
  await page.waitForTimeout(3200);
  const r = await page.evaluate(() => new Promise(res => {
    KRPG.closeCard();
    const t0 = KRPG.reputation.tier(), f0 = KRPG.bag.bonus("fare");
    const evs = []; KRPG.on("repTier", e => evs.push(e.tier));
    for (let i = 0; i < 25; i++) KRPG.emit("gathering", { ids: [], place: "N11", pairs: 0 });
    setTimeout(() => res({ t0, t1: KRPG.reputation.tier(), f0, f1: KRPG.bag.bonus("fare"), evs, s: KRPG.reputation.score() }), 300);
  }));
  if (r.t0 !== 0 || r.t1 < 1 || !(r.f1 > r.f0) || !r.evs.length) throw Error(JSON.stringify(r));
  await page.evaluate(() => KRPG.journal?.open?.());
  await page.waitForTimeout(300);
  const txt = await page.evaluate(() => document.body.innerText);
  if (!/캠퍼스 평판/.test(txt)) throw Error("journal row");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r };
};
