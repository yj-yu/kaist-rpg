// 뻥튀기 할아버지: 시작, 튀기기(하나 틀림), 이을 사람(틀린 사람 먼저), 물려주는 날 친구, 봉지, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.puffer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&pufferany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.puffer && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.puff_bag, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.puffer.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#puffer button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#puffer button[data-step="accept"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#puffer button[data-pop]"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/puffer-pop.png` });
    await click(`#puffer button[data-pop="${i === 1 ? 2 : 0}"]`);
  }
  await page.waitForFunction(() => KRPG.puffer.state.ch === 2 && document.querySelector('#puffer button[data-heir="1"]'), null, { timeout: 5000 });
  await click('#puffer button[data-heir="1"]');
  if (await page.evaluate(() => KRPG.puffer.state.ch) !== 2) throw Error("wrong heir moved on");
  await click('#puffer button[data-heir="0"]');
  await page.waitForFunction(() => KRPG.puffer.state.ch === 3 && document.querySelector('#puffer button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#puffer button[data-mate="ta"]');
  await click('#puffer button[data-step="hand"]');
  await page.waitForFunction(() => document.getElementById("puffer-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/puffer-done.png` });
  const r = await page.evaluate(() => ({ s: KRPG.puffer.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.puff_bag, story: KRPG.citizen ? KRPG.citizen.stories().includes("puffer") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.bag !== 1 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
