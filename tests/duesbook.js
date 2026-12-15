// 신뢰관 회비 장부(Sumplete): sums, valid, solve, make, 칸 누르기(지움, 남김, 모름), 빈 판, 틀림, 친구 한 번(줄), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.duesbook.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&duesbookany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.duesBook && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#duesbook g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.duesBook, bad = [];
    // 2x2: 1 2 / 3 4 에서 1과 4만 남기면 줄 합 1, 4 칸 합 1, 4
    const P = { n: 2, v: [1, 2, 3, 4], rs: [1, 4], cs: [1, 4] };
    if (JSON.stringify(F.sums(2, P.v, [1, 0, 0, 1])) !== '{"rs":[1,4],"cs":[1,4]}') bad.push("sums");
    if (!F.valid(P, [1, 0, 0, 1]) || F.valid(P, [1, 0, 1, 0])) bad.push("valid");
    const r = F.solve(P); if (r.cnt !== 1 || r.first.join() !== "1,0,0,1" || F.solve({ n: 2, v: [1, 1, 1, 1], rs: [1, 1], cs: [1, 1] }, 9).cnt !== 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("duesBook", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.duesBook.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#duesbook button[data-mate="${a.id}"]`);
  await click('#duesbook button[data-go="start"]');
  await click('#duesbook button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.duesBook.cur().miss, say: document.querySelector("#duesbook .say")?.textContent }));
  if (r0.miss || !/하나도 안 지웠어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const P = KRPG.duesBook.cur().ps[0]; return { w: P.sol.findIndex(k => k) }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(0); seq.push(await page.evaluate(() => KRPG.duesBook.cur().g[0])); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  await sq(t.w);
  await click('#duesbook button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.duesBook.cur().miss, say: document.querySelector("#duesbook .say")?.textContent }));
  if (r0.miss !== 1 || !/합이 안 맞는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#duesbook button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.duesBook.cur(), P = c.ps[0], n = P.n; const ok = [...Array(n).keys()].some(y => [...Array(n).keys()].every(x => c.g[y * n + x] === (P.sol[y * n + x] ? 2 : 1))); return { ok, hb: !!document.querySelector('#duesbook button[data-go="hint"]'), say: document.querySelector("#duesbook .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/한 달은 내가 맞췄어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/duesbook.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.duesBook.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/duesbook2.png` });
    await click('#duesbook button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.duesBook.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#duesbook .say")?.textContent, st: KRPG.duesBook.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
