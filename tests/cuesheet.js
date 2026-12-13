// 조명 큐 시트: 연락, 토요일 날짜, 큐 다섯 다 맞히고 쪽지(+7), 다시 못 함
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cuesheet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&cuesheetany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cueSheet && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.buildings?.length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.stagehand = 1; for (let i = 0; i < 80 && KRPG.bonds.level("stagehand") < 2; i++) KRPG.bonds.add("stagehand", 5);
    return { b0: KRPG.bonds.score("stagehand"), hall: !!KRPG.buildings.find(x => x.b?.n === "대강당") };
  });
  await page.waitForFunction(() => KRPG.cueSheet.state.at >= 0, null, { timeout: 20000 });
  const sd = await page.evaluate(() => { const s = KRPG.cueSheet.showDay(), d = KRPG.clock.day, wd = KRPG.clock.calendar.weekday; return { gap: s - d, wd: (wd + s - d) % 7 }; });
  if (!t.hall || sd.gap < 1 || sd.gap > 7 || sd.wd !== 6) throw Error("day " + JSON.stringify({ sd, t }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cueSheet.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#cuesheet-go");
  const right = await page.evaluate(() => KRPG.cueSheet.CUES.map(c => c[1]));
  for (let k = 0; k < right.length; k++) { if (k === 2) await page.screenshot({ path: `${out}/cuesheet.png` }); await click(`#cuesheet button[data-light="${right[k]}"]`); }
  await click('#cuesheet button[data-note="1"]');
  await page.waitForSelector("#cuesheet-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.cueSheet.state, b: KRPG.bonds.score("stagehand"), again: KRPG.cueSheet.run([0, 0, 0, 0, 0], false) }));
  if (!r.s.done || r.s.score !== 5 || !r.s.note || r.b - t.b0 !== 7 || r.again !== null) throw Error("show " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
