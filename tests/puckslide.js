// 관평 빙상장 퍽 미끄럼(얼음 미끄럼 퍼즐): slide, left, greedy, make, 치기, 막힘, 무르기, 횟수 넘김, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.puckslide.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&puckslideany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.puckSlide && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const W = KRPG.puckSlide, bad = [], P = { n: 3, cones: [4], start: 0, goal: 8 };
    if (W.slide(P, 0, 1) !== 2 || W.slide(P, 0, 2) !== 6 || W.slide(P, 1, 2) !== 1) bad.push("slide");
    if (W.left(P, 0) !== 2 || !W.greedy(P, 5)) bad.push("left");
    const m = W.make("x1"); if (!m || m[0].n !== 7 || m[0].opt < 5 || m[1].opt < 7 || W.greedy(m[0], m[0].lim) || W.greedy(m[1], m[1].lim) || W.left(m[1], m[1].start) !== m[1].opt) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pk = []; KRPG.on("puckSlide", e => __pk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.puckSlide.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#puckslide button[data-mate="${a.id}"]`);
  await click('#puckslide button[data-go="start"]');
  // 움직이는 방향 하나 치기
  const d0 = await page.evaluate(() => { const c = KRPG.puckSlide.cur(), P = c.ps[0]; for (let d = 0; d < 4; d++) { const t = KRPG.puckSlide.slide(P, c.b.p, d); if (t !== c.b.p && t !== P.goal) return d; } });
  const p0 = await page.evaluate(() => KRPG.puckSlide.cur().b.p);
  await click(`#puckslide button[data-hit="${d0}"]`);
  let b = await page.evaluate(() => KRPG.puckSlide.cur().b);
  if (b.log.length !== 1 || b.p === p0) throw Error("hit " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/puckslide.png` });
  await click('#puckslide button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.puckSlide.cur().b);
  if (b.log.length || b.p !== p0) throw Error("undo " + JSON.stringify(b));
  // 목표에 안 닿게 왔다 갔다 해서 횟수 넘기기
  for (let k = 0; k < 30; k++) {
    const st = await page.evaluate(() => { const c = KRPG.puckSlide.cur(), P = c.ps[0]; if (c.miss) return -1; for (let d = 0; d < 4; d++) { const t = KRPG.puckSlide.slide(P, c.b.p, d); if (t !== c.b.p && t !== P.goal) return d; } return -2; });
    if (st < 0) break; await click(`#puckslide button[data-hit="${st}"]`);
  }
  const t1 = await page.evaluate(() => ({ miss: KRPG.puckSlide.cur().miss, n: KRPG.puckSlide.cur().b.log.length, say: document.querySelector("#puckslide .say")?.textContent }));
  if (t1.miss !== 1 || t1.n || !/지루해/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#puckslide button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.puckSlide.cur(); return { hb: !!document.querySelector('#puckslide button[data-go="hint"]'), say: document.querySelector("#puckslide .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/거꾸로 와/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 20; k++) {
      const w = await page.evaluate(gi => { const c = KRPG.puckSlide.cur(); if (!c || c.i !== gi) return -1; return KRPG.puckSlide.next(c.ps[c.i], c.b.p); }, g);
      if (w < 0) break; if (g === 1 && k === 3) await page.screenshot({ path: `${out}/puckslide2.png` });
      await click(`#puckslide button[data-hit="${w}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __pk.slice(), cur: KRPG.puckSlide.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#puckslide .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
