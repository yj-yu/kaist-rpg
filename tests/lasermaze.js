// 레이저 거울: trace/make 순수(늘 풀림, 거울 없이 안 닿음), 친구 귀띔 거울, 눌러 거울 바꾸기, 쏘기, 판 셋, 점수와 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lasermaze.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lasermazeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.laserMaze && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.laserMaze, bad = [];
    for (let i = 0; i < 80; i++) for (const t of [2, 3, 4]) { const z = M.make("s" + i, t); if (!z || !M.trace(z.lv, z.sol).hit || M.trace(z.lv, {}).hit || Object.keys(z.sol).length !== t) bad.push([i, t]); }
    // 손으로: 줄 0으로 들어와 (3,0)에서 \ 로 아래, (3,4)가 검출기
    const lv = { r: 0, t: [3, 4], blocks: [], par: 1 };
    if (!M.trace(lv, { 3: "\\" }).hit || M.trace(lv, { 3: "/" }).hit) bad.push("hand");
    return bad.slice(0, 5);
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lm = []; KRPG.on("laserMaze", e => __lm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.laserMaze.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lasermaze button[data-mate="${a.id}"]`);
  await click("#lasermaze button[data-go]");
  const c0 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.laserMaze.cur())));
  if (!c0 || c0.fixed.length !== 1) throw Error("hint " + JSON.stringify(c0));
  let misses = 0;
  for (let i = 0; i < 3; i++) {
    const z = await page.evaluate(i => { const c = KRPG.laserMaze.cur(); return KRPG.laserMaze.make(c.seed + ":" + i, [2, 3, 4][i]); }, i);
    if (i === 0) {
      const hitNow = await page.evaluate(() => { const c = KRPG.laserMaze.cur(); const z = KRPG.laserMaze.make(c.seed + ":0", 2); return KRPG.laserMaze.trace(z.lv, c.m).hit; });
      if (!hitNow) { await click("#lasermaze button[data-fire]"); misses++; const lit = await page.evaluate(() => KRPG.laserMaze.cur().last?.length); if (!(lit >= 1)) throw Error("trail"); }
    }
    for (const [k, want] of Object.entries(z.sol)) {
      for (let t = 0; t < 3; t++) { const now = await page.evaluate(k => KRPG.laserMaze.cur().m[k], k); if (now === want) break; await click(`#lasermaze button[data-k="${k}"]`); }
    }
    if (i === 1) await page.screenshot({ path: `${out}/lasermaze.png` });
    await click("#lasermaze button[data-fire]");
  }
  const r = await page.evaluate(id => ({ ev: __lm.slice(), cur: KRPG.laserMaze.cur(), p: KRPG.bonds.score(id), again: KRPG.laserMaze.start(null), say: document.querySelector("#lasermaze .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 6 - misses || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ misses, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, misses, say: r.say };
};
