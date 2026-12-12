// 친구 모의 면접: 부탁, 좋은 질문 셋, 맞는 조언(자신감 6), 사흘 뒤 결과
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mockinterview.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&mockany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mockInterview && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); const c = KRPG.mockInterview.ask("ta"); KRPG.mockInterview.open(); return { c, b: KRPG.bonds.score("ta") }; });
  if (!s0.c) throw Error("ask");
  await page.waitForFunction(() => document.querySelector('#mockinterview button[data-q="intro"]'), null, { timeout: 5000 });
  for (const q of ["intro", "fail", "why"]) await page.evaluate(q => document.querySelector(`#mockinterview button[data-q="${q}"]`).click(), q);
  await page.evaluate(() => document.querySelector('#mockinterview button[data-go]').click());
  const FL = { long: 0, vague: 1, quiet: 2 };
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector('#mockinterview button[data-adv]'), null, { timeout: 5000 });
    if (i === 0) await page.screenshot({ path: `${out}/mockinterview.png` });
    await page.evaluate(FL => { const R = KRPG.mockInterview.run; document.querySelector(`#mockinterview button[data-adv="${FL[R.flaws[R.i]]}"]`).click(); }, FL);
  }
  await page.waitForFunction(() => document.getElementById("mock-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.mockInterview.state, b: KRPG.bonds.score("ta") }));
  if (r.s.n !== 1 || r.s.cur || r.s.pending.length !== 1 || r.s.pending[0].conf !== 6 || r.b - s0.b !== 2) throw Error("practice " + JSON.stringify(r));
  await page.evaluate(() => { window.__ir = []; KRPG.on("interviewResult", e => __ir.push(e)); KRPG.clock.advance(60 * 24 * 3); });
  await page.waitForFunction(() => window.__ir.length === 1, null, { timeout: 30000, polling: 500 });
  const r2 = await page.evaluate(() => ({ ir: __ir, s: KRPG.mockInterview.state }));
  if (r2.s.pending.length !== 0) throw Error("result " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
