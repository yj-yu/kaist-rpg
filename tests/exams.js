// 시험 보스전: 모의고사를 다 맞혀 A+, 중간고사 기간엔 목표판에 뜨고 다 틀리면 F
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.exams.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.exams && KRPG.lectures && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!await page.evaluate(() => KRPG.exams.open("mock"))) throw Error("open mock");
  await page.waitForSelector("#exam[open] .o");
  await page.screenshot({ path: out + "/exam.png" });
  for (let i = 0; i < 10; i++) {
    const done = await page.evaluate(() => { const B = KRPG.exams.battle; if (B.over) return true; KRPG.exams.answer(B.qs[B.i % B.qs.length].a); return false; });
    if (done) break;
  }
  const g = await page.evaluate(() => KRPG.exams.battle.grade);
  if (g !== "A+") throw Error("mock grade " + g);
  if (await page.evaluate(() => KRPG.rpg.state.xp) <= x0) throw Error("xp");
  if (await page.evaluate(() => KRPG.exams.canTake("mock"))) throw Error("mock twice");
  await page.click("#exam .o");
  // 중간고사 기간으로
  await page.evaluate(() => { for (let i = 0; i < 30 && KRPG.exams.period() !== "mid"; i++) KRPG.clock.advance(1440); });
  if (await page.evaluate(() => KRPG.exams.period()) !== "mid") throw Error("period");
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "📄"))) throw Error("goal");
  await page.evaluate(() => KRPG.exams.open("mid"));
  for (let i = 0; i < 20; i++) {
    const done = await page.evaluate(() => { const B = KRPG.exams.battle; if (B.over) return true; const n = B.qs[B.i % B.qs.length].o.length; KRPG.exams.answer((B.qs[B.i % B.qs.length].a + 1) % n); return false; });
    if (done) break;
  }
  const st = await page.evaluate(() => KRPG.exams.state);
  if (st.grades.length !== 1 || st.grades[0].g !== "F") throw Error("mid " + JSON.stringify(st));
  if (await page.evaluate(() => KRPG.exams.canTake("mid"))) throw Error("mid twice");
  await page.screenshot({ path: out + "/exam-f.png" });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
