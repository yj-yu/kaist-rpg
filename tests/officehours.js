// 교수님 면담: 질문 셋(종류 셋), 콕 집은 질문이 집중력 +8, 한 주 한 번, 시험 시작 때 집중력에 더해짐, 궁금한 질문 셋이면 학부연구생 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.officehours.v1"); localStorage.removeItem("kaist.exams.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&officeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.officeHours && KRPG.exams && KRPG.buildings?.length > 50, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.officeHours.open(); return { ks: KRPG.officeHours.choices().map(c => c[0]), hall: KRPG.officeHours.hall()?.b?.d }; });
  if (a.ks.length !== 3 || !a.ks.includes("specific") || !a.ks.includes("curious") || !a.hall) throw Error("choices " + JSON.stringify(a));
  await page.screenshot({ path: `${out}/officehours.png` });
  await page.evaluate(() => document.querySelector('#officehours button[data-q="specific"]').click());
  const b = await page.evaluate(() => ({ s: KRPG.officeHours.state, txt: document.querySelector("#officehours").innerText, again: KRPG.officeHours.ask("curious") }));
  if (b.s.bank !== 8 || b.again !== null || !/화이트보드/.test(b.txt)) throw Error("ask " + JSON.stringify(b));
  // 다음 주 둘, 그다음 주 하나 더: 궁금한 질문 셋 → 학부연구생 이야기, 집중력 최대 20
  const c = await page.evaluate(() => { const out = []; for (let w = 0; w < 3; w++) { KRPG.clock.advance(1440 * 7); out.push(KRPG.officeHours.ask("curious")); } return { out, s: KRPG.officeHours.state }; });
  if (c.s.rapport !== 3 || !c.out[2]?.urp || c.s.bank !== 20) throw Error("rapport " + JSON.stringify(c));
  // 시험 시작: 집중력 100 + 20 (모의고사는 안 씀)
  const e = await page.evaluate(() => { const before = KRPG.officeHours.take("mock"); const v = KRPG.examFocusHooks.reduce((a, f) => a + (+f("mid") || 0), 0); return { before, v, after: KRPG.officeHours.state.bank }; });
  if (e.before !== 0 || e.v !== 20 || e.after !== 0) throw Error("exam " + JSON.stringify(e));
  const u = await page.evaluate(() => { const lab = Object.keys(KRPG.urp.LABS)[0]; KRPG.urp.join(lab); return { pts: KRPG.urp.state.cur?.pts, rec: KRPG.officeHours.state.rec }; });
  if (u.pts !== 3 || u.rec !== 1) throw Error("urp " + JSON.stringify(u));
  const pl = await page.evaluate(() => { const out = []; for (let k = 1; k <= 14; k++) out.push(JSON.stringify(KRPG.planner.day(k))); return out.join(""); });
  if (!/교수님 면담/.test(pl)) throw Error("planner " + pl.slice(0, 300));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
