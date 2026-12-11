// 내 생일: 날짜를 정하면 일정에 뜨고, 그날 친한 친구가 문자로 축하하고 케이크를 받는다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.mybirthday.v1", "kaist.texts.v1", "kaist.bonds.v1", "kaist.bag.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.myBirthday && KRPG.texts && KRPG.bonds && KRPG.bag && KRPG.planner && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load?.());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.open("oracle"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bonds.add("oracle", 20, "t"); });
  // 내일을 생일로
  await page.evaluate(() => { const c = KRPG.clock.calendar, d = new Date(c.year, c.month - 1, c.date + 1); KRPG.myBirthday.set(d.getMonth() + 1, d.getDate()); });
  if (!await page.evaluate(() => KRPG.planner.day(1).some(x => x.ic === "🎂"))) throw Error("planner");
  await page.evaluate(() => KRPG.myBirthday.open());
  await page.waitForSelector("#mybday[open] select");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  await page.evaluate(() => { const C = KRPG.clock; C.advance(1440); C.advance(((9 * 60) - (C.minutes % 1440) + 1440) % 1440); });
  await page.waitForFunction(() => KRPG.myBirthday.state.done[KRPG.clock.calendar.year], null, { timeout: 10000 });
  const r = await page.evaluate(() => ({ box: KRPG.texts.state.box.filter(m => m.k === "thanks").map(m => m.id), cake: KRPG.bag.state.inv.bdaycake }));
  if (!r.box.includes("oracle") || r.cake !== 1) throw Error("celebrate " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); return KRPG.texts.open(); });
  await page.waitForSelector("#texts[open] .m");
  await page.screenshot({ path: out + "/mybirthday.png" });
  if (await page.evaluate(() => KRPG.myBirthday.celebrate()) !== null) throw Error("twice");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
