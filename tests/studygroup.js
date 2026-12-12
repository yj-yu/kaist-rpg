// 스터디 모임: 도서관 카드에서 친구 둘과 공부하면 다음 시험 집중력이 쌓이고, 중간고사 시작 때 더해진다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.studygroup.v1"); localStorage.removeItem("kaist.exams.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.studyGroup && KRPG.exams && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.specials.state; for (const id of ["ta", "oracle"]) { s.met[id] = 1; s.aff[id] = 5; } });
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E9"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#sg-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#sg-open").click());
  await page.waitForSelector("#studygroup .pick", { timeout: 5000, state: "attached" });
  await page.evaluate(() => { for (const id of ["ta", "oracle"]) document.querySelector(`#studygroup .pick[data-mate="${id}"]`).click(); document.querySelector("#sg-go").click(); });
  await page.waitForFunction(() => KRPG.studyGroup.bonus() === 15, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/studygroup.png` });
  if (await page.evaluate(() => KRPG.studyGroup.study(["ta"]))) throw Error("twice a day");
  // 중간고사 날로 옮겨 시험 시작
  await page.evaluate(() => { const d = KRPG.clock.day % 28; KRPG.clock.advance(((12 - d + 28) % 28) * 1440); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const p = await page.evaluate(() => KRPG.exams.period());
  if (p !== "mid") throw Error("period " + p);
  await page.evaluate(() => KRPG.exams.open("mid"));
  await page.waitForFunction(() => /115\/100/.test(document.body.innerText), null, { timeout: 8000 });
  if (await page.evaluate(() => KRPG.studyGroup.bonus()) !== 0) throw Error("bonus not consumed");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
