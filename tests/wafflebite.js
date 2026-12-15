// 노은 나눔터 와플 먹기(촘프): win, wins, cut, make(이기는 첫 수 하나), 꼬마 수, 매운 칸 패, 세 번 지면 다음 판, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wafflebite.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&wafflebiteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.waffleBite && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const W = KRPG.waffleBite, bad = [];
    if (W.win([1, 0]) || !W.win([2, 0]) || W.win([2, 1]) || JSON.stringify(W.wins([2, 2])) !== "[[1,1]]") bad.push("win");
    if (W.cut([5, 4, 3], 1, 2).join() !== "5,2,2") bad.push("cut");
    const m = W.make("x1"); if (!m || m[0].a.length !== 3 || m[1].a.length !== 4 || W.wins(m[0].a).length !== 1 || W.wins(m[1].a).length !== 1) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wb = []; KRPG.on("waffleBite", e => __wb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.waffleBite.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#wafflebite button[data-mate="${a.id}"]`);
  await click('#wafflebite button[data-go="start"]');
  // 이기는 수가 아닌 칸을 하나 먹으면 꼬마가 둔다
  const bad = await page.evaluate(() => { const c = KRPG.waffleBite.cur(), w = KRPG.waffleBite.wins(c.b.a)[0]; const A = c.b.a, n = A.length - 1; for (const q of [[n, A[n] - 1], [0, A[0] - 1]]) if (q[0] !== w[0] || q[1] !== w[1]) return q; });
  await click(`#wafflebite button[data-cell="${bad[0]},${bad[1]}"]`);
  let b = await page.evaluate(() => KRPG.waffleBite.cur().b);
  if (!b.kid) throw Error("kid " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/wafflebite.png` });
  // 매운 칸을 직접 먹으면 진 걸로
  await click('#wafflebite button[data-cell="0,0"]');
  const t1 = await page.evaluate(() => ({ miss: KRPG.waffleBite.cur().miss, i: KRPG.waffleBite.cur().i, say: document.querySelector("#wafflebite .say")?.textContent }));
  if (t1.miss !== 1 || t1.i !== 0 || !/혀가 얼얼/.test(t1.say || "")) throw Error("lose " + JSON.stringify(t1));
  await click(`#wafflebite button[data-cell="${bad[0]},${bad[1]}"]`);
  await click('#wafflebite button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.waffleBite.cur(); return { hb: !!document.querySelector('#wafflebite button[data-go="hint"]'), say: document.querySelector("#wafflebite .say")?.textContent, hinted: c.hinted, miss: c.miss, a: c.b.a, p: c.ps[0].a }; });
  if (h.hb || h.hinted !== 0 || h.miss !== 1 || h.a.join() !== h.p.join() || !/새 와플로/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 30; k++) {
      const w = await page.evaluate(gi => { const c = KRPG.waffleBite.cur(); if (!c || c.i !== gi) return null; return KRPG.waffleBite.wins(c.b.a)[0]; }, g);
      if (!w) break; if (g === 1 && k === 1) await page.screenshot({ path: `${out}/wafflebite2.png` });
      await click(`#wafflebite button[data-cell="${w[0]},${w[1]}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __wb.slice(), cur: KRPG.waffleBite.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#wafflebite .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  // 세 번 지면 별 없이 다음 판
  const g3 = await page.evaluate(() => { const W = KRPG.waffleBite; W.state.week = null; W.start(null); for (let k = 0; k < 3; k++) W.bite(0, 0); const c = W.cur(); return { i: c.i, stars: c.stars, miss: c.miss }; });
  if (g3.i !== 1 || g3.stars || g3.miss) throw Error("giveup " + JSON.stringify(g3));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
