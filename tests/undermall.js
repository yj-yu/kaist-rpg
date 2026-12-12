// 지하상가 길 안내: 안내도, 갈림길 하나는 틀리고 나머지 맞혀 도착, 간식, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.undermall.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&undermallany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.underMall && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.mall_snack, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.underMall.open(); });
  await page.waitForFunction(() => document.querySelector("#undermall-board") && document.querySelector('#undermall button[data-step="go"]'), null, { timeout: 12000 });
  const board = await page.evaluate(() => document.getElementById("undermall-board").children.length);
  if (board !== 4) throw Error("board " + board);
  await page.screenshot({ path: `${out}/undermall-board.png` });
  await page.evaluate(() => document.querySelector('#undermall button[data-step="go"]').click());
  let wrongDone = false;
  for (let k = 0; k < 10; k++) {
    await page.waitForFunction(() => document.querySelector("#undermall button[data-turn]") || document.getElementById("undermall-done"), null, { timeout: 12000 });
    if (await page.evaluate(() => !!document.getElementById("undermall-done"))) break;
    const i = await page.evaluate(w => { const R = KRPG.underMall.round, good = R.opts.findIndex(([a, b]) => R.target >= a && R.target <= b); return w ? good : (good + 1) % R.opts.length; }, wrongDone);
    if (k === 1) await page.screenshot({ path: `${out}/undermall-turn.png` });
    await page.evaluate(i => document.querySelector(`#undermall button[data-turn="${i}"]`).click(), i);
    wrongDone = true;
  }
  await page.waitForFunction(() => document.getElementById("undermall-done"), null, { timeout: 12000 });
  const r = await page.evaluate(() => ({ s: KRPG.underMall.state, snack: KRPG.bag.state.inv.mall_snack, again: KRPG.underMall.start() }));
  if (r.s.n !== 1 || r.s.perfect !== 0 || r.s.last.wrong !== 1 || r.snack !== 1 || r.again !== null) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
