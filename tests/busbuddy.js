// 같은 버스 그 사람: 버스, 지하철에서 다음 장 열림(타슈는 안 됨), 장마다 고르기, 정 4 이상이면 책갈피
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busbuddy.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&buddyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busBuddy && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const a = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { mode: "bike", to: "noeun" }); const bike = KRPG.busBuddy.ready(); KRPG.emit("busRide", { mode: "bus", to: "noeun" }); return { bike, bus: KRPG.busBuddy.ready() }; });
  if (a.bike || !a.bus) throw Error("trigger " + JSON.stringify(a));
  // 여섯 장: 다정한 고르기만(화면 단추 data-pick)
  for (let s = 0; s < 6; s++) {
    if (s) await page.evaluate(() => KRPG.emit("busRide", { mode: "subway", to: "dunsan-tanbang" }));
    await page.evaluate(() => KRPG.busBuddy.open());
    await page.waitForFunction(() => document.querySelector("#busbuddy button[data-pick]"), null, { timeout: 10000 });
    if (s === 2) await page.screenshot({ path: `${out}/busbuddy.png` });
    await page.evaluate(() => { const B = KRPG.busBuddy, k = B.STEPS[B.state.step][1].findIndex(c => c[1]); document.querySelector(`#busbuddy button[data-pick="${k}"]`).click(); });
  }
  await page.waitForFunction(() => document.getElementById("buddy-done"), null, { timeout: 10000 });
  await page.screenshot({ path: `${out}/busbuddy-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.busBuddy.state, bm: KRPG.bag.state.inv.bus_bookmark, story: KRPG.citizen ? KRPG.citizen.stories().includes("buddy") : true }));
  if (!r.s.done || r.s.warm !== 6 || r.bm !== 1 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
