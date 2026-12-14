// 옷 바꿔 입기 장터: fit 순수, 옷 셋 고르고 친구와 들어가기, 손님에게 맞는 옷 권하기, 교환권으로 가져오기, 달마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.clothswap.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&clothswapany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.clothSwap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const C = KRPG.clothSwap, it = C.CLOSET[0]; return [C.fit(it, [0, 0, 1]), C.fit(it, [1, 1, 1]), C.fit(C.CLOSET[2], [1, 0, 1]), C.fit(it, [2, 1, 0])]; });
  if (JSON.stringify(v) !== "[3,1,3,0]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cs = []; KRPG.on("clothSwap", e => __cs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clothSwap.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  for (const i of [0, 3, 6]) await click(`#clothswap button[data-bring="${i}"]`);
  await click(`#clothswap button[data-mate="${a.id}"]`);
  await click("#clothswap button[data-go]");
  await page.screenshot({ path: `${out}/clothswap.png` });
  // 손님마다 가장 잘 맞는 옷을 data 번호로 눌러 권하기
  for (let k = 0; k < 6; k++) {
    const i = await page.evaluate(() => { const C = KRPG.clothSwap, c = C.cur(); if (c.phase !== "offer") return -1; const w = c.wants[c.i], isF = c.friend && c.i === 0; const sc = c.table.map(t => { const it = C.item(t); return isF ? (it[2] === w[0] ? 3 : 0) : C.fit(it, w); }); return sc.indexOf(Math.max(...sc)); });
    if (i < 0) break;
    await click(`#clothswap button[data-offer="${i}"]`);
  }
  const mid = await page.evaluate(() => ({ c: KRPG.clothSwap.cur() }));
  if (!mid.c || mid.c.phase !== "take" || mid.c.happy < 3 || !mid.c.fhit || mid.c.tokens < 6) throw Error("offer " + JSON.stringify(mid));
  await click('#clothswap button[data-take="0"]');
  await click("#clothswap button[data-finish]");
  const r = await page.evaluate(id => { const C = KRPG.clothSwap; return { s: C.state, ev: __cs.slice(), p: KRPG.bonds.score(id), again: C.start([0, 1, 2], null) }; }, a.id);
  if (r.s.got.length !== 1 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 2 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
