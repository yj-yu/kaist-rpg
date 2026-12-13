// 필름 롤: 우정 오를 때 4장, 산책 6장(하루 한 번), 36장이면 인화, 가방 사진, 다음 롤
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.filmroll.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&filmany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.filmRoll && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.photog = 1; for (let i = 0; i < 40 && KRPG.bonds.level("photog") < 1; i++) KRPG.bonds.add("photog", 5);
    const F = KRPG.filmRoll, f0 = F.frames(); KRPG.bonds.add("photog", 2, "gift"); const f1 = F.frames(); KRPG.bonds.add("photog", 2, "text"); const f2 = F.frames();
    F.open(); return { f0, f1, f2 };
  });
  if (a.f1 - a.f0 !== 4 || a.f2 !== a.f1) throw Error("frames " + JSON.stringify(a));
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#filmroll-walk");
  const w = await page.evaluate(() => ({ f: KRPG.filmRoll.frames(), again: KRPG.filmRoll.walk() }));
  if (w.f !== a.f1 + 6 || w.again !== null) throw Error("walk " + JSON.stringify(w));
  await page.evaluate(() => { for (let i = 0; i < 10; i++) KRPG.bonds.add("photog", 1, "gift"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.filmRoll.open(); });
  await page.waitForSelector('#filmroll button[data-print="1"]', { timeout: 8000 });
  await page.screenshot({ path: `${out}/filmroll.png` });
  const b0 = await page.evaluate(() => KRPG.bonds.score("photog"));
  await click('#filmroll button[data-print="1"]');
  await page.waitForSelector("#filmroll-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.filmRoll.state, b: KRPG.bonds.score("photog"), bag: KRPG.bag.state.inv.walkphoto_film1 || 0, item: !!KRPG.bag.ITEMS.walkphoto_film1 }));
  if (r.s.roll !== 2 || r.s.frames !== 0 || r.s.prints !== 1 || r.b - b0 !== 5 || r.bag !== 1 || !r.item) throw Error("print " + JSON.stringify({ r, b0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
