// 동물센터 생쥐 터널(타파): runs, valid, solve, make, 칸 누르기(터널, 빈칸, 지움), 상자 칸 잠김, 빈 판, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mousemaze.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mousemazeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mouseMaze && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#mousemaze g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.mouseMaze, bad = [], N = null;
    // 가운데 둘레가 다 터널이면 8, 위 왼쪽 둘과 오른쪽 아래 하나면 1 2, 모서리 칸은 판 밖을 빈칸으로
    if (F.runs(3, [1, 1, 1, 1, 0, 1, 1, 1, 1], 4).join() !== "8" || F.runs(3, [1, 1, 0, 0, 0, 0, 0, 0, 1], 4).join() !== "1,2" || F.runs(3, [0, 1, 0, 1, 1, 0, 0, 0, 0], 0).join() !== "3") bad.push("runs");
    if (F.valid(2, [N, N, N, N], [1, 1, 1, 1]) || F.valid(2, [N, N, N, []], [1, 0, 0, 0]) || !F.valid(2, [N, N, N, [2]], [1, 1, 0, 0])) bad.push("valid");
    // 상자 [2]는 답 둘, [3]은 하나, [1 1]은 대각으로 끊겨 없음
    if (F.solve(2, [N, N, N, [2]], 9).cnt !== 2 || F.solve(2, [N, N, N, [3]]).cnt !== 1 || F.solve(2, [N, N, N, [1, 1]]).cnt !== 0) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].clue).cnt !== 1 || !F.valid(6, m[1].clue, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("mouseMaze", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mouseMaze.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mousemaze button[data-mate="${a.id}"]`);
  await click('#mousemaze button[data-go="start"]');
  await click('#mousemaze button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.mouseMaze.cur().miss, say: document.querySelector("#mousemaze .say")?.textContent }));
  if (r0.miss || !/하나도 안 놓았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const c = KRPG.mouseMaze.cur(), P = c.ps[0]; return { f: P.clue.findIndex(x => !x), box: P.clue.findIndex(x => x), w: P.sol.findIndex((s, q) => !s && !P.clue[q]) }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(t.f); seq.push(await page.evaluate(p => KRPG.mouseMaze.cur().g[p], t.f)); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  if (await page.evaluate(p => KRPG.mouseMaze.tap(p), t.box) !== null) throw Error("box locked");
  await sq(t.w);
  await click('#mousemaze button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.mouseMaze.cur().miss, say: document.querySelector("#mousemaze .say")?.textContent }));
  if (r0.miss !== 1 || !/끊겼거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#mousemaze button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.mouseMaze.cur(); return { hb: !!document.querySelector('#mousemaze button[data-go="hint"]'), say: document.querySelector("#mousemaze .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/내가 맞춰 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/mousemaze.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.mouseMaze.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => !P.clue[q] && (v === 1) !== !!P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/mousemaze2.png` });
    await click('#mousemaze button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.mouseMaze.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mousemaze .say")?.textContent, st: KRPG.mouseMaze.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
