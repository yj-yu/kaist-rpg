// 다른 봉사 놀거리 이벤트가 봉사 시간으로 쌓이는지(수리 카페는 하나라도 고쳤을 때만)
module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.volunteer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.volunteerHours && KRPG.volunteer?.addHours, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    const h0 = KRPG.volunteer.state.hours; window.__vc = []; KRPG.on("volunteerCert", e => __vc.push(e.hours));
    KRPG.emit("repairCafe", { fixed: 0, of: 4 }); const a = KRPG.volunteer.state.hours - h0;
    KRPG.emit("repairCafe", { fixed: 2, of: 4 }); KRPG.emit("kioskClass", { ok: true }); KRPG.emit("plog", { score: 3 }); KRPG.emit("storytimeDone", { score: 3 });
    return { h0, a, b: KRPG.volunteer.state.hours - h0, cert: __vc.slice() };
  });
  if (r.a !== 0 || r.b !== 9 || (r.h0 + 9 >= 10 && !r.cert.includes(10) && r.h0 < 10)) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r };
};
