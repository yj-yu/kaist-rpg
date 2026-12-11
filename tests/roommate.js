// 룸메이트: 잠들면 밤 장면, 답으로 신뢰, 신뢰가 차면 이야기 장과 부탁
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.roommate.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roommate && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.emit("sleep", { hours: 7 }));
  await page.waitForSelector("#roommate[open] button", { timeout: 8000 });
  await page.screenshot({ path: out + "/roommate.png" });
  await page.click("#roommate button >> nth=0");
  if (await page.evaluate(() => KRPG.roommate.state.trust) !== 3) throw Error("trust");
  if (await page.evaluate(() => KRPG.roommate.night())) throw Error("twice a day");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 신뢰를 채우면 이야기 1장
  await page.evaluate(() => { KRPG.roommate.state.trust = 12; KRPG.clock.advance(1440); return KRPG.roommate.night(); });
  if (await page.evaluate(() => KRPG.roommate.state.task) !== 0) throw Error("arc");
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "🛏️"))) throw Error("goal");
  await page.evaluate(() => KRPG.emit("photoContest", { id: "x", score: 50 }));
  const st = await page.evaluate(() => KRPG.roommate.state);
  if (st.ch !== 1 || st.task !== null || st.trust !== 20) throw Error("done " + JSON.stringify(st));
  // 4장은 둔산행 버스만
  await page.evaluate(() => { const S = KRPG.roommate.state; S.ch = 3; S.trust = 70; KRPG.clock.advance(1440); document.querySelectorAll("dialog[open]").forEach(d => d.close()); return KRPG.roommate.night(); });
  await page.evaluate(() => KRPG.emit("busRide", { to: "noeun" }));
  if (await page.evaluate(() => KRPG.roommate.state.task) !== 3) throw Error("wrong place counted");
  await page.evaluate(() => KRPG.emit("busRide", { to: "dunsan-tanbang" }));
  if (await page.evaluate(() => KRPG.roommate.state.ch) !== 4) throw Error("ch4");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roommate.open(); });
  await page.waitForSelector("#roommate[open]");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
