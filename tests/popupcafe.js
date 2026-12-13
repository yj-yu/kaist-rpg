// 팝업 카페: 제안, 수락, 자리 둘 보고 맞는 자리, 맞는 음료, busRide 전단 셋(택시 빼고), 여는 날 손님 넷 다 잘 맞음 → 80명, 컵, 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.popupcafe.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&popupany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.popupCafe && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 12 && KRPG.bonds.level(id) < 2; i++) KRPG.bonds.add(id, 10);
    const C = KRPG.popupCafe, ok = C.offer(); const c = C.CONCEPT[C.concept()];
    return { id, ok, lv: KRPG.bonds.level(id), who: C.state.id, spot: c[2], drink: c[3], b0: KRPG.bonds.score(id) };
  });
  if (!t.ok || t.who !== t.id) throw Error("offer " + JSON.stringify(t));
  const pick = async k => { await page.waitForFunction(k => document.querySelector(`#popupcafe button[data-k="${k}"]`), k, { timeout: 8000 }); await page.evaluate(k => document.querySelector(`#popupcafe button[data-k="${k}"]`).click(), k); };
  const reopen = () => page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.popupCafe.open(); });
  await reopen(); await page.screenshot({ path: `${out}/popup-ask.png` }); await pick("yes");
  const other = Object.keys(await page.evaluate(() => KRPG.popupCafe.SPOTS)).find(s => s !== t.spot);
  await reopen(); await pick("look:" + other);
  const early = await page.evaluate(s => KRPG.popupCafe.pickSpot(s), other);
  await pick("look:" + t.spot); await pick("spot:" + t.spot);
  await reopen(); await pick("drink:" + t.drink);
  const fl = await page.evaluate(() => { const E = h => KRPG.emit("busRide", h); E({ from: "x", to: "noeun", mode: "bus" }); E({ from: "x", to: "noeun", mode: "bus" }); E({ from: "x", to: "dunsan-tanbang", mode: "taxi" }); const mid = KRPG.popupCafe.state.step; E({ from: "x", to: "dunsan-tanbang", mode: "subway" }); E({ from: "x", to: "station-market", mode: "bus" }); return { mid, step: KRPG.popupCafe.state.step, n: Object.keys(KRPG.popupCafe.state.flyers).length }; });
  if (early !== false || fl.mid !== 3 || fl.step !== 4 || fl.n !== 3) throw Error("flyers " + JSON.stringify({ early, fl }));
  await reopen();
  for (let i = 0; i < 4; i++) { await page.waitForFunction(() => document.querySelector('#popupcafe button[data-pick="0"]'), null, { timeout: 8000 }); if (i === 0) await page.screenshot({ path: `${out}/popup-open.png` }); await page.evaluate(() => document.querySelector('#popupcafe button[data-pick="0"]').click()); }
  await page.waitForFunction(() => document.getElementById("popupcafe-done"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/popup-done.png` });
  const r = await page.evaluate(id => ({ s: KRPG.popupCafe.state, b1: KRPG.bonds.score(id), cup: KRPG.bag.count?.("popup_cup") ?? null, again: KRPG.popupCafe.offer() }), t.id);
  if (!r.s.done || r.s.guests !== 80 || r.b1 - t.b0 !== 10 || r.again !== false) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
