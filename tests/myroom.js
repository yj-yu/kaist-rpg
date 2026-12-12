// 내 방: 기숙사 카드에서 열기, 가구 사기, 아늑함, 친구 초대, 잠 보너스
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.myroom.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.myRoom && KRPG.wallet && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.k === "dorm" && B.b.in && B.b.d); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#myroom-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#myroom-open").click());
  await page.waitForSelector("#myroom .room", { timeout: 5000, state: "attached" });
  await page.evaluate(() => document.querySelector('#myroom button[data-tab="shop"]').click());
  for (const id of ["lamp", "doll", "cactus"]) {
    await page.waitForSelector(`#myroom button[data-item="${id}"]`, { timeout: 5000, state: "attached" });
    await page.evaluate(id => document.querySelector(`#myroom button[data-item="${id}"]`).click(), id);
  }
  const s1 = await page.evaluate(() => ({ cozy: KRPG.myRoom.cozy(), own: Object.keys(KRPG.myRoom.state.own), bal: KRPG.wallet.balance() }));
  if (s1.cozy !== 5 || s1.own.length !== 3 || s1.bal !== 30000 - 12000 - 9000 - 4000) throw Error("buy " + JSON.stringify(s1));
  // 돈이 모자라면 못 산다
  if (await page.evaluate(() => KRPG.myRoom.buy("monitor"))) throw Error("bought without money");
  await page.evaluate(() => document.querySelector('#myroom button[data-tab="room"]').click());
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/myroom.png` });
  // 초대
  const r = await page.evaluate(() => { KRPG.specials.state.met.ta = 1; KRPG.specials.state.aff.ta = 5; const b0 = KRPG.bonds.score("ta"); const r = KRPG.myRoom.invite("ta"); return { r, b0, b1: KRPG.bonds.score("ta"), again: KRPG.myRoom.invite("ta") }; });
  if (!r.r || r.b1 <= r.b0 || r.again) throw Error("invite " + JSON.stringify(r));
  // 잠 보너스
  const x0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => KRPG.emit("sleep", { hours: 7 }));
  const x1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (x1 - x0 < 10) throw Error("sleep bonus " + (x1 - x0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, s1, r };
};
