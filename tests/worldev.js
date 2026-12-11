// 월드 이벤트 타임: 회차 계산, 수강신청, 열람실, 문제지 폭풍
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.worldev.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.worldev, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const t = await page.evaluate(() => { const d = new Date(2026, 11, 11, 14, 12).getTime(), e = new Date(2026, 11, 11, 14, 17).getTime(), f = new Date(2026, 11, 11, 14, 25).getTime(), g = new Date(2026, 11, 11, 14, 41).getTime(); const W = KRPG.worldev; return [W.now(d).active, W.now(e).active, W.now(f).active, W.now(g).active, W.now(d).kind !== W.now(g).kind]; });
  if (t.join() !== "true,false,false,true,true") throw Error("slots " + t);
  // 수강신청
  await page.evaluate(() => KRPG.worldev.open("signup"));
  await page.waitForTimeout(300);
  await page.evaluate(() => KRPG.worldev.start("signup"));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/worldev-signup.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { for (const c of KRPG.worldev.game.want) KRPG.worldev.grab(c); });
  await page.waitForFunction(() => !KRPG.worldev.game, null, { timeout: 5000 });
  const xp1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!(xp1 - xp0 >= 40)) throw Error("signup xp " + (xp1 - xp0));
  await page.screenshot({ path: `${out}/worldev-result.png` });
  // 같은 회차 두 번째는 연습(XP 없음)
  await page.evaluate(() => { KRPG.worldev.start("seat", false); });
  for (let i = 0; i < 8; i++) { await page.waitForFunction(() => !KRPG.worldev.game || KRPG.worldev.game.on >= 0, null, { timeout: 4000 }); await page.evaluate(() => { const g = KRPG.worldev.game; if (g) KRPG.worldev.sit(g.on); }); }
  await page.waitForFunction(() => !KRPG.worldev.game, null, { timeout: 6000 });
  const xp2 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xp2 !== xp1) throw Error("second reward " + (xp2 - xp1));
  // 폭풍: 스프라이트 생기고 걸어가면 사라짐
  const n = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.worldev.start("storm", true); return KRPG.worldev.game.whirls.length; });
  if (n !== 6) throw Error("whirls " + n);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/worldev-storm.png` });
  for (let i = 0; i < 6; i++) { await page.evaluate(() => { const g = KRPG.worldev.game; if (!g) return; const s = g.whirls[0]; const P = KRPG.player.pos; P.x = s.position.x; P.z = s.position.z; }); await page.waitForTimeout(250); }
  await page.waitForFunction(() => !KRPG.worldev.game, null, { timeout: 5000 });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
