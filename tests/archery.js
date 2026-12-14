// 국궁: 인사, shot 순수(영점, 바람), 슬라이더로 바람 보정해 다섯 발 관중(몰기), 친구 +2, 하루 한 순, 높게 쏘면 넘어감
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.archery.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&archeryany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.archery && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const s = KRPG.archery.shot; return [s(.5, 0, 0, "a", .5).hit, s(1, 0, 0, "a", 0).hit, s(0, -.3, 1, "a", 0).hit, s(0, 0, 1.5, "a", 0).hit]; });
  if (JSON.stringify(v) !== "[true,false,true,false]") throw Error("shot " + JSON.stringify(v));
  const a = await page.evaluate(() => { const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.archery.open(); return { id, p0: KRPG.bonds.score(id) }; });
  await click(`#archery button[data-mate="${a.id}"]`);
  await click("#archery button[data-go]");
  await click('#archery button[data-bow="0"]');
  const ok = await page.evaluate(() => KRPG.archery.state.bowOk);
  if (ok !== true) throw Error("bow");
  const setS = (id, v) => page.evaluate(([id, v]) => { const s = document.getElementById(id); s.value = String(v); s.dispatchEvent(new Event("input")); }, [id, v]);
  for (let i = 0; i < 5; i++) {
    const r = await page.evaluate(() => { const r = KRPG.archery.cur(); return { sight: r.sight, w: r.winds[r.i] }; });
    await setS("ar-elev", Math.round(r.sight * 10)); await setS("ar-aim", Math.round(-r.w * 0.3 * 10));
    if (i === 2) await page.screenshot({ path: `${out}/archery.png` });
    await click("#archery button[data-shoot]");
  }
  const b = await page.evaluate(id => ({ s: KRPG.archery.state, p: KRPG.bonds.score(id), again: KRPG.archery.start(), txt: document.querySelector("#archery").innerText }), a.id);
  if (b.s.last.hits !== 5 || b.s.molgi !== 1 || b.p - a.p0 < 2 || b.again !== null || !b.txt.includes("몰기")) throw Error("round " + JSON.stringify({ b }));
  const c = await page.evaluate(() => { KRPG.clock.advance(1440); const A = KRPG.archery; A.start(); const x = A.shoot(2, 0); return x; });
  if (!c || c.hit || c.y <= 1.33) throw Error("over " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
