// 중앙시장 셔터 점 그림(필어픽스): win, valid, solve, make, 칸 누르기(칠함, 안 칠함, 지움), 빈 판, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.shutterdots.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&shutterdotsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shutterDots && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#shutterdots g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.shutterDots, bad = [], N = -1;
    if (F.win(3, 4).length !== 9 || F.win(3, 0).join() !== "0,1,3,4") bad.push("win");
    // 2x2: 4면 다 칠함, 0이면 하나도 안 칠함, 1이면 넷 중 아무거나
    if (!F.valid(2, [4, N, N, N], [1, 1, 1, 1]) || F.valid(2, [4, N, N, N], [1, 1, 1, 0])) bad.push("valid");
    if (F.solve(2, [4, N, N, N]).cnt !== 1 || F.solve(2, [0, N, N, N]).first.join() !== "0,0,0,0" || F.solve(2, [1, N, N, N], 9).cnt !== 4) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.solve(7, m[1].clue).cnt !== 1 || !F.valid(7, m[1].clue, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("shutterDots", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shutterDots.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#shutterdots button[data-mate="${a.id}"]`);
  await click('#shutterdots button[data-go="start"]');
  await click('#shutterdots button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.shutterDots.cur().miss, say: document.querySelector("#shutterdots .say")?.textContent }));
  if (r0.miss || !/하나도 안 칠했어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const c = KRPG.shutterDots.cur(), P = c.ps[0]; return { f: 0, w: P.sol.findIndex(s => !s) }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(t.f); seq.push(await page.evaluate(p => KRPG.shutterDots.cur().g[p], t.f)); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  await sq(t.w);
  await click('#shutterdots button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.shutterDots.cur().miss, say: document.querySelector("#shutterdots .say")?.textContent }));
  if (r0.miss !== 1 || !/점 수가 안 맞는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#shutterdots button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.shutterDots.cur(); return { hb: !!document.querySelector('#shutterdots button[data-go="hint"]'), say: document.querySelector("#shutterdots .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/내가 칠했어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/shutterdots.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.shutterDots.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !!P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/shutterdots2.png` });
    await click('#shutterdots button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.shutterDots.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#shutterdots .say")?.textContent, st: KRPG.shutterDots.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
