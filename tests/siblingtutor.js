// 동생 숙제: 동생 방문 전엔 안 옴, 한 주 한 번, 답 맞히고 풀이 같이 +2, 틀리면 0, 네 번째에 모의고사 등급
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.siblingtutor.v1"); localStorage.setItem("kaist.siblingvisit.v1", "null"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&siblingtutorany=1&homecallany=1&siblingany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.siblingTutor && KRPG.siblingVisit, null, { timeout: 90000 });
  const a = await page.evaluate(() => { const r0 = KRPG.siblingTutor.ask(); KRPG.siblingVisit.state.n = 1; return { r0 }; });
  if (a.r0 !== null) throw Error("asked before visit");
  let mock = null; await page.exposeFunction("mkEv", e => { mock = e; });
  await page.evaluate(() => KRPG.on("siblingMock", e => window.mkEv(e)));
  const res = [];
  for (let w = 0; w < 4; w++) {
    const q = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const c = KRPG.siblingTutor.ask(); KRPG.siblingTutor.open(); return c && KRPG.siblingTutor.Q[c.q][2]; });
    if (q == null) throw Error("no ask week " + w);
    const pick = w === 1 ? (q + 1) % 3 : q;
    await page.evaluate(i => document.querySelector(`#siblingtutor button[data-i="${i}"]`).click(), pick);
    if (w === 0) await page.screenshot({ path: `${out}/siblingtutor.png` });
    await page.evaluate(h => document.querySelector(`#siblingtutor button[data-how="${h}"]`).click(), w === 2 ? "answer" : "walk");
    res.push(await page.evaluate(() => ({ again: KRPG.siblingTutor.ask(), skill: KRPG.siblingTutor.state.skill })));
    await page.evaluate(() => KRPG.clock.advance(1440 * 7));
  }
  // +2, 0, +1, +2 → 5
  if (res.map(r => r.skill).join() !== "2,2,3,5" || res.some(r => r.again !== null)) throw Error("skill " + JSON.stringify(res));
  await page.waitForFunction(() => true, null, { timeout: 1000 });
  await page.waitForTimeout(1800);
  if (!mock || mock.grade !== 4) throw Error("mock " + JSON.stringify(mock));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
