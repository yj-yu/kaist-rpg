// 따끈한 도시락 배달(직선 마감 배달): plan, nearest, edf, make, 걷기, 무르기, 가까운 집부터면 늦음, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mealrun.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mealrunany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mealRun && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.mealRun, bad = [];
    const P = { x: [-1, 5], dl: [1, 8] }; if (M.plan(P)?.join() !== "0,1" || !M.nearest(P)) bad.push("easy");
    const Q = { x: [1, -6], dl: [20, 6] }; if (M.nearest(Q) || M.plan(Q)?.join() !== "1,0") bad.push("near");
    const m = M.make("x1"); if (!m || m[0].x.length !== 6 || m[1].x.length !== 8 || M.nearest(m[1]) || M.edf(m[1])) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mr = []; KRPG.on("mealRun", e => __mr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mealRun.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mealrun button[data-mate="${a.id}"]`);
  await click('#mealrun button[data-go="start"]');
  // 가까운 집부터 가면 늦는다
  for (let k = 0; k < 8; k++) {
    const j = await page.evaluate(() => { const c = KRPG.mealRun.cur(); if (c.miss) return -1; const P = c.ps[0], b = c.b; let best = -1; P.x.forEach((x, j) => { if (!b.seen.includes(j) && (best < 0 || Math.abs(x - b.at) < Math.abs(P.x[best] - b.at))) best = j; }); return best; });
    if (j < 0) break;
    if (k === 1) await page.screenshot({ path: `${out}/mealrun.png` });
    await click(`#mealrun button[data-house="${j}"]`);
  }
  const l1 = await page.evaluate(() => ({ miss: KRPG.mealRun.cur().miss, b: KRPG.mealRun.cur().b, say: document.querySelector("#mealrun .say")?.textContent }));
  if (l1.miss !== 1 || l1.b.t || !/식어 버려요/.test(l1.say || "")) throw Error("late " + JSON.stringify(l1));
  const sol0 = await page.evaluate(() => KRPG.mealRun.cur().ps[0].sol);
  await click(`#mealrun button[data-house="${sol0[0]}"]`);
  await click('#mealrun button[data-go="undo"]');
  const u = await page.evaluate(() => KRPG.mealRun.cur().b);
  if (u.t || u.seen.length) throw Error("undo " + JSON.stringify(u));
  await click('#mealrun button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.mealRun.cur(); return { hb: !!document.querySelector('#mealrun button[data-go="hint"]'), say: document.querySelector("#mealrun .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/한쪽을 쓸고/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    const p = await page.evaluate(() => { const c = KRPG.mealRun.cur(); return KRPG.mealRun.plan(c.ps[c.i], c.b.at, c.b.t, c.b.seen); });
    for (let k = 0; k < p.length; k++) { if (g === 1 && k === 3) await page.screenshot({ path: `${out}/mealrun2.png` }); await click(`#mealrun button[data-house="${p[k]}"]`); }
  }
  const r = await page.evaluate(id => ({ ev: __mr.slice(), cur: KRPG.mealRun.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mealrun .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
