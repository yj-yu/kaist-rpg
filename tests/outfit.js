// 옷 골라 주기: 부탁, 셋 다 맞음 → 우정 +5, 다음 날 소식, 부탁 없으면 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.outfit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&outfitany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.outfit && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const none = KRPG.outfit.pick([0, 0, 0]), ok = KRPG.outfit.ask(id, "interview"), dup = KRPG.outfit.ask(id, "hike");
    KRPG.outfit.open(); return { id, none, ok, dup, b0: KRPG.bonds.score(id) };
  });
  if (t.none !== null || !t.ok || t.dup) throw Error("ask " + JSON.stringify(t));
  for (let i = 0; i < 3; i++) { await page.waitForSelector('#outfit button[data-pick="0"]', { timeout: 8000 }); if (i === 0) await page.screenshot({ path: `${out}/outfit.png` }); await page.evaluate(() => document.querySelector('#outfit button[data-pick="0"]').click()); }
  await page.waitForSelector("#outfit-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.outfit.state, b1: KRPG.bonds.score(id) }), t.id);
  if (r.s.n !== 1 || r.s.perfect !== 1 || r.s.cur || !r.s.news?.good || r.b1 - t.b0 !== 5) throw Error("pick " + JSON.stringify({ r, t }));
  await page.evaluate(() => { KRPG.clock.advance(60 * 24); });
  await page.waitForFunction(() => !KRPG.outfit.state.news, null, { timeout: 15000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
