// 네 컷 사진관: 친구 고르기, 좋아하는 포즈로 네 컷, 우정, 가방 사진
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.photobooth.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&boothany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.photoBooth && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const fave = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.photoBooth.open(); return KRPG.photoBooth.faveOf("ta"); });
  await page.waitForFunction(() => document.querySelector('#photobooth button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => { const b = KRPG.bonds.score("ta"); document.querySelector('#photobooth button[data-mate="ta"]').click(); document.querySelector("#booth-go").click(); return b; });
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(f => document.querySelector(`#photobooth button[data-pose="${f}"]`), fave, { timeout: 5000 });
    if (i === 2) await page.screenshot({ path: `${out}/photobooth.png` });
    await page.evaluate(f => document.querySelector(`#photobooth button[data-pose="${f}"]`).click(), fave);
  }
  await page.waitForFunction(() => document.querySelector("#booth-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.photoBooth.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score("ta") }));
  if (st.s.n !== 1 || st.s.best !== 4 || !st.inv.fourcut || st.b - b0 !== 4) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
