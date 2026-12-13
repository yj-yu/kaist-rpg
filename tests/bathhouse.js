// 동네 목욕탕: 여덟 번, 열기와 개운함, 100 넘으면 어질, 친구와 등 밀기 +1, 바나나우유
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bathhouse.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bathhouseany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bathHouse && KRPG.specials?.list?.().length > 5 && KRPG.bag?.state, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[8].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    KRPG.bathHouse.open(); return { id, s0: KRPG.bonds.score(id), milk: KRPG.bag.state.inv.milk || 0 };
  });
  await page.click(`#bathhouse button[data-mate="${f.id}"]`);
  const seq = ["warm", "hot", "scrub", "hot", "cold", "scrub", "rest", "warm"];
  for (const a of seq.slice(0, 7)) await page.click(`#bathhouse button[data-act="${a}"]`);
  await page.screenshot({ path: `${out}/bathhouse.png` });
  await page.click(`#bathhouse button[data-act="${seq[7]}"]`);
  await page.waitForSelector("#bathhouse-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ st: KRPG.bathHouse.state, s1: KRPG.bonds.score(id), milk: KRPG.bag.state.inv.milk || 0, again: KRPG.bathHouse.go(null) }), f.id);
  if (r.st.n !== 1 || r.st.best < 90 || !(r.s1 >= f.s0 + 1) || r.milk !== f.milk + 1 || r.again !== null) throw Error(JSON.stringify({ f, r }));
  // 어질어질: 새날, 사우나 셋
  const dz = await page.evaluate(() => { const B = KRPG.bathHouse; B.state.day = -1; B.go(null); B.act("sauna"); B.act("sauna"); const c = B.state.cur; return { heat: c.heat, dizzy: c.dizzy }; });
  if (dz.dizzy !== 1 || dz.heat !== 60) throw Error("dizzy " + JSON.stringify(dz));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, best: r.st.best };
};
