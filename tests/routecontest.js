// 노선 공모전: 탄 구간 셈(캠퍼스 정류장은 kaist), 공모 열림, 넷 고르기, 점수, 이레 뒤 대상, 내 노선 탈 때 알림
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.routecontest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&routecontestany=1&busfriend=0&busbuddy=0&lostcard=0&stoppetition=0&fogdoodle=0&stationquiz=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.routeContest, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    for (let i = 0; i < 4; i++) KRPG.emit("busRide", { from: "정문", to: "daedeok-songchon", mode: "bus" });
    for (let i = 0; i < 3; i++) KRPG.emit("busRide", { from: "daedeok-songchon", to: "yongjeon-gayang", mode: "bus" });
    KRPG.emit("busRide", { from: "yongjeon-gayang", to: "noeun", mode: "taxi" });
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const p = KRPG.routeContest.pairs(), o = KRPG.routeContest.announce(); KRPG.routeContest.open();
    return { p, o, rides: KRPG.routeContest.state.rides };
  });
  if (a.p["daedeok-songchon|kaist"] !== 4 || a.p["daedeok-songchon|yongjeon-gayang"] !== 3 || a.rides !== 7 || a.o == null) throw Error("count " + JSON.stringify(a));
  for (const id of ["daedeok-songchon", "yongjeon-gayang", "junggu-south", "doan-gwanjeo"]) await page.evaluate(id => document.querySelector(`#routecontest-hoods button[data-id="${id}"]`).click(), id);
  await page.screenshot({ path: `${out}/routecontest.png` });
  let got = []; await page.exposeFunction("rcEv", e => { got.push(e); });
  await page.evaluate(() => { KRPG.on("routeContest", e => window.rcEv(e)); document.querySelector("#routecontest-submit").click(); });
  // 4 + 2 + 3 + 2 + 0 + 2 + 0 + 2 = 15
  await page.evaluate(() => KRPG.clock.advance(1440 * 7));
  await page.waitForFunction(() => KRPG.routeContest.state.prize, null, { timeout: 60000, polling: 300 });
  await page.waitForTimeout(300);
  const z = await page.evaluate(() => { const s = KRPG.routeContest.state; const f0 = KRPG.life?.state?.n?.fun; KRPG.emit("busRide", { from: "yongjeon-gayang", to: "junggu-south", mode: "bus" }); return { prize: s.prize, score: s.score, route: s.route, rodeDay: s.rodeDay, day: KRPG.clock.day }; });
  if (got[0]?.score !== 15 || got[1]?.prize !== "grand" || z.prize !== "grand" || z.route?.length !== 4 || z.rodeDay !== z.day) throw Error("end " + JSON.stringify({ got, z }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
