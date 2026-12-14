// 시편 낙하 시험(달걀 떨어뜨리기, 심술 시험기): cover, need, bisect 손해, 반씩 가르기 실패와 판 다시, 친구 한 번, 최적 낙하로 두 판, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.droptest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&droptestany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dropTest && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const step = x => click(`#droptest button[data-step="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.dropTest, bad = [];
    if (T.cover(2, 7) !== 28 || T.cover(3, 6) !== 41 || T.cover(1, 5) !== 5) bad.push("cover");
    if (T.need(2, 28) !== 7 || T.need(2, 29) !== 8 || T.need(1, 4) !== 4) bad.push("need");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (!(T.bisect(p.e, p.n) > p.r) || T.need(p.e, p.n) !== p.r) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dt = []; KRPG.on("dropTest", e => __dt.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dropTest.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#droptest button[data-mate="${a.id}"]`);
  await click('#droptest button[data-go="start"]');
  // 반씩 가르기: 시편이 다 깨지거나 예산을 넘겨 판 다시
  for (let k = 0; k < 20; k++) {
    const c = await page.evaluate(() => { const c = KRPG.dropTest.cur(); return { lo: c.lo, hi: c.hi, e: c.e, miss: c.miss }; });
    if (c.miss) break;
    await step(c.e > 1 ? (c.lo + c.hi) >> 1 : c.lo + 1);
  }
  const c1 = await page.evaluate(() => ({ miss: KRPG.dropTest.cur().miss, used: KRPG.dropTest.cur().used, i: KRPG.dropTest.cur().i, say: document.querySelector("#droptest .say")?.textContent }));
  if (c1.miss !== 1 || c1.used !== 0 || c1.i !== 0 || !/처음부터/.test(c1.say || "")) throw Error("bisect " + JSON.stringify(c1));
  await click('#droptest button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#droptest button[data-go="hint"]'), say: document.querySelector("#droptest .say")?.textContent, hinted: KRPG.dropTest.cur().hinted, used: KRPG.dropTest.cur().used }));
  if (h.hb || h.hinted !== 0 || h.used !== 1 || !/훑을 수 있을 만큼/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/droptest.png` });
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 12; k++) {
      const x = await page.evaluate(g => { const T = KRPG.dropTest, c = T.cur(); if (!c || c.i !== g) return null; const P = c.ps[c.i]; return Math.min(c.hi - 1, c.lo + T.cover(c.e - 1, P.r - c.used - 1) + 1); }, g);
      if (x == null) break;
      await step(x);
    }
    if (g === 0) await page.screenshot({ path: `${out}/droptest2.png` });
  }
  const r = await page.evaluate(id => ({ ev: __dt.slice(), cur: KRPG.dropTest.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#droptest .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
