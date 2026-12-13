// 대전 빵축제: 줄 서서 사기(시간 줄어듦), 같은 부스 두 번 안 됨, 시간 모자라면 거절, 롤케이크, 끝내기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.breadfest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&breadfestany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.breadFest && KRPG.bag?.ITEMS?.fbread_0, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.breadFest.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click('#breadfest button[data-stall="4"]');
  await page.screenshot({ path: `${out}/breadfest.png` });
  const r = await page.evaluate(() => {
    const B = KRPG.breadFest, out = { used1: B.state.used, again: B.buy(4) };
    const log = []; for (const i of [3, 2, 1, 0]) log.push(B.buy(i));
    out.log = log; out.used = B.state.used;
    out.roll = B.roll(); out.roll2 = B.roll(); out.bag = Object.keys(KRPG.bag.state.inv).filter(k => /^fbread_/.test(k)); out.n = B.finish(); out.hook = (KRPG.goalHooks || []).map(f => f()).filter(Boolean).some(g => g.ic === "🥐");
    return out;
  });
  if (!(r.used1 > 0) || r.again !== null || r.used > 120 || !r.log.some(x => x && x.cost) || r.roll !== true || r.roll2 !== false || !(r.n >= 2) || r.hook || !r.bag.includes("fbread_4") || !r.bag.includes("fbread_roll")) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, used: r.used, n: r.n };
};
