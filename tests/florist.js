// 꽃집 알바: score/best 순수(국화 축하 감점, 예산), 손님 셋, 단골 이야기 한 장, 일당, 작은 꽃다발
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.florist.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&floristany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.florist && KRPG.bag?.ITEMS, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.florist, bad = [], party = { tags: ["thanks"], colors: null, budget: 30000, party: true };
    if (F.score(party, { m: "mum" }) >= F.score(party, { m: "carnation" })) bad.push("mum party");
    if (F.score({ ...party, budget: 5000 }, { m: "carnation" }) >= F.score(party, { m: "carnation" })) bad.push("budget");
    if (F.score(party, { m: "babysbreath" }) !== -99) bad.push("filler as main");
    const b = F.best(party); if (F.score(party, b.pick) !== b.score) bad.push("best");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  await page.evaluate(() => { window.__fl = []; KRPG.on("florist", e => __fl.push(e)); window.__w0 = KRPG.wallet?.state?.money ?? KRPG.wallet?.money?.() ?? null; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.florist.open(); });
  await click('#florist button[data-go="start"]');
  const arc = await page.evaluate(() => KRPG.florist.cur().q[1].arc);
  if (arc !== 0) throw Error("arc " + arc);
  for (let i = 0; i < 3; i++) {
    // 첫 손님은 일부러 첫 주인공 꽃만(별이 덜할 수 있음), 나머지는 best
    await page.evaluate(i => {
      const c = KRPG.florist.cur(), req = KRPG.florist.reqOf(c.q[c.i]), p = i === 0 ? { m: "mum" } : KRPG.florist.best(req).pick;
      for (const r of ["m", "s", "f"]) if (p[r]) document.querySelector(`#florist button[data-r="${r}"][data-f="${p[r]}"]`).click();
    }, i);
    if (i === 1) await page.screenshot({ path: `${out}/florist.png` });
    await click('#florist button[data-go="bind"]');
  }
  const r = await page.evaluate(() => ({ ev: __fl.slice(), cur: KRPG.florist.cur(), st: KRPG.florist.state, bag: KRPG.bag.state.inv.minibouquet, say: document.querySelector("#florist .say")?.textContent }));
  if (r.ev.length !== 1 || r.ev[0].stars < 6 || r.ev[0].arc !== 1 || r.cur || r.st.arc !== 1 || !r.bag) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, stars: r.ev[0].stars, say: r.say };
};
