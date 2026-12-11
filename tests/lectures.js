// 강의 듣기: 건물 카드 단추, 개념 카드와 확인 문제, 수강 노트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lectures.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lectures, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.lectures.load());
  const codes = await page.evaluate(() => ["E6-1", "E3", "N4", "N7"].map(c => KRPG.lectures.coursesAt(c).length));
  if (codes.some(n => !n)) throw Error("coursesAt " + codes);
  // 건물 카드
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E6-1"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#lec-card button", { timeout: 8000, state: "attached" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/lectures-card.png` });
  await page.click("#lec-card button");
  await page.waitForSelector("#lectures[open] .opts button");
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.click("#lectures[open] .opts button"); // 질문하기
  await page.waitForSelector("#lectures .hook");
  const a = await page.evaluate(() => KRPG.lectures.current.a);
  await page.evaluate(a => document.querySelectorAll("#lectures .opts button")[a].click(), a);
  await page.waitForSelector("#lectures .ok");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/lectures.png` });
  const xp1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xp1 - xp0 < 25) throw Error("xp " + (xp1 - xp0));
  // 하루 4번 넘으면 XP 없음
  const r = await page.evaluate(async () => { const out = []; for (let i = 0; i < 4; i++) { await KRPG.lectures.open("calc"); out.push(KRPG.lectures.answer(0).xp); } return out; });
  if (r[3] !== 0 || r.slice(0, 3).some(x => !x)) throw Error("cap " + r);
  await page.evaluate(() => KRPG.lectures.note());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/lectures-note.png` });
  const qids = await page.evaluate(() => KRPG.lectures.quiz());
  if (!qids || qids.length !== 3) throw Error("quiz " + qids);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/lectures-quiz.png` });
  const xq = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { for (let i = 0; i < 3; i++) KRPG.lectures.quizAnswer(KRPG.lectures.quizNow.a); });
  const xq2 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xq2 - xq !== 60) throw Error("quiz xp " + (xq2 - xq));
  if (await page.evaluate(() => KRPG.lectures.quiz())) throw Error("quiz twice");
  await page.evaluate(() => KRPG.lectures.note());
  await page.waitForTimeout(300);
  const rows = await page.$$eval("#lectures li", a => a.length);
  if (rows < 20) throw Error("rows " + rows);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
