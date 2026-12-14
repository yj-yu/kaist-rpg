// 다이싱: best DP, greedy 손해, 조각 고르고 점선 자르기, 되돌리기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dicing.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dicingany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dicing && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const svgc = sel => page.evaluate(s => { const g = document.querySelector(s); if (!g) throw Error("no " + s); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.dicing, bad = [];
    if (T.best(2, 3) !== 3 || T.best(5, 6) !== 5 || T.greedy(5, 6) !== 6) bad.push("best");
    const m = T.make("x1"); m.forEach(p => { if (T.greedy(p.w, p.h) <= p.best) bad.push("make " + p.w + "x" + p.h); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dc = []; KRPG.on("dicing", e => __dc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dicing.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dicing button[data-mate="${a.id}"]`);
  await click('#dicing button[data-go="start"]');
  await svgc('#dicing g[data-cut="0:1"]');
  const n2 = await page.evaluate(() => { const c = KRPG.dicing.cur(); return c.hist[c.hist.length - 1].length; });
  await click('#dicing button[data-go="undo"]');
  const n1 = await page.evaluate(() => { const c = KRPG.dicing.cur(); return c.hist[c.hist.length - 1].length; });
  await click('#dicing button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.dicing.cur().miss, say: document.querySelector("#dicing .say")?.textContent }));
  if (n2 !== 2 || n1 !== 1 || c1.miss !== 1 || !/정사각형이 아닌/.test(c1.say || "")) throw Error("cut " + JSON.stringify([n2, n1, c1]));
  await click('#dicing button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.dicing.cur().hist.length, hb: !!document.querySelector('#dicing button[data-go="hint"]'), say: document.querySelector("#dicing .say")?.textContent }));
  if (h.n !== 2 || h.hb || !/자투리/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/dicing.png` });
  for (let g = 0; g < 2; g++) {
    for (let guard = 0; guard < 40; guard++) {
      const step = await page.evaluate(() => {
        const c = KRPG.dicing.cur(), ps = c.hist[c.hist.length - 1], B = KRPG.dicing.best, i = ps.findIndex(q => q.w !== q.h); if (i < 0) return null;
        const p = ps[i], b = B(p.w, p.h);
        for (let a = 1; a < p.w; a++) if (B(a, p.h) + B(p.w - a, p.h) === b) return { i, cut: "0:" + a };
        for (let a = 1; a < p.h; a++) if (B(p.w, a) + B(p.w, p.h - a) === b) return { i, cut: "1:" + a };
        return null;
      });
      if (!step) break;
      await svgc(`#dicing g[data-piece="${step.i}"]`); await svgc(`#dicing g[data-cut="${step.cut}"]`);
    }
    if (g === 1) await page.screenshot({ path: `${out}/dicing2.png` });
    await click('#dicing button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __dc.slice(), cur: KRPG.dicing.cur(), p: KRPG.bonds.score(id), st: KRPG.dicing.state, say: document.querySelector("#dicing .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || r.st.earned !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
