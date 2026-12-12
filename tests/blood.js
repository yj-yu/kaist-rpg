// 헌혈: 문진, 기념품, 친구, 다음 헌혈까지 기다림, 솔직한 아니요, 거짓 예
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.blood.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bloodany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.blood && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.life, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.life.add("energy", 100); KRPG.life.add("hunger", 100); KRPG.blood.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#blood button[data-go]'), null, { timeout: 5000 });
  for (const q of ["sleep", "meal", "abroad"]) await page.evaluate(q => document.querySelector(`#blood button[data-q="${q}"][data-v="1"]`).click(), q);
  await page.evaluate(() => document.querySelector('#blood button[data-mate="ta"]').click());
  await page.screenshot({ path: `${out}/blood.png` });
  await page.evaluate(() => document.querySelector('#blood button[data-go]').click());
  await page.waitForFunction(() => document.querySelector('#blood button[data-gift="movie"]'), null, { timeout: 5000 });
  await page.evaluate(() => { window.__bl = []; KRPG.on("blood", e => __bl.push(e)); document.querySelector('#blood button[data-gift="movie"]').click(); });
  await page.waitForFunction(() => document.getElementById("blood-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ ev: __bl, b: KRPG.bonds.score("ta"), s: KRPG.blood.state, wait: KRPG.blood.wait(), can: KRPG.blood.canNow(), card: KRPG.bag.state.inv.blood_card, movie: KRPG.bag.state.inv.movie_ticket }));
  if (r.ev.length !== 1 || !r.ev[0].honest || r.ev[0].gift !== "movie" || r.b - s0 !== 3 || r.wait !== 56 || r.can || r.card !== 1 || r.movie !== 1) throw Error("donate " + JSON.stringify(r) + " " + s0);
  const r2 = await page.evaluate(() => { const S = KRPG.blood.state; S.last = -999; const skip = KRPG.blood.donate("plasma", { sleep: false, meal: true, abroad: true }); KRPG.life.add("energy", -100); const lie = KRPG.blood.donate("plasma", { sleep: true, meal: true, abroad: true }); const g = KRPG.blood.gift("give"); return { skip, lie, g, wait: KRPG.blood.wait() }; });
  if (r2.skip?.skip !== "sleep" || !r2.lie?.lied?.includes("sleep") || r2.g?.honest !== false || r2.wait !== 14) throw Error("skip/lie " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
