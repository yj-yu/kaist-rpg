// 장터 장바구니 배달(최소 완료 시간): best, lpt 손해, 손수레 고르기, 싣기, 안 실음 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cartsplit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&cartsplitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cartSplit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.cartSplit, bad = [];
    // 고전 예 5,5,4,4,3,3,3(합 27): LPT 11분, 최소 9분
    const P = { w: [5, 5, 4, 4, 3, 3, 3] };
    if (T.best(P).k !== 9 || T.lpt(P) !== 11 || T.span(P, [0, 1, 2, 2, 0, 1, -1]) !== 8) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.best || T.lpt(p) - p.best < 2 || T.span(p, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cs = []; KRPG.on("cartSplit", e => __cs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cartSplit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#cartsplit button[data-mate="${a.id}"]`);
  await click('#cartsplit button[data-go="start"]');
  await click('#cartsplit button[data-cart="1"]');
  await click('#cartsplit button[data-job="0"]');
  await click('#cartsplit button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ a: KRPG.cartSplit.cur().a.slice(0, 2).join(), miss: KRPG.cartSplit.cur().miss, say: document.querySelector("#cartsplit .say")?.textContent }));
  if (c1.a !== "1,-1" || c1.miss !== 1 || !/안 실은 장바구니가 6개/.test(c1.say || "")) throw Error("left " + JSON.stringify(c1));
  await click('#cartsplit button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.cartSplit.cur(); return { hb: !!document.querySelector('#cartsplit button[data-go="hint"]'), say: document.querySelector("#cartsplit .say")?.textContent, hinted: c.hinted, n: c.a.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || h.n < 1 || !/합이 딱 맞는 짝/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/cartsplit.png` });
  await click('#cartsplit button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.cartSplit.cur(); return c.ps[c.i].sol; });
    for (let q = 0; q < 3; q++) { await click(`#cartsplit button[data-cart="${q}"]`); for (let k = 0; k < sol.length; k++) if (sol[k] === q) await click(`#cartsplit button[data-job="${k}"]`); }
    if (g === 1) await page.screenshot({ path: `${out}/cartsplit2.png` });
    await click('#cartsplit button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __cs.slice(), cur: KRPG.cartSplit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#cartsplit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
