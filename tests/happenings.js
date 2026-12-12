// 돌발 상황: 소나기에 우산 사기(지갑 -3,000), 택배 기사님 짐 들어 주기(가방 우유 +1), 목표판 줄
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.happenings.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.happenings && KRPG.wallet && KRPG.bag && KRPG.refreshGoals, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.happenings.fire("rain"); return KRPG.wallet.balance(); });
  const row = await page.evaluate(() => [...document.querySelectorAll("#qn-tracker .qr .t")].some(x => /돌발|Something/.test(x.textContent)));
  if (!row) throw Error("no goal row");
  await page.evaluate(() => KRPG.happenings.open());
  await page.waitForFunction(() => document.querySelector('#happening button[data-opt="0"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/happening.png` });
  await page.evaluate(() => document.querySelector('#happening button[data-opt="0"]').click());
  const a = await page.evaluate(() => ({ bal: KRPG.wallet.balance(), cur: KRPG.happenings.cur() }));
  if (b0 - a.bal !== 3000 || a.cur) throw Error("rain " + JSON.stringify(a) + " b0 " + b0);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.happenings.fire("parcel"); KRPG.happenings.choose(1); });
  const s = await page.evaluate(() => ({ s: KRPG.happenings.state, milk: KRPG.bag.state.inv.milk || 0 }));
  if (s.s.n !== 2 || s.milk !== 1) throw Error("parcel " + JSON.stringify(s));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
