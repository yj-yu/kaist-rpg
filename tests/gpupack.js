// GPU 서버 작업 배치(빈 채우기): solve, firstFit, make 조건, 작업 누르고 서버 눌러 싣기, 꽉 찬 서버 거절, 내리기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gpupack.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gpupackany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gpuPack && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const job = j => click(`#gpupack button[data-job="${j}"]`), srv = s => click(`#gpupack div[data-server="${s}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.gpuPack, bad = [];
    // 용량 10: 6 4 / 5 5 → 둘. 순서대로 first fit: [5 4] [6] [5] 셋
    const sz = [5, 6, 4, 5];
    if (!T.solve(sz, 10, 2) || T.solve(sz, 10, 1)) bad.push("solve");
    if (T.firstFit(sz, 10) !== 3 || T.fewest(sz, 10) !== 2) bad.push("ff");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.firstFit(p.sz, p.cap) <= p.k || T.ffd(p.sz, p.cap) <= p.k || T.fewest(p.sz, p.cap) !== p.k) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gp = []; KRPG.on("gpuPack", e => __gp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gpuPack.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#gpupack button[data-mate="${a.id}"]`);
  await click('#gpupack button[data-go="start"]');
  // 가장 큰 작업 둘을 같은 서버에: 넘치면 거절
  const big = await page.evaluate(() => { const P = KRPG.gpuPack.cur().ps[0]; return P.sz.map((x, j) => [x, j]).sort((p, q) => q[0] - p[0]).slice(0, 2).map(p => p[1]); });
  await job(big[0]); await srv(0); await job(big[1]); await srv(0);
  const f = await page.evaluate(() => ({ at: Object.keys(KRPG.gpuPack.cur().at).length, say: document.querySelector("#gpupack .say")?.textContent }));
  await job(big[0]);
  const o = await page.evaluate(() => Object.keys(KRPG.gpuPack.cur().at).length);
  await click('#gpupack button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.gpuPack.cur().miss, say: document.querySelector("#gpupack .say")?.textContent }));
  if (f.at !== 1 || !/자리가 모자라/.test(f.say || "") || o !== 0 || c1.miss !== 1 || !/대기열에/.test(c1.say || "")) throw Error("tap " + JSON.stringify([f, o, c1]));
  await click('#gpupack button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#gpupack button[data-go="hint"]'), say: document.querySelector("#gpupack .say")?.textContent, hinted: KRPG.gpuPack.cur().hinted, n: Object.keys(KRPG.gpuPack.cur().at).length }));
  if (h.hb || h.hinted !== 0 || h.n !== 1 || !/빈틈을 메워야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/gpupack.png` });
  await click('#gpupack button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.gpuPack.cur(); return c.ps[c.i].sol; });
    for (const j in sol) { await job(j); await srv(sol[j]); }
    if (g === 1) await page.screenshot({ path: `${out}/gpupack2.png` });
    await click('#gpupack button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __gp.slice(), cur: KRPG.gpuPack.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#gpupack .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
