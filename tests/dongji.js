// 동짓날 팥죽: 식당 카드 단추, 친구 셋까지(밥 좋아하면 +5), 새알심 고르기, 지갑, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dongji.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&dongjiany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dongji && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length && KRPG.wallet, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.bonds.load && KRPG.bonds.load());
  await page.waitForTimeout(500);
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const ids = KRPG.specials.list().map(s => s.id), m = ids.find(i => KRPG.bonds.likes(i).includes("meal")); KRPG.specials.state.met[m] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(m) < 1; i++) KRPG.bonds.add(m, 5); const B = KRPG.buildings.find(b => b.b.k === "food"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); return { m, b: KRPG.bonds.score(m) }; });
  if (!s0.m) throw Error("no meal friend");
  await page.waitForFunction(() => document.querySelector("#dongji-card button"), null, { timeout: 10000 });
  await page.evaluate(() => document.querySelector("#dongji-card button").click());
  await page.waitForFunction(m => document.querySelector(`#dongji button[data-mate="${m}"]`), s0.m, { timeout: 10000 });
  await page.evaluate(m => { document.querySelector(`#dongji button[data-mate="${m}"]`).click(); }, s0.m);
  await page.evaluate(() => document.querySelector('#dongji button[data-balls="age"]').click());
  await page.screenshot({ path: `${out}/dongji.png` });
  await page.evaluate(() => document.querySelector("#dongji-go").click());
  await page.waitForFunction(() => document.getElementById("dongji-done"), null, { timeout: 10000 });
  const r = await page.evaluate(m => ({ s: KRPG.dongji.state, b: KRPG.bonds.score(m), again: KRPG.dongji.eat([], "five") }), s0.m);
  if (r.s.n !== 1 || r.b - s0.b !== 5 || r.again) throw Error("eat " + JSON.stringify(r) + JSON.stringify(s0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
