// 실내 클라이밍: 맞는 동작으로 V0, V1 완등(새 등급마다 친구 +1), 틀린 동작만 하면 떨어짐, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.climbing.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&climbingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.climbing && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "test");
    KRPG.climbing.open(); return { id, s0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.click(`#climbing button[data-mate="${f.id}"]`);
  const TECH = { jug: "pull", crimp: "feet", sloper: "hips" };
  const climb = async (g, wrong) => {
    await page.click(`#climbing button[data-grade="${g}"]`);
    for (let k = 0; k < 20; k++) {
      const r = await page.evaluate(() => { const r = KRPG.climbing.state.cur?.r; return r && { hold: r.holds[r.i], i: r.i }; });
      if (!r) break;
      if (k === 0 && g === 1 && !wrong) { await page.click('#climbing button[data-tech="beta"]'); }
      const t = wrong ? Object.values(TECH).find(x => x !== TECH[r.hold]) : TECH[r.hold];
      await page.click(`#climbing button[data-tech="${t}"]`);
    }
    return page.evaluate(() => KRPG.climbing.state);
  };
  const a = await climb(0, false);
  const s1 = await page.evaluate(id => KRPG.bonds.score(id), f.id);
  const b = await climb(1, false);
  await page.screenshot({ path: `${out}/climbing.png` });
  const c = await climb(1, true);
  const r = await page.evaluate(id => ({ s2: KRPG.bonds.score(id), w: KRPG.wallet.balance(), again: KRPG.climbing.enter(null), res: document.querySelector("#climbing-result")?.textContent }), f.id);
  if (a.best !== 0 || b.best !== 1 || c.cur.falls !== 1 || !(s1 >= f.s0 + 1) || !(r.s2 >= s1 + 1) || f.w0 - r.w !== 15000 || r.again !== null) throw Error(JSON.stringify({ f, a: a.best, b: b.best, falls: c.cur.falls, s1, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, res: r.res };
};
