// 바둑알 뛰어넘기(페그 솔리테어): moves, solve, greedy 실패, 알 누르고 빈칸 눌러 뛰기, 되돌리기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pegjump.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pegjumpany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pegJump && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#pegjump button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.pegJump, bad = [];
    // 3x3 가운데 줄 0,1 알: 0이 1을 넘어 2로
    const b = [1, 1, 0, 0, 0, 0, 0, 0, 0];
    if (JSON.stringify(T.moves(3, b)) !== "[[0,1,2]]") bad.push("moves");
    if (JSON.stringify(T.solve(3, b)) !== "[[0,1,2]]") bad.push("solve");
    if (T.greedy(3, b) !== 1) bad.push("greedy");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.greedy(p.n, p.b) === 1 || !T.solve(p.n, p.b)) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pj = []; KRPG.on("pegJump", e => __pj.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pegJump.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#pegjump button[data-mate="${a.id}"]`);
  await click('#pegjump button[data-go="start"]');
  const m0 = await page.evaluate(() => { const c = KRPG.pegJump.cur(), P = c.ps[c.i]; return KRPG.pegJump.moves(P.n, c.hist[c.hist.length - 1])[0]; });
  await cell(m0[0]); await cell(m0[2]);
  const j = await page.evaluate(() => KRPG.pegJump.cur().hist.length);
  await click('#pegjump button[data-go="undo"]');
  const u = await page.evaluate(() => KRPG.pegJump.cur().hist.length);
  await click('#pegjump button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.pegJump.cur().miss, say: document.querySelector("#pegjump .say")?.textContent }));
  if (j !== 2 || u !== 1 || c1.miss !== 1 || !/아직 알이/.test(c1.say || "")) throw Error("tap " + JSON.stringify([j, u, c1]));
  await click('#pegjump button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#pegjump button[data-go="hint"]'), say: document.querySelector("#pegjump .say")?.textContent, hinted: KRPG.pegJump.cur().hinted, hl: KRPG.pegJump.cur().hist.length }));
  if (h.hb || h.hinted !== 0 || h.hl !== 2 || !/구석에 혼자 남는/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/pegjump.png` });
  await click('#pegjump button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.pegJump.cur(), P = c.ps[c.i]; return KRPG.pegJump.solve(P.n, c.hist[c.hist.length - 1]); });
    for (const [f, , t] of sol) { await cell(f); await cell(t); }
    if (g === 1) await page.screenshot({ path: `${out}/pegjump2.png` });
    await click('#pegjump button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __pj.slice(), cur: KRPG.pegJump.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#pegjump .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
