// 소망관 케이블 정리(평면 그래프 풀기): crossings, make, 고르기/옮기기, 엇갈림 점검, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.untangle.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&untangleany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.untangle && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const hole = q => page.evaluate(q => { const gs = document.querySelectorAll(`#untangle g[data-hole="${q}"]`); const g = gs[gs.length - 1]; if (!g) throw Error("no hole " + q); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, q);
  const v = await page.evaluate(() => {
    const U = KRPG.untangle, bad = [];
    // 0-(0,0) 1-(2,2) 2-(2,0) 3-(0,2): 0-1, 2-3 엇갈림
    if (U.crossings([0, 14, 2, 12], [[0, 1], [2, 3]]).size !== 2 || U.crossings([0, 2, 12, 14], [[0, 1], [2, 3]]).size) bad.push("cross");
    if (U.crossings([0, 2, 1], [[0, 1]]).size !== 1) bad.push("through");
    const m = U.make("x1"); if (!m || m[0].n !== 7 || m[1].n !== 9 || U.crossings(m[1].home, m[1].E).size || U.crossings(m[1].pos, m[1].E).size < 6) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ut = []; KRPG.on("untangle", e => __ut.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.untangle.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#untangle button[data-mate="${a.id}"]`);
  await click('#untangle button[data-go="start"]');
  await click('#untangle button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.untangle.cur().miss, say: document.querySelector("#untangle .say")?.textContent }));
  if (c1.miss !== 1 || !/엇갈린 케이블이/.test(c1.say || "")) throw Error("cross " + JSON.stringify(c1));
  // 고르고 옮기기
  const st = await page.evaluate(() => { const c = KRPG.untangle.cur(); const free = [...Array(36).keys()].find(q => !c.pos.includes(q)); return { p0: c.pos[0], free }; });
  await hole(st.p0); await hole(st.free);
  const p0 = await page.evaluate(() => KRPG.untangle.cur().pos[0]);
  if (p0 !== st.free) throw Error("move " + p0);
  await page.screenshot({ path: `${out}/untangle.png` });
  await click('#untangle button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.untangle.cur(); return { hb: !!document.querySelector('#untangle button[data-go="hint"]'), say: document.querySelector("#untangle .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/가운데 두고/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    const n = await page.evaluate(() => { const c = KRPG.untangle.cur(); return c.ps[c.i].n; });
    for (let k = 0; k < n; k++) {
      const z = await page.evaluate(k => { const c = KRPG.untangle.cur(), P = c.ps[c.i]; if (c.pos[k] === P.home[k]) return null; const o = c.pos.indexOf(P.home[k]); const free = [...Array(36).keys()].find(q => !c.pos.includes(q) && !P.home.includes(q)); return { from: c.pos[k], to: P.home[k], o: o >= 0 ? c.pos[o] : -1, free }; }, k);
      if (!z) continue;
      if (z.o >= 0) { await hole(z.o); await hole(z.free); }
      await hole(z.from); await hole(z.to);
    }
    if (g === 1) await page.screenshot({ path: `${out}/untangle2.png` });
    await click('#untangle button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ut.slice(), cur: KRPG.untangle.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#untangle .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
