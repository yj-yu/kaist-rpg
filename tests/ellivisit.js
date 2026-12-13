// 엘리 재방문: 알림, 대전역 마중(버스 도착), 세 곳 버스 도착이나 visit, 대답 점수, 끝나면 가방 사탕
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ellivisit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ellivisitany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.elliVisit && KRPG.bag && KRPG.langEx, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const day = KRPG.elliVisit.announce(); const early = KRPG.elliVisit.visit("lake"); KRPG.emit("busRide", { from: "kaist", to: "station-market", mode: "subway" }); return { day, early, met: KRPG.elliVisit.state.met, c0: KRPG.bag.state.inv.salmiakki || 0, close0: KRPG.langEx.state.close || 0 }; });
  if (a.day == null || a.early || !a.met) throw Error("meet " + JSON.stringify(a));
  // 유성은 버스 도착으로
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "station-market", to: "yuseong-center", mode: "bus" }); });
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#ellivisit)").forEach(x => x.close()); return !!document.querySelector("#ellivisit[open] button[data-ans]"); }, null, { timeout: 20000, polling: 400 });
  await page.screenshot({ path: `${out}/ellivisit.png` });
  const b = await page.evaluate(() => { document.querySelector('#ellivisit button[data-ans="0"]').click(); KRPG.elliVisit.visit("lake"); const r1 = KRPG.elliVisit.answer(1); KRPG.elliVisit.visit("n11"); const r2 = KRPG.elliVisit.answer(0); return { r1, r2, st: KRPG.elliVisit.state, c: KRPG.bag.state.inv.salmiakki || 0, close: KRPG.langEx.state.close || 0, item: !!KRPG.bag.ITEMS.salmiakki }; });
  if (!b.r2?.done || b.st.pts !== 5 || b.c - a.c0 !== 3 || b.close - a.close0 !== 5 || !b.item || b.r1.pts !== 1) throw Error("spots " + JSON.stringify({ a, b }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
