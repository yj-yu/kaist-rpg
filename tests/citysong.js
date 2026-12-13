// 도시 노래: 제안, 수락, busRide로 소리 넷(택시 빼고 시장), 순서 넷 다 맞힘, 친구 하나 데려가 공연 → 관객 60, 우정, 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.citysong.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&songany=1&popupcafe=0&friendrun=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.citySong && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const [a, g] = KRPG.specials.list().slice(0, 2).map(s => s.id);
    KRPG.specials.state.met[a] = 1; for (let i = 0; i < 12 && KRPG.bonds.level(a) < 2; i++) KRPG.bonds.add(a, 10);
    const C = KRPG.citySong, ok = C.offer() || C.state.id === a;
    KRPG.specials.state.met[g] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(g) < 1; i++) KRPG.bonds.add(g, 5);
    return { a, g, ok, who: C.state.id, b0: KRPG.bonds.score(a), g0: KRPG.bonds.score(g) };
  });
  if (!t.ok || t.who !== t.a) throw Error("offer " + JSON.stringify(t));
  const reopen = () => page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.citySong.open(); });
  const click = async sel => { await page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await reopen(); await click('#citysong button[data-k="yes"]');
  const rec = await page.evaluate(() => { const E = h => KRPG.emit("busRide", h); E({ from: "x", to: "noeun", mode: "bus" }); E({ from: "x", to: "station-market", mode: "taxi" }); const mid = Object.keys(KRPG.citySong.state.got).length; E({ from: "x", to: "noeun", mode: "subway" }); E({ from: "x", to: "noeun", mode: "bike" }); E({ from: "x", to: "station-market", mode: "bus" }); return { mid, step: KRPG.citySong.state.step }; });
  if (rec.mid !== 1 || rec.step !== 2) throw Error("record " + JSON.stringify(rec));
  await reopen();
  for (const k of ["bell", "bus", "market", "subway"]) await click(`#citysong button[data-k="snd:${k}"]`);
  const ar = await page.evaluate(() => ({ step: KRPG.citySong.state.step, right: KRPG.citySong.state.right }));
  if (ar.step !== 3 || ar.right !== 4) throw Error("arrange " + JSON.stringify(ar));
  await reopen(); await click(`#citysong button[data-k="guest:${t.g}"]`);
  await page.screenshot({ path: `${out}/citysong-live.png` });
  await click("#citysong-go");
  await page.waitForFunction(() => document.getElementById("citysong-done"), null, { timeout: 8000 });
  const r = await page.evaluate(([a, g]) => ({ s: KRPG.citySong.state, b1: KRPG.bonds.score(a), g1: KRPG.bonds.score(g), again: KRPG.citySong.offer() }), [t.a, t.g]);
  if (!r.s.done || r.s.crowd !== 60 || r.b1 - t.b0 !== 11 || r.g1 - t.g0 !== 2 || r.again !== false) throw Error("live " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
