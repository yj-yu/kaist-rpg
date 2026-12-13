// 시내버스: 캠퍼스 정류장에서 유성 도심으로, 다시 KAIST로. 요금, 동네 도장, 갈아타기 무료
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.transit.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.transit && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const n = await page.evaluate(() => KRPG.transit.stops().length);
  if (n < 10) throw Error("stops " + n);
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  await page.evaluate(() => KRPG.transit.open());
  await page.waitForSelector('#transit button[data-to="yuseong-center"]');
  await page.screenshot({ path: `${out}/transit.png` });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  const rides0 = await page.evaluate(() => KRPG.transit.state.rides);
  const [r, duplicate] = await page.evaluate(() => Promise.all([
    KRPG.transit.ride("yuseong-center"),
    KRPG.transit.ride("yuseong-center")
  ]));
  if (duplicate.ok || duplicate.why !== "busy") throw Error("duplicate ride " + JSON.stringify(duplicate));
  if (await page.evaluate(() => KRPG.transit.state.rides) !== rides0 + 1) throw Error("duplicate arrival");
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const s = await page.evaluate(() => ({ p: [KRPG.player.pos.x, KRPG.player.pos.z], w: KRPG.wallet.balance(), seen: KRPG.transit.state.seen }));
  if (Math.hypot(s.p[0] + 1663.5, s.p[1] - 1835.5) > 130) throw Error("pos " + s.p);
  if (w0 - s.w !== r.cost || !r.cost || !s.seen["yuseong-center"]) throw Error("wallet " + JSON.stringify([w0, s, r]));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/transit-city.png` });
  // 돌아오기 (30분 안이라 무료)
  const back = await page.evaluate(() => KRPG.transit.ride("kaist"));
  if (!back.ok || back.cost !== 0) throw Error("back " + JSON.stringify(back));
  const p2 = await page.evaluate(() => [KRPG.player.pos.x, KRPG.player.pos.z]);
  if (Math.hypot(p2[0] - 168.7, p2[1] - 540.8) > 130) throw Error("home " + p2);
  // 막차 뒤에는 못 탄다
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const C = KRPG.clock; C.advance(((24 * 60 + 30) - (C.minutes % 1440)) % 1440 || 1440); const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const night = await page.evaluate(() => KRPG.transit.ride("noeun"));
  if (night.ok || night.why !== "night") throw Error("night " + JSON.stringify(night) + " " + await page.evaluate(() => KRPG.clock.hour));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
