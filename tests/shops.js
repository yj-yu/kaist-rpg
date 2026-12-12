// 동네 가게: 편의점 앞에서 E 안내, 사서 가방에, 식당 밥으로 체력, 닫힌 시각 안내
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.shops.v1", "kaist.bag.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shops && KRPG.bag && KRPG.wallet && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const n = await page.evaluate(() => KRPG.shops.list().length);
  if (n < 60) throw Error("shops " + n);
  // 낮 12시로
  await page.evaluate(() => { const h = KRPG.clock.hour; KRPG.clock.advance(((12 - h + 24) % 24) * 60); });
  const cv = await page.evaluate(() => { const s = KRPG.shops.list().find(s => s.k === "convenience" && s.n === "GS25"); const P = KRPG.player.pos; P.x = s.x + 3; P.z = s.z + 3; return s.id; });
  await page.waitForFunction(id => KRPG.shops.near()?.id === id, cv, { timeout: 8000 });
  const pr = await page.evaluate(() => KRPG.interactors.map(i => { try { return i.prompt?.(); } catch (e) { return null; } }).filter(Boolean));
  if (!pr.some(t => /GS25/.test(t))) throw Error("prompt " + pr);
  await page.evaluate(() => KRPG.shops.open(KRPG.shops.near()));
  await page.waitForSelector('#shop[open] button[data-buy="gimbap"]');
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.click('#shop button[data-buy="gimbap"]');
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/shop-conv.png` });
  const st = await page.evaluate(() => [KRPG.bag.state.inv.gimbap, KRPG.wallet.balance(), KRPG.shops.state.n]);
  if (st[0] !== 1 || w0 - st[1] !== 1500 || st[2] !== 1) throw Error("buy " + st + " " + w0);
  // 식당 밥
  await page.evaluate(() => { KRPG.combat.applyHealth(30); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.shops.list().find(s => s.k === "restaurant"); KRPG.shops.act(s, "meal"); });
  const hp = await page.evaluate(() => [KRPG.combat.hp, KRPG.combat.maxHp]);
  if (hp[0] !== hp[1]) throw Error("meal hp " + hp);
  // 새벽 3시 카페는 닫힘
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const h = KRPG.clock.hour; KRPG.clock.advance(((3 - h + 24) % 24) * 60); KRPG.shops.open(KRPG.shops.list().find(s => s.k === "cafe")); });
  if (await page.$("#shop[open] button[data-buy]")) throw Error("cafe open at 3am");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shops.act(KRPG.shops.list().find(s => s.k === "bank"), "atm"); });
  await page.waitForSelector("#shop[open] .say");
  if (!await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "🏪"))) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
