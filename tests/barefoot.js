// 계족산 황톳길: 좋은 자리만 밟으면 개운, 친구 +3, 음악회, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.barefoot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&barefootany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.barefoot && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.barefoot.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#barefoot button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#barefoot button[data-mate="ta"]').click());
  await page.waitForFunction(() => document.querySelector('#barefoot button[data-start]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#barefoot button[data-start]').click());
  for (let s = 0; s < 6; s++) {
    await page.waitForFunction(() => document.querySelector('#barefoot button[data-lane]'), null, { timeout: 5000 });
    if (s === 2) await page.screenshot({ path: `${out}/barefoot.png` });
    await page.evaluate(() => { const ls = KRPG.barefoot.lanes(KRPG.barefoot.run.seg); document.querySelector(`#barefoot button[data-lane="${ls.indexOf("soft")}"]`).click(); });
  }
  await page.waitForFunction(() => document.querySelector('#barefoot button[data-end="listen"]'), null, { timeout: 5000 });
  const ev = await page.evaluate(() => { window.__bev = []; KRPG.on("barefoot", e => __bev.push(e)); document.querySelector('#barefoot button[data-end="listen"]').click(); return 1; });
  await page.waitForFunction(() => document.getElementById("bf-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.barefoot.state, b: KRPG.bonds.score("ta"), ev: __bev, again: KRPG.barefoot.start() }));
  if (r.ev.length !== 1 || r.ev[0].score !== 12 || !r.ev[0].good || !r.ev[0].concert || r.b - s0 !== 3 || r.s.good !== 1 || r.again !== null) throw Error("walk " + JSON.stringify(r) + " " + s0);
  // 자리 고르기: 늘 짙은 황토 하나 + 서로 다른 셋
  const lanesOk = await page.evaluate(() => { for (let s = 0; s < 6; s++) { const l = KRPG.barefoot.lanes(s); if (l.length !== 3 || new Set(l).size !== 3 || !l.includes("soft")) return l; } return true; });
  if (lanesOk !== true) throw Error("lanes " + JSON.stringify(lanesOk));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
