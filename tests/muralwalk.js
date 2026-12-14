// 벽화 골목: score(꺾기 값), best DP, greedy 손해, 칸 눌러 잇고 되돌리기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.muralwalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&muralwalkany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.muralWalk && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = c => click(`#muralwalk button[data-cell="${c}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.muralWalk, bad = [];
    // 3x3: 0 9 0 / 0 9 0 / 0 9 0 -> 오른쪽, 아래, 아래, 오른쪽: 18 - 6 = 12
    const P = { n: 3, v: [0, 9, 0, 0, 9, 0, 0, 9, 0] };
    if (T.score(P, [0, 1, 4, 7, 8]) !== 21) bad.push("score " + T.score(P, [0, 1, 4, 7, 8]));
    if (T.score(P, [0, 2]) !== null) bad.push("jump");
    const b = T.best(P); if (b.s !== 21 || b.path.join() !== "0,1,4,7,8") bad.push("best " + JSON.stringify(b));
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).s !== p.best || T.greedy(p) >= p.best || T.score(p, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mw = []; KRPG.on("muralWalk", e => __mw.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.muralWalk.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#muralwalk button[data-mate="${a.id}"]`);
  await click('#muralwalk button[data-go="start"]');
  const sol0 = await page.evaluate(() => KRPG.muralWalk.cur().ps[0].sol);
  await tap(sol0[1]); await tap(sol0[2]);
  const l2 = await page.evaluate(() => KRPG.muralWalk.cur().path.length);
  await tap(sol0[1]);
  const l1 = await page.evaluate(() => KRPG.muralWalk.cur().path.length);
  await click('#muralwalk button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.muralWalk.cur().miss, say: document.querySelector("#muralwalk .say")?.textContent }));
  if (l2 !== 3 || l1 !== 2 || c1.miss !== 1 || !/출구/.test(c1.say || "")) throw Error("tap " + JSON.stringify([l2, l1, c1]));
  await click('#muralwalk button[data-go="hint"]');
  const h = await page.evaluate(() => ({ len: KRPG.muralWalk.cur().path.length, hb: !!document.querySelector('#muralwalk button[data-go="hint"]'), say: document.querySelector("#muralwalk .say")?.textContent }));
  if (h.len !== 3 || h.hb || !/두 번 꺾으면/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/muralwalk.png` });
  await click('#muralwalk button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.muralWalk.cur(); return c.ps[c.i].sol; });
    for (let k = 1; k < sol.length; k++) await tap(sol[k]);
    if (g === 1) await page.screenshot({ path: `${out}/muralwalk2.png` });
    await click('#muralwalk button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __mw.slice(), cur: KRPG.muralWalk.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#muralwalk .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
