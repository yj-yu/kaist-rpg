// 플리마켓: 버스로 호수공원, 요리와 기념품 올리기, 손님 다섯, 지갑과 가방
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.flea.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&roommate=0&moving=0&fleaany=1&flealuck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.flea && KRPG.cooking && KRPG.transit && KRPG.bag && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(async () => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(12, 0);
    const C = KRPG.cooking; C.buy("ramen"); C.buy("egg"); C.cook(["ramen", "egg"], 3); C.buy("ramen"); C.buy("egg"); C.cook(["ramen", "egg"], 2);
    KRPG.bag.state.souv["noeun"] = 3;
    await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z;
  });
  const r = await page.evaluate(() => KRPG.transit.ride("doan-gwanjeo"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const bal0 = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.flea.open(); return KRPG.wallet.balance(); });
  await page.waitForFunction(() => document.querySelector('#flea button[data-stock="i:dish_eggramen"]') && document.querySelector('#flea button[data-stock="s:noeun"]'), null, { timeout: 8000 });
  await page.evaluate(() => { document.querySelector('#flea button[data-stock="i:dish_eggramen"]').click(); document.querySelector('#flea button[data-stock="s:noeun"]').click(); document.querySelector('#flea button[data-tier="high"]').click(); document.querySelector("#flea-go").click(); });
  await page.screenshot({ path: `${out}/flea-wave.png` });
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(() => document.querySelector('#flea button[data-item]:not([disabled])'), null, { timeout: 5000 });
    await page.evaluate(() => document.querySelector('#flea button[data-item]:not([disabled])').click());
  }
  await page.waitForFunction(() => document.querySelector("#flea-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/flea-done.png` });
  const st = await page.evaluate(() => ({ s: KRPG.flea.state, bal: KRPG.wallet.balance(), dish: KRPG.bag.state.inv.dish_eggramen || 0, souv: KRPG.bag.state.souv.noeun }));
  // 요리 2개 + 남는 기념품 2개 = 4개, 다 팔면 일찍 끝남
  if (st.s.n !== 1 || st.s.last.sold !== 4 || st.dish !== 0 || st.souv !== 1 || st.bal - bal0 !== st.s.last.earned - 5000) throw Error("state " + JSON.stringify(st) + " bal0 " + bal0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, earned: st.s.last.earned };
};
