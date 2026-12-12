// 축구 직관: 응원 순서 외워 따라 하기(셋 다 성공), 승리(footballwin), 친구 +4, 틀리면 다음 장면
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.football.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&footballany=1&footballwin=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.football && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.football.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#football button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#football button[data-mate="ta"]').click());
  await page.evaluate(() => { window.__fb = []; KRPG.on("football", e => __fb.push(e)); document.querySelector('#football button[data-start]').click(); });
  for (let sc = 0; sc < 3; sc++) {
    await page.waitForFunction(() => document.getElementById("fb-seq"), null, { timeout: 5000 });
    if (sc === 1) await page.screenshot({ path: `${out}/football.png` });
    const seq = await page.evaluate(() => { const s = KRPG.football.seq(); document.querySelector('#football button[data-mem]').click(); return s; });
    for (const k of seq) { await page.waitForFunction(() => document.querySelector('#football button[data-sym]'), null, { timeout: 5000 }); await page.evaluate(k => document.querySelector(`#football button[data-sym="${k}"]`).click(), k); }
  }
  await page.waitForFunction(() => document.getElementById("fb-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ ev: __fb, b: KRPG.bonds.score("ta"), s: KRPG.football.state, again: KRPG.football.start() }));
  if (r.ev.length !== 1 || r.ev[0].chant !== 3 || !r.ev[0].win || r.b - s0 !== 4 || r.s.perfect !== 1 || r.again !== null) throw Error("match " + JSON.stringify(r) + " " + s0);
  const r2 = await page.evaluate(() => { const F = KRPG.football; F.state.day = -1; F.start(); F.memorized(); const s = F.seq(); const wrong = ["clap", "drum", "hands", "sing"].find(x => x !== s[0]); const t = F.tap(wrong); return { t, scene: F.run && F.run.scene, ok: F.run && F.run.ok }; });
  if (r2.t.ok !== false || r2.scene !== 1 || r2.ok !== 0) throw Error("miss " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
