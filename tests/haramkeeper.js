// 하람의 열쇠 일지: c36 뒤 일지 여섯, 답장 고르면 하람 우정, 마지막에 보조 열쇠
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.haramkeeper.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&haramkeeperany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.haramKeeper && KRPG.mainstory && KRPG.bag?.ITEMS?.spare_key, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const pre = await page.evaluate(() => ({ due: KRPG.haramKeeper.due(), r: KRPG.haramKeeper.reply(0, 0) }));
  if (pre.due !== -1 || pre.r !== null) throw Error("before end " + JSON.stringify(pre));
  const p0 = await page.evaluate(() => { window.__hn = []; KRPG.on("haramNote", e => __hn.push(e)); KRPG.mainstory.state.done.c36 = Date.now(); KRPG.emit("storyChapter", { id: "c36" }); return KRPG.bonds.score("freshman"); });
  await page.waitForFunction(() => KRPG.haramKeeper.due() === 0, null, { timeout: 10000 });
  for (let k = 0; k < 6; k++) {
    await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.haramKeeper.open(); });
    if (k === 0) await page.screenshot({ path: `${out}/haramkeeper.png` });
    await click(`#haramkeeper button[data-reply="${k % 2}"]`);
  }
  const r = await page.evaluate(() => ({ s: KRPG.haramKeeper.state, ev: __hn.slice(), p: KRPG.bonds.score("freshman"), key: KRPG.bag.state.inv.spare_key, due: KRPG.haramKeeper.due(), again: KRPG.haramKeeper.reply(0, 1) }));
  if (r.ev.length !== 6 || !r.ev[5].done || r.key !== 1 || r.due !== -1 || r.again !== null || !(r.p > p0)) throw Error("end " + JSON.stringify({ p0, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
