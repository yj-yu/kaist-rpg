// 세 번째 계단: 연락, 친구 하나 데려가기, 3번 계단, 반응, 선배 +7, 친구 +2, 금요일 계산, 노천극장 카드 단추
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.thirdstep.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&thirdany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.thirdStep && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.buildings?.length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.busker = 1; for (let i = 0; i < 80 && KRPG.bonds.level("busker") < 2; i++) KRPG.bonds.add("busker", 5);
    const id = KRPG.specials.list().find(s => s.id !== "busker").id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    return { id, b0: KRPG.bonds.score("busker"), f0: KRPG.bonds.score(id), spot: !!KRPG.buildings.find(x => x.b?.n === "노천극장") };
  });
  if (!t.spot) throw Error("no amphitheater");
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await page.waitForFunction(() => KRPG.thirdStep.state.at >= 0, null, { timeout: 15000 });
  const sd = await page.evaluate(() => { const S = KRPG.thirdStep.state, sd = KRPG.thirdStep.showDay(), wd = KRPG.clock.calendar.weekday, k = sd - KRPG.clock.day; return { k, wdAt: (wd + k) % 7 }; });
  if (sd.wdAt !== 5 || sd.k < 1 || sd.k > 7) throw Error("showDay " + JSON.stringify(sd));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.thirdStep.open(); });
  await click(`#thirdstep button[data-mate="${t.id}"]`);
  await click("#thirdstep-go");
  await click('#thirdstep button[data-seat="3"]');
  await page.waitForSelector('#thirdstep button[data-react="2"]', { timeout: 8000 });
  await page.screenshot({ path: `${out}/thirdstep.png` });
  await click('#thirdstep button[data-react="2"]');
  await page.waitForSelector("#thirdstep-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.thirdStep.state, b: KRPG.bonds.score("busker"), f: KRPG.bonds.score(id), again: KRPG.thirdStep.listen([], 3, 0) }), t.id);
  if (!r.s.done || r.s.seat !== 3 || r.b - t.b0 !== 7 || r.f - t.f0 !== 2 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
