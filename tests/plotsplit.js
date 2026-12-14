// 주민 텃밭 나누기(시카쿠): count 답 하나, verdict, 두 칸으로 밭 긋기, 팻말 둘 거절, 빈칸 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.plotsplit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&plotsplitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.plotSplit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#plotsplit button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.plotSplit, bad = [];
    if (T.count({ n: 2, clues: [{ i: 0, v: 2 }, { i: 3, v: 2 }] }).n !== 2 || T.count({ n: 2, clues: [{ i: 0, v: 2 }, { i: 2, v: 2 }] }).n !== 1) bad.push("count");
    const P = { n: 2, clues: [{ i: 0, v: 2 }, { i: 2, v: 2 }] };
    if (!T.verdict(P, [[0, 0, 0, 1], [1, 0, 1, 1]]).ok || T.verdict(P, [[0, 0, 0, 1], null]).empty !== 2 || T.verdict(P, [[0, 0, 1, 1], null]).area !== 0) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.count(p).n !== 1 || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ps = []; KRPG.on("plotSplit", e => __ps.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.plotSplit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#plotsplit button[data-mate="${a.id}"]`);
  await click('#plotsplit button[data-go="start"]');
  await cell(0); await cell(24);
  const c0 = await page.evaluate(() => ({ say: document.querySelector("#plotsplit .say")?.textContent, n: KRPG.plotSplit.cur().rects.filter(Boolean).length }));
  if (c0.n !== 0 || !/팻말이 하나만/.test(c0.say || "")) throw Error("many " + JSON.stringify(c0));
  await click('#plotsplit button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.plotSplit.cur().miss, say: document.querySelector("#plotsplit .say")?.textContent }));
  if (c1.miss !== 1 || !/주인 없는 칸이 25개/.test(c1.say || "")) throw Error("empty " + JSON.stringify(c1));
  await click('#plotsplit button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.plotSplit.cur(); return { hb: !!document.querySelector('#plotsplit button[data-go="hint"]'), say: document.querySelector("#plotsplit .say")?.textContent, hinted: c.hinted, n: c.rects.filter(Boolean).length }; });
  if (h.hb || h.hinted !== 0 || h.n !== 1 || !/모서리 칸부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/plotsplit.png` });
  await click('#plotsplit button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const P = await page.evaluate(() => { const c = KRPG.plotSplit.cur(); return { n: c.ps[c.i].n, sol: c.ps[c.i].sol }; });
    for (const r of P.sol) { await cell(r[0] * P.n + r[1]); await cell(r[2] * P.n + r[3]); }
    if (g === 1) await page.screenshot({ path: `${out}/plotsplit2.png` });
    await click('#plotsplit button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ps.slice(), cur: KRPG.plotSplit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#plotsplit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
