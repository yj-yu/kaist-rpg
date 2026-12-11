// 특수 인물 생일: 목표판 알림, 생일 당일 선물이면 우정 더, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.birthdays.v1", "kaist.bonds.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.birthdays && KRPG.bonds && KRPG.specials?.state && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { KRPG.specials.open("grad7"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 생일 전날로 시계를 맞춘다
  await page.evaluate(() => { const b = KRPG.birthdays.dayOf("grad7"), d = KRPG.clock.day % 28; KRPG.clock.advance((((b - 1 - d) % 28 + 28) % 28) * 1440); });
  const rows = () => page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).filter(r => r && r.ic === "🎂").map(r => r.t));
  if (!(await rows()).some(t => /내일|tomorrow/.test(t))) throw Error("soon " + await rows());
  await page.evaluate(() => KRPG.clock.advance(1440));
  if (!(await rows()).some(t => /오늘|today/.test(t))) throw Error("today " + await rows());
  await page.evaluate(() => KRPG.specials.open("grad7"));
  await page.waitForSelector('#specials #bond-gift button[data-gift="coffee"]');
  const s0 = await page.evaluate(() => KRPG.bonds.score("grad7"));
  await page.click('#specials #bond-gift button[data-gift="coffee"]');
  const s1 = await page.evaluate(() => KRPG.bonds.score("grad7"));
  if (s1 - s0 !== 32) throw Error("gift " + [s0, s1]);
  if (await page.evaluate(() => KRPG.birthdays.wish("grad7"))) throw Error("twice");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
