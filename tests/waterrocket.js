// 물로켓: land 순수(물 3분의 1이 가장 멀리, 바람), 설정 범위, 세 발 또는 한가운데면 끝, 명중과 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.waterrocket.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&waterrocketany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.waterRocket && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const W = KRPG.waterRocket, bad = [], p = (water, bar, ang) => ({ water, bar, ang });
    if (!(W.land(p(0.35, 4, 45), 0) > W.land(p(0.15, 4, 45), 0) && W.land(p(0.35, 4, 45), 0) > W.land(p(0.6, 4, 45), 0))) bad.push("water");
    if (!(W.land(p(0.35, 4, 45), 3) > W.land(p(0.35, 4, 45), 0))) bad.push("wind");
    if (!(W.land(p(0.35, 6, 45), 0) > W.land(p(0.35, 2, 45), 0))) bad.push("bar");
    // 모든 과녁, 바람에 3m 안 설정이 있는가
    for (let s = 0; s < 40; s++) { const t = W.day("x" + s); let ok = false; for (let w = 0.1; w <= 0.601; w += 0.05) for (let b = 2; b <= 6; b += 0.5) for (let a = 20; a <= 70; a += 5) if (Math.abs(W.land(p(w, b, a), t.wind) - t.target) <= 1) ok = true; if (!ok) bad.push("t" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wr = []; KRPG.on("waterRocket", e => __wr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.waterRocket.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#waterrocket button[data-mate="${a.id}"]`);
  await click("#waterrocket button[data-go]");
  await click('#waterrocket button[data-k="water"][data-m="-2"]');
  if ((await page.evaluate(() => KRPG.waterRocket.cur().p.water)) !== 0.4) throw Error("set");
  await click("#waterrocket button[data-launch]");
  // 가장 가까운 설정 찾아 쏘기
  const best = await page.evaluate(() => { const W = KRPG.waterRocket, c = W.cur(); let b = null; for (let w = 0.1; w <= 0.601; w += 0.05) for (let br = 2; br <= 6; br += 0.5) for (let ag = 20; ag <= 70; ag += 5) { const e = Math.abs(W.land({ water: w, bar: br, ang: ag }, c.wind) - c.target); if (!b || e < b.e) b = { e, w, br, ag }; } W.set("water", b.w); W.set("bar", b.br); W.set("ang", b.ag); return b; });
  await page.evaluate(() => KRPG.waterRocket.open());
  await page.screenshot({ path: `${out}/waterrocket.png` });
  await click("#waterrocket button[data-launch]");
  const r = await page.evaluate(id => ({ ev: __wr.slice(), s: KRPG.waterRocket.state, p: KRPG.bonds.score(id), again: KRPG.waterRocket.start(null) }), a.id);
  if (r.ev.length !== 1 || !r.ev[0].bull || !r.ev[0].hit || r.ev[0].friend !== a.id || r.p < a.p0 + 3 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ best, a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
