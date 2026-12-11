// 버스에서 생긴 일: 내릴 때 장면이 뜨고, 판정 성공/실패에 따라 XP와 돈이 달라짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&busscene=1&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busScenes && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  if (await page.evaluate(() => KRPG.busScenes.SCENES.length) < 12) throw Error("scenes");
  // 지하철이나 가짜 이벤트에는 안 뜸, 버스에는 뜸
  await page.evaluate(() => KRPG.emit("busRide", { to: "noeun", mode: "subway" }));
  await page.waitForTimeout(1800);
  if (await page.$("#busscene[open]")) throw Error("subway scene");
  await page.evaluate(() => KRPG.emit("busRide", { to: "noeun", mode: "bus" }));
  await page.waitForSelector("#busscene[open] button[data-pick]", { timeout: 5000 });
  await page.screenshot({ path: `${out}/busscene.png` });
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  // 판정 성공과 실패
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp), w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => KRPG.busScenes.pick("brake", 0, false));
  const x1 = await page.evaluate(() => KRPG.rpg.state.xp), w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (w0 - w1 !== 500 || x1 <= x0) throw Error("fail outcome " + [x0, x1, w0, w1]);
  await page.evaluate(() => KRPG.busScenes.pick("brake", 0, true));
  const x2 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (x2 - x1 < 25) throw Error("success outcome " + [x1, x2]);
  await page.waitForSelector("#busscene[open] .say");
  await page.screenshot({ path: `${out}/busscene-result.png` });
  const c = await page.evaluate(() => [KRPG.busScenes.chance("int", 0), KRPG.busScenes.chance("int", 5)]);
  if (!(c[0] > c[1])) throw Error("chance " + c);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
