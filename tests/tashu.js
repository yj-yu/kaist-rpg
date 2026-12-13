// 타슈: 캠퍼스 정류장 버스 창의 자전거 칸으로 가까운 동네 가기(1시간 무료, mode bike)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tashu.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tashu && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(23, 50); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; window.__modes = []; KRPG.on("busRide", e => __modes.push(e.mode)); KRPG.transit.open(); });
  await page.waitForSelector("#tashu-row button[data-tashu]", { timeout: 8000, state: "attached" });
  await page.screenshot({ path: `${out}/tashu.png` });
  const b0 = await page.evaluate(() => KRPG.wallet.balance());
  const to = await page.evaluate(() => { const b = document.querySelector("#tashu-row button[data-tashu]"); b.click(); return b.dataset.tashu; });
  await page.waitForFunction(() => KRPG.tashu.state.n === 1, null, { timeout: 30000 });
  const r = await page.evaluate(() => ({ bal: KRPG.wallet.balance(), modes: __modes, last: KRPG.transit.state.last }));
  if (b0 - r.bal !== 0 || r.modes[0] !== "bike") throw Error("ride " + JSON.stringify(r) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, to };
};
