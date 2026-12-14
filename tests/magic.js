// 카드 마술: deal/gather/at 순수(가운데 셋이면 11), 바람잡이 친구, 세 관객 가운데로 모아 11번째, 한 판은 아래로 모아 틀리기, 팁, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.magic.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&magicany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.magic && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const M = KRPG.magic, deck = [...Array(21).keys()], cols = M.deal(deck);
    let ok = true; for (let p = 0; p < 21; p++) { let d = deck.slice(); for (let r = 0; r < 3; r++) { const c = M.deal(d).findIndex(x => x.includes(p)); d = M.gather(M.deal(d), c, 1); } if (d[10] !== p) ok = false; }
    return [cols[0].slice(0, 3), M.gather(cols, 2, 0).slice(0, 3), M.at([1, 1, 1]), M.at([0, 0, 0]), M.at([2, 2, 2]), ok]; });
  if (JSON.stringify(v) !== "[[0,3,6],[2,5,8],[11],[1],[21],true]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mg = []; KRPG.on("magicShow", e => __mg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.magic.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.state?.cash ?? KRPG.wallet.cash?.() ?? null };
  });
  await click(`#magic button[data-mate="${a.id}"]`);
  await page.screenshot({ path: `${out}/magic.png` });
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 3; k++) await click(`#magic button[data-slot="${r === 2 ? 2 : 1}"]`);
    if (r === 2) { const n = await page.evaluate(() => { const c = KRPG.magic.cur(); return c.deck.indexOf(c.pick) + 1; }); await click(`#magic button[data-n="${n === 11 ? 1 : 11}"]`); }
    else await click('#magic button[data-n="11"]');
  }
  const r = await page.evaluate(id => { const M = KRPG.magic; return { s: M.state, ev: __mg.slice(), p: KRPG.bonds.score(id), again: M.start(null) }; }, a.id);
  if (r.s.last.hits !== 2 || r.s.last.tips < 3000 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 1 || r.again !== null || r.s.cur || r.s.sold !== 0) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
