// 공공자전거: 대여소에서 빌리면 빨라지고, 다른 데서 반납하면 요금과 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.bikeride.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bikeRide && KRPG.bikeShare?.spots?.length && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { const h = KRPG.clock.hour; KRPG.clock.advance(((22 - h + 24) % 24) * 60); });
  const sp = await page.evaluate(() => { const s = KRPG.bikeShare.spots[0], P = KRPG.player.pos; P.x = s.x + 2; P.z = s.z + 2; return [s.x, s.z]; });
  await page.waitForTimeout(1200);
  const pr = await page.evaluate(() => KRPG.interactors.slice().sort((a, b) => (b.priority || 0) - (a.priority || 0)).map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!/빌리기|Rent/.test(pr[0] || "")) throw Error("prompt " + pr);
  if (!await page.evaluate(() => KRPG.bikeRide.rent())) throw Error("rent");
  if (await page.evaluate(() => KRPG.speedMul) !== 1.6) throw Error("speed");
  // 조금 달린 셈 치고 60분 넘게 지나 반납
  for (const dx of [10, 10, 10, -10, -10, -10]) { await page.evaluate(d => { KRPG.player.pos.x += d; }, dx); await page.waitForTimeout(650); }
  await page.evaluate(() => KRPG.clock.advance(75));
  await page.screenshot({ path: `${out}/bikeride.png` });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  const r = await page.evaluate(() => KRPG.bikeRide.giveBack(KRPG.bikeShare.spots[0]));
  if (!r || r.fee !== 1500 || r.m < 25) throw Error("return " + JSON.stringify(r));
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (w0 - w1 !== 1500 || await page.evaluate(() => KRPG.speedMul) !== 1) throw Error("after " + [w0, w1]);
  // 버스를 타면 자동 반납
  await page.evaluate(() => { KRPG.bikeRide.rent(KRPG.bikeShare.spots[0]); KRPG.emit("busRide", { to: "noeun", mode: "bus" }); });
  if (await page.evaluate(() => KRPG.bikeRide.riding())) throw Error("bus auto return");
  if (await page.evaluate(() => KRPG.bikeRide.state.rides) !== 2) throw Error("rides");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
