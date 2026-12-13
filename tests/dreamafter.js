// 꿈 뒷이야기: 끝난 이야기 셋 → 뒷이야기 셋, 친구 카페 하루 한 번, 버스 라디오 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try {
    localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dreamafter.v1");
    localStorage.setItem("kaist.popupcafe.v1", JSON.stringify({ id: "grad7", step: 5, done: 1, spot: "noeun", guests: 60, seen: {}, flyers: {} }));
    localStorage.setItem("kaist.friendrun.v1", JSON.stringify({ id: "oracle", step: 3, done: 1, time: 58, train: [2, 2, 2] }));
    localStorage.setItem("kaist.citysong.v1", JSON.stringify({ id: "ta", step: 4, done: 1, crowd: 50, got: {} }));
  } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&afterany=1&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dreamAfter && KRPG.bonds && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  await page.waitForFunction(() => { const e = KRPG.dreamAfter.state.ep; return e.popup && e.run && e.song; }, null, { timeout: 20000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const c0 = KRPG.bonds.score("grad7"), t0 = KRPG.bonds.score("ta");
    const v1 = KRPG.dreamAfter.visit(), v2 = KRPG.dreamAfter.visit();
    KRPG.emit("busRide", { from: "x", to: "noeun", mode: "subway" }); const mid = KRPG.dreamAfter.state.radio;
    KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus" }); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus" });
    return { v1, v2, mid, radio: KRPG.dreamAfter.state.radio, c: KRPG.bonds.score("grad7") - c0, t: KRPG.bonds.score("ta") - t0, hub: !!KRPG.cityHub };
  });
  if (!r.v1 || r.v2 !== null || r.mid || r.radio !== 1 || r.c !== 1 || r.t !== 2) throw Error("after " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
