// 버스 친구: 지하철로도 마주침, 좋아하는 답 +1, 타슈는 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.busfriend.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&buswallet=0&firstbus=0&busfriendany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busFriend && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const s of KRPG.specials.list()) if (s.id !== "ta") delete KRPG.specials.state.met[s.id];
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bike" }); const bike = KRPG.busFriend.cur;
    KRPG.emit("busRide", { from: "x", to: "noeun", mode: "subway" });
    return { bike, cur: KRPG.busFriend.cur, fav: KRPG.busFriend.fav("ta"), b: KRPG.bonds.score("ta") };
  });
  if (r0.bike || !r0.cur || r0.cur.id !== "ta") throw Error("meet " + JSON.stringify(r0));
  await page.waitForFunction(f => document.querySelector(`#busfriend button[data-how="${f}"]`), r0.fav, { timeout: 8000 });
  await page.screenshot({ path: `${out}/busfriend.png` });
  await page.evaluate(f => document.querySelector(`#busfriend button[data-how="${f}"]`).click(), r0.fav);
  await page.waitForFunction(() => document.getElementById("busfriend-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ b: KRPG.bonds.score("ta"), n: KRPG.busFriend.state.n, cur: KRPG.busFriend.cur }));
  const want = { walk: 4, music: 3, wave: 2 }[r0.fav];
  if (r.b - r0.b !== want || r.n !== 1 || r.cur) throw Error("pick " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
