// 단골 동네: 내리기 +1(하루 한 번), 동네에서 놀거리 +2, 단계와 열쇠고리, 휴대폰 앱
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hoods.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hoods && KRPG.transit && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load());
  await page.waitForFunction(() => (KRPG.transit.places() || []).length > 5, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const H = KRPG.hoods, q = KRPG.transit.places().find(p => p.id === "dunsan-tanbang");
    KRPG.emit("busRide", { from: "kaist", to: q.id }); KRPG.emit("busRide", { from: "kaist", to: q.id });
    const a = H.state.pts[q.id];
    KRPG.player.pos.x = q.x + 50; KRPG.player.pos.z = q.z; const nr = H.near();
    KRPG.emit("movie", {}); KRPG.emit("taste", {});
    const b = H.state.pts[q.id], lv1 = H.level(q.id);
    for (let i = 0; i < 13; i++) KRPG.emit("skate", {});
    const c = H.state.pts[q.id], lv3 = H.level(q.id), key = KRPG.bag.state.inv["hood_key_" + q.id];
    KRPG.player.pos.x = 168; KRPG.player.pos.z = 540; const away = H.near(); KRPG.emit("movie", {});
    return { a, nr, b, lv1, c, lv3, key, away, after: H.state.pts[q.id] };
  });
  if (r.a !== 1 || r.nr !== "dunsan-tanbang" || r.b !== 5 || r.lv1 !== 1 || r.c !== 31 || r.lv3 !== 3 || r.key !== 1 || r.away || r.after !== 31) throw Error("pts " + JSON.stringify(r));
  // 우리 동네 15% 할인(교통비는 제외), 동네 밖은 정가
  const w = await page.evaluate(() => { const W = KRPG.wallet, q = KRPG.transit.places().find(p => p.id === "dunsan-tanbang"); W.earn(100000, "test"); KRPG.player.pos.x = q.x; KRPG.player.pos.z = q.z;
    const b0 = W.balance(); W.spend(14000, "영화표"); const b1 = W.balance(); W.spend(1500, "버스 요금"); const b2 = W.balance();
    KRPG.player.pos.x = 168; KRPG.player.pos.z = 540; W.spend(14000, "영화표"); return [b0 - b1, b1 - b2, b2 - W.balance()]; });
  if (w[0] !== 11900 || w[1] !== 1500 || w[2] !== 14000) throw Error("discount " + JSON.stringify(w));
  await page.evaluate(() => KRPG.hoods.open());
  await page.waitForFunction(() => document.querySelector('#hoods [data-hood="dunsan-tanbang"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/hoods.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
