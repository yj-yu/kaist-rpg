// 아름관 생일 파티 파이 나누기(이집트 분수): solve, greedy, make, 더하기, 겹침/눈금 거절, 빼기, 넘침/덜참/종류 많음 점검, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.piecut.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&piecutany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pieCut && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const put = k => page.evaluate(k => { document.getElementById("piecut-k").value = k; document.querySelector('#piecut button[data-go="add"]').click(); }, k);
  const v = await page.evaluate(() => {
    const P = KRPG.pieCut, bad = [];
    if (P.solve(4, 17, 600, 4)?.join() !== "5,30,510" || P.greedy(4, 17).length !== 4) bad.push("4/17");
    if (P.solve(1, 3, 60, 4)?.join() !== "3" || P.solve(2, 3, 60, 4)?.join() !== "2,6") bad.push("small");
    const m = P.make("x1"); if (!m || m[0].D !== 60 || m[1].D !== 120 || m[0].opt < 3) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pc = []; KRPG.on("pieCut", e => __pc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pieCut.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#piecut button[data-mate="${a.id}"]`);
  await click('#piecut button[data-go="start"]');
  const P0 = await page.evaluate(() => KRPG.pieCut.cur().ps[0]);
  // 눈금 밖, 겹침 거절
  await put(P0.D + 1); await put(2); await put(2);
  let ks = await page.evaluate(() => KRPG.pieCut.cur().ks);
  if (ks.join() !== "2") throw Error("add " + ks);
  await click('#piecut button[data-k="2"]');
  ks = await page.evaluate(() => KRPG.pieCut.cur().ks);
  if (ks.length) throw Error("drop " + ks);
  // 덜 참 점검
  await put(P0.sol[0]); await click('#piecut button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.pieCut.cur().miss, say: document.querySelector("#piecut .say")?.textContent }));
  if (c1.miss !== 1 || !/덜 찼어요/.test(c1.say || "")) throw Error("under " + JSON.stringify(c1));
  await page.screenshot({ path: `${out}/piecut.png` });
  await click('#piecut button[data-go="reset"]');
  await click('#piecut button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.pieCut.cur(); return { hb: !!document.querySelector('#piecut button[data-go="hint"]'), say: document.querySelector("#piecut .say")?.textContent, hinted: c.hinted, ks: c.ks }; });
  if (h.hb || h.hinted !== 0 || h.ks.length !== 1 || !/부스러기/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.pieCut.cur(); return c.ps[c.i].sol; });
    await click('#piecut button[data-go="reset"]');
    for (const k of sol) await put(k);
    if (g === 1) await page.screenshot({ path: `${out}/piecut2.png` });
    await click('#piecut button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __pc.slice(), cur: KRPG.pieCut.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#piecut .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
