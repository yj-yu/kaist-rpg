// 중간에서 만나: fair 순수(가장 긴 시간이 가장 짧은 곳), 단톡방 제안, 공평한 곳 고르기, 그 동네 버스 도착하면 넷이 만남
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.midpoint.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&midpointany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => { if (!(window.KRPG && KRPG.midpoint && KRPG.transit && KRPG.specials?.list?.().length > 5)) return false; KRPG.transit.load?.(); return (KRPG.transit.places?.() || []).length >= 12; }, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.midpoint, P = { a: { x: 0, z: 0 }, b: { x: 4000, z: 0 }, c: { x: 2000, z: 0 }, d: { x: 9000, z: 0 } };
    const f = M.fair(["a", "b", "a"], ["a", "c", "d"], P);
    return { m0: M.mins(P.a, P.a), m1: M.mins(P.a, P.b), best: f.best, t: f.t };
  });
  if (v.m0 !== 0 || v.m1 !== 22 || JSON.stringify(v.best) !== "[1]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mp = []; KRPG.on("midpoint", e => __mp.push(e));
    const ids = KRPG.specials.list().slice(1, 9).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    let c = null; for (let k = 0; k + 3 <= ids.length && !c; k++) c = KRPG.midpoint.offer(ids.slice(k, k + 3));
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.midpoint.open();
    return { c, p0: c ? c.ids.map(id => KRPG.bonds.score(id)) : [] };
  });
  if (!a.c || a.c.cands.length < 3) throw Error("offer " + JSON.stringify(a));
  const best = await page.evaluate(() => { const c = KRPG.midpoint.cur(), P = {}; for (const p of KRPG.transit.places()) P[p.id] = p; return KRPG.midpoint.fair(c.homes, c.cands, P).best[0]; });
  await page.screenshot({ path: `${out}/midpoint.png` });
  await click(`#midpoint button[data-cand="${best}"]`);
  const hood = await page.evaluate(() => { const c = KRPG.midpoint.cur(); return c.cands[c.pick]; });
  await page.evaluate(to => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to, mode: "bus" }); }, hood);
  await page.waitForFunction(() => __mp.length === 1, null, { timeout: 8000 });
  const r = await page.evaluate(ids => ({ s: KRPG.midpoint.state, ev: __mp.slice(), p: ids.map(id => KRPG.bonds.score(id)), dlg: !!document.querySelector("#midpoint[open]") }), a.c.ids);
  if (!r.ev[0].fair || r.ev[0].hood !== hood || r.s.fair !== 1 || r.s.met !== 1 || r.s.cur || !r.dlg || r.p.some((x, i) => x < a.p0[i] + 3)) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
