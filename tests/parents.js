// 부모님 나들이: 연락, 만나기, 바람 셋(틀린 곳 하나 포함), 자동 도착, 배웅, 용돈
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.parents.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&parentsany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.parents && KRPG.wallet && KRPG.parents.state.cur, null, { timeout: 90000 });
  const w0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(12, 0); KRPG.parents.open(); return KRPG.wallet.balance(); });
  for (let i = 0; i < 3; i++) {
    const ans = await page.evaluate(() => KRPG.parents.WISHES[KRPG.parents.state.cur.wishes[KRPG.parents.state.cur.i]][1]);
    await page.waitForFunction(a => document.querySelector(`#parents button[data-go="${a}"]`), ans, { timeout: 5000 });
    if (i === 0) { await page.screenshot({ path: `${out}/parents.png` }); await page.evaluate(a => { const w = [...document.querySelectorAll("#parents button[data-go]")].find(b => b.dataset.go !== a); w.click(); }, ans); }
    await page.evaluate(a => document.querySelector(`#parents button[data-go="${a}"]`).click(), ans);
    await page.waitForFunction(k => KRPG.parents.state.cur.i === k + 1, i, { timeout: 15000 });
    await page.evaluate(() => KRPG.parents.open());
  }
  await page.waitForFunction(() => document.querySelector("#parents-bye"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#parents-bye").click());
  await page.waitForFunction(() => document.querySelector("#parents-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.parents.state, w: KRPG.wallet.balance() }));
  if (st.s.n !== 1 || st.s.cur || st.w - w0 !== 50000) throw Error("state " + JSON.stringify(st) + " w0 " + w0);
  await page.waitForTimeout(4000);
  if (await page.evaluate(() => KRPG.parents.state.cur)) throw Error("called again same semester");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
