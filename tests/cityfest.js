// 동네 주말 축제: 토요일 낮에 그 동네로 버스를 타고 가서 E로 체험 하나, 도장과 XP, 한 번만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.cityfest.v1", "kaist.wallet.v1", "kaist.transit.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&busfast&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityFest && KRPG.transit && KRPG.clock && KRPG.planner, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.transit.load?.());
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const id = await page.evaluate(() => { const C = KRPG.clock; for (let i = 0; i < 8 && C.calendar.weekday !== 6; i++) C.advance(1440); C.advance(((12 * 60) - (C.minutes % 1440) + 1440) % 1440); return KRPG.cityFest.active()?.[0]; });
  if (!id) throw Error("no fest");
  if (!await page.evaluate(() => KRPG.planner.today().some(x => /축제|마당|잔치|시장|산책|대회|장터|실험실/.test(x.t)))) throw Error("planner " + JSON.stringify(await page.evaluate(() => KRPG.planner.today())));
  await page.evaluate(() => { const P = KRPG.player.pos; P.x = 168.7 + 3; P.z = 540.8; });
  const r = await page.evaluate(id => KRPG.transit.ride(id), id);
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.waitForFunction(() => KRPG.cityFest.near(), null, { timeout: 30000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cityFest.choose(); });
  await page.waitForSelector("#cityfest[open] button[data-fest='1']");
  await page.click("#cityfest button[data-fest='1']");
  await page.screenshot({ path: out + "/cityfest.png" });
  const st = await page.evaluate(() => KRPG.cityFest.state);
  if (!st.stamps[id]) throw Error("stamp " + JSON.stringify(st));
  if (await page.evaluate(() => KRPG.cityFest.join(0))) throw Error("twice");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
