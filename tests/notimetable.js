// 배차표 없는 날: 주말 연락, 수락, 택시와 같은 동네는 안 셈, 버스와 도시철도로 세 동네 → +5, 수첩
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.notimetable.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&busfriend=0&endline=0&snowbus=0&notimetableany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.noTimetable && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.olev = 1; for (let i = 0; i < 80 && KRPG.bonds.level("olev") < 2; i++) KRPG.bonds.add("olev", 5);
    return { b0: KRPG.bonds.score("olev") };
  });
  await page.waitForFunction(() => KRPG.noTimetable.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.noTimetable.open(); });
  await page.waitForSelector("#notimetable-yes", { timeout: 8000 });
  await page.evaluate(() => document.getElementById("notimetable-yes").click());
  await page.waitForSelector("#notimetable-go", { timeout: 8000 });
  const r = await page.evaluate(() => {
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const E = (to, mode) => KRPG.emit("busRide", { from: "kaist", to, mode });
    E("noeun", "taxi"); E("noeun", "bus"); E("noeun", "subway"); const mid = KRPG.noTimetable.state.hoods.slice();
    E("dunsan-tanbang", "subway"); E("station-market", "bus");
    return { mid, s: KRPG.noTimetable.state, b: KRPG.bonds.score("olev"), bag: KRPG.bag.state.inv.olev_page || 0, item: !!KRPG.bag.ITEMS.olev_page };
  });
  if (r.mid.join() !== "noeun" || !r.s.done || r.s.hoods.length !== 3 || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
