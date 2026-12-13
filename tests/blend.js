// 블렌드: 연락, 시음 셋, 이름, 가방 원두, 우정 +5, 이레에 한 잔
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.blend.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&blendany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.blend && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.barista = 1; for (let i = 0; i < 80 && KRPG.bonds.level("barista") < 2; i++) KRPG.bonds.add("barista", 5);
    return { b0: KRPG.bonds.score("barista") };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#blend-start");
  for (const c of [1, 0, 1]) await click(`#blend button[data-cup="${c}"]`);
  await page.waitForSelector('#blend button[data-name="1"]', { timeout: 8000 });
  await page.screenshot({ path: `${out}/blend.png` });
  await click('#blend button[data-name="1"]');
  await page.waitForSelector("#blend-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.blend.state, b: KRPG.bonds.score("barista"), bag: KRPG.bag.state.inv.blend_beans || 0, item: !!KRPG.bag.ITEMS.blend_beans, cup: KRPG.blend.cup() }));
  if (!r.s.made || r.s.picks.join() !== "1,0,1" || !/거위 연못/.test(r.s.name) || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item || r.cup !== null) throw Error("made " + JSON.stringify({ r, t }));
  const c = await page.evaluate(() => { KRPG.blend.state.week = -1; const b = KRPG.bonds.score("barista"); const x = KRPG.blend.cup(); return { x, d: KRPG.bonds.score("barista") - b, again: KRPG.blend.cup() }; });
  if (!c.x || c.d !== 1 || c.again !== null) throw Error("cup " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
