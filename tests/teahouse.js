// 월평 찻집: 손님 셋, 알맞은 온도와 시간이면 3점, 틀리면 떫거나 밍밍, 친구 손님 3점이면 +1
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.teahouse.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&teahouseany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.teaHouse && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[7].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.teaHouse.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.click(`#teahouse button[data-mate="${f.id}"]`);
  const TEAS = await page.evaluate(() => Object.fromEntries(KRPG.teaHouse.TEAS.map(t => [t[0], [t[3], t[4]]])));
  const res = [];
  for (let i = 0; i < 3; i++) {
    const tea = await page.evaluate(() => { const c = KRPG.teaHouse.state.cur; return c.order[c.i]; });
    let [t, m] = TEAS[tea];
    if (i === 0) { t = 100; m = 5; if (tea === "chrys") { t = 70; m = 1; } } // 첫 잔은 일부러 틀림
    await page.click(`#teahouse button[data-temp="${t}"]`); await page.click(`#teahouse button[data-min="${m}"]`); await page.click("#teahouse-pour");
    res.push(await page.evaluate(() => document.querySelector("#teahouse-last, #teahouse-done")?.textContent));
  }
  await page.waitForSelector("#teahouse-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/teahouse.png` });
  const r = await page.evaluate(id => ({ st: KRPG.teaHouse.state, s1: KRPG.bonds.score(id), w: KRPG.wallet.balance(), again: KRPG.teaHouse.go(null) }), f.id);
  if (r.st.n !== 1 || r.st.best < 6 || r.st.best > 7 || !(r.s1 >= f.s0 + 1) || f.w0 - r.w !== 8000 || r.again !== null) throw Error(JSON.stringify({ f, r, res }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, best: r.st.best };
};
