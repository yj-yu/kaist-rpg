// 그 뒤 소식: 이야기 끝 이벤트 뒤 기다린 날이 지나면 알림 한 번, 연주회 안 간 첼로는 없음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.storyafter.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&storyafterday=2", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.storyAfter && KRPG.clock, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    window.__t = []; const o = KRPG.toast; KRPG.toast = (m, ...x) => { window.__t.push(String(m)); return o?.(m, ...x); };
    KRPG.emit("recital", { step: 4, good: true, done: true, warm: 4 });
    KRPG.emit("cellist", { step: 5, good: false, done: true, warm: 2, went: false });
    const early = KRPG.storyAfter.due().length;
    KRPG.clock.advance(1440 * 2); KRPG.clock.setTime?.(12, 0);
    return { early, due: KRPG.storyAfter.due() };
  });
  if (a.early !== 0 || a.due.join() !== "recital") throw Error("due " + JSON.stringify(a));
  await page.waitForFunction(() => KRPG.storyAfter.state.sent.recital != null, null, { timeout: 30000, polling: 500 });
  const r = await page.evaluate(() => ({ t: window.__t.filter(x => x.includes("📬")), due: KRPG.storyAfter.due(), again: KRPG.storyAfter.deliver("recital") }));
  if (r.t.length !== 1 || r.due.length || r.again !== null) throw Error("deliver " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
