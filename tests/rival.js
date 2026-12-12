// 라이벌 한결: 나타나기, 퀴즈 대결 승리, 달리기 대결(도착하면 승리), 5판 3승이면 친구
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rival.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rival && KRPG.buildings?.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  if (!await page.evaluate(() => KRPG.rival.appear(true))) throw Error("appear");
  await page.waitForTimeout(400);
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /대결|Duel/.test(t))) throw Error("prompt " + pr);
  await page.evaluate(() => KRPG.rival.menu());
  await page.waitForSelector('#rival[open] button[data-duel="quiz"]');
  await page.screenshot({ path: `${out}/rival-menu.png` });
  await page.click('#rival button[data-duel="quiz"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForSelector("#rival[open] button[data-ans]");
    const a = await page.evaluate(() => KRPG.rival.cur().qs[KRPG.rival.cur().i].ans);
    await page.click(`#rival button[data-ans="${a}"]`);
  }
  await page.waitForSelector("#rival[open] h3");
  await page.screenshot({ path: `${out}/rival-quiz.png` });
  if (await page.evaluate(() => KRPG.rival.state.w) !== 1) throw Error("quiz win");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 달리기: 목표 건물 옆으로 옮기면 이김
  const ok = await page.evaluate(() => KRPG.rival.challenge("race"));
  if (!ok) throw Error("race start");
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "🏃"))) throw Error("race goal");
  await page.evaluate(() => { const B = KRPG.rival.cur().B, P = KRPG.player.pos; let best = null; for (const [x, z] of (B.p || [])) { best = [x, z]; break; } const pt = best || B.c; const dx = pt[0] - B.c[0], dz = pt[1] - B.c[1], l = Math.hypot(dx, dz) || 1; P.x = pt[0] + dx / l * 2; P.z = pt[1] + dz / l * 2; });
  await page.waitForFunction(() => !KRPG.rival.cur(), null, { timeout: 10000 });
  if (await page.evaluate(() => KRPG.rival.state.w) !== 2) throw Error("race win " + JSON.stringify(await page.evaluate(() => KRPG.rival.state)));
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 퀴즈를 일부러 틀려 지고, 하나 더 이겨서 5판 3승
  for (const right of [false, false, true]) {
    await page.evaluate(() => KRPG.rival.challenge("quiz"));
    for (let i = 0; i < 3; i++) await page.evaluate(r => { const c = KRPG.rival.cur(); const a = c.qs[c.i].ans; KRPG.rival.answer(r ? a : 1 - a); }, right);
  }
  const s = await page.evaluate(() => KRPG.rival.state);
  if (s.w !== 3 || s.l !== 2 || !s.friend) throw Error("friend " + JSON.stringify(s));
  await page.screenshot({ path: `${out}/rival-friend.png` });
  if (!await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "😼"))) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
