// 층장 방 배정: pair/best 순수(코골이+잠귀 감점), 고르기, 되돌리기, 배정, 별, 이레 뒤 반응 토스트
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.roommatch.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&roommatchany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roomMatch && KRPG.clock, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.roomMatch, bad = [], base = { sleep: 0, clean: 1, noise: "quiet", temp: 0, note: "none" };
    if (M.pair(base, base) !== 7) bad.push("same " + M.pair(base, base));
    if (M.pair({ ...base, note: "snore" }, { ...base, note: "light" }) !== 3) bad.push("snore");
    const ps = M.people("x"), b = M.best(ps); if (b.pairs.length !== 4 || M.total(ps, b.pairs) !== b.t) bad.push("best");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  await page.evaluate(() => { window.__rm = []; KRPG.on("roomMatch", e => __rm.push(e)); window.__toast = []; const t = KRPG.toast; KRPG.toast = (m, x) => { __toast.push(m); return t?.(m, x); }; document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roomMatch.open(); });
  await click('#roommatch button[data-go="start"]');
  // 하나 눌렀다 되돌리고, best 짝대로
  await click('#roommatch button[data-p="0"]'); await click('#roommatch button[data-undo]');
  if ((await page.evaluate(() => KRPG.roomMatch.cur().sel)) !== null) throw Error("undo");
  await page.evaluate(() => { const c = KRPG.roomMatch.cur(), b = KRPG.roomMatch.best(c.ps); b.pairs.slice(0, 2).forEach(([x, y]) => { document.querySelector(`#roommatch button[data-p="${x}"]`).click(); document.querySelector(`#roommatch button[data-p="${y}"]`).click(); }); });
  await page.screenshot({ path: `${out}/roommatch.png` });
  await page.evaluate(() => { const c = KRPG.roomMatch.cur(), b = KRPG.roomMatch.best(c.ps); b.pairs.slice(2).forEach(([x, y]) => { document.querySelector(`#roommatch button[data-p="${x}"]`).click(); document.querySelector(`#roommatch button[data-p="${y}"]`).click(); }); });
  await click('#roommatch button[data-go="assign"]');
  const r1 = await page.evaluate(() => ({ ev: __rm.slice(), news: KRPG.roomMatch.state.news }));
  if (r1.ev.length !== 1 || r1.ev[0].stars !== 3 || !r1.news) throw Error("assign " + JSON.stringify(r1));
  // 이레 뒤(낮)
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.advance(1440 * 7); const h = KRPG.clock.hour; if (h < 10 || h >= 20) KRPG.clock.advance(((34 - h) % 24) * 60); });
  await page.waitForFunction(() => !KRPG.roomMatch.state.news, null, { timeout: 30000 });
  const r = await page.evaluate(() => ({ t: __toast.filter(m => m.includes("🏷️")) }));
  if (!r.t.length) throw Error("news " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, toast: r.t[0] };
};
