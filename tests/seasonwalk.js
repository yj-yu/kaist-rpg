// 철 산책: 철 기간 판정, 친구 성향 맞히기, 철마다 한 번, 사진
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seasonwalk.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&walkany=spring", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seasonWalk && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.seasonWalk.open(); return { b: KRPG.bonds.score("ta"), st: KRPG.seasonWalk.style("ta") }; });
  await page.waitForFunction(() => document.querySelector('#seasonwalk button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#seasonwalk button[data-mate="ta"]').click());
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(j => document.querySelector(`#seasonwalk button[data-pick="${j}"]`), b0.st, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/seasonwalk.png` });
    await page.evaluate(j => document.querySelector(`#seasonwalk button[data-pick="${j}"]`).click(), b0.st);
  }
  await page.waitForFunction(() => document.querySelector("#walk-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.seasonWalk.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score("ta"), again: KRPG.seasonWalk.start("ta") }));
  if (st.s.n !== 1 || !st.inv.walkphoto_spring || st.b - b0.b !== 8 || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + JSON.stringify(b0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
