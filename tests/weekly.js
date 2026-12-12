// 지난주 돌아보기: 한 주 기록을 모으고, 주가 넘어가면 목표판 줄과 창
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.weekly.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.weekly && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const wk0 = await page.evaluate(() => { KRPG.rpg.addXP(50, "test"); KRPG.emit("bondPts", { id: "ta", n: 7 }); KRPG.emit("bondPts", { id: "oracle", n: 2 }); KRPG.emit("busRide", { to: "noeun", first: true }); KRPG.emit("bookRead", { id: "x" }); return KRPG.weekly.cur().wk; });
  const c = await page.evaluate(() => KRPG.weekly.cur());
  if (c.xp < 50 || c.bond.ta !== 7 || c.rides !== 1 || c.books !== 1) throw Error("cur " + JSON.stringify(c));
  await page.evaluate(() => { KRPG.clock.advance(7 * 1440); KRPG.weekly.roll(); });
  const st = await page.evaluate(() => KRPG.weekly.state);
  if (st.unread !== wk0 || st.past[0].wk !== wk0) throw Error("roll " + JSON.stringify(st));
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(w => KRPG.weekly.open(w, true), wk0);
  await page.waitForSelector("#weekly .mvp", { state: "attached", timeout: 5000 });
  await page.screenshot({ path: `${out}/weekly.png` });
  const r = await page.evaluate(() => ({ mvp: document.querySelector("#weekly .mvp").dataset.mvp, xp: KRPG.rpg.state.xp, unread: KRPG.weekly.state.unread }));
  if (r.mvp !== "ta" || r.xp - x0 < 20 || r.unread != null) throw Error("open " + JSON.stringify(r) + " x0 " + x0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
