// 수리 카페: shows/left 순수(물건마다 점검 둘로 늘 가려짐), 친구와 들어가 점검으로 좁혀 고치기, 달마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.repaircafe.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&repaircafeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.repairCafe && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const R = KRPG.repairCafe, bad = [];
    R.ITEMS.forEach((_, it) => { const ok = [[0, 1], [0, 2], [1, 2]].some(([a, b]) => [0, 1, 2].every(f => R.left(it, [[a, R.shows(it, a, f)], [b, R.shows(it, b, f)]]).length === 1)); if (!ok) bad.push(it); });
    return { bad, l: R.left(0, [[0, false]]) };
  });
  if (v.bad.length || JSON.stringify(v.l) !== "[1,2]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rc = []; KRPG.on("repairCafe", e => __rc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.repairCafe.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#repaircafe button[data-mate="${a.id}"]`);
  await click("#repaircafe button[data-go]");
  if ((await page.evaluate(() => KRPG.repairCafe.cur().budget)) !== 3) throw Error("budget");
  await click('#repaircafe button[data-check="0"]');
  await page.screenshot({ path: `${out}/repaircafe.png` });
  // 물건마다 가리는 점검 둘을 골라 누르고, 남은 하나를 고친다
  for (let n = 0; n < 4; n++) {
    const plan = await page.evaluate(() => { const R = KRPG.repairCafe, c = R.cur(), it = c.its[c.i], done = c.seen.map(s => s[0]); const pair = [[0, 1], [0, 2], [1, 2]].find(p => p.every(k => true) && [0, 1, 2].every(f => R.left(it, p.map(k => [k, R.shows(it, k, f)])).length === 1)); return pair.filter(k => !done.includes(k)); });
    for (const k of plan) await click(`#repaircafe button[data-check="${k}"]`);
    const f = await page.evaluate(() => { const R = KRPG.repairCafe, c = R.cur(); const l = R.left(c.its[c.i], c.seen); return l.length === 1 ? l[0] : -1; });
    if (f < 0) throw Error("not narrowed " + n);
    await click(`#repaircafe button[data-fix="${f}"]`);
  }
  const r = await page.evaluate(id => { const R = KRPG.repairCafe; return { s: R.state, ev: __rc.slice(), p: KRPG.bonds.score(id), again: R.start(null) }; }, a.id);
  if (r.s.last.fixed !== 4 || r.s.master !== 1 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 2 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
