// 유전체 조각 잇기(최단 공통 상위 문자열): ov, join, best, greedy 손해, 조각 붙이기, 되돌리기, 덜 붙임 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.readmerge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&readmergeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.readMerge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.readMerge, bad = [];
    if (T.ov("ACGT", "GTCA") !== 2 || T.ov("AAAA", "AAAA") !== 3 || T.join(["ACGT", "GTCA"], [0, 1]) !== "ACGTCA") bad.push("ov");
    if (T.best(["ACGT", "GTCA", "CATT"]).k !== 8) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { const j = T.join(p.r, p.sol); if (T.best(p.r).k !== p.best || j.length !== p.best || T.greedy(p.r) - p.best < 2 || p.r.some(x => !j.includes(x))) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rm = []; KRPG.on("readMerge", e => __rm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.readMerge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#readmerge button[data-mate="${a.id}"]`);
  await click('#readmerge button[data-go="start"]');
  await click('#readmerge button[data-read="2"]'); await click('#readmerge button[data-read="0"]'); await click('#readmerge button[data-go="undo"]');
  await click('#readmerge button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ ord: KRPG.readMerge.cur().ord.join(), miss: KRPG.readMerge.cur().miss, say: document.querySelector("#readmerge .say")?.textContent, line: document.querySelector('#readmerge [data-line]')?.textContent }));
  if (c1.ord !== "2" || c1.miss !== 1 || !/안 붙인 조각이 4개/.test(c1.say || "") || !c1.line || c1.line.length < 4) throw Error("left " + JSON.stringify(c1));
  await click('#readmerge button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.readMerge.cur(); return { hb: !!document.querySelector('#readmerge button[data-go="hint"]'), say: document.querySelector("#readmerge .say")?.textContent, hinted: c.hinted, n: c.ord.length }; });
  if (h.hb || h.hinted !== 0 || h.n < 1 || !/제일 많이 겹치는 둘/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/readmerge.png` });
  await click('#readmerge button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.readMerge.cur(); return c.ps[c.i].sol; });
    for (const k of sol) await click(`#readmerge button[data-read="${k}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/readmerge2.png` });
    await click('#readmerge button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __rm.slice(), cur: KRPG.readMerge.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#readmerge .say")?.textContent, st: KRPG.readMerge.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
