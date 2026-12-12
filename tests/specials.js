// 특수 인물: 시간대에 맞춰 나타나고, E로 대화, 방문 부탁과 고르기 부탁이 끝나는지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && window.KRPG.specials && window.KRPG.specials.ready, null, { timeout: 90000 });
  const list = await page.evaluate(() => KRPG.specials.list());
  console.log("npcs", list.length);
  if (list.length < 10) throw Error("too few special npcs placed: " + list.length);
  // 점심때 학식 예언가 자리로
  const at = await page.evaluate(() => { KRPG.clock.setTime(12, 0); const s = KRPG.specials.spot("oracle")[0]; KRPG.player.pos.x = s.x + 1.5; KRPG.player.pos.z = s.z; return s; });
  await page.waitForFunction(() => KRPG.specials.near() === "oracle", null, { timeout: 15000 });
  await page.waitForFunction(() => document.getElementById("hint").textContent.includes("예언가"), null, { timeout: 15000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.specials.spot("oracle")[0]; KRPG.player.pos.x = s.x + Math.sin(s.yaw) * 2.6; KRPG.player.pos.z = s.z + Math.cos(s.yaw) * 2.6; KRPG.player.yaw = s.yaw + Math.PI; });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/specials-near.png` });
  await page.evaluate(() => { if (!document.getElementById("card").hidden) KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("act"); });
  await page.waitForFunction(() => document.getElementById("specials")?.open, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/specials-talk.png` });
  // 부탁 맡고 세 건물을 차례로 들르기
  await page.click("#specials button:has-text('부탁 들어 보기')");
  await page.click("#specials button:has-text('맡을게요')");
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { document.getElementById("specials").close(); for (const code of ["N11", "W2", "E5"]) KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === code)); });
  const r = await page.evaluate(() => ({ s: KRPG.specials.list().find(n => n.id === "oracle"), xp: KRPG.rpg.state.xp }));
  if (!r.s.done || r.xp - xp0 < 90) throw Error("visit request did not finish " + JSON.stringify(r));
  // 시간 밖이면 사라진다
  await page.evaluate(() => KRPG.clock.setTime(3, 0));
  await page.waitForFunction(() => KRPG.specials.near() !== "oracle", null, { timeout: 5000 });
  // 고르기 부탁(거위 통역사)
  await page.evaluate(() => { KRPG.clock.setTime(8, 0); KRPG.specials.open("goose"); });
  await page.click("#specials button:has-text('부탁 들어 보기')");
  await page.click("#specials .opts button:nth-child(1)");
  if (await page.evaluate(() => KRPG.specials.state.done.goose)) throw Error("wrong answer accepted");
  await page.click("#specials .opts button:nth-child(2)");
  if (!await page.evaluate(() => KRPG.specials.state.done.goose)) throw Error("right answer rejected");
  await page.evaluate(() => KRPG.specials.book());
  await page.screenshot({ path: `${out}/specials-book.png` });
  const met = await page.evaluate(() => document.querySelectorAll("#specials li:not(.unmet)").length);
  if (met !== 2) throw Error("book should list 2 met, got " + met);
  // 모두 만나면 칭호 보상 한 번
  const xpA = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { for (const n of KRPG.specials.list()) KRPG.specials.open(n.id); document.getElementById("specials").close(); });
  const m = await page.evaluate(() => KRPG.specials.state.mile);
  if (!m.met) throw Error("met-all milestone missing");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
