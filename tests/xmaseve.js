// 크리스마스이브: 친구 하나와 그 친구 취향 음료, 캐럴을 골라 우정 +5, 취향 노트, 해마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.xmaseve.v1"); localStorage.removeItem("kaist.friendnote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&xmasany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.xmasEve && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const X = KRPG.xmasEve; X.open(); return { id, d: X.favDrink(id), c: X.favCarol(id), b0: KRPG.bonds.score(id) };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#xmaseve button[data-mate="${t.id}"]`);
  await click("#xmaseve-go");
  await click(`#xmaseve button[data-drink="${t.d}"]`);
  await click(`#xmaseve button[data-carol="${t.c}"]`);
  await page.waitForSelector("#xmaseve button[data-wish]", { timeout: 8000 });
  await page.screenshot({ path: `${out}/xmaseve.png` });
  await click(`#xmaseve button[data-wish="0"]`);
  await page.waitForSelector("#xmaseve-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.xmasEve.state, b: KRPG.bonds.score(id), note: KRPG.friendNote?.known?.(id)?.carol, again: KRPG.xmasEve.run([], "yuja", "calm", 1) }), t.id);
  if (r.s.n !== 1 || r.b - t.b0 !== 5 || r.note !== t.c || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
