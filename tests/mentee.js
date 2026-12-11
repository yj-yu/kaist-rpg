// 후배 멘토링: 하람의 부탁을 끝낸 뒤 하루 한 번 상담, 8번이면 끝
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mentee.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mentee && KRPG.specials?.ready && KRPG.specials.info("freshman"), null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 부탁 전: 안내만
  await page.evaluate(() => KRPG.specials.open("freshman"));
  await page.waitForSelector("#mentee-row");
  if (await page.locator("#mentee-row button[data-mentee]").count()) throw Error("before quest");
  await page.evaluate(() => { const s = KRPG.specials.state; s.done.freshman = 1; document.querySelector("#specials").close(); KRPG.specials.open("freshman"); });
  await page.waitForSelector("#mentee-row button[data-mentee]");
  await page.screenshot({ path: out + "/mentee.png" });
  await page.click("#mentee-row button[data-mentee='1']");
  const s1 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.mentee.state)));
  if (s1.n !== 1 || s1.g.p !== 1) throw Error("pick " + JSON.stringify(s1));
  if (await page.evaluate(() => KRPG.mentee.pick(0))) throw Error("twice a day");
  // 남은 7번은 날짜를 바꿔 가며
  const end = await page.evaluate(() => { const S = KRPG.mentee.state; let r; for (let k = 0; k < 7; k++) { S.day = -5; r = KRPG.mentee.pick(2); } return { r, S }; });
  if (!end.r?.end || end.S.end !== "r") throw Error("end " + JSON.stringify(end));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
