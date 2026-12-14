// 중앙시장 전단지: finish(남은 길), make(아무렇게나 걸으면 막힘), 옆 칸만, 무르기, 처음부터(무른 수 더함), 친구 한 번, 무른 수 적으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.flyerroute.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&flyerrouteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.flyerRoute && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.flyerRoute, bad = [];
    const P = { W: 5, block: Array(25).fill(0), start: 0 };
    const f = F.finish(P, [0]); if (!f || f.length !== 24) bad.push("finish");
    if (F.finish({ ...P, start: 5 }, [5, 6, 1, 2]) !== null) bad.push("dead");
    const m = F.make("x1"); if (!m || m[0].W !== 5 || m[1].W !== 6) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fr = []; KRPG.on("flyerRoute", e => __fr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.flyerRoute.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#flyerroute button[data-mate="${a.id}"]`);
  await click('#flyerroute button[data-go="start"]');
  await click('#flyerroute button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.flyerRoute.cur().path.length, hb: !!document.querySelector('#flyerroute button[data-go="hint"]'), say: document.querySelector("#flyerroute .say")?.textContent }));
  if (h.n !== 2 || h.hb || !/막다른/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await click('#flyerroute button[data-go="undo"]');
  const u = await page.evaluate(() => ({ n: KRPG.flyerRoute.cur().path.length, b: KRPG.flyerRoute.cur().back }));
  if (u.n !== 1 || u.b !== 1) throw Error("undo " + JSON.stringify(u));
  await page.screenshot({ path: `${out}/flyerroute.png` });
  for (let k = 0; k < 2; k++) {
    const f = await page.evaluate(() => { const c = KRPG.flyerRoute.cur(); return KRPG.flyerRoute.finish(c.ps[c.i], c.path); });
    for (const i of f) await click(`#flyerroute button[data-cell="${i}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __fr.slice(), cur: KRPG.flyerRoute.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#flyerroute .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 17000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
