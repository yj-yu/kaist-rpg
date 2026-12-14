// 조교 배정: cost, best(전수), 두 greedy 손해, 칸 눌러 배정과 풀림, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.taassign.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&taassignany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.taAssign && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.taAssign, bad = [];
    const M = [[1, 2], [1, 9]];
    if (T.best(M).c !== 3 || T.best(M).a.join() !== "1,0") bad.push("best");
    if (T.greedyCell(M) !== 10) bad.push("gcell " + T.greedyCell(M));
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p.M).c !== p.best || T.greedyCell(p.M) <= p.best || T.greedyRow(p.M) <= p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ta = []; KRPG.on("taAssign", e => __ta.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.taAssign.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash ?? null };
  });
  await click(`#taassign button[data-mate="${a.id}"]`);
  await click('#taassign button[data-go="start"]');
  await click('#taassign button[data-r="0"][data-c="1"]');
  await click('#taassign button[data-r="1"][data-c="1"]');
  const a1 = await page.evaluate(() => KRPG.taAssign.cur().a.slice(0, 2).join());
  await click('#taassign button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.taAssign.cur().miss, say: document.querySelector("#taassign .say")?.textContent }));
  if (a1 !== "-1,1" || c1.miss !== 1 || !/과목이 없는 조교/.test(c1.say || "")) throw Error("tap " + JSON.stringify([a1, c1]));
  await click('#taassign button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#taassign button[data-go="hint"]'), say: document.querySelector("#taassign .say")?.textContent, hinted: KRPG.taAssign.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/떠안아/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/taassign.png` });
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.taAssign.cur(); return { b: KRPG.taAssign.best(c.ps[c.i].M).a, a: c.a.slice() }; });
    for (let r = 0; r < st.b.length; r++) { const now = await page.evaluate(r => KRPG.taAssign.cur().a[r], r); if (now !== st.b[r]) await click(`#taassign button[data-r="${r}"][data-c="${st.b[r]}"]`); }
    if (g === 1) await page.screenshot({ path: `${out}/taassign2.png` });
    await click('#taassign button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ta.slice(), cur: KRPG.taAssign.cur(), p: KRPG.bonds.score(id), st: KRPG.taAssign.state, say: document.querySelector("#taassign .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || r.st.earned !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
