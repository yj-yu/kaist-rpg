// 공부방: 기분에 맞는 방법 고르기 여덟 번, 믿음, 하루 한 번, 감사 카드, 칭호
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.studyroom.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&tutorany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.studyRoom && KRPG.bag && KRPG.bag.ITEMS.tutor_card && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const RIGHT = { sad: "talk", sleepy: "game", hyper: "draw" };
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  for (let i = 0; i < 8; i++) {
    const t = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.studyRoom.open(); return KRPG.studyRoom.today(); });
    const how = i === 1 ? Object.keys(RIGHT).map(k => RIGHT[k]).find(x => x !== RIGHT[t.mood]) : RIGHT[t.mood];
    await page.waitForFunction(h => document.querySelector(`#studyroom button[data-how="${h}"]`), how, { timeout: 8000 });
    if (i === 0) await page.screenshot({ path: `${out}/studyroom.png` });
    await click(`#studyroom button[data-how="${how}"]`);
    await page.waitForFunction(() => document.getElementById("studyroom-step") || document.getElementById("studyroom-done"), null, { timeout: 8000 });
    const again = await page.evaluate(() => KRPG.studyRoom.teach("talk"));
    if (again !== null) throw Error("twice a day " + i);
    await page.evaluate(() => KRPG.clock.advance(1440));
  }
  const r = await page.evaluate(() => ({ s: KRPG.studyRoom.state, done: !!document.getElementById("studyroom-done"), txt: document.getElementById("studyroom").textContent }));
  if (!r.s.done || r.s.n !== 8 || r.s.trust !== 14 || !r.done || !/머리|head/.test(r.txt)) throw Error("done " + JSON.stringify(r).slice(0, 600));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
