// 노은 시장 과일 좌판(Easy as ABC): edges, valid, solve, make, 고르고 놓기(과일, 빈 자리, 다시 누르면 지움), 빈 판, 틀림, 친구 한 번(줄), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fruitstall.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fruitstallany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fruitStall && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#fruitstall g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.fruitStall, bad = [], g = [1, 2, 0, 0, 1, 2, 2, 0, 1];
    // 3x3 과일 둘: 가장자리마다 처음 보이는 과일
    const e = F.edges(3, g); if (JSON.stringify(e) !== '{"t":[1,2,2],"b":[2,1,1],"l":[1,1,2],"r":[2,2,1]}') bad.push("edges " + JSON.stringify(e));
    const P = { n: 3, k: 2, clue: e };
    if (!F.valid(P, g) || F.valid(P, [2, 1, 0, 0, 2, 1, 1, 0, 2]) || F.valid(P, [1, 2, 0, 0, 1, 2, 2, 1, 0])) bad.push("valid");
    const r = F.solve(P); if (r.cnt !== 1 || r.first.join() !== g.join() || F.solve({ n: 3, k: 2, clue: { t: [0, 0, 0], b: [0, 0, 0], l: [0, 0, 0], r: [0, 0, 0] } }, 99).cnt < 6) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[0].k !== 3 || m[1].n !== 6 || m[1].k !== 4 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("fruitStall", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fruitStall.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#fruitstall button[data-mate="${a.id}"]`);
  await click('#fruitstall button[data-go="start"]');
  await click('#fruitstall button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.fruitStall.cur().miss, say: document.querySelector("#fruitstall .say")?.textContent }));
  if (r0.miss || !/하나도 안 놓았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const pk = v => click(`#fruitstall button[data-pick="${v}"]`);
  const seq = [];
  await pk(1); await sq(0); seq.push(await page.evaluate(() => KRPG.fruitStall.cur().g[0]));
  await sq(0); seq.push(await page.evaluate(() => KRPG.fruitStall.cur().g[0]));
  await pk(9); await sq(0); seq.push(await page.evaluate(() => KRPG.fruitStall.cur().g[0]));
  if (seq.join() !== "1,0,9") throw Error("tap " + seq);
  if (await page.evaluate(() => KRPG.fruitStall.pick(4)) !== null) throw Error("pick range");
  const w = await page.evaluate(() => { const P = KRPG.fruitStall.cur().ps[0]; return P.sol.findIndex(v => !v); });
  await pk(1); await sq(w);
  await click('#fruitstall button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.fruitStall.cur().miss, say: document.querySelector("#fruitstall .say")?.textContent }));
  if (r0.miss !== 1 || !/겹치거나 빠졌고/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#fruitstall button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.fruitStall.cur(), P = c.ps[0], n = P.n; const ok = [...Array(n).keys()].some(y => [...Array(n).keys()].every(x => c.g[y * n + x] === (P.sol[y * n + x] || 9))); return { ok, hb: !!document.querySelector('#fruitstall button[data-go="hint"]'), say: document.querySelector("#fruitstall .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/한 줄은 내가 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/fruitstall.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.fruitStall.cur(), P = c.ps[c.i]; const p = c.g.findIndex((v, q) => v !== (P.sol[q] || 9)); return p < 0 ? null : { p, v: P.sol[p] || 9, pick: c.pick }; });
      if (!q) break;
      if (q.pick !== q.v) await pk(q.v);
      await sq(q.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/fruitstall2.png` });
    await click('#fruitstall button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.fruitStall.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#fruitstall .say")?.textContent, st: KRPG.fruitStall.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
