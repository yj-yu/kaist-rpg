// 신뢰관 짐 보관실(무게 있는 교환 정렬): cost, plan, naive, make, 고르기/맞바꾸기, 되돌리기, 힘 넘김, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.heavyswap.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&heavyswapany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.heavySwap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sw = async (i, j) => { await click(`#heavyswap button[data-slot="${i}"]`); await click(`#heavyswap button[data-slot="${j}"]`); };
  const v = await page.evaluate(() => {
    const H = KRPG.heavySwap, bad = [];
    if (H.cost([2, 1]) !== 3 || H.cost([1, 2, 3]) !== 0) bad.push("small");
    const a = [1, 30, 26, 27, 28]; if (H.cost(a) >= H.naive(a)) bad.push("borrow");
    const m = H.make("x1"); if (!m || m[0].a.length !== 6 || m[1].a.length !== 8 || H.naive(m[1].a) - m[1].opt < 4) bad.push("make");
    const p = H.plan(m[1].a); let b = m[1].a.slice(), c = 0; for (const [i, j] of p) { c += b[i] + b[j]; [b[i], b[j]] = [b[j], b[i]]; }
    if (c !== m[1].opt || b.some((x, i) => i && b[i - 1] > x)) bad.push("plan");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__hs = []; KRPG.on("heavySwap", e => __hs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.heavySwap.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#heavyswap button[data-mate="${a.id}"]`);
  await click('#heavyswap button[data-go="start"]');
  const a0 = await page.evaluate(() => KRPG.heavySwap.cur().b.a.slice());
  await sw(0, 1);
  let b = await page.evaluate(() => KRPG.heavySwap.cur().b);
  if (b.a[0] !== a0[1] || b.used !== a0[0] + a0[1]) throw Error("swap " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/heavyswap.png` });
  await click('#heavyswap button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.heavySwap.cur().b);
  if (b.used || b.a.join() !== a0.join()) throw Error("undo " + JSON.stringify(b));
  // 무거운 두 상자를 계속 맞바꾸면 힘이 다 된다
  const hv = a0.map((w, i) => [w, i]).sort((x, y) => y[0] - x[0]).slice(0, 2).map(x => x[1]);
  for (let k = 0; k < 20; k++) { const miss = await page.evaluate(() => KRPG.heavySwap.cur().miss); if (miss) break; await sw(hv[0], hv[1]); }
  const t1 = await page.evaluate(() => ({ miss: KRPG.heavySwap.cur().miss, used: KRPG.heavySwap.cur().b.used, say: document.querySelector("#heavyswap .say")?.textContent }));
  if (t1.miss !== 1 || t1.used || !/허리가 뻐근/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#heavyswap button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.heavySwap.cur(); return { hb: !!document.querySelector('#heavyswap button[data-go="hint"]'), say: document.querySelector("#heavyswap .say")?.textContent, hinted: c.hinted, sel: c.b.sel }; });
  if (h.hb || h.hinted !== 0 || h.sel < 0 || !/가벼운 상자를 빌려/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.evaluate(() => { KRPG.heavySwap.cur().b.sel = -1; });
  for (let g = 0; g < 2; g++) {
    const p = await page.evaluate(() => { const c = KRPG.heavySwap.cur(); return KRPG.heavySwap.plan(c.b.a); });
    for (let k = 0; k < p.length; k++) { if (g === 1 && k === 2) await page.screenshot({ path: `${out}/heavyswap2.png` }); await sw(p[k][0], p[k][1]); }
  }
  const r = await page.evaluate(id => ({ ev: __hs.slice(), cur: KRPG.heavySwap.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#heavyswap .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
