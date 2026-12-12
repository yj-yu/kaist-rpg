// 주말 시내 만남: 토요일로 맞추면 만난 인물 중 넷이 동네에, 그 자리에 가서 말 걸면 우정과 XP, 같은 날 두 번은 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.weekend.v1", "kaist.bonds.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.weekend && KRPG.specials?.state && KRPG.bonds && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => Promise.all([KRPG.bonds.load(), KRPG.transit.load(), KRPG.weekend.load()]));
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 여섯 명을 만난 셈 치기
  await page.evaluate(() => { for (const id of ["grad7", "oracle", "jogger", "fixer", "barista", "ta"]) { KRPG.specials.open(id); document.querySelectorAll("dialog[open]").forEach(d => d.close()); } });
  await page.evaluate(() => { for (let i = 0; i < 8 && KRPG.clock.calendar.weekday !== 6; i++) KRPG.clock.advance(1440); });
  const ids = await page.evaluate(() => KRPG.weekend.today());
  if (ids.length !== 4) throw Error("today " + ids);
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "🌤️"))) throw Error("goal");
  const id = ids[0], place = await page.evaluate(id => KRPG.weekend.place(id), id);
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(p => KRPG.transit.ride(p), place);
  // 동네 자리는 시내 타일이 열린 뒤에 받는다
  await page.waitForFunction(id => KRPG.weekend.spot(id), id, { timeout: 30000 });
  const s = await page.evaluate(id => KRPG.weekend.spot(id), id);
  if (!r.ok) throw Error("bus " + JSON.stringify(r));
  await page.evaluate(s => { const P = KRPG.player.pos; P.x = s.x + 1.5; P.z = s.z; }, s);
  await page.waitForFunction(() => !!KRPG.weekend.near(), null, { timeout: 8000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/weekend.png` });
  const near = await page.evaluate(() => KRPG.weekend.near());
  const b0 = await page.evaluate(i => KRPG.bonds.score(i), near);
  if (!await page.evaluate(i => KRPG.weekend.talk(i), near)) throw Error("talk");
  const b1 = await page.evaluate(i => KRPG.bonds.score(i), near);
  if (b1 - b0 < 8) throw Error("bond " + [b0, b1]);
  if (await page.evaluate(i => KRPG.weekend.talk(i), near)) throw Error("twice");
  // 평일엔 없음
  await page.evaluate(() => { for (let i = 0; i < 8 && [0, 6].includes(KRPG.clock.calendar.weekday); i++) KRPG.clock.advance(1440); });
  if ((await page.evaluate(() => KRPG.weekend.today())).length) throw Error("weekday");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
