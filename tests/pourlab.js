// 화학과 용액 준비: apply(채우기, 비우기, 붓기), solve(BFS 가장 짧은 길), 친구 한 수(판마다 한 번), 처음부터, 가장 적게 맞추면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pourlab.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pourlabany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pourLab && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.pourLab, bad = [], cap = [8, 5, 3];
    if (JSON.stringify(P.apply(cap, [8, 0, 0], "p:0:1")) !== "[3,5,0]") bad.push("pour");
    if (JSON.stringify(P.apply(cap, [2, 4, 0], "p:1:2")) !== "[2,1,3]") bad.push("partial");
    if (P.apply(cap, [0, 0, 0], "e:0") !== null || P.apply(cap, [8, 0, 0], "f:0") !== null) bad.push("noop");
    const s = P.solve([5, 3], [0, 0], 4); if (!s || s.length !== 6) bad.push("solve " + JSON.stringify(s));
    const m = P.make("x1"); if (!m || m[0].best < 5 || m[1].best < 6) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pl = []; KRPG.on("pourLab", e => __pl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pourLab.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.balance?.() ?? null };
  });
  await click(`#pourlab button[data-mate="${a.id}"]`);
  await click('#pourlab button[data-go="start"]');
  await click('#pourlab button[data-act="f:0"]');
  await click('#pourlab button[data-go="reset"]');
  const r0 = await page.evaluate(() => ({ v: KRPG.pourLab.cur().v.join(), n: KRPG.pourLab.cur().moves }));
  if (r0.v !== "0,0,0" || r0.n !== 0) throw Error("reset " + JSON.stringify(r0));
  await click('#pourlab button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.pourLab.cur().moves, hb: !!document.querySelector('#pourlab button[data-go="hint"]'), say: document.querySelector("#pourlab .say")?.textContent }));
  if (h.n !== 1 || h.hb || !/네 차례/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await click('#pourlab button[data-act="p:0:1"]').catch(() => {});
  await click('#pourlab button[data-go="reset"]');
  await page.screenshot({ path: `${out}/pourlab.png` });
  for (let k = 0; k < 2; k++) {
    const p = await page.evaluate(() => { const c = KRPG.pourLab.cur(), P = c.ps[c.i]; return KRPG.pourLab.solve(P.cap, c.v, P.T); });
    for (const x of p) await click(`#pourlab button[data-act="${x}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __pl.slice(), cur: KRPG.pourLab.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#pourlab .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
