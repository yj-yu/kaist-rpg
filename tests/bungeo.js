// 붕어빵 노점: 실마리 목표, 사기(가방), 하루 한 번, 친구에게 건네면 좋아하는 맛 +2와 취향 노트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["bungeo", "friendnote", "baggift"].forEach(k => localStorage.removeItem("kaist." + k + ".v1")); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bungeoany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bungeo && KRPG.bagGift && KRPG.bag?.ITEMS?.bungeo_red && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const B = KRPG.bungeo; B.open(); return { id, fav: B.favFill(id), hood: B.today() };
  });
  await page.waitForSelector(`#bungeo button[data-fill="${t.fav}"]`, { timeout: 8000 });
  await page.screenshot({ path: `${out}/bungeo.png` });
  await page.evaluate(f => document.querySelector(`#bungeo button[data-fill="${f}"]`).click(), t.fav);
  await page.waitForSelector("#bungeo-done", { timeout: 8000 });
  const r = await page.evaluate(([id, fav]) => {
    const S = KRPG.bungeo.state, inv = KRPG.bag.state.inv, had = inv["bungeo_" + fav] || 0, b0 = KRPG.bonds.score(id);
    const g = KRPG.bagGift.give(id, "bungeo_" + fav);
    return { n: S.n, found: Object.keys(S.found), had, b: KRPG.bonds.score(id) - b0, note: KRPG.friendNote?.known?.(id)?.bungeo, again: KRPG.bungeo.buy("red"), say: g?.say };
  }, [t.id, t.fav]);
  if (r.n !== 1 || r.found[0] !== t.hood || r.had !== 1 || r.b !== 5 || r.note !== t.fav || r.again !== null || /null/.test(r.say)) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
