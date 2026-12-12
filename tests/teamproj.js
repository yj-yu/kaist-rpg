// 팀 프로젝트: 강의동 카드에서 조 짜기, 두 번 말썽 풀기, 발표 학점
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.teamproj.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.teamProj && KRPG.specials && KRPG.specials.ready && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const m = KRPG.specials.state.met; m.ta = 1; m.freshman = 1; m.oracle = 1; });
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E3"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#tp-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#tp-open").click());
  await page.waitForSelector("#teamproj .pick", { timeout: 8000, state: "attached" });
  await page.evaluate(() => { const ps = document.querySelectorAll("#teamproj .pick"); ps[0].click(); ps[1].click(); });
  await page.screenshot({ path: `${out}/teamproj-pick.png` });
  await page.evaluate(() => document.querySelector("#tp-go").click());
  await page.waitForFunction(() => KRPG.teamProj.cur() && KRPG.teamProj.cur().st === 1, null, { timeout: 5000 });
  for (let st = 1; st <= 2; st++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.teamProj.step(true); });
    await page.waitForSelector("#teamproj button[data-opt]", { timeout: 5000, state: "attached" });
    if (st === 1) await page.screenshot({ path: `${out}/teamproj-problem.png` });
    await page.evaluate(() => document.querySelector('#teamproj button[data-opt="0"]').click());
    await page.waitForFunction(n => KRPG.teamProj.cur().st === n + 1, st, { timeout: 5000 });
  }
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const g = await page.evaluate(() => KRPG.teamProj.step(true));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/teamproj-grade.png` });
  const st = await page.evaluate(() => ({ s: KRPG.teamProj.state, xp: KRPG.rpg.state.xp }));
  if (!/^(A\+|A|B\+|B|C)$/.test(g) || st.s.total !== 1 || st.s.cur || st.xp <= xp0) throw Error("grade " + g + " " + JSON.stringify(st));
  // 같은 주에는 다시 못 함
  if (await page.evaluate(() => KRPG.teamProj.start("E3", ["ta", "oracle"]))) throw Error("second start same week");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, g };
};
