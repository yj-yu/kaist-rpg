// 송촌 조각보(최소 색 지도 칠하기): adjOf, chroma, greedy, valid, make, 천 고르고 조각 칠하기, 다시 누르면 지움, 빈 판, 틀림, 친구 한 번(셋), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.patchquilt.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&patchquiltany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.patchQuilt && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#patchquilt g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.patchQuilt, bad = [];
    // 2x2를 네 조각: 0 1 / 2 3, 대각선끼리만 안 닿음
    const reg = [0, 1, 2, 3], A = F.adjOf(2, reg);
    if (JSON.stringify(A) !== "[[1,2],[0,3],[0,3],[1,2]]") bad.push("adj");
    if (F.chroma(A).c !== 2 || F.greedy(A) !== 2) bad.push("chroma");
    // 사이클 다섯은 세 색, 번호 순서 쉬운 길은 3
    const C5 = [[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]]; if (F.chroma(C5).c !== 3) bad.push("c5");
    const P = { n: 2, reg, k: 4, c: 2 }; if (!F.valid(P, [0, 1, 1, 0]) || F.valid(P, [0, 0, 1, 1]) || F.valid(P, [0, 1, 1, -1])) bad.push("valid");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[0].c !== 3 || m[1].n !== 7 || m[1].c !== 4 || F.greedy(F.adjOf(7, m[1].reg)) <= 4 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("patchQuilt", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.patchQuilt.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#patchquilt button[data-mate="${a.id}"]`);
  await click('#patchquilt button[data-go="start"]');
  await click('#patchquilt button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.patchQuilt.cur().miss, say: document.querySelector("#patchquilt .say")?.textContent }));
  if (r0.miss || !/천을 하나도 안 골랐어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const pk = v => click(`#patchquilt button[data-pick="${v}"]`);
  const seq = [];
  await pk(1); await sq(0); seq.push(await page.evaluate(() => { const c = KRPG.patchQuilt.cur(); return c.col[c.ps[0].reg[0]]; }));
  await sq(0); seq.push(await page.evaluate(() => { const c = KRPG.patchQuilt.cur(); return c.col[c.ps[0].reg[0]]; }));
  await pk(2); await sq(0); seq.push(await page.evaluate(() => { const c = KRPG.patchQuilt.cur(); return c.col[c.ps[0].reg[0]]; }));
  if (seq.join() !== "1,-1,2") throw Error("tap " + seq);
  if (await page.evaluate(() => KRPG.patchQuilt.pick(3)) !== null) throw Error("pick range");
  await click('#patchquilt button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.patchQuilt.cur().miss, say: document.querySelector("#patchquilt .say")?.textContent }));
  if (r0.miss !== 1 || !/같은 천이 맞닿아/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#patchquilt button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.patchQuilt.cur(); return { n: c.col.filter(v => v >= 0).length, hb: !!document.querySelector('#patchquilt button[data-go="hint"]'), say: document.querySelector("#patchquilt .say")?.textContent, hinted: c.hinted }; });
  if (h.n !== 4 || h.hb || h.hinted !== 0 || !/조각 셋은 내가 골랐어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/patchquilt.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.patchQuilt.cur(), P = c.ps[c.i]; const r = c.col.findIndex((v, r) => v !== P.sol[r]); return r < 0 ? null : { p: P.reg.indexOf(r), v: P.sol[r], pick: c.pick }; });
      if (!q) break;
      if (q.pick !== q.v) await pk(q.v);
      await sq(q.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/patchquilt2.png` });
    await click('#patchquilt button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.patchQuilt.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#patchquilt .say")?.textContent, st: KRPG.patchQuilt.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
