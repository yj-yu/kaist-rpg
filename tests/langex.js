// 언어 교환: 학생식당(N11)에서 엘리와 8번(?langexany=1, 하루씩), 대전역 배웅
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.langex.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&cityask=0&roommate=0&langexany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.langEx && KRPG.transit && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.d === "N11"); KRPG.player.pos.x = B.c[0] + 3; KRPG.player.pos.z = B.c[1]; });
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.langEx.open(); });
    await page.waitForFunction(() => document.querySelector('#langex button[data-opt="0"]'), null, { timeout: 5000 });
    if (i === 3) await page.screenshot({ path: `${out}/langex.png` });
    await page.evaluate(i => document.querySelector(`#langex button[data-opt="${i === 2 ? 1 : 0}"]`).click(), i);
    await page.evaluate(() => { KRPG.clock.advance(1440); KRPG.clock.setTime(18, 0); });
  }
  const s = await page.evaluate(() => KRPG.langEx.state);
  if (s.n !== 8 || s.close !== 15 || s.words.length !== 8 || s.done) throw Error("meets " + JSON.stringify(s));
  await page.evaluate(async () => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  const r = await page.evaluate(() => KRPG.transit.ride("station-market"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.langEx.open(); });
  await page.waitForFunction(() => KRPG.langEx.state.done, null, { timeout: 5000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
