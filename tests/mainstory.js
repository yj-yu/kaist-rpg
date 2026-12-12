// 메인 이야기: 레벨 잠금, 1장(대화, 건물), 2장(대화, 낚시 이벤트), 3장(버스 도착 선택, 귀가)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.mainstory.v1", "kaist.rpg.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mainstory && KRPG.specials?.state, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.mainstory.load());
  const closeAll = () => page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  await page.evaluate(() => KRPG.closeCard()); await closeAll();
  await page.evaluate(() => KRPG.mainstory.open());
  await page.click('#mainstory button[data-ms="start"]');
  await closeAll();
  const goal = await page.evaluate(() => { const r = KRPG.goalHooks[0](); return r && r.ic; });
  if (goal !== "🌟") throw Error("goal first");
  await page.evaluate(() => KRPG.specials.open("returner")); await page.waitForTimeout(200); await page.evaluate(() => document.getElementById("specials")?.close());
  await page.waitForFunction(() => KRPG.mainstory.state.i === 1, null, { timeout: 5000 });
  await closeAll();
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "E9"); KRPG.emit("visit", { B, first: false }); });
  await page.waitForFunction(() => KRPG.mainstory.state.ch === 1, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/mainstory-c1.png` });
  await closeAll();
  // 2장은 레벨 2가 필요
  if (await page.evaluate(() => KRPG.rpg.levelOf(KRPG.rpg.state.xp)) < 2) { if (await page.evaluate(() => KRPG.mainstory.start())) throw Error("lv lock"); }
  await page.evaluate(() => KRPG.rpg.addXP(2000, "test")); await closeAll();
  if (!await page.evaluate(() => KRPG.mainstory.start())) throw Error("c2 start");
  await closeAll();
  await page.evaluate(() => KRPG.specials.open("angler")); await page.waitForTimeout(200); await page.evaluate(() => document.getElementById("specials")?.close());
  await page.waitForFunction(() => KRPG.mainstory.state.i === 1, null, { timeout: 5000 }); await closeAll();
  await page.evaluate(() => KRPG.emit("fishCatch", { id: "carp" }));
  await page.waitForFunction(() => KRPG.mainstory.state.ch === 2, null, { timeout: 5000 }); await closeAll();
  // 3장: 유성 도착 선택
  await page.evaluate(() => KRPG.mainstory.start()); await closeAll();
  await page.evaluate(() => KRPG.emit("busRide", { to: "yuseong-center" }));
  await page.waitForSelector('#mainstory[open] button[data-opt="0"]', { timeout: 5000 });
  await page.click('#mainstory button[data-opt="0"]'); await closeAll();
  await page.evaluate(() => KRPG.emit("busRide", { to: "kaist" }));
  await page.waitForFunction(() => KRPG.mainstory.state.ch === 3, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/mainstory-c3.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
