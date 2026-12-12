// 캠퍼스 괴담: 맞는 시각에 건물 둘레로 가면 기척, E로 살피고 갈래를 고르면 도감에 오른다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.legends?.ready && KRPG.specials?.ready, null, { timeout: 90000 });
  const n = await page.evaluate(() => KRPG.legends.list().length);
  if (n < 18) throw Error("legends missing " + n);
  // 시각이 아니면 기척 없음
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(12, 0); const p = KRPG.legends.place("hoop"); KRPG.player.pos.x = p.x + 20; KRPG.player.pos.z = p.z; });
  await page.waitForTimeout(1200);
  if (await page.evaluate(() => KRPG.legends.here) === "hoop") throw Error("hoop at noon");
  await page.evaluate(() => KRPG.clock.setTime(22, 30));
  await page.waitForFunction(() => KRPG.legends.here === "hoop", null, { timeout: 5000 });
  await page.evaluate(() => { KRPG.specials.state.q.ghostclub = 0; const n = KRPG.life?.state?.n; if (n) for (const k in n) n[k] = 80; });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  await page.waitForSelector("#legends[open] .opts button");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${out}/legends-open.png` });
  await page.click("#legends .opts button >> nth=0");
  const r = await page.evaluate(() => ({ seen: KRPG.legends.state.seen.hoop, xp: KRPG.rpg.state.xp, t: document.querySelector("#legends .say").textContent }));
  console.log(r);
  if (!r.seen?.length || r.xp - xp0 < 40) throw Error("not logged");
  // 괴담 동아리 회장 부탁: 두 번째 괴담에서 끝
  const gc = await page.evaluate(() => { const S = KRPG.specials.state; const before = S.q.ghostclub; KRPG.emit("legend", { id: "seat", first: true }); return { before, done: !!S.done.ghostclub }; });
  if (gc.before !== 1 || !gc.done) throw Error("ghostclub " + JSON.stringify(gc));
  await page.evaluate(() => KRPG.legends.book());
  const lis = await page.$$eval("#legends li", a => a.length);
  if (lis !== n) throw Error("book rows " + lis);
  await page.screenshot({ path: `${out}/legends-book.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
