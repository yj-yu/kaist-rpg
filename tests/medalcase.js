// 관평 전민 운동회 메달 진열장(크롭키): dotOf, dotsOf, valid, solve, make, 등수 고르기, 걸기, 내리기, 걸어 둔 메달 잠김, 빈칸, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.medalcase.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&medalcaseany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.medalCase && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#medalcase g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.medalCase, bad = [];
    // 1과 2는 흰 점, 3과 6은 검은 점, 1과 3은 점 없음
    if (F.dotOf(1, 2) !== 1 || F.dotOf(3, 6) !== 2 || F.dotOf(4, 3) !== 1 || F.dotOf(1, 3) !== 0 || F.dotsOf(2, [1, 2, 2, 1]).join() !== "1,1,1,1") bad.push("dots");
    // 2x2 흰 점 넷: 답 둘, 왼쪽 위를 1로 걸면 하나
    const P = { n: 2, dots: [1, 1, 1, 1], giv: [] };
    if (F.solve(P, 9).cnt !== 2 || F.solve({ ...P, giv: [[0, 1]] }).cnt !== 1 || !F.valid(P, [1, 2, 2, 1]) || F.valid(P, [1, 2, 1, 2])) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[0].giv.length !== 4 || m[1].n !== 6 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("medalCase", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.medalCase.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#medalcase button[data-mate="${a.id}"]`);
  await click('#medalcase button[data-go="start"]');
  const t = await page.evaluate(() => { const c = KRPG.medalCase.cur(), P = c.ps[0]; return { f: [...Array(25).keys()].find(p => !P.giv.some(s => s[0] === p)), gv: P.giv[0][0] }; });
  await click('#medalcase button[data-pick="4"]'); await sq(t.f);
  let s = await page.evaluate(p => { const c = KRPG.medalCase.cur(); return [c.brush, c.g[p]]; }, t.f);
  if (s.join() !== "4,4") throw Error("put " + s);
  await sq(t.f);
  if (await page.evaluate(p => KRPG.medalCase.cur().g[p], t.f) !== 0) throw Error("take out");
  if (await page.evaluate(p => KRPG.medalCase.put(p), t.gv) !== null) throw Error("given locked");
  await click('#medalcase button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.medalCase.cur().miss, say: document.querySelector("#medalcase .say")?.textContent }));
  if (r0.miss || !/빈 고리가 있어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  await page.evaluate(() => { const c = KRPG.medalCase.cur(); c.g = c.g.map(x => x || 1); KRPG.medalCase.open(); });
  await click('#medalcase button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.medalCase.cur().miss, say: document.querySelector("#medalcase .say")?.textContent }));
  if (r0.miss !== 1 || !/같은 등수가 둘이거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await page.evaluate(() => { KRPG.medalCase.reset(); KRPG.medalCase.open(); });
  await click('#medalcase button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.medalCase.cur(); return { hb: !!document.querySelector('#medalcase button[data-go="hint"]'), say: document.querySelector("#medalcase .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/한 줄은 내가 걸었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/medalcase.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 80; guard++) {
      const st = await page.evaluate(() => { const c = KRPG.medalCase.cur(), P = c.ps[c.i], p = c.g.findIndex((v, q) => v !== P.sol[q]); return p < 0 ? null : { p, v: P.sol[p], b: c.brush }; });
      if (!st) break;
      if (st.b !== st.v) await click(`#medalcase button[data-pick="${st.v}"]`);
      await sq(st.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/medalcase2.png` });
    await click('#medalcase button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.medalCase.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#medalcase .say")?.textContent, st: KRPG.medalCase.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
