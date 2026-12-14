// 시설팀 새벽 청소: best(다 지나고 차고로, 다익스트라), greedy(가까운 길부터, 손해), 무르기, 처음부터, 친구 한 번, 가장 짧으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sweeproute.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sweeprouteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sweepRoute && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const tap = n => page.evaluate(i => { const g = document.querySelector(`#sweeproute g[data-node="${i}"]`); if (!g) throw Error("no node " + i); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, n);
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.sweepRoute, bad = [];
    // 세모(0-1-2) + 꼬리(2-3): 꼬리는 두 번 지나야 함
    const G = { pts: [[0, 0], [1, 0], [2, 0], [3, 0]], edges: [[0, 1, 10], [1, 2, 10], [0, 2, 10], [2, 3, 50]] };
    const b = B.best(G); if (!b || b.d !== 130 || b.path[b.path.length - 1] !== 0) bad.push("best " + JSON.stringify(b));
    const m = B.make("x1"); if (!m || B.greedy(m) <= m.best) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sw = []; KRPG.on("sweepRoute", e => __sw.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sweepRoute.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#sweeproute button[data-mate="${a.id}"]`);
  await click('#sweeproute button[data-go="start"]');
  const n0 = await page.evaluate(() => { const c = KRPG.sweepRoute.cur(); const e = c.G.edges.find(([p, q]) => p === 0 || q === 0); return e[0] === 0 ? e[1] : e[0]; });
  await tap(n0);
  const s1 = await page.evaluate(() => ({ at: KRPG.sweepRoute.cur().at, d: KRPG.sweepRoute.cur().dist }));
  await click('#sweeproute button[data-go="undo"]');
  const s2 = await page.evaluate(() => ({ at: KRPG.sweepRoute.cur().at, d: KRPG.sweepRoute.cur().dist }));
  if (s1.at !== n0 || !s1.d || s2.at !== 0 || s2.d !== 0) throw Error("undo " + JSON.stringify([s1, s2]));
  await tap(n0);
  await click('#sweeproute button[data-go="reset"]');
  if (await page.evaluate(() => KRPG.sweepRoute.cur().done) !== 0) throw Error("reset");
  await click('#sweeproute button[data-go="hint"]');
  const h = await page.evaluate(() => ({ d: KRPG.sweepRoute.cur().dist, hb: !!document.querySelector('#sweeproute button[data-go="hint"]'), say: document.querySelector("#sweeproute .say")?.textContent }));
  if (!h.d || h.hb || !/짧은 데서/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/sweeproute.png` });
  const p = await page.evaluate(() => { const c = KRPG.sweepRoute.cur(); return KRPG.sweepRoute.best(c.G, c.at, c.done).path; });
  for (const x of p) await tap(x);
  const r = await page.evaluate(id => ({ ev: __sw.slice(), cur: KRPG.sweepRoute.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#sweeproute .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.dist !== e.best || e.pay !== 19000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
