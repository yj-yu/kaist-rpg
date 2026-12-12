// 김장 품앗이: 친구 데려가기, 틀린 순서, 완성 보상
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kimjang.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&kimjangany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kimjang && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.cooking, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.kimjang.open(); return { b: KRPG.bonds.score("ta"), k: KRPG.cooking.state.pan.kimchi || 0 }; });
  await page.waitForFunction(() => document.querySelector('#kimjang button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelector('#kimjang button[data-mate="ta"]').click(); document.querySelector("#kimjang-go").click(); });
  // 일부러 한 번 틀리기
  await page.waitForFunction(() => document.querySelector('#kimjang button[data-step="2"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#kimjang button[data-step="2"]').click());
  const said = await page.evaluate(() => document.querySelector("#kimjang .say")?.textContent || "");
  if (!/할머니|Grandma/.test(said)) throw Error("no correction: " + said);
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(i => document.querySelector(`#kimjang button[data-step="${i}"]`), i, { timeout: 5000 });
    if (i === 3) await page.screenshot({ path: `${out}/kimjang.png` });
    await page.evaluate(i => document.querySelector(`#kimjang button[data-step="${i}"]`).click(), i);
  }
  await page.waitForFunction(() => document.querySelector("#kimjang-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.kimjang.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score("ta"), k: KRPG.cooking.state.pan.kimchi, again: KRPG.kimjang.start([]) }));
  if (st.s.n !== 1 || st.s.perfect !== 0 || !st.inv.kimchi_jar || st.b - b0.b !== 3 || st.k - b0.k !== 3 || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + JSON.stringify(b0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
