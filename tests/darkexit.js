// 정전 대피 안내(다리와 손전등): best, greedy, make, 고르기, 건너기, 되돌리기, 배터리 다 됨, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.darkexit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&darkexitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.darkExit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const D = KRPG.darkExit, bad = [];
    if (D.best([1, 2, 5, 10]).cost !== 17 || D.greedy([1, 2, 5, 10]) !== 19) bad.push("classic");
    if (D.best([3]).cost !== 3 || D.best([1, 2, 5, 10], 15, 1).cost !== 0) bad.push("edge");
    const m = D.make("x1"); if (!m || m[0].t.length !== 4 || m[1].t.length !== 5 || D.greedy(m[1].t) < m[1].opt + 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dx = []; KRPG.on("darkExit", e => __dx.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.darkExit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#darkexit button[data-mate="${a.id}"]`);
  await click('#darkexit button[data-go="start"]');
  // 가장 느린 사람 혼자 계속 오가면 배터리가 다 된다
  await click('#darkexit button[data-p="3"]'); await click('#darkexit button[data-go="cross"]');
  let b = await page.evaluate(() => KRPG.darkExit.cur().b);
  if (b.side !== 1 || b.far !== 8) throw Error("cross " + JSON.stringify(b));
  await click('#darkexit button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.darkExit.cur().b);
  if (b.side !== 0 || b.far || b.used) throw Error("undo " + JSON.stringify(b));
  for (let k = 0; k < 12; k++) {
    const miss = await page.evaluate(() => KRPG.darkExit.cur().miss); if (miss) break;
    await click('#darkexit button[data-p="3"]'); await click('#darkexit button[data-go="cross"]');
  }
  const d1 = await page.evaluate(() => ({ miss: KRPG.darkExit.cur().miss, b: KRPG.darkExit.cur().b, say: document.querySelector("#darkexit .say")?.textContent }));
  if (d1.miss !== 1 || d1.b.used || !/손전등이 꺼졌어요/.test(d1.say || "")) throw Error("dead " + JSON.stringify(d1));
  await click('#darkexit button[data-p="0"]'); await click('#darkexit button[data-p="1"]'); await click('#darkexit button[data-go="cross"]');
  await page.screenshot({ path: `${out}/darkexit.png` });
  await click('#darkexit button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.darkExit.cur(); return { hb: !!document.querySelector('#darkexit button[data-go="hint"]'), say: document.querySelector("#darkexit .say")?.textContent, hinted: c.hinted, sel: c.b.sel }; });
  if (h.hb || h.hinted !== 0 || !h.sel.length || !/제일 느린 둘/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  // 이제 가장 빠른 길로 끝까지(남은 걸음마다 best의 첫 걸음)
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 12; k++) {
      const m = await page.evaluate(gi => { const c = KRPG.darkExit.cur(); if (!c || c.i !== gi) return null; const B = KRPG.darkExit.best(c.ps[c.i].t, c.b.far, c.b.side); return B.first; }, g);
      if (!m) break;
      await page.evaluate(() => { KRPG.darkExit.cur().b.sel = []; });
      for (const i of m) await click(`#darkexit button[data-p="${i}"]`);
      if (g === 1 && k === 2) await page.screenshot({ path: `${out}/darkexit2.png` });
      await click('#darkexit button[data-go="cross"]');
    }
  }
  const r = await page.evaluate(id => ({ ev: __dx.slice(), cur: KRPG.darkExit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#darkexit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
