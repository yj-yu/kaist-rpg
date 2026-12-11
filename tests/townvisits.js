// 이웃의 캠퍼스 나들이: 마음 3 이웃이 정문 정류장 옆에 오고, 맞이하면 마음 +1(하루 한 번)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); if (!sessionStorage.getItem("tv")) { sessionStorage.setItem("tv", 1); localStorage.removeItem("kaist.townvisits.v1"); localStorage.setItem("kaist.townfolk.v1", JSON.stringify({ st: { noeun: 3 }, prog: {}, heart: { noeun: 3 }, chat: {} })); } } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.townVisits && KRPG.townfolk?.list().length && KRPG.transit?.HOME && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const ok = await page.evaluate(() => { const C = KRPG.clock; C.advance(((12 * 60) - (C.minutes % 1440) + 1440) % 1440); for (let i = 0; i < 12 && !KRPG.townVisits.today(); i++) C.advance(1440); return KRPG.townVisits.today()?.id; });
  if (ok !== "noeun") throw Error("today " + ok);
  if (!await page.evaluate(() => KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).some(r => r && r.ic === "🏘️" && /캠퍼스 구경/.test(r.t)))) throw Error("goal");
  await page.evaluate(() => { const s = KRPG.townVisits.spot(), P = KRPG.player.pos; P.x = s.x + 1.5; P.z = s.z; });
  await page.waitForFunction(() => KRPG.townVisits.near()?.id === "noeun", null, { timeout: 8000 });
  await page.evaluate(() => KRPG.townVisits.meet());
  await page.waitForSelector("#townvisit[open] .say");
  await page.screenshot({ path: out + "/townvisit.png" });
  if (await page.evaluate(() => KRPG.townfolk.state.heart.noeun) !== 4) throw Error("heart");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  await page.evaluate(() => KRPG.townVisits.meet());
  if (await page.evaluate(() => KRPG.townfolk.state.heart.noeun) !== 4) throw Error("twice");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
