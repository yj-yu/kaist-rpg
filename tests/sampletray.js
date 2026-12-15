// 시료 트레이 라벨(수구루): clash, count, make(답 하나), 번호 돌리기, 미리 붙은 칸 고정, 빈칸/겹침 점검, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sampletray.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sampletrayany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sampleTray && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.sampleTray, bad = [];
    const P = { n: 2, reg: [0, 0, 1, 1], size: [2, 2] };
    if (T.clash(P, [1, 2, 2, 1]).size !== 4 || T.count(P, [0, 0, 0, 0], 3).found !== 0) bad.push("2x2");
    const Q = { n: 3, reg: [0, 0, 0, 1, 1, 1, 2, 2, 2], size: [3, 3, 3] };
    if (T.count(Q, [1, 2, 3, 0, 0, 0, 0, 0, 0], 3).found !== 0) bad.push("3x3");
    const m = T.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || T.count(m[1], m[1].given, 3).found !== 1 || T.clash(m[0], m[0].sol).size) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("sampleTray", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sampleTray.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#sampletray button[data-mate="${a.id}"]`);
  await click('#sampletray button[data-go="start"]');
  const P0 = await page.evaluate(() => KRPG.sampleTray.cur().ps[0]);
  const gi = P0.given.findIndex(x => x), ei = P0.given.findIndex(x => !x);
  await click(`#sampletray button[data-cell="${gi}"]`); await click(`#sampletray button[data-cell="${ei}"]`);
  let vv = await page.evaluate(() => KRPG.sampleTray.cur().v);
  if (vv[gi] !== P0.given[gi] || vv[ei] !== 1) throw Error("tap " + JSON.stringify([vv[gi], vv[ei]]));
  await click('#sampletray button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.sampleTray.cur().miss, say: document.querySelector("#sampletray .say")?.textContent }));
  if (c1.miss !== 1 || !/빈칸이/.test(c1.say || "")) throw Error("empty " + JSON.stringify(c1));
  const fill = async g => {
    const P = await page.evaluate(() => { const c = KRPG.sampleTray.cur(); return c.ps[c.i]; });
    for (let i = 0; i < P.sol.length; i++) {
      if (P.given[i]) continue;
      for (let k = 0; k < 7; k++) { const x = await page.evaluate(i => KRPG.sampleTray.cur().v[i], i); if (x === P.sol[i]) break; await click(`#sampletray button[data-cell="${i}"]`); }
    }
  };
  await click('#sampletray button[data-go="reset"]');
  await click('#sampletray button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.sampleTray.cur(); return { hb: !!document.querySelector('#sampletray button[data-go="hint"]'), say: document.querySelector("#sampletray .say")?.textContent, hinted: c.hinted, n: c.v.filter(x => x).length, g: c.ps[0].given.filter(x => x).length }; });
  if (h.hb || h.hinted !== 0 || h.n !== h.g + 1 || !/작은 구역부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/sampletray.png` });
  await fill(0); await click('#sampletray button[data-go="check"]');
  await fill(1); await page.screenshot({ path: `${out}/sampletray2.png` }); await click('#sampletray button[data-go="check"]');
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.sampleTray.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#sampletray .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
