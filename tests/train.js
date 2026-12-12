// 기차 당일치기: 대전역으로 버스, 공주 표(8,000원), 장면 셋, 엽서, 저녁 8시
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.train.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&cityask=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.train && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(9, 0); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  if (await page.evaluate(() => KRPG.train.go("gongju"))) throw Error("left from campus");
  const r = await page.evaluate(() => KRPG.transit.ride("station-market"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const b0 = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.train.open(); return KRPG.wallet.balance(); });
  await page.waitForFunction(() => document.querySelector('#train button[data-city="gongju"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#train button[data-city="gongju"]').click());
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(n => KRPG.train.state.cur && KRPG.train.state.cur.i === n && document.querySelector('#train button[data-opt="0"]'), i, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/train.png` });
    await page.evaluate(() => document.querySelector('#train button[data-opt="0"]').click());
  }
  const st = await page.evaluate(() => ({ s: KRPG.train.state, bal: KRPG.wallet.balance(), h: KRPG.clock.hour }));
  if (st.s.n !== 1 || !st.s.cards.gongju || b0 - st.bal !== 8000 || st.h < 19.9) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
