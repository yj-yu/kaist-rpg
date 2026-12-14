// 러닝 크루 오리엔티어링: BFS 거리(호수 돌아감), best 전수, nearest보다 짧은 판, 지도 깃발 클릭, 친구 힌트, 코스 1 가까운 순, 코스 2 최단, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.orienteer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&orienteerany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.orienteer && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const O = KRPG.orienteer, bad = [];
    for (let s = 0; s < 8; s++) for (const n of [4, 6]) { const z = O.make("t" + s, n); if (!z) { bad.push("null"); continue; } const M = O.dist(z.block, z.pts); if (O.best(M).len !== z.best || O.tour(M, O.nearest(M)) <= z.best) bad.push("mk" + s + n); if (M[0][1] < Math.abs(z.pts[0][0] - z.pts[1][0]) + Math.abs(z.pts[0][1] - z.pts[1][1])) bad.push("lt" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__or = []; KRPG.on("orienteer", e => __or.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.orienteer.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#orienteer button[data-mate="${a.id}"]`);
  await click('#orienteer button[data-go="start"]');
  // 지도 깃발 클릭 하나 + 다시
  await page.evaluate(() => document.querySelector('#orienteer g[data-flag="1"]').dispatchEvent(new MouseEvent("click", { bubbles: true })));
  const o1 = await page.evaluate(() => KRPG.orienteer.cur().order.slice());
  if (JSON.stringify(o1) !== "[1]") throw Error("svgclick " + JSON.stringify(o1));
  await click('#orienteer button[data-go="reset"]');
  await page.screenshot({ path: `${out}/orienteer.png` });
  // 코스 1: 가까운 곳부터
  const near1 = await page.evaluate(() => { const O = KRPG.orienteer, c = O.cur(), z = c.cs[0]; return O.nearest(O.dist(z.block, z.pts)); });
  for (const k of near1) await click(`#orienteer button[data-pick="${k}"]`);
  // 코스 2: 친구 힌트 한 번 따르고 나머지는 최단
  await click('#orienteer button[data-hint="1"]');
  const h = await page.evaluate(() => ({ say: document.querySelector("#orienteer .say")?.textContent || "", btn: !!document.querySelector('#orienteer button[data-hint]') }));
  if (!h.say || h.btn) throw Error("hint " + JSON.stringify(h));
  const ord = await page.evaluate(() => { const O = KRPG.orienteer, c = O.cur(), z = c.cs[1], M = O.dist(z.block, z.pts), b = O.best(M); const rev = b.order.slice().reverse(); return { b: b.order, rev, lb: O.tour(M, b.order), lr: O.tour(M, rev) }; });
  for (const k of ord.b) await click(`#orienteer button[data-pick="${k}"]`);
  const r = await page.evaluate(id => ({ ev: __or.slice(), cur: KRPG.orienteer.cur(), p: KRPG.bonds.score(id), last: KRPG.orienteer.state.last, say: document.querySelector("#orienteer .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars < 2 || r.ev[0].stars > 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || !(r.last.km > 0)) throw Error("end " + JSON.stringify({ r, ord }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
