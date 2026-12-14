// 경로당 점심 장보기: make(두 가게 안에 셋 다 지키는 바구니, 예산은 최저가 1.15배), 친구면 가게 셋, 고르기와 계산, 별, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.marketlunch.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&marketlunchany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.marketLunch && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.marketLunch, bad = [];
    for (let s = 0; s < 20; s++) {
      const z = M.make("t" + s); if (!z) { bad.push("null" + s); continue; }
      const ok = [[0, 1], [0, 2], [1, 2]].map(p => M.best(z, p, z.reqs)).filter(Boolean);
      if (!ok.length || ok.length === 3 || z.budget < z.cheap || z.budget > z.cheap * 1.15 + 1000) bad.push("mk" + s);
    }
    if (M.check(["rice", "seaweed", "eggsteam", "spinach"], ["soft", "salt", "prot", "veg"]).length !== 2) bad.push("check");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ml = []; KRPG.on("marketLunch", e => __ml.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.marketLunch.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#marketlunch button[data-mate="${a.id}"]`);
  await click('#marketlunch button[data-go="start"]');
  for (const i of [0, 1, 2]) await click(`#marketlunch button[data-stall="${i}"]`);
  await click('#marketlunch button[data-go="walk"]');
  const b = await page.evaluate(() => { const M = KRPG.marketLunch, c = M.cur(); return { ids: c.ids, best: M.best(c, c.ids, c.reqs), budget: c.budget }; });
  if (b.ids.length !== 3 || !b.best) throw Error("walk " + JSON.stringify(b));
  // 반찬 셋째는 안 들어감
  const sides = await page.evaluate(() => [...document.querySelectorAll("#marketlunch button[data-item]")].map(x => x.dataset.item).filter(i => KRPG.marketLunch.ITEMS.find(y => y[0] === i)[1] === "side"));
  for (const id of b.best.sel) await click(`#marketlunch button[data-item="${id}"]`);
  const extra = sides.find(x => !b.best.sel.includes(x));
  if (extra) { await click(`#marketlunch button[data-item="${extra}"]`); const n = await page.evaluate(() => KRPG.marketLunch.cur().sel.side.length); if (n !== 2) throw Error("side3"); }
  await page.screenshot({ path: `${out}/marketlunch.png` });
  await click('#marketlunch button[data-go="pay"]');
  const r = await page.evaluate(id => ({ ev: __ml.slice(), cur: KRPG.marketLunch.cur(), p: KRPG.bonds.score(id), last: KRPG.marketLunch.state.last, say: document.querySelector("#marketlunch .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.last.spent > r.last.budget) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
