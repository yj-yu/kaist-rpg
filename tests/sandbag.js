// 모래주머니(최소 절단): flow, leaks, 입구 막기 손해, 물길 눌러 막기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sandbag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sandbagany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sandBag && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = k => page.evaluate(k => { const g = document.querySelector(`#sandbag g[data-ch="${k}"]`); if (!g) throw Error("no ch " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const T = KRPG.sandBag, bad = [];
    // 갈림목 2개(1x2): S-0(5), 0-1(1), 1-T(5) -> 최소 1
    const P = { w: 2, h: 1, E: [[2, 0, 5], [0, 1, 1], [1, 3, 5]] };
    const f = T.flow(P); if (f.f !== 1 || f.cut.join() !== "0,1,0") bad.push("flow " + JSON.stringify(f));
    if (!T.leaks(P, [0, 0, 0]) || T.leaks(P, [0, 1, 0])) bad.push("leaks");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { const c = T.flow(p).cut; if (T.leaks(p, c) || T.flow(p).f !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sg = []; KRPG.on("sandBag", e => __sg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sandBag.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#sandbag button[data-mate="${a.id}"]`);
  await click('#sandbag button[data-go="start"]');
  await tap(0);
  const g1 = await page.evaluate(() => KRPG.sandBag.cur().b[0]);
  await click('#sandbag button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.sandBag.cur().miss, say: document.querySelector("#sandbag .say")?.textContent }));
  if (g1 !== 1 || c1.miss !== 1 || !/새는 길/.test(c1.say || "")) throw Error("tap " + JSON.stringify([g1, c1]));
  await click('#sandbag button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#sandbag button[data-go="hint"]'), say: document.querySelector("#sandbag .say")?.textContent, hinted: KRPG.sandBag.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/허리를 찾아/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/sandbag.png` });
  await click('#sandbag button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.sandBag.cur(); return { cut: KRPG.sandBag.flow(c.ps[c.i]).cut, b: c.b.slice() }; });
    for (let k = 0; k < st.cut.length; k++) if (st.cut[k] !== st.b[k]) await tap(k);
    if (g === 1) await page.screenshot({ path: `${out}/sandbag2.png` });
    await click('#sandbag button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sg.slice(), cur: KRPG.sandBag.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#sandbag .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
