// 도룡 과학관: 오늘 열린 전시 넷, 맞히면 도장, 다 돌면 끝, 친구 셋 맞히면 +1, 여섯 도장이면 배지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sciencemuseum.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&sciencemuseumany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scienceMuseum && KRPG.specials?.list?.().length > 5 && KRPG.bag?.ITEMS, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[6].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    // 도장 둘은 미리(오늘 열린 것 말고)
    const t = KRPG.scienceMuseum.today(), rest = KRPG.scienceMuseum.EXHIBITS.map(e => e[0]).filter(x => !t.includes(x));
    rest.forEach(x => KRPG.scienceMuseum.state.stamps[x] = 0);
    KRPG.scienceMuseum.open(); return { id, t, s0: KRPG.bonds.score(id) };
  });
  await page.click(`#sciencemuseum button[data-mate="${f.id}"]`);
  const ans = await page.evaluate(() => Object.fromEntries(KRPG.scienceMuseum.EXHIBITS.map(e => [e[0], e[5]])));
  for (const id of f.t) { await page.click(`#sciencemuseum button[data-ex="${id}"][data-i="${ans[id]}"]`); }
  await page.waitForSelector("#sciencemuseum-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/sciencemuseum.png` });
  const r = await page.evaluate(id => ({ st: KRPG.scienceMuseum.state, s1: KRPG.bonds.score(id), badge: KRPG.bag.state.inv.museum_badge, again: KRPG.scienceMuseum.go(null) }), f.id);
  if (Object.keys(r.st.stamps).length !== 6 || !r.st.badge || r.badge !== 1 || !(r.s1 >= f.s0 + 1) || r.again !== null || r.st.cur) throw Error(JSON.stringify({ f, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
