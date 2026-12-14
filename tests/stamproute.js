// 스탬프 투어(넘브릭스): verdict(끊김, 번호, 남음), count 답 하나, 칸 눌러 잇고 되돌리기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stamproute.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stamprouteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stampRoute && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = c => click(`#stamproute button[data-cell="${c}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.stampRoute, bad = [];
    // 2x2: 0 1 / 2 3. 1번 0, 4번 2 -> 0,1,3,2 하나뿐
    const P = { n: 2, clue: [1, 0, 4, 0] };
    const c = T.count(P); if (c.sols !== 1 || c.found.join() !== "0,1,3,2") bad.push("count " + JSON.stringify(c));
    if (T.count({ n: 2, clue: [1, 0, 0, 0] }).sols !== 2) bad.push("count2");
    if (!T.verdict(P, [0, 1, 3, 2]).ok) bad.push("ok");
    if (T.verdict(P, [0, 3]).jump == null) bad.push("jump");
    if (T.verdict(P, [0, 2]).clue !== 2) bad.push("clue");
    if (T.verdict(P, [0, 1, 3]).left !== 1) bad.push("left");
    const m = T.make("x1"); if (m.some(p => T.count(p).sols !== 1 || !T.verdict(p, p.sol).ok)) bad.push("make");
    if (m[0].clue.filter(x => x).length > 6 || m[1].clue.filter(x => x).length > 8) bad.push("clues");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sr = []; KRPG.on("stampRoute", e => __sr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stampRoute.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stamproute button[data-mate="${a.id}"]`);
  await click('#stamproute button[data-go="start"]');
  const sol0 = await page.evaluate(() => KRPG.stampRoute.cur().ps[0].sol);
  await tap(sol0[1]); await tap(sol0[2]);
  const l2 = await page.evaluate(() => KRPG.stampRoute.cur().path.length);
  await tap(sol0[1]);
  const l1 = await page.evaluate(() => KRPG.stampRoute.cur().path.length);
  await click('#stamproute button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.stampRoute.cur().miss, say: document.querySelector("#stamproute .say")?.textContent }));
  if (l2 !== 3 || l1 !== 2 || c1.miss !== 1 || !/아직 안 들른/.test(c1.say || "")) throw Error("tap " + JSON.stringify([l2, l1, c1]));
  await click('#stamproute button[data-go="hint"]');
  const h = await page.evaluate(() => ({ len: KRPG.stampRoute.cur().path.length, hb: !!document.querySelector('#stamproute button[data-go="hint"]'), say: document.querySelector("#stamproute .say")?.textContent }));
  if (h.len !== 3 || h.hb || !/구석 부스/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/stamproute.png` });
  await click('#stamproute button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.stampRoute.cur(); return c.ps[c.i].sol; });
    for (let k = 1; k < sol.length; k++) await tap(sol[k]);
    if (g === 1) await page.screenshot({ path: `${out}/stamproute2.png` });
    await click('#stamproute button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sr.slice(), cur: KRPG.stampRoute.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stamproute .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
