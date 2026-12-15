// 골목 눈길 샛길(다리 없애기): bridges, best, naive, make, 샛길 트기/닫기, 주황 남음/샛길 많음 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.snowlink.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&snowlinkany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.snowLink && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const link = k => page.evaluate(k => { const g = document.querySelector(`#snowlink g[data-link="${k}"]`); if (!g) throw Error("no link " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const S = KRPG.snowLink, bad = [];
    if (S.bridges(4, [[0, 1], [1, 2], [2, 0], [2, 3]]).join() !== "3" || S.bridges(3, [[0, 1], [1, 2], [2, 0]]).length) bad.push("bridges");
    const P = { n: 4, E: [[0, 1], [1, 2], [2, 3]], C: [[0, 2], [1, 3], [0, 3]] };
    if (S.best(P)?.join() !== "2") bad.push("best");
    const m = S.make("x1"); if (!m || m[0].n !== 8 || m[1].n !== 10 || S.naive(m[1]) <= m[1].opt) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sl = []; KRPG.on("snowLink", e => __sl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.snowLink.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#snowlink button[data-mate="${a.id}"]`);
  await click('#snowlink button[data-go="start"]');
  await link(0); let on = await page.evaluate(() => KRPG.snowLink.cur().on);
  if (on.join() !== "0") throw Error("open " + on);
  await link(0); on = await page.evaluate(() => KRPG.snowLink.cur().on);
  if (on.length) throw Error("close " + on);
  // 샛길을 다 트면 주황은 없지만 너무 많다
  const nc = await page.evaluate(() => KRPG.snowLink.cur().ps[0].C.length);
  for (let k = 0; k < nc; k++) await link(k);
  await click('#snowlink button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.snowLink.cur().miss, say: document.querySelector("#snowlink .say")?.textContent }));
  if (c1.miss !== 1 || !/샛길을 \d+개 텄어요/.test(c1.say || "")) throw Error("many " + JSON.stringify(c1));
  await click('#snowlink button[data-go="reset"]');
  await page.screenshot({ path: `${out}/snowlink.png` });
  await click('#snowlink button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.snowLink.cur(); return { hb: !!document.querySelector('#snowlink button[data-go="hint"]'), say: document.querySelector("#snowlink .say")?.textContent, hinted: c.hinted, on: c.on, sol: c.ps[0].sol }; });
  if (h.hb || h.hinted !== 0 || h.on.length !== 1 || !h.sol.includes(h.on[0]) || !/막다른 골목/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.snowLink.cur(); return { sol: c.ps[c.i].sol, on: c.on }; });
    for (const k of st.sol) if (!st.on.includes(k)) await link(k);
    if (g === 1) await page.screenshot({ path: `${out}/snowlink2.png` });
    await click('#snowlink button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sl.slice(), cur: KRPG.snowLink.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#snowlink .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
