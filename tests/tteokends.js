// 경로당 양 끝 떡 집기(끝에서 집기 게임): best, move, greedy, make, 집기, 할머니 최선 응수, 큰 접시만 집으면 짐, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tteokends.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&tteokendsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tteokEnds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.tteokEnds, bad = [];
    if (T.best([3, 9, 1, 2]) !== 11 || T.greedy([3, 9, 1, 2]) !== 5 || T.move([3, 9, 1, 2], 0, 3) !== 1) bad.push("small");
    if (T.best([5]) !== 5 || T.best([1, 2]) !== 2) bad.push("tiny");
    const m = T.make("x1"); if (!m || m[0].v.length !== 8 || m[1].v.length !== 10 || m[1].opt - T.greedy(m[1].v) < 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__te = []; KRPG.on("tteokEnds", e => __te.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.tteokEnds.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#tteokends button[data-mate="${a.id}"]`);
  await click('#tteokends button[data-go="start"]');
  // 한 번 집으면 할머니도 바로 집는다
  await page.evaluate(() => { const b = KRPG.tteokEnds.cur().b, v = KRPG.tteokEnds.cur().ps[0].v; window.__s0 = v[b.lo] >= v[b.hi] ? 0 : 1; });
  await page.evaluate(() => document.querySelector(`#tteokends button[data-side="${__s0}"]`).click());
  const b1 = await page.evaluate(() => KRPG.tteokEnds.cur().b);
  if (b1.log.length !== 2 || b1.hi - b1.lo !== 5) throw Error("turn " + JSON.stringify(b1));
  await page.screenshot({ path: `${out}/tteokends.png` });
  // 큰 접시만 계속 집으면 진다
  for (let k = 0; k < 6; k++) {
    const s = await page.evaluate(() => { const c = KRPG.tteokEnds.cur(); if (c.miss) return -1; const v = c.ps[0].v, b = c.b; return v[b.lo] >= v[b.hi] ? 0 : 1; });
    if (s < 0) break; await click(`#tteokends button[data-side="${s}"]`);
  }
  const l1 = await page.evaluate(() => ({ miss: KRPG.tteokEnds.cur().miss, i: KRPG.tteokEnds.cur().i, say: document.querySelector("#tteokends .say")?.textContent }));
  if (l1.miss !== 1 || l1.i !== 0 || !/모을 수 있었어요/.test(l1.say || "")) throw Error("lost " + JSON.stringify(l1));
  await click('#tteokends button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.tteokEnds.cur(); return { hb: !!document.querySelector('#tteokends button[data-go="hint"]'), say: document.querySelector("#tteokends .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/드러나는지/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 6; k++) {
      const s = await page.evaluate(gi => { const c = KRPG.tteokEnds.cur(); if (!c || c.i !== gi) return -1; return KRPG.tteokEnds.move(c.ps[c.i].v, c.b.lo, c.b.hi); }, g);
      if (s < 0) break; if (g === 1 && k === 2) await page.screenshot({ path: `${out}/tteokends2.png` });
      await click(`#tteokends button[data-side="${s}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __te.slice(), cur: KRPG.tteokEnds.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#tteokends .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
