// 어린이 블록 도시(스카이스크래퍼): seen, count 답 하나, verdict, 칸 눌러 높이 바꾸기, 겹침 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.blocktown.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&blocktownany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.blockTown && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#blocktown button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.blockTown, bad = [];
    if (T.seen([1, 3, 2, 4]) !== 3 || T.seen([4, 1, 2, 3]) !== 1) bad.push("seen");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.count(p.n, p.cl).n !== 1 || !T.verdict(p.n, p.cl, p.sol).ok || T.count(p.n, Array(4 * p.n).fill(0)).n < 2) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bt = []; KRPG.on("blockTown", e => __bt.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.blockTown.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#blocktown button[data-mate="${a.id}"]`);
  await click('#blocktown button[data-go="start"]');
  // 첫 줄 두 칸에 같은 높이 1
  await cell(0); await cell(1);
  await click('#blocktown button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ g: KRPG.blockTown.cur().g.slice(0, 2).join(), miss: KRPG.blockTown.cur().miss, say: document.querySelector("#blocktown .say")?.textContent }));
  if (c1.g !== "1,1" || c1.miss !== 1 || !/같은 높이가 둘/.test(c1.say || "")) throw Error("dup " + JSON.stringify(c1));
  await click('#blocktown button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.blockTown.cur(), P = c.ps[0]; return { hb: !!document.querySelector('#blocktown button[data-go="hint"]'), say: document.querySelector("#blocktown .say")?.textContent, hinted: c.hinted, fixed: c.g[0] === P.sol[0] || c.g[1] === P.sol[1] }; });
  if (h.hb || h.hinted !== 0 || !h.fixed || !/제일 높은 탑/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/blocktown.png` });
  await click('#blocktown button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.blockTown.cur(); return c.ps[c.i].sol; });
    for (let x = 0; x < sol.length; x++) for (let k = 0; k < sol[x]; k++) await cell(x);
    if (g === 1) await page.screenshot({ path: `${out}/blocktown2.png` });
    await click('#blocktown button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __bt.slice(), cur: KRPG.blockTown.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#blocktown .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
