// 교수회관 정원 울타리(슬리더링크): edgesOf, valid, solve, make, 토막 누르기(로프, X, 지움), 빈 판, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gardenrope.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gardenropeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gardenRope && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const edge = e => page.evaluate(e => { const g = document.querySelector(`#gardenrope g[data-edge="${e}"]`); if (!g) throw Error("no edge" + e); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, e);
  const v = await page.evaluate(() => {
    const F = KRPG.gardenRope, bad = [];
    // 1x1: 네 변 다 걸어야 4
    if (!F.valid(1, [4], [1, 1, 1, 1]) || F.valid(1, [-1], [1, 1, 0, 0]) || F.solve(1, [4]).cnt !== 1 || F.solve(1, [3]).cnt !== 0) bad.push("one");
    // 2x2 윗줄 두 칸을 두르면 [3,3,1,1]이고 답은 그것 하나
    const E = F.edgesOf(2, [1, 1, 0, 0]);
    if (E.reduce((a, b) => a + b, 0) !== 6 || !F.valid(2, [3, 3, 1, 1], E)) bad.push("edges");
    if (F.solve(2, [3, 3, 1, 1]).cnt !== 1 || F.solve(2, [-1, -1, -1, -1]).cnt !== 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].clue).cnt !== 1 || !F.valid(6, m[1].clue, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("gardenRope", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gardenRope.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#gardenrope button[data-mate="${a.id}"]`);
  await click('#gardenrope button[data-go="start"]');
  await click('#gardenrope button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.gardenRope.cur().miss, say: document.querySelector("#gardenrope .say")?.textContent }));
  if (r0.miss || !/하나도 안 걸었어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const seq = [];
  for (let i = 0; i < 3; i++) { await edge(3); seq.push(await page.evaluate(() => KRPG.gardenRope.cur().g[3])); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  await edge(3);
  await click('#gardenrope button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.gardenRope.cur().miss, say: document.querySelector("#gardenrope .say")?.textContent }));
  if (r0.miss !== 1 || !/끊겼거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#gardenrope button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.gardenRope.cur(); return { hb: !!document.querySelector('#gardenrope button[data-go="hint"]'), say: document.querySelector("#gardenrope .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/내가 맞춰 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/gardenrope.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const e = await page.evaluate(() => { const c = KRPG.gardenRope.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !!P.sol[q]); });
      if (e < 0) break;
      await edge(e);
    }
    if (k === 1) await page.screenshot({ path: `${out}/gardenrope2.png` });
    await click('#gardenrope button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.gardenRope.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#gardenrope .say")?.textContent, st: KRPG.gardenRope.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
