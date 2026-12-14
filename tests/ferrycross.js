// 나룻배 건너기: solve(BFS), 고전 3개 7번, make는 빈 배로만 돌아오면 못 푸는 판, 위험하면 막힘, 무르기, 처음부터, 친구 한 번, 두 무리 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ferrycross.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ferrycrossany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ferryCross && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.ferryCross, bad = [];
    const C = { items: [0, 1, 2], foes: [[0, 1], [1, 2]], cap: 1 };
    const p = F.solve(C, 0, 0); if (!p || p.length !== 7) bad.push("classic " + (p && p.length));
    const m = F.make("x1"); if (!m || m.length !== 2 || m.some(P => P.best < 7 || F.solve(P, 0, 0, true))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fc = []; KRPG.on("ferryCross", e => __fc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ferryCross.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#ferrycross button[data-mate="${a.id}"]`);
  await click('#ferrycross button[data-go="start"]');
  // 혼자 건너면 사이 나쁜 둘이 남는 판인지 확인하고 막히는지
  const un = await page.evaluate(() => { const c = KRPG.ferryCross.cur(), P = c.ps[0]; return KRPG.ferryCross.safe(P, 0, 1); });
  await click('#ferrycross button[data-go="row"]');
  const s1 = await page.evaluate(() => ({ t: KRPG.ferryCross.cur().trips, say: document.querySelector("#ferrycross .say")?.textContent }));
  if (!un && (s1.t !== 0 || !/안 돼요/.test(s1.say || ""))) throw Error("unsafe " + JSON.stringify(s1));
  if (un && s1.t !== 1) throw Error("safe row " + JSON.stringify(s1));
  if (un) await click('#ferrycross button[data-go="undo"]');
  // 안전한 첫 수로 한 번 건너고 무르기, 처음부터
  const f0 = await page.evaluate(() => { const c = KRPG.ferryCross.cur(); return KRPG.ferryCross.solve(c.ps[0], 0, 0)[0]; });
  for (let k = 0; k < 8; k++) if (f0 >> k & 1) await click(`#ferrycross button[data-item="${k}"]`);
  const boat = await page.evaluate(() => KRPG.ferryCross.cur().boat);
  await click('#ferrycross button[data-go="row"]');
  const u0 = await page.evaluate(() => { const c = KRPG.ferryCross.cur(); return [c.trips, c.me, c.far]; });
  await click('#ferrycross button[data-go="undo"]');
  const u1 = await page.evaluate(() => { const c = KRPG.ferryCross.cur(); return [c.trips, c.me, c.far]; });
  if (boat !== f0 || u0[0] !== 1 || u0[1] !== 1 || u1.join() !== "0,0,0") throw Error("undo " + JSON.stringify([boat, f0, u0, u1]));
  await click('#ferrycross button[data-go="row"]');
  await click('#ferrycross button[data-go="reset"]');
  const r0 = await page.evaluate(() => KRPG.ferryCross.cur().trips);
  if (r0 !== 0) throw Error("reset " + r0);
  await click('#ferrycross button[data-go="hint"]');
  const h = await page.evaluate(() => ({ t: KRPG.ferryCross.cur().trips, hb: !!document.querySelector('#ferrycross button[data-go="hint"]'), say: document.querySelector("#ferrycross .say")?.textContent }));
  if (h.t !== 1 || h.hb || !/다시 데려와야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/ferrycross.png` });
  for (let g = 0; g < 2; g++) {
    for (let guard = 0; guard < 40; guard++) {
      const s = await page.evaluate(gi => { const c = KRPG.ferryCross.cur(); if (!c || c.i !== gi) return null; const p = KRPG.ferryCross.solve(c.ps[c.i], c.far, c.me); return p[0]; }, g);
      if (s == null) break;
      for (let k = 0; k < 8; k++) if (s >> k & 1) await click(`#ferrycross button[data-item="${k}"]`);
      await click('#ferrycross button[data-go="row"]');
    }
  }
  const r = await page.evaluate(id => ({ ev: __fc.slice(), cur: KRPG.ferryCross.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#ferrycross .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  await page.screenshot({ path: `${out}/ferrycross-end.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
