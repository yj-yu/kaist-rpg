// 캠퍼스 러닝: N3 카드, 코스 고르기, 체크포인트 차례로, 완주 기록
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.running.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.running && KRPG.buildings && KRPG.buildings.length && KRPG.player && KRPG.player.blocked, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(9, 0); const r = KRPG.running.route("center"); const B = KRPG.buildings.find(b => b.b.d === "N3"); const h = r.pts[r.pts.length - 1]; KRPG.player.pos.x = h.x; KRPG.player.pos.z = h.z; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return { n: r.pts.length, len: r.len }; });
  if (r0.n !== 5 || r0.len < 400 || r0.len > 3000) throw Error("route " + JSON.stringify(r0));
  await page.waitForFunction(() => document.querySelector("#run-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#run-open").click());
  await page.waitForFunction(() => document.querySelector('#running button[data-course="center"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/running-pick.png` });
  await page.evaluate(() => document.querySelector('#running button[data-course="center"]').click());
  await page.waitForFunction(() => KRPG.running.run && !document.querySelector("#running[open]"), null, { timeout: 5000 });
  for (let i = 0; i < r0.n; i++) {
    await page.evaluate(i => { const q = KRPG.running.run.pts[i]; KRPG.player.pos.set(q.x + 2, KRPG.walkHeightAt(q.x + 2, q.z) || 0, q.z); }, i);
    if (i === 1) { await page.waitForFunction(() => document.querySelector("#campus-running") && /2\/5|3\/5/.test(document.querySelector("#campus-running").textContent), null, { timeout: 20000 }); await page.screenshot({ path: `${out}/running-go.png` }); }
    await page.waitForFunction(i => !KRPG.running.run || KRPG.running.run.i > i, i, { timeout: 20000 });
  }
  const st = await page.evaluate(() => ({ s: KRPG.running.state, run: !!KRPG.running.run, beam: KRPG.scene.getObjectByName("campus-running")?.visible }));
  if (st.s.n !== 1 || !st.s.best.center || st.run || st.beam) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, len: Math.round(r0.len), ms: st.s.best.center };
};
