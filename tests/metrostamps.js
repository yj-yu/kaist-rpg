// 1호선 역 도장: 노은→대전역 지하철 이벤트면 17역 다 찍힘, 버스는 안 셈, 창 열림
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.metrostamps.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.metroStamps && KRPG.subway?.LINE, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.emit("busRide", { from: "noeun", to: "yuseong-center", mode: "bus" });
    const a = Object.keys(KRPG.metroStamps.state.seen).length;
    KRPG.emit("busRide", { from: "noeun", to: "wolpyeong-galma", mode: "subway" });
    const b = Object.keys(KRPG.metroStamps.state.seen).length;
    KRPG.emit("busRide", { from: "wolpyeong-galma", to: "station-market", mode: "subway" });
    KRPG.metroStamps.open();
    return { a, b, c: Object.keys(KRPG.metroStamps.state.seen).length, full: KRPG.metroStamps.state.full, h: document.querySelector("#metrostamps h2")?.textContent };
  });
  await page.screenshot({ path: `${out}/metrostamps.png` });
  if (r.a !== 0 || r.b !== 7 || r.c !== 17 || r.full !== 1 || !/17\/17/.test(r.h)) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
