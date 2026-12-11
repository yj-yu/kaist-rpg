// 가방: 매점 카드 단추, 커피 버프와 장비 XP 보너스, 교통카드 요금 할인, 체력 회복, 기념품
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.bag.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&life=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bag && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => {
    const B = KRPG.buildings.find(B => B.b.d === "W2"), P = KRPG.player.pos;
    for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1, q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { P.x = q[0]; P.z = q[1]; break; } }
    KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false });
  });
  await page.click("#bag-card button");
  await page.waitForSelector('#bag button[data-buy="coffee"]');
  await page.click('#bag button[data-buy="coffee"]');
  await page.click('#bag button[data-buy="pouch"]');
  await page.click('#bag button[data-buy="tcard"]');
  await page.click('#bag button[data-use="coffee"]');
  await page.screenshot({ path: `${out}/bag.png` });
  const b = await page.evaluate(() => ({ xp: KRPG.bag.bonus("xp"), fare: KRPG.bag.bonus("fare"), eq: KRPG.bag.state.eq }));
  if (Math.abs(b.xp - 0.15) > 1e-9 || b.fare !== 0.2 || b.eq.bag !== "pouch" || b.eq.card !== "tcard") throw Error("bonus " + JSON.stringify(b));
  const gain = await page.evaluate(() => { const x0 = KRPG.rpg.state.xp; KRPG.rpg.addXP(100, "test"); return KRPG.rpg.state.xp - x0; });
  if (gain !== 115) throw Error("xp gain " + gain);
  // 체력 회복
  await page.evaluate(() => { KRPG.combat.applyHealth(40); KRPG.bag.buy("ramen"); KRPG.bag.use("ramen"); });
  const hp = await page.evaluate(() => KRPG.combat.hp);
  if (hp !== 100) throw Error("hp " + hp);
  // 기념품
  const sv = await page.evaluate(() => { KRPG.wallet.earn(20000, "test"); return KRPG.bag.buy("station-market"); });
  if (!sv?.first) throw Error("souvenir");
  const j = await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "🎒"));
  if (!j) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
