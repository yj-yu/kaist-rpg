// 마블링 번지기: paint, solve(IDA*), greedy가 둘 이상 손해인 판, 같은 색은 못 고름, 무르기, 처음부터, 친구 한 번, 가장 적은 +1 안이면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.inkflood.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&inkfloodany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.inkFlood && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.inkFlood, bad = [];
    // 2x2: 0 1 / 1 2 -> 1 칠하면 셋, 2 칠하면 끝. 가장 적게 2
    const g = [0, 1, 1, 2];
    if (T.paint(g, 2, 1).join() !== "1,1,1,2" || T.solve(g, 2).length !== 2) bad.push("tiny");
    const m = T.make("x1"); if (!m || m.some(p => T.greedy(p.g, p.n, p.C) < p.best + 2 || T.solve(p.g, p.n).length !== p.best)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ik = []; KRPG.on("inkFlood", e => __ik.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.inkFlood.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#inkflood button[data-mate="${a.id}"]`);
  await click('#inkflood button[data-go="start"]');
  const s0 = await page.evaluate(() => { const c = KRPG.inkFlood.cur(); return { g0: c.g[0], dis: document.querySelector(`#inkflood button[data-col="${c.g[0]}"]`).disabled }; });
  const other = (s0.g0 + 1) % 4;
  await click(`#inkflood button[data-col="${other}"]`);
  const s1 = await page.evaluate(() => { const c = KRPG.inkFlood.cur(); return { m: c.moves, g0: c.g[0] }; });
  await click('#inkflood button[data-go="undo"]');
  const s2 = await page.evaluate(() => { const c = KRPG.inkFlood.cur(); return { m: c.moves, g0: c.g[0] }; });
  if (!s0.dis || s1.m !== 1 || s1.g0 !== other || s2.m !== 0 || s2.g0 !== s0.g0) throw Error("drop " + JSON.stringify([s0, s1, s2]));
  await click(`#inkflood button[data-col="${other}"]`);
  await click('#inkflood button[data-go="reset"]');
  const r0 = await page.evaluate(() => KRPG.inkFlood.cur().moves);
  if (r0 !== 0) throw Error("reset " + r0);
  await click('#inkflood button[data-go="hint"]');
  const h = await page.evaluate(() => ({ m: KRPG.inkFlood.cur().moves, hb: !!document.querySelector('#inkflood button[data-go="hint"]'), say: document.querySelector("#inkflood .say")?.textContent }));
  if (h.m !== 1 || h.hb || !/길이 열리는/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/inkflood.png` });
  for (let g = 0; g < 40; g++) {
    const s = await page.evaluate(() => { const c = KRPG.inkFlood.cur(); if (!c) return null; return KRPG.inkFlood.solve(c.g, c.ps[c.i].n)[0]; });
    if (s == null) break;
    await click(`#inkflood button[data-col="${s}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __ik.slice(), cur: KRPG.inkFlood.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#inkflood .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
