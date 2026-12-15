// 실습 서버 교착(최소 피드백 꼭짓점): stuck, cyc, best, greedy 손해, 프로세스 끄고 살리기, 더 끈 점검, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.deadlock.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&deadlockany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.deadLock && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const proc = a => click(`#deadlock button[data-proc="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.deadLock, bad = [];
    // 0->1->2->0 고리, 2->3 꼬리, 3->4->3 고리: 최소 2개(2와 3 또는 4 등)
    const P = { n: 5, e: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 3]] };
    if (T.stuck(P, 0) !== 31 || T.cyc(P, 0).on !== 31 || T.cyc(P, 0).red([2, 3])) bad.push("cyc");
    if (T.stuck(P, 1 << 0 | 1 << 3) !== 0 || T.best(P).k !== 2) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || T.stuck(p, p.sol)) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dl = []; KRPG.on("deadLock", e => __dl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.deadLock.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash?.() ?? null };
  });
  await click(`#deadlock button[data-mate="${a.id}"]`);
  await click('#deadlock button[data-go="start"]');
  // 다 끄면 고리는 없지만 너무 많이 끔
  const n0 = await page.evaluate(() => KRPG.deadLock.cur().ps[0].n);
  for (let i = 0; i < n0; i++) await proc(i);
  await proc(0); await proc(0);
  await click('#deadlock button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.deadLock.cur().miss, say: document.querySelector("#deadlock .say")?.textContent }));
  if (c1.miss !== 1 || !/고리는 다 풀렸지만/.test(c1.say || "")) throw Error("more " + JSON.stringify(c1));
  await click('#deadlock button[data-go="reset"]');
  await click('#deadlock button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ miss: KRPG.deadLock.cur().miss, say: document.querySelector("#deadlock .say")?.textContent, red: document.querySelectorAll('#deadlock line[stroke="#ef4444"]').length }));
  if (c2.miss !== 2 || !/고리에 프로세스/.test(c2.say || "") || !c2.red) throw Error("left " + JSON.stringify(c2));
  await click('#deadlock button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.deadLock.cur(); return { hb: !!document.querySelector('#deadlock button[data-go="hint"]'), say: document.querySelector("#deadlock .say")?.textContent, hinted: c.hinted, off: c.off }; });
  if (h.hb || h.hinted !== 0 || !h.off || !/강제 종료/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/deadlock.png` });
  for (let g = 0; g < 2; g++) {
    await click('#deadlock button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.deadLock.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 9; i++) if (sol >> i & 1) await proc(i);
    if (g === 1) await page.screenshot({ path: `${out}/deadlock2.png` });
    await click('#deadlock button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __dl.slice(), cur: KRPG.deadLock.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#deadlock .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 1 || e.pay !== 15000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
