// 도안 관저 어린이집 블록 정리함(6x6 스도쿠): box, valid, solve, naive, make, 색 고르기, 넣기, 빼기, 꽂힌 블록 잠김, 빈칸, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.blocktray.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&blocktrayany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.blockTray && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#blocktray g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.blockTray, bad = [];
    if (F.box(0) !== 0 || F.box(3) !== 1 || F.box(12) !== 2 || F.box(35) !== 5) bad.push("box");
    const m = F.make("x1");
    if (!m || m[0].giv.filter(x => x).length !== 16 || F.solve(m[1].giv).cnt !== 1 || !F.valid(m[1].sol) || F.naive(m[1].giv).every(x => x)) bad.push("make");
    else { const g = m[1].sol.slice(); [g[0], g[1]] = [g[1], g[0]]; if (F.valid(g)) bad.push("valid"); }
    if (F.solve(new Array(36).fill(0)).cnt !== 2) bad.push("solve");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("blockTray", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.blockTray.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#blocktray button[data-mate="${a.id}"]`);
  await click('#blocktray button[data-go="start"]');
  const t = await page.evaluate(() => { const c = KRPG.blockTray.cur(), P = c.ps[0]; return { f: P.giv.findIndex(x => !x), gv: P.giv.findIndex(x => x) }; });
  await click('#blocktray button[data-pick="4"]'); await sq(t.f);
  let s = await page.evaluate(p => { const c = KRPG.blockTray.cur(); return [c.brush, c.g[p]]; }, t.f);
  if (s.join() !== "4,4") throw Error("put " + s);
  await sq(t.f);
  if (await page.evaluate(p => KRPG.blockTray.cur().g[p], t.f) !== 0) throw Error("take out");
  if (await page.evaluate(p => KRPG.blockTray.put(p), t.gv) !== null) throw Error("given locked");
  await click('#blocktray button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.blockTray.cur().miss, say: document.querySelector("#blocktray .say")?.textContent }));
  if (r0.miss || !/빈칸이 있어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  await page.evaluate(() => { const c = KRPG.blockTray.cur(); c.g = c.g.map(x => x || 1); KRPG.blockTray.open(); });
  await click('#blocktray button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.blockTray.cur().miss, say: document.querySelector("#blocktray .say")?.textContent }));
  if (r0.miss !== 1 || !/같은 색이 둘/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await page.evaluate(() => { KRPG.blockTray.reset(); KRPG.blockTray.open(); });
  await click('#blocktray button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.blockTray.cur(); return { hb: !!document.querySelector('#blocktray button[data-go="hint"]'), say: document.querySelector("#blocktray .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/칸막이 하나는 내가 채웠어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/blocktray.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 80; guard++) {
      const st = await page.evaluate(() => { const c = KRPG.blockTray.cur(), P = c.ps[c.i], p = c.g.findIndex((v, q) => v !== P.sol[q]); return p < 0 ? null : { p, v: P.sol[p], b: c.brush }; });
      if (!st) break;
      if (st.b !== st.v) await click(`#blocktray button[data-pick="${st.v}"]`);
      await sq(st.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/blocktray2.png` });
    await click('#blocktray button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.blockTray.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#blocktray .say")?.textContent, st: KRPG.blockTray.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
