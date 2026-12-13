// 이웃의 캠퍼스 나들이: 마음 4 이웃이 연락 → 정문 만남 → 두 곳 걸어서 → XP, 마음 +1
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.townvisit.v1"); localStorage.setItem("kaist.townfolk.v1", JSON.stringify({ st: { noeun: 3 }, prog: {}, heart: { noeun: 4 }, chat: {} })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&townvisitany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.townVisit && KRPG.townfolk?.list?.().length && KRPG.buildings?.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await page.waitForFunction(() => KRPG.townVisit.state.step === 1, null, { timeout: 20000 });
  const s0 = await page.evaluate(() => { const H = KRPG.transit.HOME; KRPG.player.pos.set(H.x + 5, 0, H.z); return { id: KRPG.townVisit.state.id, h0: KRPG.townfolk.state.heart.noeun }; });
  if (s0.id !== "noeun") throw Error("id " + JSON.stringify(s0));
  await page.waitForFunction(() => KRPG.townVisit.state.step === 2, null, { timeout: 15000 });
  for (let k = 0; k < 2; k++) {
    await page.evaluate(() => { const S = KRPG.townVisit.state, s = KRPG.townVisit.SPOTS[S.spots[S.k]]; const B = s[0] && KRPG.buildings.find(x => x.b.d === s[0]); const c = B ? B.c : s[1]; KRPG.player.pos.set(c[0], 0, c[1]); });
    if (k === 0) await page.screenshot({ path: `${out}/townvisit.png` });
    await page.waitForFunction(n => KRPG.townVisit.state.k > n || KRPG.townVisit.state.step === 0, k, { timeout: 15000 });
  }
  const r = await page.evaluate(() => ({ s: KRPG.townVisit.state, h: KRPG.townfolk.state.heart.noeun }));
  if (r.s.n !== 1 || r.s.step !== 0 || r.h !== 5) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
