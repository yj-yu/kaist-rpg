// 돌탑: stable 순수(받침 계수, 여러 층 무게중심), 친구와 쌓고 마무리(우정 +2), 하루 한 번, 크게 비키면 와르르
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stonetower.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stoneany=1&stonewind=0&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stoneTower && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const T = KRPG.stoneTower, F = (w, x, kind = "flat", h = 1) => ({ w, h, kind, x });
    return [T.stable([F(4, 0), F(2, 1.9, "round", 2)]), T.stable([F(4, 0), F(2, 2.1, "round", 2)]), T.stable([F(2, 0, "round", 2), F(4, .4)]), T.stable([F(6, 0), F(4, 2.5), F(4, 3.5)]), T.stable([F(6, 0), F(4, 1), F(4, 3.5)])]; });
  if (JSON.stringify(v) !== "[-1,0,0,-1,1]") throw Error("stable " + JSON.stringify(v));
  const ws = await page.evaluate(() => { const bad = []; for (let k = 0; k < 50; k++) for (const s of KRPG.stoneTower.stones("t" + k)) if (s.w < 2 || s.w > 6) bad.push(s.w); return bad; });
  if (ws.length) throw Error("widths " + ws);
  const a = await page.evaluate(() => { const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stoneTower.open(); return { id, p0: KRPG.bonds.score(id) }; });
  await click(`#stonetower button[data-mate="${a.id}"]`);
  await click("#stonetower button[data-go]");
  const order = await page.evaluate(() => KRPG.stoneTower.cur().pool.map((s, i) => [s, i]).filter(([s]) => s.kind === "flat").sort((p, q) => q[0].w - p[0].w).map(p => p[1]));
  for (const i of order.slice(0, 3)) { await click(`#stonetower button[data-stone="${i}"]`); await click("#stonetower button[data-place]"); }
  await page.screenshot({ path: `${out}/stonetower.png` });
  await click("#stonetower button[data-stop]");
  const b = await page.evaluate(id => ({ s: KRPG.stoneTower.state, p: KRPG.bonds.score(id), again: KRPG.stoneTower.start(), txt: document.querySelector("#stonetower").innerText }), a.id);
  if (b.s.last.n !== Math.min(3, order.length) || b.s.last.fell || b.p - a.p0 < 2 || b.again !== null || !b.txt.includes("소원")) throw Error("stack " + JSON.stringify({ b, order }));
  const c = await page.evaluate(() => { KRPG.clock.advance(1440); const T = KRPG.stoneTower; T.start(); const P = T.cur().pool; const small = P.map((s, i) => [s.w, i]).sort((p, q) => p[0] - q[0])[0][1]; T.place(small, 0); const other = P.findIndex((s, i) => i !== small); return T.place(other, 3); });
  if (!c?.done || !c.fell || c.n !== 1) throw Error("fall " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
