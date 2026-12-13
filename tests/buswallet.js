// 버스 지갑: 버스 내리면 줍기, 틀린 동네, 맞는 동네, 사례금 사양, 기사님께 맡기기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.buswallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&walletany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.busWallet && KRPG.wallet && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "subway" }); KRPG.emit("busRide", { from: "x", to: "noeun", mode: "bus" }); });
  await page.waitForFunction(() => KRPG.busWallet.cur, null, { timeout: 8000 });
  const c = await page.evaluate(() => { const c = KRPG.busWallet.cur; const o = KRPG.busWallet.OWNERS.find(o => o[0] === c.owner); KRPG.busWallet.open(); return { home: o[2], wrong: c.choices.find(h => h !== o[2]), n: c.choices.length, w: KRPG.wallet.balance() }; });
  if (c.n !== 3) throw Error("choices " + JSON.stringify(c));
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(h => document.querySelector(`#buswallet button[data-hood="${h}"]`), c.wrong, { timeout: 8000 });
  await page.screenshot({ path: `${out}/buswallet.png` });
  await click(`#buswallet button[data-hood="${c.wrong}"]`);
  const mid = await page.evaluate(() => ({ cur: !!KRPG.busWallet.cur, tries: KRPG.busWallet.cur?.tries, g: KRPG.busWallet.cur?.guess }));
  if (!mid.cur || mid.tries !== 1 || mid.g) throw Error("wrong " + JSON.stringify(mid));
  await page.evaluate(() => KRPG.busWallet.open());
  await page.waitForFunction(h => document.querySelector(`#buswallet button[data-hood="${h}"]`), c.home, { timeout: 8000 });
  await click(`#buswallet button[data-hood="${c.home}"]`);
  await page.waitForFunction(() => document.querySelector('#buswallet button[data-take="0"]'), null, { timeout: 8000 });
  await click('#buswallet button[data-take="0"]');
  await page.waitForFunction(() => document.getElementById("buswallet-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => { const s = KRPG.busWallet.state; const a = { n: s.n, kept: s.kept, cur: KRPG.busWallet.cur, w: KRPG.wallet.balance() }; KRPG.busWallet.found("florist"); a.h = KRPG.busWallet.hand("driver"); a.n2 = s.n; a.cur2 = KRPG.busWallet.cur; return a; });
  if (r.n !== 1 || r.kept !== 1 || r.cur || r.w !== c.w || !r.h || r.n2 !== 2 || r.cur2) throw Error("done " + JSON.stringify({ r, c }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
