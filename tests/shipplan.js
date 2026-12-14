// 물류 실습(수송 문제, 최소 비용 흐름): cost, best, 북서쪽과 싼 칸부터 손해, 칸 눌러 더하기와 빼기 모드, 꽉 참 거절, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.shipplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&shipplanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shipPlan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = k => click(`#shipplan button[data-cell="${k}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.shipPlan, bad = [];
    // 창고 둘(1, 1), 매장 둘(1, 1): 비용 [[1,2],[3,9]] 가장 싸면 0→1(2) + 1→0(3) = 5
    const P = { sup: [1, 1], dem: [1, 1], c: [[1, 2], [3, 9]] };
    if (T.best(P).k !== 5 || T.cheapest(P) !== 10 || T.northwest(P) !== 10) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.northwest(p) <= p.best || T.cheapest(p) <= p.best || T.cost(p, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sp = []; KRPG.on("shipPlan", e => __sp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shipPlan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#shipplan button[data-mate="${a.id}"]`);
  await click('#shipplan button[data-go="start"]');
  const P = await page.evaluate(() => KRPG.shipPlan.cur().ps[0]);
  const lim = Math.min(P.sup[0], P.dem[0]);
  for (let k = 0; k <= lim; k++) await cell(0);
  const f = await page.evaluate(() => ({ x: KRPG.shipPlan.cur().x[0][0], say: document.querySelector("#shipplan .say")?.textContent }));
  await click('#shipplan button[data-go="mode"]'); await cell(0); await click('#shipplan button[data-go="mode"]');
  const m1 = await page.evaluate(() => KRPG.shipPlan.cur().x[0][0]);
  await click('#shipplan button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.shipPlan.cur().miss, say: document.querySelector("#shipplan .say")?.textContent }));
  if (f.x !== lim || !/다 찼어요/.test(f.say || "") || m1 !== lim - 1 || c1.miss !== 1 || !/안 보냈어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([f, m1, c1, lim]));
  await click('#shipplan button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#shipplan button[data-go="hint"]'), say: document.querySelector("#shipplan .say")?.textContent, hinted: KRPG.shipPlan.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/비싼 길로 밀려나/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/shipplan.png` });
  for (let g = 0; g < 2; g++) {
    await click('#shipplan button[data-go="reset"]');
    const Q = await page.evaluate(() => { const c = KRPG.shipPlan.cur(); return c.ps[c.i]; });
    const n = Q.dem.length;
    for (let i = 0; i < Q.sup.length; i++) for (let j = 0; j < n; j++) for (let k = 0; k < Q.sol[i][j]; k++) await cell(i * n + j);
    if (g === 1) await page.screenshot({ path: `${out}/shipplan2.png` });
    await click('#shipplan button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sp.slice(), cur: KRPG.shipPlan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#shipplan .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
