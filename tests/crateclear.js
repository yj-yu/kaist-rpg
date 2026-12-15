// 계룡관 창고(Same Game): group, groups, take, solve, greedy, make, 외톨이 못 뺌, 막히면 틀림과 처음으로, 친구 한 번(다음 묶음), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.crateclear.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&crateclearany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.crateClear && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const box = (c, r) => page.evaluate(k => { const g = document.querySelector(`#crateclear g[data-cr="${k}"]`); if (!g) throw Error("no box" + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, c + "," + r);
  const v = await page.evaluate(() => {
    const F = KRPG.crateClear, bad = [], J = JSON.stringify;
    // 열은 아래부터. 왼쪽 두 열 바닥 0 묶음을 빼면 위 상자가 내려옴, 빈 열은 왼쪽으로
    if (J(F.take([[0, 1], [0, 2], [1]], 0, 0)) !== "[[1],[2],[1]]" || J(F.take([[0], [0], [1, 1]], 0, 0)) !== "[[1,1]]" || F.take([[0, 1], [2, 0]], 0, 1) !== null) bad.push("take");
    if (J(F.groups([[0, 1], [0, 2], [1]])) !== '[{"c":0,"r":0,"n":2}]' || F.group([[0, 0], [0]], 1, 0).length !== 3) bad.push("groups");
    // 0 1 / 0 1: 아무 묶음이나 빼면 다 비움. 0 1 / 1 0 은 못 비움
    if (J(F.solve([[0, 1], [0, 1]], 99)) !== '{"c":0,"r":0}' || F.solve([[0, 1], [1, 0]], 99) !== null || !F.greedy([[0, 1], [0, 1]])) bad.push("solve");
    const m = F.make("x1");
    if (!m || m[0].n !== 5 || m[1].n !== 6 || F.greedy(m[1].cols) || !F.solve(m[1].cols, 20000)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("crateClear", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.crateClear.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#crateclear button[data-mate="${a.id}"]`);
  await click('#crateclear button[data-go="start"]');
  // 외톨이 상자는 못 뺌
  const lone = await page.evaluate(() => { const F = KRPG.crateClear, cs = F.cur().cols; for (let c = 0; c < cs.length; c++) for (let r = 0; r < cs[c].length; r++) if (F.group(cs, c, r).length < 2) return [c, r]; return null; });
  if (lone && await page.evaluate(([c, r]) => KRPG.crateClear.pick(c, r), lone) !== null) throw Error("lone");
  // 큰 묶음부터 빼서 막히기
  for (let guard = 0; guard < 40; guard++) {
    const g = await page.evaluate(() => { const F = KRPG.crateClear, c = F.cur(); if (c.miss) return null; const gs = F.groups(c.cols); let b = gs[0]; for (const x of gs) if (x.n > b.n) b = x; return b; });
    if (!g) break;
    await box(g.c, g.r);
  }
  let r0 = await page.evaluate(() => ({ c: KRPG.crateClear.cur(), say: document.querySelector("#crateclear .say")?.textContent }));
  if (r0.c.miss !== 1 || r0.c.moves !== 0 || r0.c.i !== 0 || JSON.stringify(r0.c.cols) !== JSON.stringify(r0.c.ps[0].cols) || !/처음부터 다시/.test(r0.say || "")) throw Error("stuck " + JSON.stringify(r0.say));
  await click('#crateclear button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.crateClear.cur(); return { m: c.moves, ok: !!KRPG.crateClear.solve(c.cols, 20000), hb: !!document.querySelector('#crateclear button[data-go="hint"]'), say: document.querySelector("#crateclear .say")?.textContent, hinted: c.hinted }; });
  if (h.m !== 1 || !h.ok || h.hb || h.hinted !== 0 || !/한 묶음은 내가 뺐어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/crateclear.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 40; guard++) {
      const s = await page.evaluate(k => { const c = KRPG.crateClear.cur(); if (!c || c.i !== k) return null; return KRPG.crateClear.solve(c.cols, 20000); }, k);
      if (!s) break;
      if (k === 1 && guard === 2) await page.screenshot({ path: `${out}/crateclear2.png` });
      await box(s.c, s.r);
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.crateClear.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#crateclear .say")?.textContent, st: KRPG.crateClear.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || e.pay !== 18000 || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
