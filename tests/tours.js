// 시티 투어와 맛 지도: 코스 시작, 정류장 도착(순서 무관), 완주 보상, 동네에서 사 먹기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.tours.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tours && KRPG.transit && KRPG.views, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => KRPG.tours.open());
  await page.waitForSelector('#tours[open] button[data-tour="river"]');
  await page.screenshot({ path: `${out}/tours.png` });
  await page.click('#tours button[data-tour="river"]');
  if (await page.evaluate(() => KRPG.tours.cur()?.id) !== "river") throw Error("start");
  // 순서 뒤집어 도착
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  for (const s of ["doan-gwanjeo", "view:dosolsan", "wolpyeong-galma"]) await page.evaluate(s => KRPG.tours.arrive(s), s);
  if (await page.evaluate(() => KRPG.tours.cur())) throw Error("not done");
  if (await page.evaluate(() => KRPG.tours.state.done.river) !== 1) throw Error("done count");
  if (await page.evaluate(() => KRPG.rpg.state.xp) - x0 < 150) throw Error("tour xp");
  // 버스로 노은 내려 사 먹기
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(() => KRPG.transit.ride("noeun"));
  if (!r.ok) throw Error("bus " + JSON.stringify(r));
  await page.waitForFunction(() => KRPG.interactors.some(i => { try { return /과일|fruit/.test(i.prompt?.() || ""); } catch (e) { return false; } }), null, { timeout: 8000 }).catch(() => null);
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /과일|fruit/.test(t))) throw Error("food prompt " + pr);
  if (!await page.evaluate(() => KRPG.tours.eat("noeun"))) throw Error("eat");
  if (!await page.evaluate(() => KRPG.tours.state.food.noeun)) throw Error("food stamp");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
