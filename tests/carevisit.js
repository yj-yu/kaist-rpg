// 안부 방문(외판원): dist, best, greedy 손해, 집 눌러 순서 붙이고 빼기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.carevisit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&carevisitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.careVisit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = k => page.evaluate(k => { const g = document.querySelector(`#carevisit g[data-home="${k}"]`); if (!g) throw Error("no home " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const T = KRPG.careVisit, bad = [];
    // 경로당 (0,0), 집 (2,0) (2,2) (0,2): 한 바퀴 8
    const pts = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }];
    if (T.dist(pts, [1, 2, 3]) !== 8 || T.dist(pts, [1, 3, 2]) !== 12) bad.push("dist");
    if (T.best(pts).d !== 8) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.greedy(p.pts) <= p.best || T.dist(p.pts, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cv = []; KRPG.on("careVisit", e => __cv.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.careVisit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#carevisit button[data-mate="${a.id}"]`);
  await click('#carevisit button[data-go="start"]');
  await tap(1); await tap(2);
  const o2 = await page.evaluate(() => KRPG.careVisit.cur().order.length);
  await tap(2);
  const o1 = await page.evaluate(() => KRPG.careVisit.cur().order.join());
  await click('#carevisit button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.careVisit.cur().miss, say: document.querySelector("#carevisit .say")?.textContent }));
  if (o2 !== 2 || o1 !== "1" || c1.miss !== 1 || !/안 들른 집/.test(c1.say || "")) throw Error("tap " + JSON.stringify([o2, o1, c1]));
  await click('#carevisit button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#carevisit button[data-go="hint"]'), say: document.querySelector("#carevisit .say")?.textContent, hinted: KRPG.careVisit.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/먼 길을/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/carevisit.png` });
  await click('#carevisit button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.careVisit.cur(); return c.ps[c.i].sol; });
    for (const i of sol) await tap(i);
    if (g === 1) await page.screenshot({ path: `${out}/carevisit2.png` });
    await click('#carevisit button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __cv.slice(), cur: KRPG.careVisit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#carevisit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
