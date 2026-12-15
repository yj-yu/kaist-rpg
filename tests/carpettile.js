// 라운지 카펫 타일(폴리오미노 채우기): norm, cellsOf, make, 조각 고르기, 돌리기, 뒤집기, 놓기, 기둥 거절, 걷기, 다 걷기, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.carpettile.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&carpettileany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.carpetTile && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.carpetTile, bad = [];
    if (JSON.stringify(T.norm([[2, 3], [1, 3], [1, 4]])) !== "[[0,0],[0,1],[1,0]]") bad.push("norm");
    if (T.cellsOf(5, [[0, 1], [1, 0], [1, 1]], 1)?.join() !== "1,5,6" || T.cellsOf(5, [[0, 0], [0, 1]], 4) !== null) bad.push("cellsOf");
    const m = T.make("x1"); if (!m || m[0].n !== 5 || m[1].holes.length !== 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ct = []; KRPG.on("carpetTile", e => __ct.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.carpetTile.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#carpettile button[data-mate="${a.id}"]`);
  await click('#carpettile button[data-go="start"]');
  const lay = async k => {
    const tgt = await page.evaluate(k => { const c = KRPG.carpetTile.cur(), P = c.ps[c.i]; return { s: JSON.stringify(KRPG.carpetTile.norm(P.sol[k].map(x => [(x / P.n) | 0, x % P.n]))), at: Math.min(...P.sol[k]) }; }, k);
    await click(`#carpettile button[data-piece="${k}"]`);
    for (let t = 0; t < 8; t++) {
      const same = await page.evaluate(([k, s]) => JSON.stringify(KRPG.carpetTile.cur().b.sh[k]) === s, [k, tgt.s]);
      if (same) break; await click(`#carpettile button[data-go="${t === 3 ? "flip" : "rot"}"]`);
    }
    await click(`#carpettile button[data-cell="${tgt.at}"]`);
  };
  // 기둥 칸에는 못 놓음(버튼 동작 없음), 아무 데나 놓고 걷기
  await lay(0);
  const p1 = await page.evaluate(() => { const c = KRPG.carpetTile.cur(); return c.b.at.filter(x => x === 0).length; });
  if (p1 < 3) throw Error("place " + p1);
  const c0 = await page.evaluate(() => KRPG.carpetTile.cur().ps[0].sol[0][0]);
  await click(`#carpettile button[data-cell="${c0}"]`);
  const p2 = await page.evaluate(() => KRPG.carpetTile.cur().b.at.filter(x => x === 0).length);
  if (p2 !== 0) throw Error("lift " + p2);
  await lay(0); await lay(1);
  await click('#carpettile button[data-go="reset"]');
  const r0 = await page.evaluate(() => ({ miss: KRPG.carpetTile.cur().miss, n: KRPG.carpetTile.cur().b.at.filter(x => x >= 0).length }));
  if (r0.miss !== 1 || r0.n) throw Error("reset " + JSON.stringify(r0));
  await click('#carpettile button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.carpetTile.cur(); return { hb: !!document.querySelector('#carpettile button[data-go="hint"]'), say: document.querySelector("#carpettile .say")?.textContent, hinted: c.hinted, n: c.b.at.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || h.n < 3 || !/구석이랑 기둥 옆/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/carpettile.png` });
  for (let g = 0; g < 2; g++) {
    const n = await page.evaluate(() => KRPG.carpetTile.cur().ps[KRPG.carpetTile.cur().i].sol.length);
    for (let k = 0; k < n; k++) {
      const done = await page.evaluate(k => { const c = KRPG.carpetTile.cur(); return !c || c.b.at.includes(k); }, k);
      if (done) continue;
      if (g === 1 && k === 3) await page.screenshot({ path: `${out}/carpettile2.png` });
      await lay(k);
    }
  }
  const r = await page.evaluate(id => ({ ev: __ct.slice(), cur: KRPG.carpetTile.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#carpettile .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
