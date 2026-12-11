// 이동 기록과 교통 패스: 걷기 거리, 버스 직선 거리, 패스 도장, 다섯 칸이면 완성
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.trips.v1", "kaist.wallet.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.trips && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForTimeout(600);
  for (let i = 0; i < 5; i++) { await page.evaluate(() => { KRPG.player.pos.x += 8; }); await page.waitForTimeout(350); }
  const w = await page.evaluate(() => KRPG.trips.state.m.walk || 0);
  if (!(w >= 30)) throw Error("walk " + w);
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => KRPG.transit.ride("noeun")); if (!r.ok) throw Error("bus");
  const s = await page.evaluate(() => KRPG.trips.state);
  if (!(s.m.bus > 3000) || !s.pass.bus) throw Error("bus trip " + JSON.stringify(s));
  if (s.m.walk > w + 200) throw Error("teleport counted as walk " + s.m.walk);
  for (const m of ["subway", "taxi", "bike"]) await page.evaluate(m => KRPG.trips.stamp(m), m);
  if (await page.evaluate(() => KRPG.trips.state.done)) throw Error("done too early");
  await page.evaluate(() => KRPG.trips.stamp("car"));
  if (!await page.evaluate(() => KRPG.trips.state.done)) throw Error("pass done");
  await page.evaluate(() => KRPG.trips.open());
  await page.waitForSelector("#trips[open] [data-pass=bus]");
  await page.screenshot({ path: `${out}/trips.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
