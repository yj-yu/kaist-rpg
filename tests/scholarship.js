// 성적 장학금: 중간 A+, 기말 A 기록 뒤 기말 exam 이벤트 → 5만 원, 스터디 친구 한턱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.scholarship.v1"); localStorage.setItem("kaist.exams.v1", JSON.stringify({ taken: { "0:mid": "A+", "0:final": "A" }, mock: -1, grades: [{ sem: 0, kind: "mid", g: "A+" }, { sem: 0, kind: "final", g: "A" }] })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scholarship && KRPG.exams && KRPG.wallet && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); if (KRPG.studyGroup) KRPG.studyGroup.state.last = { ids: ["ta"], day: 0 }; return KRPG.wallet.balance(); });
  await page.evaluate(() => KRPG.emit("exam", { kind: "final", grade: "A" }));
  await page.waitForFunction(() => KRPG.scholarship.state.total > 0, null, { timeout: 5000 });
  const s = await page.evaluate(() => ({ s: KRPG.scholarship.state, bal: KRPG.wallet.balance() }));
  if (s.s.total !== 50000 || s.bal - b0 !== 50000) throw Error("amt " + JSON.stringify(s) + " b0 " + b0);
  await page.evaluate(() => KRPG.scholarship.open());
  await page.waitForFunction(() => document.querySelector("#sch-treat"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/scholarship.png` });
  await page.evaluate(() => document.querySelector("#sch-treat").click());
  const t = await page.evaluate(() => ({ s: KRPG.scholarship.state, again: KRPG.scholarship.check(0) }));
  if (!t.s.last.treated || t.again) throw Error("treat " + JSON.stringify(t));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
