// RNA 접힘: best(구간 DP, 고정 짝), verdict(엇갈림, 짝 안 됨), greedy 손해, 염기 눌러 짝과 풀기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rnafold.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&rnafoldany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rnaFold && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = k => page.evaluate(k => { const g = document.querySelector(`#rnafold g[data-base="${k}"]`); if (!g) throw Error("no base " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const T = KRPG.rnaFold, bad = [];
    // GAAAAC: 0-5 한 쌍. GAAC: 너무 가까워 0
    if (T.best("GAAAAC").k !== 1 || T.best("GAAC").k !== 0) bad.push("best");
    if (T.verdict("GGAAAACCAAAA", [[0, 6], [1, 7]]).cross == null) bad.push("cross");
    if (T.verdict("GAAAAA", [[0, 5]]).bad == null) bad.push("badpair");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p.s).k !== p.best || T.greedy(p.s) >= p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rn = []; KRPG.on("rnaFold", e => __rn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rnaFold.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#rnafold button[data-mate="${a.id}"]`);
  await click('#rnafold button[data-go="start"]');
  const pr = await page.evaluate(() => { const c = KRPG.rnaFold.cur(); return KRPG.rnaFold.best(c.ps[0].s).pairs[0]; });
  await tap(pr[0]); await tap(pr[1]);
  const n1 = await page.evaluate(() => KRPG.rnaFold.cur().pairs.length);
  await tap(pr[0]);
  const n0 = await page.evaluate(() => KRPG.rnaFold.cur().pairs.length);
  await click('#rnafold button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.rnaFold.cur().miss, say: document.querySelector("#rnafold .say")?.textContent }));
  if (n1 !== 1 || n0 !== 0 || c1.miss !== 1 || !/까지 지을 수/.test(c1.say || "")) throw Error("tap " + JSON.stringify([n1, n0, c1]));
  await click('#rnafold button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#rnafold button[data-go="hint"]'), say: document.querySelector("#rnafold .say")?.textContent, hinted: KRPG.rnaFold.cur().hinted, n: KRPG.rnaFold.cur().pairs.length }));
  if (h.hb || h.hinted !== 0 || h.n !== 1 || !/바깥 큰 짝/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/rnafold.png` });
  await click('#rnafold button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const prs = await page.evaluate(() => { const c = KRPG.rnaFold.cur(); return KRPG.rnaFold.best(c.ps[c.i].s, c.pairs).pairs.filter(([a, b]) => !c.pairs.some(([x, y]) => x === a && y === b)); });
    for (const [a, b] of prs) { await tap(a); await tap(b); }
    if (g === 1) await page.screenshot({ path: `${out}/rnafold2.png` });
    await click('#rnafold button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __rn.slice(), cur: KRPG.rnaFold.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#rnafold .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
