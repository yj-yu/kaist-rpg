// 장날과 야시장: 4일 장날에 유성 하차 지점에서 천막, 사기, 흥정 성공과 실패, 가방에 들어감, 닫힌 날
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.markets.v1", "kaist.wallet.v1", "kaist.bag.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.markets && KRPG.transit && KRPG.clock?.calendar, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 날짜가 4로 끝나는 날 10시로
  await page.evaluate(() => { for (let i = 0; i < 12 && KRPG.clock.calendar.date % 5 !== 4; i++) KRPG.clock.advance(1440); const h = KRPG.clock.hour; KRPG.clock.advance(((10 - h + 24) % 24) * 60); });
  if (!await page.evaluate(() => KRPG.markets.isOn("yuseong5"))) throw Error("not on " + JSON.stringify(await page.evaluate(() => [KRPG.clock.calendar, KRPG.clock.hour])));
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(() => KRPG.transit.ride("yuseong-center")); if (!r.ok) throw Error("bus");
  await page.waitForFunction(() => KRPG.markets.near()?.id === "yuseong5", null, { timeout: 8000 });
  await page.waitForFunction(() => !!KRPG.scene.getObjectByName("market-tents"), null, { timeout: 5000 });
  await page.evaluate(() => { KRPG.player.cam.pitch = .5; KRPG.player.cam.dist = 30; });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/market-tents.png` });
  await page.evaluate(() => KRPG.markets.open("yuseong5"));
  await page.waitForSelector('#market[open] button[data-haggle="hotteok"]');
  await page.screenshot({ path: `${out}/market.png` });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  const a = await page.evaluate(() => KRPG.markets.buy("yuseong5", "hotteok", "win"));
  if (!a || !a.ok || a.price >= 2000) throw Error("haggle win " + JSON.stringify(a));
  const b = await page.evaluate(() => KRPG.markets.buy("yuseong5", "sundae", "lose"));
  if (!b || b.ok || b.price !== 5000) throw Error("haggle lose " + JSON.stringify(b));
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (w0 - w1 !== a.price + b.price) throw Error("wallet");
  const inv = await page.evaluate(() => KRPG.bag.state.inv);
  if (!(inv.hotteok >= 1) || !(inv.sundae >= 1)) throw Error("bag " + JSON.stringify(inv));
  // 다음 날(5로 끝남)은 안 섬
  await page.evaluate(() => KRPG.clock.advance(1440));
  if (await page.evaluate(() => KRPG.markets.isOn("yuseong5"))) throw Error("still on next day");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
