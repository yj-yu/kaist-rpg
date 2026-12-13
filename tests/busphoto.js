// 창밖 사진첩: bus/subway만, 낮 밤 칸, 같은 칸은 한 번, 친구에게 보내기 +1 하루 한 번, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busphoto.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busfriend=0&snowbus=0&busscene=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busPhoto && KRPG.phone && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    const B = KRPG.busPhoto, b = B.band();
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "taxi" }); const taxi = B.state.n;
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bike" }); const bike = B.state.n;
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); const bus = B.state.n;
    KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "subway" }); const dup = B.state.n;
    KRPG.emit("busRide", { from: "kaist", to: "kaist", mode: "bus" }); const home = B.state.n;
    const other = B.snap("noeun", 1 - b); const n2 = B.state.n;
    return { id, b, taxi, bike, bus, dup, home, other: !!other, n2, key: "noeun:" + b, b0: KRPG.bonds.score(id), group: KRPG.phone.groupOf?.("bphoto") };
  });
  if (r.taxi !== 0 || r.bike !== 0 || r.bus !== 1 || r.dup !== 1 || r.home !== 1 || !r.other || r.n2 !== 2 || r.group !== "city") throw Error("snap " + JSON.stringify(r));
  await page.evaluate(() => KRPG.busPhoto.open());
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#busphoto button[data-share="${r.key}"]`);
  await click(`#busphoto button[data-to="${r.id}"]`);
  await page.screenshot({ path: `${out}/busphoto.png` });
  const s = await page.evaluate(([id, k]) => ({ b: KRPG.bonds.score(id), again: KRPG.busPhoto.share(id, k), missing: KRPG.busPhoto.share(id, "doan-gwanjeo:0") }), [r.id, r.key]);
  if (s.b - r.b0 !== 1 || s.again !== null || s.missing !== null) throw Error("share " + JSON.stringify({ s, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
