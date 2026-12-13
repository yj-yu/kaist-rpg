// 교통 미션: 월요일 셋, 버스, 환승, 동네 세기, 보상, 주가 바뀌면 새로
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.transitweek.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&buswallet=0&firstbus=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.transitWeek && KRPG.wallet && KRPG.clock, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const T = KRPG.transitWeek, S = T.state;
    S.ids = ["bus", "transfer", "hoods"]; S.prog = {}; S.done = {}; S.hoods = []; S.lastRide = null;
    const w0 = KRPG.wallet.balance(); KRPG.clock.setTime(12, 0);
    const go = (to, mode) => KRPG.emit("busRide", { from: "x", to, mode, first: false });
    go("noeun", "bus"); KRPG.clock.advance(10); go("dunsan-tanbang", "subway"); go("noeun", "bus"); go("yuseong-center", "bus"); go("kaist", "bus"); go("noeun", "taxi");
    const mid = { prog: { ...S.prog }, done: { ...S.done }, earned: KRPG.wallet.balance() - w0 };
    T.open(); const shown = document.querySelectorAll("#transitweek [data-mission]").length;
    KRPG.clock.advance(1440 * 7); const ids2 = T.missions();
    return { mid, shown, week: S.week, ids2, prog2: S.prog };
  });
  if (!r.mid.done.bus || !r.mid.done.transfer || !r.mid.done.hoods || r.mid.earned < 6000 || r.shown !== 3) throw Error("missions " + JSON.stringify(r));
  if (r.week < 1 || Object.keys(r.prog2).length) throw Error("new week " + JSON.stringify(r));
  await page.screenshot({ path: `${out}/transitweek.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
