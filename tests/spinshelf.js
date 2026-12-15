// 중앙시장 회전 진열대(2x2 회전 순열 퍼즐): rot, dist, next, make, 돌리기, 무르기, 횟수 넘김, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.spinshelf.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&spinshelfany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.spinShelf && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const S = KRPG.spinShelf, bad = [], g = [0, 1, 2, 3, 4, 5, 6, 7];
    if (S.rot(g, 0).join("") !== "40235167" || S.dist(g) !== 0 || S.dist(S.rot(g, 1)) !== 3) bad.push("rot");
    if (S.next(S.rot(S.rot(S.rot(g, 2), 2), 2)) !== 2) bad.push("next");
    const m = S.make("x1"); if (!m || m[0].opt < 6 || m[0].opt > 8 || m[1].opt < 10 || m[1].lim !== m[1].opt + 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ss = []; KRPG.on("spinShelf", e => __ss.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.spinShelf.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#spinshelf button[data-mate="${a.id}"]`);
  await click('#spinshelf button[data-go="start"]');
  const s0 = await page.evaluate(() => KRPG.spinShelf.cur().b.s.join(""));
  await click('#spinshelf button[data-spin="1"]');
  let b = await page.evaluate(() => KRPG.spinShelf.cur().b);
  if (b.log.length !== 1 || b.s.join("") === s0) throw Error("spin " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/spinshelf.png` });
  await click('#spinshelf button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.spinShelf.cur().b);
  if (b.log.length || b.s.join("") !== s0) throw Error("undo " + JSON.stringify(b));
  for (let k = 0; k < 20; k++) { const miss = await page.evaluate(() => KRPG.spinShelf.cur().miss); if (miss) break; await click('#spinshelf button[data-spin="0"]'); }
  const t1 = await page.evaluate(() => ({ miss: KRPG.spinShelf.cur().miss, n: KRPG.spinShelf.cur().b.log.length, say: document.querySelector("#spinshelf .say")?.textContent }));
  if (t1.miss !== 1 || t1.n || !/팔이 저려요/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#spinshelf button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.spinShelf.cur(); return { hb: !!document.querySelector('#spinshelf button[data-go="hint"]'), say: document.querySelector("#spinshelf .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/한쪽 끝부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 20; k++) {
      const w = await page.evaluate(gi => { const c = KRPG.spinShelf.cur(); if (!c || c.i !== gi) return -1; return KRPG.spinShelf.next(c.b.s); }, g);
      if (w < 0) break; if (g === 1 && k === 4) await page.screenshot({ path: `${out}/spinshelf2.png` });
      await click(`#spinshelf button[data-spin="${w}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __ss.slice(), cur: KRPG.spinShelf.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#spinshelf .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
