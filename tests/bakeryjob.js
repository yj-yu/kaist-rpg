// 빵집 알바: 주문 보기, 기억해 담기 다섯 번, 시급과 팁
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bakeryjob.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bjany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bakeryJob && KRPG.wallet, null, { timeout: 90000 });
  const w0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bakeryJob.open(); return KRPG.wallet.balance(); });
  await page.waitForFunction(() => document.querySelector("#bj-start"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#bj-start").click());
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(() => document.querySelector("#bj-order"), null, { timeout: 5000 });
    if (i === 2) await page.screenshot({ path: `${out}/bakeryjob.png` });
    const want = await page.evaluate(() => KRPG.bakeryJob.cur.want.slice());
    await page.waitForFunction(() => document.querySelector("#bj-serve"), null, { timeout: 10000 });
    await page.evaluate(w => { for (const k of w) document.querySelector(`#bakeryjob button[data-shelf="${k}"]`).click(); document.querySelector("#bj-serve").click(); }, want);
  }
  await page.waitForFunction(() => document.querySelector("#bj-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.bakeryJob.state, w: KRPG.wallet.balance(), again: KRPG.bakeryJob.start() }));
  if (st.s.shifts !== 1 || st.s.best !== 5 || st.s.earned !== 27000 || st.w - w0 !== 27000 || st.again) throw Error("state " + JSON.stringify(st) + " w0 " + w0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
