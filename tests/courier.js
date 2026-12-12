// 시내 배달 알바: 우체국 창에서 소포 받기, 동네에 가면 배달과 삯
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.courier.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.courier && KRPG.shops && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(11, 0); KRPG.shops.open(KRPG.shops.list().find(s => s.k === "post_office")); });
  await page.waitForSelector("#courier-row button[data-courier]", { timeout: 8000 }).catch(async e => { console.log(await page.evaluate(() => ({ shop: document.querySelector("#shop")?.innerText, open: [...document.querySelectorAll("dialog[open]")].map(d => d.id), h: KRPG.clock.hour }))); throw e; });
  await page.screenshot({ path: out + "/courier.png" });
  await page.click("#courier-row button[data-courier]");
  await page.waitForFunction(() => KRPG.courier.cur(), null, { timeout: 8000 });
  // 목적지를 노은으로 바꿔 타고 간다
  const w0 = await page.evaluate(() => { const c = KRPG.courier.state.cur; c.to = "noeun"; const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; KRPG.transit.ride("noeun"); return KRPG.wallet.balance(); });
  await page.waitForFunction(() => !KRPG.courier.cur(), null, { timeout: 30000 });
  const st = await page.evaluate(() => KRPG.courier.state);
  if (st.total !== 1 || st.won < 5000) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, st };
};
