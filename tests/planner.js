// 일정: 동아리 모임, 시험 기간, 장날이 앞으로 7일 안에 보이고 휴대폰 앱으로 열린다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.clubs.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.planner && KRPG.clubs && KRPG.clock && KRPG.phone, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); }); await page.evaluate(() => KRPG.clubs.load()); await page.evaluate(() => KRPG.clubs.join("band"));
  const all = await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].flatMap(k => KRPG.planner.day(k).map(x => x.t)));
  if (!all.some(t => /소리샘 모임/.test(t))) throw Error("club " + all);
  if (!all.some(t => /장날/.test(t))) throw Error("market " + all);
  await page.evaluate(() => { for (let i = 0; i < 30 && KRPG.clock.day % 28 !== 8; i++) KRPG.clock.advance(1440); });
  const ex = await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].flatMap(k => KRPG.planner.day(k).map(x => x.t)));
  if (!ex.some(t => /중간고사/.test(t))) throw Error("exam " + ex);
  if (!await page.evaluate(() => KRPG.phone.apps().includes("planner"))) throw Error("app");
  await page.evaluate(() => KRPG.planner.open());
  await page.waitForSelector("#planner[open] .d.today");
  await page.screenshot({ path: out + "/planner.png" });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
