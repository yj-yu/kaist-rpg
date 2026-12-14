// 엑스포 셔틀 배차(DAG 최소 경로 덮개): cover, firstFit와 earliest 손해, 운행 누르고 차 눌러 배정, 못 잇는 차 거절, 빼기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.expovan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&expovanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.expoVan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const trip = j => click(`#expovan button[data-trip="${j}"]`), car = k => click(`#expovan div[data-car="${k}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.expoVan, bad = [];
    const tt = [[0, 5, 5, 5], [5, 0, 5, 5], [5, 5, 0, 5], [5, 5, 5, 0]];
    // 0: 0~10 정류장0→1, 1: 15~25 1→2(이어짐), 2: 12~22 0→1(5분 이동 필요해 0 뒤로 못 감)
    const P = { tt, trips: [{ s: 0, d: 10, fr: 0, to: 1 }, { s: 15, d: 10, fr: 1, to: 2 }, { s: 12, d: 10, fr: 0, to: 1 }] };
    if (!T.fits(P, 0, 1) || T.fits(P, 0, 2) || T.cover(P).k !== 2) bad.push("cover");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.firstFit(p) <= p.k || T.earliest(p) <= p.k || T.cover(p).k !== p.k) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ev = []; KRPG.on("expoVan", e => __ev.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.expoVan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#expovan button[data-mate="${a.id}"]`);
  await click('#expovan button[data-go="start"]');
  // 같은 차에 못 잇는 두 운행
  const pair = await page.evaluate(() => { const T = KRPG.expoVan, P = T.cur().ps[0], n = P.trips.length; for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) if (!T.fits(P, x, y) && !T.fits(P, y, x)) return [x, y]; return null; });
  await trip(pair[0]); await car(0); await trip(pair[1]); await car(0);
  const f = await page.evaluate(() => ({ at: Object.keys(KRPG.expoVan.cur().at).length, say: document.querySelector("#expovan .say")?.textContent }));
  await trip(pair[0]);
  const o = await page.evaluate(() => Object.keys(KRPG.expoVan.cur().at).length);
  await click('#expovan button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.expoVan.cur().miss, say: document.querySelector("#expovan .say")?.textContent }));
  if (f.at !== 1 || !/못 대요/.test(f.say || "") || o !== 0 || c1.miss !== 1 || !/차가 없어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([f, o, c1]));
  await click('#expovan button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#expovan button[data-go="hint"]'), say: document.querySelector("#expovan .say")?.textContent, hinted: KRPG.expoVan.cur().hinted, n: Object.keys(KRPG.expoVan.cur().at).length }));
  if (h.hb || h.hinted !== 0 || h.n !== 1 || !/다음 출발지가 가까운 차/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/expovan.png` });
  await click('#expovan button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.expoVan.cur(); return c.ps[c.i].sol; });
    for (let k = 0; k < sol.length; k++) for (const j of sol[k]) { await trip(j); await car(k); }
    if (g === 1) await page.screenshot({ path: `${out}/expovan2.png` });
    await click('#expovan button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ev.slice(), cur: KRPG.expoVan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#expovan .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 20000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
