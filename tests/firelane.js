// 보문산 산불 진입로(병목 최대 길): edge, neck, best, greedy 손해, 점 이어 길 만들기, 되돌리기, 덜 이음 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.firelane.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&firelaneany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fireLane && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const node = a => click(`#firelane button[data-node="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.fireLane, bad = [];
    // 2x2: 위 길 20, 오른쪽 세로 45 / 왼쪽 세로 40, 아래 길 35 → 최대 병목 35(아래로 돌기)
    const P = { n: 2, h: [20, 35], v: [40, 45] };
    if (T.edge(P, 0, 1) !== 20 || T.edge(P, 1, 3) !== 45 || T.neck(P, [0, 2, 3]) !== 35 || T.best(P).k !== 35 || T.greedy(P) !== 35) bad.push("small");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.best || T.greedy(p) >= p.best || T.neck(p, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fl = []; KRPG.on("fireLane", e => __fl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fireLane.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#firelane button[data-mate="${a.id}"]`);
  await click('#firelane button[data-go="start"]');
  const nb = await page.evaluate(() => { const P = KRPG.fireLane.cur().ps[0]; return [1, 4].find(b => KRPG.fireLane.edge(P, 0, b)); });
  await node(nb); await node(nb); await node(nb);
  await click('#firelane button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ path: KRPG.fireLane.cur().path.join(), miss: KRPG.fireLane.cur().miss, say: document.querySelector("#firelane .say")?.textContent }));
  if (c1.path !== "0," + nb || c1.miss !== 1 || !/아직 산불 지점/.test(c1.say || "")) throw Error("notyet " + JSON.stringify(c1));
  await click('#firelane button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.fireLane.cur(); return { hb: !!document.querySelector('#firelane button[data-go="hint"]'), say: document.querySelector("#firelane .say")?.textContent, hinted: c.hinted, n: c.path.length }; });
  if (h.hb || h.hinted !== 0 || h.n < 2 || !/좁은 길을 먼저 지워/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/firelane.png` });
  await click('#firelane button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.fireLane.cur(); return c.ps[c.i].sol; });
    for (const x of sol.slice(1)) await node(x);
    if (g === 1) await page.screenshot({ path: `${out}/firelane2.png` });
    await click('#firelane button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __fl.slice(), cur: KRPG.fireLane.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#firelane .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
