// 마을버스 충전: plan/opt(동적 계획), 욕심 셋 다 손해, 칸 더하고 빼기, 모자라면 못 감, 무르기, 처음부터, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.buscharge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&buschargeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busCharge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.busCharge, bad = [];
    // 싼 곳(2) 다음 비싼 곳(9): 싼 곳에서 둘 다 갈 만큼(4칸) 사면 8
    const P = { C: 8, s0: 0, pos: [0, 2, 4], price: [2, 9] };
    if (T.opt(P) !== 8 || T.plan(P).buy !== 4) bad.push("tiny " + JSON.stringify(T.plan(P)));
    const m = T.make("x1"); if (!m || m.some(p => T.opt(p) !== p.best)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bc = []; KRPG.on("busCharge", e => __bc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.busCharge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#buscharge button[data-mate="${a.id}"]`);
  await click('#buscharge button[data-go="start"]');
  // 모자라게 출발하면 막힘
  const g0 = await page.evaluate(() => { const c = KRPG.busCharge.cur(), P = c.ps[0]; return { gap: P.pos[1] - P.pos[0], f: c.f }; });
  if (g0.f < g0.gap) { await click('#buscharge button[data-go="go"]'); const s = await page.evaluate(() => ({ st: KRPG.busCharge.cur().st, say: document.querySelector("#buscharge .say")?.textContent })); if (s.st !== 0 || !/모자라요/.test(s.say || "")) throw Error("short " + JSON.stringify(s)); }
  await click('#buscharge button[data-go="plus"]'); await click('#buscharge button[data-go="plus"]'); await click('#buscharge button[data-go="minus"]');
  const ad = await page.evaluate(() => KRPG.busCharge.cur().add);
  if (ad !== 1) throw Error("add " + ad);
  for (let k = 0; k < 8; k++) await click('#buscharge button[data-go="plus"]');
  await click('#buscharge button[data-go="go"]');
  const s1 = await page.evaluate(() => { const c = KRPG.busCharge.cur(); return { st: c.st, cost: c.cost }; });
  await click('#buscharge button[data-go="undo"]');
  const s2 = await page.evaluate(() => { const c = KRPG.busCharge.cur(); return { st: c.st, cost: c.cost }; });
  if (s1.st !== 1 || s1.cost <= 0 || s2.st !== 0 || s2.cost !== 0) throw Error("go/undo " + JSON.stringify([s1, s2]));
  await click('#buscharge button[data-go="reset"]');
  await click('#buscharge button[data-go="hint"]');
  const h = await page.evaluate(() => ({ st: KRPG.busCharge.cur().st, hb: !!document.querySelector('#buscharge button[data-go="hint"]'), say: document.querySelector("#buscharge .say")?.textContent }));
  if (h.st !== 1 || h.hb || !/싼 데서는/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/buscharge.png` });
  for (let g = 0; g < 30; g++) {
    const b = await page.evaluate(() => { const T = KRPG.busCharge, c = T.cur(); if (!c) return null; return T.plan(c.ps[c.i], c.st, c.f).buy - c.add; });
    if (b == null) break;
    for (let k = 0; k < Math.abs(b); k++) await click(`#buscharge button[data-go="${b > 0 ? "plus" : "minus"}"]`);
    await click('#buscharge button[data-go="go"]');
  }
  const r = await page.evaluate(id => ({ ev: __bc.slice(), cur: KRPG.busCharge.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#buscharge .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
