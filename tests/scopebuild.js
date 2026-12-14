// 천문 동아리 망원경 짜기: 배율 공식과 조건, make(대물 한둘만 되는 판), 대물 고르기, 접안 보기(경통 제한), 바로우, 하나 틀리고 둘 맞힘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.scopebuild.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&scopebuildany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scopeBuild && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.scopeBuild, bad = [];
    if (!C.fits("saturn", 600, 80, 4) || C.fits("saturn", 600, 80, 6) || !C.fits("orion", 600, 80, 32) || C.fits("jupiter", 400, 70, 6) || C.fits("saturn", 1200, 60, 4)) bad.push("fits");
    for (let s = 0; s < 20; s++) { const z = C.make("t" + s); const n = z ? C.solve(z, false).length : 0; if (n < 1 || n > 2) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sb = []; KRPG.on("scopeBuild", e => __sb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.scopeBuild.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#scopebuild button[data-mate="${a.id}"]`);
  await click('#scopebuild button[data-go="start"]');
  const obj = await page.evaluate(() => { const C = KRPG.scopeBuild, c = C.cur(); return C.solve(c, false)[0]; });
  await click(`#scopebuild button[data-obj="${obj}"]`);
  await page.screenshot({ path: `${out}/scopebuild.png` });
  for (let k = 0; k < 3; k++) {
    const pick = await page.evaluate(k => {
      const C = KRPG.scopeBuild, c = C.cur(), [fo, D] = C.OBJS[c.obj], t = c.targets[c.i];
      const shown = [...document.querySelectorAll("#scopebuild button[data-eye]")].map(b => +b.dataset.eye);
      if (shown.some(e => fo + e > c.tube)) return { err: "tube" };
      const good = shown.find(e => C.fits(t, fo, D, e)), badE = shown.find(e => !C.fits(t, fo, D, e));
      return { e: k === 0 ? badE : good };
    }, k);
    if (pick.err || pick.e == null) throw Error("pick " + JSON.stringify(pick));
    await click(`#scopebuild button[data-eye="${pick.e}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __sb.slice(), cur: KRPG.scopeBuild.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#scopebuild .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
