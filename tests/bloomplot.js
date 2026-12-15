// 송촌 꽃밭(필오미노): valid, solve(답 하나), make(팻말 꼭 필요), 칸 바꾸기, 팻말 못 바꿈, 빈칸, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bloomplot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bloomplotany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bloomPlot && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.bloomPlot, bad = [];
    if (!B.valid(2, [3, 3, 3, 1]) || B.valid(2, [1, 2, 1, 2]) || B.valid(2, [2, 2, 1, 3])) bad.push("valid");
    if (B.solve(2, [3, 0, 0, 1]).cnt !== 1) bad.push("solve");
    const m = B.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || B.solve(6, m[1].clue).cnt !== 1 || !B.valid(6, m[1].sol)) bad.push("make");
    else { const c = m[0].clue, k = c.findIndex(Boolean), c2 = c.slice(); c2[k] = 0; if (B.solve(5, c2).cnt < 2) bad.push("need"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bp = []; KRPG.on("bloomPlot", e => __bp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bloomPlot.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bloomplot button[data-mate="${a.id}"]`);
  await click('#bloomplot button[data-go="start"]');
  const fr = await page.evaluate(() => { const c = KRPG.bloomPlot.cur(); return { e: c.g.findIndex(x => !x), f: c.g.findIndex(x => x) }; });
  await click(`#bloomplot button[data-sq="${fr.e}"]`); await click(`#bloomplot button[data-sq="${fr.e}"]`);
  let g = await page.evaluate(fr => { const c = KRPG.bloomPlot.cur(); return [c.g[fr.e], KRPG.bloomPlot.cycle(fr.f), c.g[fr.f] === c.ps[0].clue[fr.f]]; }, fr);
  if (g[0] !== 2 || g[1] !== null || !g[2]) throw Error("cycle " + g);
  await click('#bloomplot button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.bloomPlot.cur().miss, say: document.querySelector("#bloomplot .say")?.textContent }));
  if (s.miss || !/빈칸/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.bloomPlot.cur(); c.g = c.g.map(x => x || 1); KRPG.bloomPlot.open(); });
  await page.screenshot({ path: `${out}/bloomplot.png` });
  await click('#bloomplot button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.bloomPlot.cur().miss, say: document.querySelector("#bloomplot .say")?.textContent }));
  if (s.miss !== 1 || !/안 맞는 데가/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await click('#bloomplot button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.bloomPlot.cur(), P = c.ps[0]; return { hb: !!document.querySelector('#bloomplot button[data-go="hint"]'), say: document.querySelector("#bloomplot .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/무리 하나는 내가 심었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.bloomPlot.cur(), P = c.ps[c.i]; return { sol: P.sol, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { let x = st.g[p]; let guard = 0; while (x !== st.sol[p] && guard++ < 7) { await click(`#bloomplot button[data-sq="${p}"]`); x = x >= 5 ? 0 : x + 1; } }
    if (k === 1) await page.screenshot({ path: `${out}/bloomplot2.png` });
    await click('#bloomplot button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __bp.slice(), cur: KRPG.bloomPlot.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bloomplot .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
