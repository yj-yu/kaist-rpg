// 밴드: 레벨 3, 멤버 셋 결성, 합주(리듬 놀이에서 음표 몇 개 맞춤), 합주 3번 채우고 금요일 공연
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.band.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&bandany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.band && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.addXP(600, "test"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.specials.state; for (const id of ["ta", "grad7", "satellite"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 30, "test"); } const B = KRPG.buildings.find(b => b.b.d === "N12"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 3; KRPG.band.open(); });
  await page.waitForFunction(() => document.querySelector("#band-go"), null, { timeout: 5000 });
  await page.evaluate(() => { for (const id of ["ta", "grad7", "satellite"]) document.querySelector(`#band .pick[data-mate="${id}"]`).click(); document.querySelector("#band-go").click(); });
  await page.waitForFunction(() => document.querySelector("#band-practice"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#band-practice").click());
  await page.waitForFunction(() => document.querySelector("#band-rhythm canvas") && KRPG.band._game, null, { timeout: 5000 });
  // 음표가 판정선에 올 때마다 해당 줄을 누른다(게임 시각 2.6초까지; 헤드리스는 프레임이 느려 실제 시간으로 재면 안 됨)
  await page.evaluate(() => new Promise(res => { const g = KRPG.band._game, t0 = performance.now(); (function loop() { const t = g.time(); for (const n of g.notes) if (!n.done && n.at - t < .12 && n.at - t > -.18) g.press(n.lane); if (g.time() < 2.6) requestAnimationFrame(loop); else res(); })(); }));
  await page.screenshot({ path: `${out}/band.png` });
  await page.evaluate(() => KRPG.band._game.stop());
  const p1 = await page.evaluate(() => KRPG.band.state);
  if (p1.practices !== 1 || p1.sync < 3) throw Error("practice " + JSON.stringify(p1));
  await page.evaluate(() => { for (let i = 0; i < 2; i++) { KRPG.clock.advance(1440); KRPG.band.practice(90); } document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.band.open(); });
  await page.waitForFunction(() => document.querySelector("#band-gig"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#band-gig").click());
  await page.waitForFunction(() => document.querySelector("#band-rhythm canvas"), null, { timeout: 5000 });
  await page.evaluate(() => KRPG.band._game.stop());
  const st = await page.evaluate(() => KRPG.band.state);
  if (st.gigs !== 1 || st.practices !== 3) throw Error("gig " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
