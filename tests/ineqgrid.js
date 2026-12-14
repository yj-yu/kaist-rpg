// 과학관 부등호 퍼즐(후토시키): count 답 하나, verdict, 칸 눌러 숫자 바꾸기, 겹침 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ineqgrid.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ineqgridany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ineqGrid && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#ineqgrid button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.ineqGrid, bad = [];
    const P = { n: 2, rel: { "0,1": -1 }, given: { 0: 1 } };
    if (T.count(P).n !== 1 || T.count({ n: 2, rel: {}, given: {} }).n !== 2) bad.push("count");
    if (!T.verdict(P, [1, 2, 2, 1]).ok || !T.verdict(P, [1, 1, 2, 2]).dup || !T.verdict(P, [2, 1, 1, 2]).sign || T.verdict(P, [1, 0, 0, 0]).empty !== 3) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.count(p).n !== 1 || !T.verdict(p, p.sol).ok || T.count({ ...p, rel: {} }).n < 2) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ig = []; KRPG.on("ineqGrid", e => __ig.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ineqGrid.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#ineqgrid button[data-mate="${a.id}"]`);
  await click('#ineqgrid button[data-go="start"]');
  // 같은 줄 빈칸 둘에 1
  const two = await page.evaluate(() => { const c = KRPG.ineqGrid.cur(), P = c.ps[0]; for (let r = 0; r < P.n; r++) { const f = [...Array(P.n).keys()].map(k => r * P.n + k).filter(x => !(x in P.given)); if (f.length >= 2) return f.slice(0, 2); } });
  await cell(two[0]); await cell(two[1]);
  await click('#ineqgrid button[data-go="check"]');
  const c1 = await page.evaluate(t => ({ g: t.map(x => KRPG.ineqGrid.cur().g[x]).join(), miss: KRPG.ineqGrid.cur().miss, say: document.querySelector("#ineqgrid .say")?.textContent }), two);
  if (c1.g !== "1,1" || c1.miss !== 1 || !/같은 숫자가 둘/.test(c1.say || "")) throw Error("dup " + JSON.stringify(c1));
  await click('#ineqgrid button[data-go="hint"]');
  const h = await page.evaluate(t => { const c = KRPG.ineqGrid.cur(), P = c.ps[0]; return { hb: !!document.querySelector('#ineqgrid button[data-go="hint"]'), say: document.querySelector("#ineqgrid .say")?.textContent, hinted: c.hinted, fixed: t.every(x => c.g[x] === P.sol[x]) || t.some(x => c.g[x] !== 1) }; }, two);
  if (h.hb || h.hinted !== 0 || !h.fixed || !/줄줄이/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/ineqgrid.png` });
  await click('#ineqgrid button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const P = await page.evaluate(() => { const c = KRPG.ineqGrid.cur(); return { sol: c.ps[c.i].sol, given: c.ps[c.i].given }; });
    for (let x = 0; x < P.sol.length; x++) if (!(x in P.given)) for (let k = 0; k < P.sol[x]; k++) await cell(x);
    if (g === 1) await page.screenshot({ path: `${out}/ineqgrid2.png` });
    await click('#ineqgrid button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ig.slice(), cur: KRPG.ineqGrid.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#ineqgrid .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
