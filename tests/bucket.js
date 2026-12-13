// 선배 버킷리스트: 연락, 셋은 창 단추로, 지하철은 busRide subway, 사진, 우정 2x4+6, 가방 사진
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bucket.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busfriend=0&snowbus=0&busscene=0&transitweek=0&abroad=0&bucketany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bucket && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag?.ITEMS?.grad7_photo, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.grad7 = 1; for (let i = 0; i < 80 && KRPG.bonds.level("grad7") < 2; i++) KRPG.bonds.add("grad7", 5);
    return { b0: KRPG.bonds.score("grad7") };
  });
  await page.waitForSelector("#bucket[open]", { timeout: 15000 });
  await page.screenshot({ path: `${out}/bucket.png` });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (const k of ["noodle", "bridge", "bomun"]) { await page.evaluate(() => KRPG.bucket.open()); await click(`#bucket button[data-do="${k}"]`); }
  const mid = await page.evaluate(() => { const a = Object.keys(KRPG.bucket.state.got).length; const early = KRPG.bucket.photo(); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const bus = Object.keys(KRPG.bucket.state.got).length; KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); return { a, early, bus, sub: Object.keys(KRPG.bucket.state.got).length }; });
  if (mid.a !== 3 || mid.early !== null || mid.bus !== 3 || mid.sub !== 4) throw Error("mid " + JSON.stringify(mid));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bucket.open(); });
  await click("#bucket-photo");
  await page.waitForSelector("#bucket-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.bucket.state, b: KRPG.bonds.score("grad7"), bag: KRPG.bag.state.inv.grad7_photo || 0, again: KRPG.bucket.offer() }));
  if (!r.s.done || r.b - t.b0 !== 14 || r.bag !== 1 || r.again) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
