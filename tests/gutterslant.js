// 에너지환경연구센터 옥상 홈통(사선 퍼즐): valid(고리, 숫자), solve, make, 칸 차례, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gutterslant.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gutterslantany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gutterSlant && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = p => page.evaluate(p => { const g = document.querySelector(`#gutterslant g[data-cell="${p}"]`); if (!g) throw Error("no cell " + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.gutterSlant, bad = [], none = new Array(9).fill(-1);
    // 2x2 다이아몬드 / \ \ / 는 고리
    if (F.valid(2, none, [1, 0, 0, 1]) || !F.valid(2, none, [0, 0, 0, 0])) bad.push("loop");
    const c = none.slice(); c[4] = 4; if (!F.valid(2, c, [0, 1, 1, 0]) || F.valid(2, c, [0, 0, 0, 0])) bad.push("clue");
    if (F.solve(2, c).cnt !== 1 || F.solve(2, none).cnt < 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].clue).cnt !== 1 || !F.valid(6, m[1].clue, m[1].sol)) bad.push("make");
    else { const k = m[0].clue.findIndex(x => x >= 0), c2 = m[0].clue.slice(); c2[k] = -1; if (F.solve(5, c2).cnt < 2) bad.push("need"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gs = []; KRPG.on("gutterSlant", e => __gs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gutterSlant.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#gutterslant button[data-mate="${a.id}"]`);
  await click('#gutterslant button[data-go="start"]');
  const seq = []; for (let k = 0; k < 3; k++) { await tap(0); seq.push(await page.evaluate(() => KRPG.gutterSlant.cur().g[0])); }
  if (seq.join(",") !== "0,1,-1") throw Error("cycle " + seq);
  await click('#gutterslant button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.gutterSlant.cur().miss, say: document.querySelector("#gutterslant .say")?.textContent }));
  if (s.miss || !/빈칸이 있어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.gutterSlant.cur(), P = c.ps[0]; c.g = P.sol.map(x => 1 - x); KRPG.gutterSlant.open(); });
  await click('#gutterslant button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.gutterSlant.cur().miss, say: document.querySelector("#gutterslant .say")?.textContent }));
  if (s.miss !== 1 || !/물이 갇히거나/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.gutterSlant.reset(); KRPG.gutterSlant.open(); });
  await click('#gutterslant button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.gutterSlant.cur(); return { hb: !!document.querySelector('#gutterslant button[data-go="hint"]'), say: document.querySelector("#gutterslant .say")?.textContent, hinted: c.hinted, set: c.g.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || h.set !== 5 || !/줄은 내가 놓았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/gutterslant.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.gutterSlant.cur(), P = c.ps[c.i]; return { sol: P.sol, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { let x = st.g[p], g = 0; while (x !== st.sol[p] && g++ < 3) { await tap(p); x = x === 1 ? -1 : x + 1; } }
    if (k === 1) await page.screenshot({ path: `${out}/gutterslant2.png` });
    await click('#gutterslant button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __gs.slice(), cur: KRPG.gutterSlant.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#gutterslant .say")?.textContent, st: KRPG.gutterSlant.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
