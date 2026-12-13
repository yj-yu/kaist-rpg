// 같이 도는 안전 점검: 연락, 방 둘 표시(첫 방 하나 괜히 고름 → 2점, 둘째 3점), 서명(+5), 보안경
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.safetywalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&safetywalkany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.safetyWalk && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.safety = 1; for (let i = 0; i < 80 && KRPG.bonds.level("safety") < 2; i++) KRPG.bonds.add("safety", 5);
    return { b0: KRPG.bonds.score("safety"), haz: KRPG.safetyWalk.ROOMS.map(r => r[1].map((x, i) => x[2] ? i : -1).filter(i => i >= 0)), safe: KRPG.safetyWalk.ROOMS.map(r => r[1].findIndex(x => !x[2])) };
  });
  await page.waitForFunction(() => KRPG.safetyWalk.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.safetyWalk.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (const i of [...t.haz[0], t.safe[0]]) await click(`#safetywalk button[data-item="${i}"]`);
  await click("#safetywalk-next");
  await page.waitForSelector("#safetywalk-review", { timeout: 8000 });
  for (const i of t.haz[1]) await click(`#safetywalk button[data-item="${i}"]`);
  await page.screenshot({ path: `${out}/safetywalk.png` });
  await click("#safetywalk-next");
  await click("#safetywalk-sign");
  await page.waitForSelector("#safetywalk-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.safetyWalk.state, b: KRPG.bonds.score("safety"), bag: KRPG.bag.state.inv.safety_goggles || 0, item: !!KRPG.bag.ITEMS.safety_goggles, again: KRPG.safetyWalk.finish() }));
  if (!r.s.done || r.s.scores.join() !== "2,3" || r.s.score !== 5 || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
