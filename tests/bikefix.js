// 자전거 수리: 증상 듣고 맞는 손질, 틀리면 한 번 더, 친구 자전거면 +1, 아니면 수리비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bikefix.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bikefixany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bikeFix && KRPG.specials?.list?.().length > 5 && KRPG.wallet && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(async () => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[9].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); await new Promise(r => setTimeout(r, 100));
    const card = !!document.querySelector("#bikefix-card button"); KRPG.closeCard();
    KRPG.bikeFix.open(); return { card, w0: KRPG.wallet.balance() };
  });
  await page.click("#bikefix-start");
  const bikes = await page.evaluate(() => KRPG.bikeFix.state.cur.bikes.map(b => ({ tool: KRPG.bikeFix.FIXES[b.k][0], who: b.who })));
  const s0 = await page.evaluate(id => id ? KRPG.bonds.score(id) : 0, bikes[0].who);
  // 첫 대는 한 번 틀리고, 나머지는 바로
  const wrong = ["patch", "oil"].find(t => t !== bikes[0].tool);
  await page.click(`#bikefix button[data-bike="0"][data-tool="${wrong}"]`);
  for (let i = 0; i < 3; i++) await page.click(`#bikefix button[data-bike="${i}"][data-tool="${bikes[i].tool}"]`);
  await page.waitForSelector("#bikefix-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/bikefix.png` });
  const r = await page.evaluate(id => ({ st: KRPG.bikeFix.state, w: KRPG.wallet.balance(), s1: id ? KRPG.bonds.score(id) : 0, again: KRPG.bikeFix.start() }), bikes[0].who);
  const paid = bikes.filter(b => !b.who).length * 3000;
  if (!f.card || r.st.total !== 3 || r.st.n !== 1 || r.w - f.w0 !== paid || (bikes[0].who && !(r.s1 >= s0 + 1)) || r.again !== null) throw Error(JSON.stringify({ f, bikes, r, paid }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
