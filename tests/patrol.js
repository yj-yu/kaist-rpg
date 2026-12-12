// 야간 순찰: E1 카드, 건물 넷 차례로, 사건 처리, 경비실로 돌아와 일당
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.patrol.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&patrolluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.patrol && KRPG.wallet && KRPG.buildings && KRPG.buildings.length && KRPG.player && KRPG.player.blocked, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(22, 30); const B = KRPG.buildings.find(b => b.b.d === "E1"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 6; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#patrol-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#patrol-open").click());
  await page.waitForFunction(() => document.querySelector("#patrol-go"), null, { timeout: 5000 });
  const bal0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => document.querySelector("#patrol-go").click());
  await page.waitForFunction(() => KRPG.patrol.run, null, { timeout: 5000 });
  for (let i = 0; i < 4; i++) {
    await page.evaluate(i => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const q = KRPG.patrol.run.pts[i]; KRPG.player.pos.set(q.x + 1, KRPG.walkHeightAt(q.x + 1, q.z) || 0, q.z); }, i);
    await page.waitForFunction(() => document.querySelector('#patrol button[data-pc="0"]'), null, { timeout: 20000 });
    if (i === 1) await page.screenshot({ path: `${out}/patrol-case.png` });
    await page.evaluate(() => document.querySelector('#patrol button[data-pc="0"]').click());
  }
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const q = KRPG.patrol.run.pts[4]; KRPG.player.pos.set(q.x + 1, KRPG.walkHeightAt(q.x + 1, q.z) || 0, q.z); });
  await page.waitForFunction(() => !KRPG.patrol.run, null, { timeout: 20000 });
  const st = await page.evaluate(() => ({ s: KRPG.patrol.state, bal: KRPG.wallet.balance(), again: KRPG.patrol.start() }));
  if (st.s.n !== 1 || st.s.ok !== 4 || st.bal - bal0 !== 32000 || st.again) throw Error("state " + JSON.stringify(st) + " bal0 " + bal0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
