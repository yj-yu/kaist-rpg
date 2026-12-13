// 조교 선배의 커피: 연락, 이레에 한 잔 넷(잘 들어 줌 +2), 꽉 찬 도장판과 +3
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tacoffee.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&tacoffeeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.taCoffee && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 80 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5);
    return { b0: KRPG.bonds.score("ta") };
  });
  await page.waitForFunction(() => KRPG.taCoffee.state.at >= 0, null, { timeout: 20000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const r = KRPG.taCoffee.cup(1); return { r, again: KRPG.taCoffee.cup(0) }; });
  if (!a.r || a.r.good !== 0 || a.r.n !== 1 || a.again !== null) throw Error("cup1 " + JSON.stringify(a));
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (let k = 0; k < 3; k++) {
    await page.evaluate(() => { KRPG.taCoffee.state.week = -1; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.taCoffee.open(); });
    if (k === 2) await page.screenshot({ path: `${out}/tacoffee.png` });
    await click('#tacoffee button[data-a="0"]');
    await page.waitForSelector(k < 2 ? "#tacoffee-cup" : "#tacoffee-done", { timeout: 8000 });
  }
  const r = await page.evaluate(() => ({ s: KRPG.taCoffee.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.ta_stamps || 0, item: !!KRPG.bag.ITEMS.ta_stamps }));
  if (!r.s.done || r.s.n !== 4 || r.s.good !== 3 || r.b - t.b0 !== 1 + 6 + 3 || r.bag !== 1 || !r.item) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
