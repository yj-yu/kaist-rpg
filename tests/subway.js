// 도시철도: 유성온천에서 대전역까지, 지나는 역, 환승 무료와 요금
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.transit.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.subway && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 171; P.z = 540.8; });
  const r1 = await page.evaluate(() => KRPG.transit.ride("yuseong-center"));
  if (!r1.ok) throw Error("bus " + JSON.stringify(r1));
  await page.evaluate(() => KRPG.transit.open());
  await page.waitForSelector('#transit button[data-metro="station-market"]');
  await page.screenshot({ path: `${out}/subway.png` });
  const w0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.click('#transit button[data-metro="station-market"]');
  await page.waitForFunction(() => KRPG.transit.state.last?.at === "station-market", null, { timeout: 40000 });
  const s = await page.evaluate(() => ({ p: [KRPG.player.pos.x, KRPG.player.pos.z], w: KRPG.wallet.balance() }));
  if (Math.hypot(s.p[0] - 6659.5, s.p[1] - 4192.1) > 130) throw Error("pos " + s.p);
  if (s.w !== w0) throw Error("transfer should be free " + [w0, s.w]);
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
