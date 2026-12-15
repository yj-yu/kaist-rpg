// 여울관 축제 글자판(Sixteen 3x3): shift, dist, next, greedy, make, 화살표 밀기, 처음부터, 친구 한 번(다음 한 번), 가장 짧은 길로 두 판, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.signshift.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&signshiftany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.signShift && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const arw = m => page.evaluate(m => { const g = document.querySelector(`#signshift g[data-mv="${m}"]`); if (!g) throw Error("no mv" + m); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, m);
  const v = await page.evaluate(() => {
    const F = KRPG.signShift, bad = [], G = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    // 첫 가로줄 오른쪽: 2,0,1. 셋째 세로줄 위: 2,5,8 자리가 5,8,2
    if (F.shift(G, 0).join() !== "2,0,1,3,4,5,6,7,8" || F.shift(G, 1).join() !== "1,2,0,3,4,5,6,7,8" || F.shift(G, 11).join() !== "0,1,5,3,4,8,6,7,2") bad.push("shift");
    const s1 = F.shift(G, 6); if (F.dist(G) !== 0 || F.dist(s1) !== 1 || F.next(s1) !== 7 || F.greedy(G, 5) !== 0) bad.push("dist");
    // 두 칸만 바꾼 판(홀수 순열)은 못 닿음
    if (F.dist([1, 0, 2, 3, 4, 5, 6, 7, 8]) !== 255) bad.push("parity");
    const m = F.make("x1");
    if (!m || m[0].opt < 4 || m[0].opt > 5 || m[1].opt < 6 || m[1].opt > 7 || F.greedy(m[1].s, 30) <= m[1].opt + 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("signShift", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.signShift.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#signshift button[data-mate="${a.id}"]`);
  await click('#signshift button[data-go="start"]');
  const s0 = await page.evaluate(() => KRPG.signShift.cur().s.join());
  await arw(3);
  let r0 = await page.evaluate(() => ({ s: KRPG.signShift.cur().s.join(), m: KRPG.signShift.cur().moves, e: KRPG.signShift.shift(KRPG.signShift.cur().ps[0].s, 3).join() }));
  if (r0.m !== 1 || r0.s !== r0.e) throw Error("push " + JSON.stringify(r0));
  await click('#signshift button[data-go="reset"]');
  r0 = await page.evaluate(() => ({ s: KRPG.signShift.cur().s.join(), m: KRPG.signShift.cur().moves }));
  if (r0.m !== 0 || r0.s !== s0) throw Error("reset " + JSON.stringify(r0));
  if (await page.evaluate(() => KRPG.signShift.push(12)) !== null) throw Error("range");
  await click('#signshift button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.signShift.cur(); return { m: c.moves, d: KRPG.signShift.dist(c.s), opt: c.ps[0].opt, hb: !!document.querySelector('#signshift button[data-go="hint"]'), say: document.querySelector("#signshift .say")?.textContent, hinted: c.hinted }; });
  if (h.m !== 1 || h.d !== h.opt - 1 || h.hb || h.hinted !== 0 || !/한 번은 내가 밀었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/signshift.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 20; guard++) {
      const m = await page.evaluate(k => { const c = KRPG.signShift.cur(); if (!c || c.i !== k) return null; return KRPG.signShift.next(c.s); }, k);
      if (m == null) break;
      if (k === 1 && guard === 3) await page.screenshot({ path: `${out}/signshift2.png` });
      await arw(m);
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.signShift.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#signshift .say")?.textContent, st: KRPG.signShift.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || e.pay !== 18000 || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
