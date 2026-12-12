// 마주친 두 사람: 둘 다 나와 있는 아는 사이 한 쌍이 한자리에 모이고, E로 끼면 둘 다 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.meetups.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&noteerrand=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.meetups && KRPG.specials?.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); await KRPG.bonds.load?.(); for (const n of KRPG.specials.list()) KRPG.specials.state.met[n.id] = 1; });
  let pair = null;
  for (const h of [10, 11, 15, 16, 19]) {
    await page.evaluate(h => KRPG.clock.setTime(h, 0), h); await page.waitForTimeout(800);
    pair = await page.evaluate(() => { const e = KRPG.bonds.edges().find(e => KRPG.specials.info(e[0])?.at && KRPG.specials.info(e[1])?.at); return e && [e[0], e[1]]; });
    if (pair) break;
  }
  if (!pair) throw Error("no pair out");
  const ok = await page.evaluate(([a, b]) => KRPG.meetups.start(a, b), pair);
  if (!ok) throw Error("start");
  const c = await page.evaluate(() => KRPG.meetups.cur());
  const b0 = await page.evaluate(id => KRPG.bonds.score(id), pair[0]);
  await page.evaluate(c => { KRPG.player.pos.x = c.x + 2; KRPG.player.pos.z = c.z; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.closeCard(); }, c);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out + "/meetups.png" });
  await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); });
  await page.waitForFunction(() => KRPG.meetups.cur()?.joined, null, { timeout: 4000 });
  if (await page.evaluate(id => KRPG.bonds.score(id), pair[0]) < b0 + 3) throw Error("bond");
  await page.evaluate(() => KRPG.meetups.end());
  if (await page.evaluate(() => KRPG.meetups.cur())) throw Error("end");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, pair };
};
