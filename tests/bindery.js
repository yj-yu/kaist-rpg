// 합본 제본: best(구간 DP), greedy와 leftRight 손해, 실 눌러 합치기, 되돌리기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bindery.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&binderyany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bindery && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.bindery, bad = [];
    // 1 2 3: (1+2)=3, 3+3=6 -> 9
    if (T.best([1, 2, 3]) !== 9) bad.push("best " + T.best([1, 2, 3]));
    if (T.leftRight([1, 2, 3]) !== 9 || T.greedy([1, 2, 3]) !== 9) bad.push("naive");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.greedy(p.a) <= p.best || T.leftRight(p.a) <= p.best || T.best(p.a) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bd = []; KRPG.on("bindery", e => __bd.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bindery.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bindery button[data-mate="${a.id}"]`);
  await click('#bindery button[data-go="start"]');
  await click('#bindery button[data-gap="0"]');
  const m1 = await page.evaluate(() => { const c = KRPG.bindery.cur(); return { n: c.hist.length, len: c.hist[1].a.length, cost: c.hist[1].cost, want: c.ps[0].a[0] + c.ps[0].a[1] }; });
  await click('#bindery button[data-go="undo"]');
  const u = await page.evaluate(() => KRPG.bindery.cur().hist.length);
  await click('#bindery button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.bindery.cur().miss, say: document.querySelector("#bindery .say")?.textContent }));
  if (m1.n !== 2 || m1.len !== 5 || m1.cost !== m1.want || u !== 1 || c1.miss !== 1 || !/한 권이 될 때까지/.test(c1.say || "")) throw Error("merge " + JSON.stringify([m1, u, c1]));
  await click('#bindery button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.bindery.cur().hist.length, hb: !!document.querySelector('#bindery button[data-go="hint"]'), say: document.querySelector("#bindery .say")?.textContent }));
  if (h.n !== 2 || h.hb || !/맨 나중에/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/bindery.png` });
  for (let g = 0; g < 2; g++) {
    // 남은 합치기는 최소 길을 따라 한다
    for (;;) {
      const k = await page.evaluate(() => { const c = KRPG.bindery.cur(), t = c.hist[c.hist.length - 1], B = KRPG.bindery.best; if (t.a.length < 2) return -1; const need = B(t.a); for (let k = 0; k < t.a.length - 1; k++) { const a = t.a.slice(), s = a[k] + a[k + 1]; a.splice(k, 2, s); if (s + B(a) === need) return k; } return -2; });
      if (k < 0) break; await click(`#bindery button[data-gap="${k}"]`);
    }
    if (g === 1) await page.screenshot({ path: `${out}/bindery2.png` });
    await click('#bindery button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __bd.slice(), cur: KRPG.bindery.cur(), p: KRPG.bonds.score(id), st: KRPG.bindery.state, say: document.querySelector("#bindery .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || r.st.earned !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
