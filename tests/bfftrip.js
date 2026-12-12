// 절친 기념 여행: 절친 단계 → 제안, 그 동네에서 장면, 바라는 말투로 속마음, 사진, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bfftrip.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bffany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bffTrip && KRPG.bag && KRPG.advice && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; KRPG.clock.setTime(12, 0); for (let i = 0; i < 30 && KRPG.bonds.level("ta") < 3; i++) KRPG.bonds.add("ta", 5); });
  await page.waitForFunction(() => KRPG.bffTrip.cur && KRPG.bffTrip.cur.id === "ta", null, { timeout: 15000 });
  const pref = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bffTrip.open(); return KRPG.advice.prefers("ta"); });
  await page.waitForFunction(p => document.querySelector(`#bfftrip button[data-talk="${p}"]`), pref, { timeout: 5000 });
  await page.screenshot({ path: `${out}/bfftrip.png` });
  const b0 = await page.evaluate(p => { const b = KRPG.bonds.score("ta"); document.querySelector(`#bfftrip button[data-talk="${p}"]`).click(); return b; }, pref);
  await page.waitForFunction(() => document.querySelector("#bff-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.bffTrip.state, inv: KRPG.bag.state.inv, b: KRPG.bonds.score("ta"), again: KRPG.bffTrip.offer("ta") }));
  if (st.s.n !== 1 || st.s.done.ta == null || !st.inv.bffphoto_ta || st.b - b0 !== 10 || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, pref };
};
