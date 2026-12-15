// 나눔관 거울방(Undead): sight, clues, valid, solve, make, 인형 고르고 놓기, 거울 칸 잠김, 빈 판, 틀림, 친구 한 번(구멍 시선), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mirrorhouse.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mirrorhouseany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mirrorHouse && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#mirrorhouse g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.mirrorHouse, bad = [], mir = [1, 0, 0, 0];
    // 2x2 왼쪽 위 '/' 거울: 오른쪽 위 구멍 시선은 1번 칸, 거울에 꺾여 2번 칸
    if (JSON.stringify(F.sight(2, mir, 2)) !== "[[1,false],[2,true]]" || JSON.stringify(F.sight(2, mir, 1)) !== "[[1,false],[3,false]]" || F.sight(2, mir, 0).length) bad.push("sight");
    const g = [0, 3, 1, 2], P = { n: 2, mir, tot: [1, 1, 1], clue: F.clues(2, mir, g) };
    if (P.clue[2] !== 2 || !F.valid(P, g) || F.valid(P, [0, 3, 1, 1])) bad.push("valid " + P.clue);
    if (F.solve(P, 9).cnt < 1 || F.solve(P, 9).first == null) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("mirrorHouse", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mirrorHouse.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mirrorhouse button[data-mate="${a.id}"]`);
  await click('#mirrorhouse button[data-go="start"]');
  await click('#mirrorhouse button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.mirrorHouse.cur().miss, say: document.querySelector("#mirrorhouse .say")?.textContent }));
  if (r0.miss || !/인형을 하나도 안 놓았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const pk = v => click(`#mirrorhouse button[data-pick="${v}"]`);
  const f = await page.evaluate(() => { const P = KRPG.mirrorHouse.cur().ps[0]; return { e: P.mir.findIndex(m => !m), m: P.mir.findIndex(m => m) }; });
  const seq = [];
  await pk(2); await sq(f.e); seq.push(await page.evaluate(p => KRPG.mirrorHouse.cur().g[p], f.e));
  await sq(f.e); seq.push(await page.evaluate(p => KRPG.mirrorHouse.cur().g[p], f.e));
  await pk(3); await sq(f.e); seq.push(await page.evaluate(p => KRPG.mirrorHouse.cur().g[p], f.e));
  if (seq.join() !== "2,0,3") throw Error("tap " + seq);
  if (await page.evaluate(p => KRPG.mirrorHouse.tap(p), f.m) !== null || await page.evaluate(() => KRPG.mirrorHouse.pick(4)) !== null) throw Error("locked");
  await click('#mirrorhouse button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.mirrorHouse.cur().miss, say: document.querySelector("#mirrorhouse .say")?.textContent }));
  if (r0.miss !== 1 || !/보이는 인형 수가 숫자와 다르다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#mirrorhouse button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.mirrorHouse.cur(), P = c.ps[0]; return { ok: c.g.filter((v, p) => !P.mir[p] && v === P.sol[p]).length >= 2, hb: !!document.querySelector('#mirrorhouse button[data-go="hint"]'), say: document.querySelector("#mirrorhouse .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/구멍 하나로 보이는 칸은 내가 다 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/mirrorhouse.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.mirrorHouse.cur(), P = c.ps[c.i]; const p = c.g.findIndex((v, q) => !P.mir[q] && v !== P.sol[q]); return p < 0 ? null : { p, v: P.sol[p], pick: c.pick }; });
      if (!q) break;
      if (q.pick !== q.v) await pk(q.v);
      await sq(q.p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/mirrorhouse2.png` });
    await click('#mirrorhouse button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.mirrorHouse.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mirrorhouse .say")?.textContent, st: KRPG.mirrorHouse.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
