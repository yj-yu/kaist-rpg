// 밤 복도 순찰: 연락, 문 다섯 중 넷 맞게(+6), 방울
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.nightround.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&nightroundany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.nightRound && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.dormhead = 1; for (let i = 0; i < 80 && KRPG.bonds.level("dormhead") < 2; i++) KRPG.bonds.add("dormhead", 5);
    return { b0: KRPG.bonds.score("dormhead") };
  });
  await page.waitForFunction(() => KRPG.nightRound.state.at >= 0, null, { timeout: 20000 });
  const right = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.nightRound.open(); return KRPG.nightRound.doors().map(i => KRPG.nightRound.DOORS[i][1]); });
  if (right.length !== 5) throw Error("doors " + right);
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#nightround-go");
  const picks = right.map((r, i) => i === 4 ? (r + 1) % 5 : r);
  for (let k = 0; k < 5; k++) { if (k === 3) await page.screenshot({ path: `${out}/nightround.png` }); await click(`#nightround button[data-act="${picks[k]}"]`); }
  await page.waitForSelector("#nightround-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.nightRound.state, b: KRPG.bonds.score("dormhead"), bag: KRPG.bag.state.inv.dorm_bell || 0, item: !!KRPG.bag.ITEMS.dorm_bell, again: KRPG.nightRound.walk([0, 0, 0, 0, 0]) }));
  if (!r.s.done || r.s.good !== 4 || r.b - t.b0 !== 6 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
