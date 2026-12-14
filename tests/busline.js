// 버스 노선 수첩: 78개 노선 번호와 종류(거리), busRide bus만 적고 지하철, 타슈, 택시는 빼기, 첫 탑승 이벤트, 앱 화면
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busline.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mycold=0&abroad=0&busbuddy=0&lostcard=0&busfriend=0", { waitUntil: "commit" });
  await page.waitForFunction(() => { if (!(window.KRPG && KRPG.busLine && KRPG.transit)) return false; KRPG.transit.load?.(); return (KRPG.transit.places?.() || []).length >= 12; }, null, { timeout: 90000 });
  const v = await page.evaluate(() => {
    const B = KRPG.busLine, P = {}; for (const p of KRPG.transit.places()) P[p.id] = p;
    const ids = ["kaist", ...Object.keys(P)].slice(0, 13), keys = new Set(), types = {}, bad = [];
    for (const a of ids) for (const b of ids) if (a < b) { const l = B.line(a, b, P), r = B.line(b, a, P); if (l.key !== r.key || l.num !== r.num) bad.push("sym"); keys.add(l.key); types[l.type] = (types[l.type] || 0) + 1; if (l.type === "x" && !(l.km > 6)) bad.push("x"); if (l.type === "b" && !(l.km < 3)) bad.push("b"); if (l.type === "m" && !/^\d{3}$/.test(l.num)) bad.push("m" + l.num); }
    return { n: keys.size, types, bad };
  });
  if (v.n !== 78 || v.bad.length || !v.types.x || !v.types.m || !v.types.b) throw Error("pure " + JSON.stringify(v));
  const r = await page.evaluate(() => {
    window.__bl = []; KRPG.on("busLine", e => __bl.push(e));
    const ids = KRPG.transit.places().map(p => p.id);
    KRPG.emit("busRide", { from: "정문", to: ids[0], first: false, mode: "bus" });
    KRPG.emit("busRide", { from: ids[0], to: "kaist", first: false, mode: "bus" });
    KRPG.emit("busRide", { from: ids[0], to: ids[1], first: false, mode: "subway" });
    KRPG.emit("busRide", { from: ids[1], to: ids[2], first: false, mode: "bike" });
    KRPG.emit("busRide", { from: "taxi", to: ids[2], first: false, mode: "taxi" });
    KRPG.emit("busRide", { from: ids[2], to: ids[3], first: false });
    return { ev: __bl.slice(), s: KRPG.busLine.state };
  });
  if (r.ev.length !== 3 || !r.ev[0].first || r.ev[1].first || r.ev[1].n !== 1 || !r.ev[2].first || r.ev[2].n !== 2 || Object.keys(r.s.got).length !== 2) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.busLine.open(); });
  const txt = await page.evaluate(() => document.querySelector("#busline").textContent);
  if (!txt.includes("2/78") || !txt.includes("×2")) throw Error("ui " + txt);
  await page.screenshot({ path: `${out}/busline.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, types: v.types };
};
