// 빵집 원정: 친구와 줄 서기, 이야기 셋, 빵 고르기, 가방, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bakery.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&bakeryany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bakery && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const fave = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet?.earn?.(50000, "test"); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.bakery.open(); return KRPG.bakery.faveTopic("ta"); });
  await page.waitForFunction(() => document.querySelector('#bakery button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => { document.querySelector('#bakery button[data-mate="ta"]').click(); document.querySelector("#bakery-go").click(); });
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(f => document.querySelector(`#bakery button[data-topic="${f}"]`), fave, { timeout: 5000 });
    await page.evaluate(f => document.querySelector(`#bakery button[data-topic="${f}"]`).click(), fave);
  }
  await page.waitForFunction(() => document.querySelector('#bakery button[data-bread="cake"]'), null, { timeout: 5000 });
  await page.evaluate(() => { for (const k of ["cake", "salt", "croq"]) document.querySelector(`#bakery button[data-bread="${k}"]`).click(); });
  await page.screenshot({ path: `${out}/bakery.png` });
  await page.evaluate(() => document.querySelector("#bakery-pay").click());
  await page.waitForFunction(() => document.querySelector("#bakery-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.bakery.state, inv: KRPG.bag.state.inv, ta: KRPG.bonds.score("ta"), again: KRPG.bakery.queue(null) }));
  if (st.s.n !== 1 || st.s.cake !== 1 || !st.inv.bread_cake || !st.inv.bread_salt || st.inv.bread_croq || st.again || st.ta - b0 !== 8) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
