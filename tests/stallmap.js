// 장터 천막 지도(바이마루): solve 답 하나, verdict, 칸 눌러 모름/천막/빈칸, 알려 준 칸 고정, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stallmap.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stallmapany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stallMap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#stallmap button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.stallMap, bad = [];
    // 3x3 천막 둘(1, 1): 모서리 두 곳
    const P = { n: 3, fleet: [1, 1], rows: [1, 0, 1], cols: [1, 0, 1], given: { 0: 1 } };
    const r = T.solve(P); if (r.n !== 1 || r.sol.join() !== "1,0,0,0,0,0,0,0,1") bad.push("solve");
    if (!T.verdict(P, r.sol).ok || T.verdict(P, [1, 0, 0, 0, 1, 0, 0, 0, 0]).ok) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.solve(p).n !== 1 || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sm = []; KRPG.on("stallMap", e => __sm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stallMap.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stallmap button[data-mate="${a.id}"]`);
  await click('#stallmap button[data-go="start"]');
  const P = await page.evaluate(() => KRPG.stallMap.cur().ps[0]);
  const fr = [...Array(P.n * P.n).keys()].filter(x => !(x in P.given)), gv = +Object.keys(P.given)[0];
  await cell(fr[0]); await cell(fr[1]); await cell(fr[1]); await cell(gv);
  const t1 = await page.evaluate(([a, b, g]) => { const c = KRPG.stallMap.cur(); return [c.g[a], c.g[b], c.g[g]]; }, [fr[0], fr[1], gv]);
  await click('#stallmap button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.stallMap.cur().miss, say: document.querySelector("#stallmap .say")?.textContent }));
  if (t1.join() !== `1,2,${P.given[gv]}` || c1.miss !== 1 || !/안 맞아요|맞닿아|크기가/.test(c1.say || "")) throw Error("tap " + JSON.stringify([t1, c1]));
  await click('#stallmap button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#stallmap button[data-go="hint"]'), say: document.querySelector("#stallmap .say")?.textContent, hinted: KRPG.stallMap.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/0인 줄부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/stallmap.png` });
  await click('#stallmap button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const Q = await page.evaluate(() => { const c = KRPG.stallMap.cur(); return c.ps[c.i]; });
    for (let x = 0; x < Q.sol.length; x++) if (Q.sol[x] && !(x in Q.given)) await cell(x);
    if (g === 1) await page.screenshot({ path: `${out}/stallmap2.png` });
    await click('#stallmap button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sm.slice(), cur: KRPG.stallMap.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stallmap .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
