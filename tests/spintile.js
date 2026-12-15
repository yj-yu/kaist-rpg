// 디자인센터 대칭 타일(텐타이 쇼): mirror, core, valid, solve, make, 붓 고르기, 칠하기(맞은편 함께), 지우기, 판 밖 맞은편, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.spintile.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&spintileany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.spinTile && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const svg = (attr, v) => page.evaluate(([a, v]) => { const g = document.querySelector(`#spintile g[data-${a}="${v}"]`); if (!g) throw Error("no " + a + v); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, [attr, v]);
  const v = await page.evaluate(() => {
    const F = KRPG.spinTile, bad = [];
    // 2x2, 점 하나가 한가운데(두 배 좌표 2,2): 네 칸 다
    if (F.core(2, [2, 2]).length !== 4 || F.mirror(2, [2, 2], 0) !== 3 || F.mirror(2, [1, 1], 1) !== -1) bad.push("geo");
    if (!F.valid(2, [[2, 1], [2, 3]], [0, 0, 1, 1]) || F.valid(2, [[2, 1], [2, 3]], [0, 1, 1, 0])) bad.push("valid");
    if (F.solve(2, [[2, 1], [2, 3]]).cnt !== 1 || F.solve(3, [[1, 1], [5, 5]]).cnt !== 0) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].cs).cnt !== 1 || !F.valid(6, m[1].cs, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("spinTile", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.spinTile.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#spintile button[data-mate="${a.id}"]`);
  await click('#spintile button[data-go="start"]');
  // 판 안 맞은편이 있는 칠할 칸과 그 점 하나 찾기
  const t = await page.evaluate(() => { const c = KRPG.spinTile.cur(), P = c.ps[0], n = P.n; for (let p = 0; p < n * n; p++) { if (c.g[p] >= 0) continue; const k = P.sol[p], m = KRPG.spinTile.mirror(n, P.cs[k], p); if (m !== p && c.g[m] < 0) return { p, k, m }; } return null; });
  await svg("dot", t.k); await svg("cell", t.p);
  let s = await page.evaluate(t => { const c = KRPG.spinTile.cur(); return [c.brush, c.g[t.p], c.g[t.m]]; }, t);
  if (s.join() !== [t.k, t.k, t.k].join()) throw Error("paint " + s);
  await svg("cell", t.p);
  s = await page.evaluate(t => { const c = KRPG.spinTile.cur(); return [c.g[t.p], c.g[t.m]]; }, t);
  if (s.join() !== "-1,-1") throw Error("erase " + s);
  await click('#spintile button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.spinTile.cur().miss, say: document.querySelector("#spintile .say")?.textContent }));
  if (r0.miss || !/안 칠한 칸/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  await page.evaluate(() => { const c = KRPG.spinTile.cur(); c.g = c.g.map(x => x < 0 ? 0 : x); KRPG.spinTile.open(); });
  await click('#spintile button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.spinTile.cur().miss, say: document.querySelector("#spintile .say")?.textContent }));
  if (r0.miss !== 1 || !/어긋나거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await page.evaluate(() => { KRPG.spinTile.reset(); KRPG.spinTile.open(); });
  await click('#spintile button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.spinTile.cur(); return { hb: !!document.querySelector('#spintile button[data-go="hint"]'), say: document.querySelector("#spintile .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/조각 하나는 내가 칠했어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/spintile.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 80; guard++) {
      const st = await page.evaluate(() => { const c = KRPG.spinTile.cur(), P = c.ps[c.i]; const p = c.g.findIndex((v, q) => v !== P.sol[q]); return p < 0 ? null : { p, k: P.sol[p], brush: c.brush }; });
      if (!st) break;
      if (st.brush !== st.k) await svg("dot", st.k);
      await svg("cell", st.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/spintile2.png` });
    await click('#spintile button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.spinTile.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#spintile .say")?.textContent, st: KRPG.spinTile.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
