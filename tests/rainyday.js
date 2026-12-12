// 비 오는 날 전, 눈사람: 연락, 좋아하는 전, 눈사람 메시 하나
module.exports = async ({ browser, base, out }) => {
  const errs = [];
  async function load(q) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rainyday.v1"); } catch (_) {} });
    await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&rainyany=1" + q, { waitUntil: "commit" });
    await page.waitForFunction(() => window.KRPG && KRPG.rainyDay && KRPG.weather && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
    await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); });
    return page;
  }
  let page = await load("&weather=rain");
  const r = await page.evaluate(() => { const a = KRPG.rainyDay.ask() || KRPG.rainyDay.state.ask; const b = KRPG.bonds.score("ta"); KRPG.rainyDay.open(); return { a, b, f: KRPG.rainyDay.fave("ta") }; });
  if (r.a !== "ta") throw Error("ask " + JSON.stringify(r));
  await page.waitForFunction(k => document.querySelector(`#rainyday button[data-jeon="${k}"]`), r.f, { timeout: 5000 });
  await page.evaluate(k => document.querySelector(`#rainyday button[data-jeon="${k}"]`).click(), r.f);
  const p = await page.evaluate(() => ({ d: !!document.querySelector("#pajeon-done"), b: KRPG.bonds.score("ta"), again: KRPG.rainyDay.pajeon("pa") }));
  if (!p.d || p.b - r.b !== 5 || p.again) throw Error("pajeon " + JSON.stringify(p));
  await page.close();
  page = await load("&weather=snow");
  await page.evaluate(() => KRPG.rainyDay.open());
  await page.waitForFunction(() => document.querySelector("#snowman-go"), null, { timeout: 5000 });
  const s = await page.evaluate(() => { const n0 = KRPG.scene.children.length; document.querySelector('#rainyday button[data-part="nose"][data-v="pebble"]').click(); document.querySelector('#rainyday button[data-mate="ta"]').click(); document.querySelector("#snowman-go").click(); const sm = KRPG.scene.getObjectByName("snowman"); return { d: !!document.querySelector("#snowman-done"), added: KRPG.scene.children.length - n0, mesh: !!(sm && sm.isMesh), parts: KRPG.rainyDay.state.parts }; });
  if (!s.d || s.added !== 1 || !s.mesh || s.parts.nose !== "pebble") throw Error("snowman " + JSON.stringify(s));
  // 눈사람 보이게 찍기
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.player.pos.x = 140 - 6; KRPG.player.pos.z = 218 - 8; });
  await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/snowman.png` });
  await page.close();
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
