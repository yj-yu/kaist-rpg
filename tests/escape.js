// 방탈출 미궁: N12 카드에서 입장, 단짝과 힌트 한 번, 방 여섯 지나 탈출
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.escape.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&escapeluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.escape && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 12; });
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.d === "N12"); const P = KRPG.player.pos; let best = null; for (const [x, z] of B.b.p) { const dx = x - B.c[0], dz = z - B.c[1], l = Math.hypot(dx, dz) || 1; const q = [x + dx / l * 3, z + dz / l * 3]; if (!KRPG.buildingAt(q[0], q[1], true)) { best = q; break; } } P.x = best[0]; P.z = best[1]; KRPG.openCard(B, {}); KRPG.emit("visit", { B, first: false }); });
  await page.waitForSelector("#esc-open", { timeout: 8000, state: "attached" });
  await page.evaluate(() => document.querySelector("#esc-open").click());
  await page.waitForSelector("#esc-go", { timeout: 5000, state: "attached" });
  const lv = await page.evaluate(() => KRPG.bonds.level("ta"));
  if (lv >= 2) await page.evaluate(() => document.querySelector('#escape .pick[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector("#esc-go").click());
  await page.waitForSelector("#escape button[data-opt]", { timeout: 5000, state: "attached" });
  await page.screenshot({ path: `${out}/escape-room.png` });
  for (let i = 0; i < 6; i++) {
    await page.waitForSelector("#escape button[data-opt]", { timeout: 5000, state: "attached" });
    await page.evaluate(i => { const h = document.querySelector("#esc-hint"); if (i === 0 && h) h.click(); else document.querySelector('#escape button[data-opt="1"]').click(); }, i);
    await page.waitForTimeout(100);
  }
  await page.waitForFunction(() => !KRPG.escape.cur() && KRPG.escape.state.outs === 1, null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/escape-done.png` });
  const st = await page.evaluate(() => KRPG.escape.state);
  if (st.best !== 6 || (lv >= 2 && st.last.mate !== "ta")) throw Error("state " + JSON.stringify(st) + " lv " + lv);
  if (await page.evaluate(() => KRPG.escape.start())) throw Error("twice a day");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, lv };
};
