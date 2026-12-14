// 서열 정렬: score, best(DP), greedy 손해, 빈칸 넣고 빼기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정, 건물 카드
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seqalign.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seqalignany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seqAlign && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.seqAlign, bad = [];
    if (T.score("ACGT".split(""), "AC-T".split("")) !== 4) bad.push("score1");
    if (T.score("ACG".split(""), "A".split("")) !== -2) bad.push("score2");
    const o = T.best("GATTACA", "GTTACA"); if (o.s !== 10 || T.score(o.t, o.b) !== 10) bad.push("best " + JSON.stringify(o));
    const m = T.make("x1"); if (!m) bad.push("make null");
    else m.forEach(p => { const o = T.best(p.a, p.b); if (o.s !== p.best || T.score(p.a.split(""), p.b.split("")) > p.best - 4 || T.greedy(p.a, p.b) > p.best - 2) bad.push("make " + JSON.stringify(p)); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sa = []; KRPG.on("seqAlign", e => __sa.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.seqAlign.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash ?? null };
  });
  await click(`#seqalign button[data-mate="${a.id}"]`);
  await click('#seqalign button[data-go="start"]');
  await click('#seqalign button[data-r="0"][data-k="2"]');
  const g1 = await page.evaluate(() => KRPG.seqAlign.cur().rows[0][2]);
  await click('#seqalign button[data-r="0"][data-k="2"]');
  const g0 = await page.evaluate(() => KRPG.seqAlign.cur().rows[0].join("") === KRPG.seqAlign.cur().ps[0].a);
  await click('#seqalign button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.seqAlign.cur().miss, say: document.querySelector("#seqalign .say")?.textContent }));
  if (g1 !== "-" || !g0 || c1.miss !== 1 || !/최고점/.test(c1.say || "")) throw Error("tap " + JSON.stringify([g1, g0, c1]));
  await click('#seqalign button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.seqAlign.cur(), P = c.ps[0]; return { a: c.rows[0].filter(x => x !== "-").join("") === P.a, b: c.rows[1].filter(x => x !== "-").join("") === P.b, hb: !!document.querySelector('#seqalign button[data-go="hint"]'), say: document.querySelector("#seqalign .say")?.textContent }; });
  if (!h.a || !h.b || h.hb || !/빈칸 하나가/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/seqalign.png` });
  for (let g = 0; g < 2; g++) {
    await page.evaluate(() => { const c = KRPG.seqAlign.cur(), P = c.ps[c.i], o = KRPG.seqAlign.best(P.a, P.b); c.rows = [o.t.slice(), o.b.slice()]; KRPG.seqAlign.open(); });
    if (g === 1) await page.screenshot({ path: `${out}/seqalign2.png` });
    await click('#seqalign button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sa.slice(), cur: KRPG.seqAlign.cur(), p: KRPG.bonds.score(id), st: KRPG.seqAlign.state, say: document.querySelector("#seqalign .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || r.st.earned !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  // 건물 카드
  const card = await page.evaluate(() => { const B = KRPG.buildings?.find?.(x => x.b?.d === "E7"); if (!B) return "noB"; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("visit", { B }); return !!document.getElementById("seqalign-card") || (document.getElementById("card")?.hidden ? "hidden" : "nocard"); });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say, card };
};
