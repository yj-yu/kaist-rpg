// 메모리 셀 패턴(이진 퍼즐): verdict(빈칸, 셋 잇달음, 반반, 같은 줄), count 답 하나, 정해진 칸 못 바꿈, 칸 돌리기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bitgrid.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bitgridany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bitGrid && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.bitGrid, bad = [];
    // 4x4: 0011/1100/0101/1010 은 맞음, 0011 두 번이면 같은 줄
    const ok = [0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0];
    if (!T.verdict(ok, 4).ok) bad.push("ok " + JSON.stringify(T.verdict(ok, 4)));
    if (!T.verdict([0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0], 4).same && !T.verdict([0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0], 4).three) bad.push("same");
    if (!T.verdict([0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0], 4).three) bad.push("three");
    const m = T.make("x1"); if (!m || m.length !== 2 || m.some(p => T.count(p.g, p.n).sols !== 1 || !T.verdict(p.sol, p.n).ok)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bg = []; KRPG.on("bitGrid", e => __bg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bitGrid.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bitgrid button[data-mate="${a.id}"]`);
  await click('#bitgrid button[data-go="start"]');
  const fx = await page.evaluate(() => { const P = KRPG.bitGrid.cur().ps[0]; return { fixed: P.g.findIndex(x => x >= 0), empty: P.g.findIndex(x => x < 0) }; });
  const f0 = await page.evaluate(i => KRPG.bitGrid.tap(i), fx.fixed);
  await click(`#bitgrid button[data-cell="${fx.empty}"]`);
  const t1 = await page.evaluate(i => KRPG.bitGrid.cur().g[i], fx.empty);
  await click(`#bitgrid button[data-cell="${fx.empty}"]`);
  const t2 = await page.evaluate(i => KRPG.bitGrid.cur().g[i], fx.empty);
  await click('#bitgrid button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.bitGrid.cur().miss, say: document.querySelector("#bitgrid .say")?.textContent }));
  if (f0 !== null || t1 !== 0 || t2 !== 1 || c1.miss !== 0 || !/빈칸/.test(c1.say || "")) throw Error("tap " + JSON.stringify([f0, t1, t2, c1]));
  // 틀린 값을 하나 넣고 나머지 정답으로 채워 점검: 틀림 하나
  const wrongAt = await page.evaluate(() => { const c = KRPG.bitGrid.cur(), P = c.ps[0]; const w = P.g.findIndex(x => x < 0); P.sol.forEach((x, i) => { if (P.g[i] < 0) c.g[i] = x; }); c.g[w] = 1 - P.sol[w]; return w; });
  await page.evaluate(() => KRPG.bitGrid.open());
  await click('#bitgrid button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ miss: KRPG.bitGrid.cur().miss, i: KRPG.bitGrid.cur().i }));
  if (c2.miss !== 1 || c2.i !== 0) throw Error("miss " + JSON.stringify(c2));
  await click('#bitgrid button[data-go="hint"]');
  const h = await page.evaluate(w => ({ fixed: KRPG.bitGrid.cur().g[w] === KRPG.bitGrid.cur().ps[0].sol[w], hb: !!document.querySelector('#bitgrid button[data-go="hint"]'), say: document.querySelector("#bitgrid .say")?.textContent }), wrongAt);
  if (!h.fixed || h.hb || !/틀린 칸/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await click('#bitgrid button[data-go="reset"]');
  await page.screenshot({ path: `${out}/bitgrid.png` });
  for (let g = 0; g < 2; g++) {
    const need = await page.evaluate(() => { const c = KRPG.bitGrid.cur(), P = c.ps[c.i]; return P.sol.map((x, i) => [i, x, c.g[i]]).filter(([i]) => P.g[i] < 0); });
    for (const [i, x, cur] of need) { let now = cur; while (now !== x) { await click(`#bitgrid button[data-cell="${i}"]`); now = await page.evaluate(i => KRPG.bitGrid.cur().g[i], i); } }
    await click('#bitgrid button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __bg.slice(), cur: KRPG.bitGrid.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bitgrid .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 19000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
