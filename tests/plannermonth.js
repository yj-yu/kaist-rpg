// 앞으로 한 달: 할 일 달력에 단추, 되풀이 일은 빼고 큰날(엄마 생일)이 날짜와 함께
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.plannerMonth && KRPG.planner && KRPG.momGift, null, { timeout: 90000 });
  // 3월 2일 시작 → 4월 17일은 46일 뒤. 30일 앞당겨 4월 1일쯤으로
  await page.evaluate(() => { KRPG.clock.advance(1440 * 30); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.planner.open(); });
  const has = await page.evaluate(() => !!document.querySelector("#plannermonth-btn"));
  if (!has) throw Error("no button");
  await page.evaluate(() => document.querySelector("#plannermonth-btn").click());
  await page.screenshot({ path: `${out}/plannermonth.png` });
  const t = await page.evaluate(() => document.querySelector("#plannermonth-list").innerText);
  if (!/4\/17.*엄마 생일/.test(t) || /시티투어/.test(t)) throw Error("list " + t);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
