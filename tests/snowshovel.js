// 비탈 마을 눈 치우기: make/route/linked 순수(늘 풀림), 힘 모자라면 못 치움, 이어지면 봉사 2시간과 유자차
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.snowshovel.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&snowshovelany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.snowShovel && KRPG.volunteer && KRPG.bag?.ITEMS?.yuja_tea && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const N = KRPG.snowShovel, bad = [];
    for (let i = 0; i < 100; i++) { const m = N.make("t" + i); if (!m) { bad.push("m" + i); continue; } const r = N.route(m.g); if (!(r.total < 99) || !N.linked(m.g, r.cells) || N.linked(m.g, [])) bad.push(i); if (m.g.join("").split("H").length !== 4) bad.push("h" + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sn = []; KRPG.on("snowShovel", e => __sn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.snowShovel.open();
    return { id, p0: KRPG.bonds.score(id), v0: KRPG.volunteer.state?.hours ?? null };
  });
  await click(`#snowshovel button[data-mate="${a.id}"]`);
  await click("#snowshovel button[data-go]");
  const c = await page.evaluate(() => { const c = KRPG.snowShovel.cur(); return { g: c.g, budget: c.budget, cells: KRPG.snowShovel.route(c.g).cells, total: KRPG.snowShovel.route(c.g).total }; });
  if (c.budget !== c.total + 5) throw Error("budget " + JSON.stringify(c));
  // 한 칸 치웠다 되돌리기
  await click(`#snowshovel button[data-cell="${c.cells[0]}"]`); await click(`#snowshovel button[data-cell="${c.cells[0]}"]`);
  if ((await page.evaluate(() => KRPG.snowShovel.cur().clear.length)) !== 0) throw Error("undo");
  await page.screenshot({ path: `${out}/snowshovel.png` });
  for (const i of c.cells) { const open = await page.evaluate(() => !!KRPG.snowShovel.cur()); if (open) await click(`#snowshovel button[data-cell="${i}"]`); }
  const r = await page.evaluate(id => { const N = KRPG.snowShovel; return { s: N.state, ev: __sn.slice(), p: KRPG.bonds.score(id), tea: KRPG.bag.state.inv.yuja_tea, again: N.start(null) }; }, a.id);
  if (r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || !(r.ev[0].left >= 5) || r.tea !== 1 || r.s.hours !== 2 || r.p < a.p0 + 1 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
