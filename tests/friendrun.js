// 친구의 10km: 제안, 수락, 연습 셋(맞힘 2,2,1), 대회 응원 셋 다 맞힘 → 70-16=54분, 우정, 메달, 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendrun.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&runany=1&popupcafe=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendRun && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 12 && KRPG.bonds.level(id) < 2; i++) KRPG.bonds.add(id, 10);
    const R = KRPG.friendRun, ok = R.offer() || R.state.id === id;
    return { id, ok, who: R.state.id, early: R.train([0, 0]), b0: KRPG.bonds.score(id) };
  });
  if (!t.ok || t.who !== t.id || t.early !== null) throw Error("offer " + JSON.stringify(t));
  const reopen = () => page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.friendRun.open(); });
  const click = async sel => { await page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await reopen(); await click("#friendrun-yes");
  for (let n = 0; n < 3; n++) {
    await reopen();
    for (let i = 0; i < 2; i++) { const k = n === 2 && i === 1 ? 1 : 0; await click(`#friendrun button[data-pick="${k}"]`); }
    await page.waitForFunction(() => document.getElementById("friendrun-train"), null, { timeout: 8000 });
  }
  const mid = await page.evaluate(() => ({ step: KRPG.friendRun.state.step, hits: KRPG.friendRun.state.hits }));
  if (mid.step !== 2 || mid.hits !== 5) throw Error("train " + JSON.stringify(mid));
  const pl = await page.evaluate(() => { const c = KRPG.clock.calendar, k = (7 - c.weekday) % 7 || 7; return (KRPG.planner?.day?.(k) || []).some(x => x.ic === "🏅"); });
  if (!pl) throw Error("planner");
  await reopen(); await page.screenshot({ path: `${out}/friendrun-race.png` });
  for (let i = 0; i < 3; i++) await click('#friendrun button[data-pick="0"]');
  await page.waitForFunction(() => document.getElementById("friendrun-done"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/friendrun-done.png` });
  const r = await page.evaluate(id => ({ s: KRPG.friendRun.state, b1: KRPG.bonds.score(id), again: KRPG.friendRun.offer() }), t.id);
  if (!r.s.done || r.s.time !== 54 || r.b1 - t.b0 !== 12 || r.again !== false) throw Error("race " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
