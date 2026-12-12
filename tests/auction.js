// 새벽 경매: 시작, 손짓(하나 틀림), 상자 셋(하나 틀림), 배달 친구, 사과, 시민 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.auction.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&auctionany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.auction && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.dawn_apple, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.auction.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#auction button[data-step="accept"]'), null, { timeout: 5000 });
  await click('#auction button[data-step="accept"]');
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#auction button[data-sign]"), null, { timeout: 5000 });
    const n = await page.evaluate(i => { const Q = KRPG.auction.SIGNS[KRPG.auction.state.si]; return i === 0 ? Q[2][1] : Q[1]; }, i);
    await click(`#auction button[data-sign="${n}"]`);
  }
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => KRPG.auction.state.ch === 2 && document.querySelector("#auction button[data-lot]"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/auction-lot.png` });
    const a = await page.evaluate(i => { const Lt = KRPG.auction.LOTS[KRPG.auction.state.li]; return i === 2 ? (Lt[1] + 1) % 3 : Lt[1]; }, i);
    await click(`#auction button[data-lot="${a}"]`);
  }
  await page.waitForFunction(() => KRPG.auction.state.ch === 3 && document.querySelector('#auction button[data-mate="ta"]'), null, { timeout: 5000 });
  await click('#auction button[data-mate="ta"]');
  await click('#auction button[data-step="deliver"]');
  await page.waitForFunction(() => document.getElementById("auction-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.auction.state, b: KRPG.bonds.score("ta"), bag: KRPG.bag.state.inv.dawn_apple, story: KRPG.citizen ? KRPG.citizen.stories().includes("auction") : true }));
  if (!r.s.done || r.s.ch !== 4 || r.s.good !== 2 || r.bag !== 2 || r.b - b0 !== 3 || !r.story) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
