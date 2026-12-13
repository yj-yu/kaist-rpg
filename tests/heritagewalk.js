// 근대 건축 산책: 도장 다섯(하나는 틀리게), 친구 +1, 지도, 다시 찍기 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.heritage.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&heritageany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.heritageWalk && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS.heritage_map, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.heritageWalk.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#heritage button[data-mate="ta"]'), null, { timeout: 8000 });
  await click('#heritage button[data-mate="ta"]');
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => { const d = document.getElementById("heritage"); if (d.querySelector("#heritage-step")) KRPG.heritageWalk.open(); });
    const pick = i === 0 ? 1 : 0;
    await page.waitForFunction(p => document.querySelector(`#heritage button[data-pick="${p}"]`), pick, { timeout: 8000 });
    if (i === 0) await page.screenshot({ path: `${out}/heritage.png` });
    await click(`#heritage button[data-pick="${pick}"]`);
    await page.waitForFunction(() => document.getElementById("heritage-step") || document.getElementById("heritage-done"), null, { timeout: 8000 });
  }
  const r = await page.evaluate(() => ({ s: KRPG.heritageWalk.state, b: KRPG.bonds.score("ta"), done: !!document.getElementById("heritage-done"), again: KRPG.heritageWalk.stamp("bank", 0, null) }));
  if (!r.s.done || r.s.right !== 4 || Object.keys(r.s.got).length !== 5 || !r.done || r.b - b0 !== 5 || r.again !== null) throw Error("done " + JSON.stringify({ r, b0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
