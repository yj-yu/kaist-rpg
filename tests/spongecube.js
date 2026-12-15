// 갈마 물감 놀이터 스펀지 주사위(굴리기 퍼즐): roll, step, best, make, 화살표와 이웃 칸 굴림, 판 밖 막힘, 처음 자리로, 친구 한 번(세 번), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.spongecube.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&spongecubeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.spongeCube && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#spongecube g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.spongeCube, bad = [];
    let f = 1; for (let i = 0; i < 4; i++) f = F.roll(f, 0);
    if (f !== 1 || F.roll(1, 0) !== 4 || F.roll(1, 1) !== 16 || F.roll(1, 2) !== 8 || F.roll(1, 3) !== 32 || F.roll(2, 0) !== 8) bad.push("roll");
    // 2x2: 0에서 시작, 1에 물감. 동쪽으로 한 번이면 밑면이 빨아들임
    const P = { n: 2, start: 0, spills: [1] };
    const t = F.step(P, { p: 0, f: 0, s: 1 }, 1); if (!t || t.p !== 1 || t.s !== 0 || !(t.f & 2) || F.step(P, { p: 0, f: 0, s: 1 }, 0) !== null) bad.push("step");
    const t2 = F.step(P, { p: 0, f: 16, s: 1 }, 1); if (t2.s !== 1) bad.push("wet-bottom");
    if (F.best(P).moves !== 1 || F.best({ n: 2, start: 0, spills: [1, 3] }).moves < 2) bad.push("best");
    const m = F.make("x1"); if (!m || m[0].n !== 4 || m[0].spills.length !== 4 || m[1].n !== 5 || m[1].spills.length !== 6 || F.best(m[1]).moves !== m[1].opt) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("spongeCube", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.spongeCube.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#spongecube button[data-mate="${a.id}"]`);
  await click('#spongecube button[data-go="start"]');
  // 판 밖으로는 안 굴러감, 갈 수 있는 쪽 하나로 굴리고 처음 자리로
  const m0 = await page.evaluate(() => { const c = KRPG.spongeCube.cur(), n = c.ps[0].n, p = c.st.p, x = p % n, y = (p / n) | 0; return { out: y === 0 ? 0 : x === n - 1 ? 1 : y === n - 1 ? 2 : x === 0 ? 3 : -1, ok: y > 0 ? 0 : 2 }; });
  if (m0.out >= 0 && await page.evaluate(d => KRPG.spongeCube.move(d), m0.out) !== null) throw Error("edge");
  await click(`#spongecube button[data-go="d${m0.ok}"]`);
  let r0 = await page.evaluate(() => { const c = KRPG.spongeCube.cur(); return { moves: c.moves }; });
  if (r0.moves !== 1) throw Error("move " + JSON.stringify(r0));
  await click('#spongecube button[data-go="reset"]');
  r0 = await page.evaluate(() => { const c = KRPG.spongeCube.cur(); return { moves: c.moves, tries: c.tries, at: c.st.p === c.ps[0].start }; });
  if (r0.moves !== 0 || r0.tries !== 2 || !r0.at) throw Error("reset " + JSON.stringify(r0));
  await click('#spongecube button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.spongeCube.cur(); return { moves: c.moves, hb: !!document.querySelector('#spongecube button[data-go="hint"]'), say: document.querySelector("#spongecube .say")?.textContent, hinted: c.hinted }; });
  if (h.moves !== 3 || h.hb || h.hinted !== 0 || !/세 번은 내가 굴렸어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/spongecube.png` });
  for (let k = 0; k < 2; k++) {
    const path = await page.evaluate(() => { const c = KRPG.spongeCube.cur(); return KRPG.spongeCube.best(c.ps[c.i], c.st).path; });
    for (let j = 0; j < path.length; j++) {
      if (k === 1 && j === path.length - 1) await page.screenshot({ path: `${out}/spongecube2.png` });
      // 이웃 칸 누르기로 굴림
      const q = await page.evaluate(d => { const c = KRPG.spongeCube.cur(), n = c.ps[c.i].n, p = c.st.p; return p + [-n, 1, n, -1][d]; }, path[j]);
      await sq(q);
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.spongeCube.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#spongecube .say")?.textContent, st: KRPG.spongeCube.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || !/말끔하다/.test(r.say || "")) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
