// 오늘 뭐 하지: 상태에 따라 추천이 바뀐다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bakeryany=1&internany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.todayPick && KRPG.cityHub && KRPG.life && KRPG.wallet && KRPG.phone, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(11, 0);
    const a = KRPG.todayPick.picks().map(p => p.id);
    KRPG.life.add("energy", -100); KRPG.life.add("hunger", -100);
    const b = KRPG.todayPick.picks().map(p => p.id);
    KRPG.wallet.spend(KRPG.wallet.balance() - 1000, "test");
    const c = KRPG.todayPick.picks().map(p => p.id);
    const apps = KRPG.phone.apps();
    KRPG.todayPick.open();
    return { a, b, c, apps, rows: document.querySelectorAll("#todaypick [data-pick]").length };
  });
  await page.screenshot({ path: `${out}/todaypick.png` });
  if (!r.apps.includes("today") || !r.apps.includes("weather")) throw Error("phone apps " + r.apps.join(","));
  if (r.b[0] !== "sleep" || r.b[1] !== "eat") throw Error("needs first " + JSON.stringify(r));
  if (!r.c.includes("bakeryJob") && !r.c.includes("intern")) throw Error("job when broke " + JSON.stringify(r));
  if (r.rows < 1 || r.a.length < 1) throw Error("rows " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
