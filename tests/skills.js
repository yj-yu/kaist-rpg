// 능력치와 스킬: 이벤트로 능력치, 레벨업 포인트, 배우기, 보너스 연결(XP, 가게 할인, 체력 회복)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.skills.v1", "kaist.bag.v1", "kaist.wallet.v1", "kaist.rpg.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.skills && KRPG.bag, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { for (let i = 0; i < 3; i++) KRPG.emit("lecture", { ok: true }); for (let i = 0; i < 4; i++) KRPG.emit("bondGift", {}); KRPG.emit("souvenir", {}); KRPG.emit("souvenir", {}); KRPG.emit("souvenir", {}); });
  const lv = await page.evaluate(() => ["int", "cha", "art"].map(k => KRPG.skills.statLv(k)));
  if (lv.some(v => v < 1)) throw Error("stat " + lv);
  if (await page.evaluate(() => KRPG.skills.learn("speedread"))) throw Error("learn without points");
  await page.evaluate(() => KRPG.rpg.addXP(400, "test"));
  const pts = await page.evaluate(() => KRPG.skills.points());
  if (pts < 2) throw Error("points " + pts);
  await page.evaluate(() => KRPG.skills.open());
  await page.click('#skills button[data-skill="speedread"]');
  await page.click('#skills button[data-skill="haggle"]');
  await page.screenshot({ path: `${out}/skills.png` });
  const b = await page.evaluate(() => ({ xp: KRPG.bag.bonus("xp"), shop: KRPG.bag.bonus("shop") }));
  if (Math.abs(b.xp - 0.05) > 1e-9 || Math.abs(b.shop - 0.1) > 1e-9) throw Error("bonus " + JSON.stringify(b));
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => KRPG.bag.buy("coffee"));
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (w0 - w1 !== 2700) throw Error("discount " + (w0 - w1));
  const j = await page.evaluate(() => KRPG.journal.rows().some(r => r[0] === "📊"));
  if (!j) throw Error("journal");
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
