// 반찬 공책: 시작, 맛보기(하나 틀림), 적는 방식(틀린 것 먼저), 나눔 날 친구, 반찬 통, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.recipebook.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&recipeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.recipeBook && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.banchan_box, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.recipeBook.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#recipebook button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#recipebook button[data-step="accept"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#recipebook button[data-taste]"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/recipebook-pop.png` });
    await click(`#recipebook button[data-taste="${i === 1 ? 2 : 0}"]`);
  }
  await page.waitForFunction(() => KRPG.recipeBook.state.ch === 2 && document.querySelector('#recipebook button[data-style="1"]'), null, { timeout: 5000 });
  await click('#recipebook button[data-style="1"]');
  if (await page.evaluate(() => KRPG.recipeBook.state.ch) !== 2) throw Error("wrong style moved on");
  await click('#recipebook button[data-style="0"]');
  await page.waitForFunction(() => KRPG.recipeBook.state.ch === 3 && document.querySelector('#recipebook button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#recipebook button[data-mate="ta"]');
  await click('#recipebook button[data-step="share"]');
  await page.waitForFunction(() => document.getElementById("recipebook-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/recipebook-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.recipeBook.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.banchan_box, story: KRPG.citizen ? KRPG.citizen.stories().includes("recipe") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.bag !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
