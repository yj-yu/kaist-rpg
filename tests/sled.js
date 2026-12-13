// 눈썰매: 친구 고르기, 구간 셋 다 맞혀 21초로 이김, 입장료, 배지, 하루 한 번, 철 밖이면 닫힘
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sled.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&sledany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sled && KRPG.wallet && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.specials.list()[0]; KRPG.specials.state.met[s.id] = 1; for (let i = 0; i < 6 && KRPG.bonds.level(s.id) < 1; i++) KRPG.bonds.add(s.id, 5);
    KRPG.wallet.earn(50000, "test");
    const t = { id: s.id, ans: KRPG.sled.today().map(i => KRPG.sled.SECT[i][1]), w0: KRPG.wallet.balance(), b0: KRPG.bonds.score(s.id), season: KRPG.sled.season(), lv: KRPG.bonds.level(s.id) };
    KRPG.sled.open(); return t;
  });
  if (t.season !== false || t.lv < 1) throw Error("setup " + JSON.stringify(t));
  await page.waitForFunction(id => document.querySelector(`#sled button[data-mate="${id}"]`), t.id, { timeout: 8000 });
  await page.evaluate(id => document.querySelector(`#sled button[data-mate="${id}"]`).click(), t.id);
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(k => document.querySelector(`#sled button[data-pick="${k}"]`), t.ans[i], { timeout: 8000 });
    if (i === 0) await page.screenshot({ path: `${out}/sled.png` });
    await page.evaluate(k => document.querySelector(`#sled button[data-pick="${k}"]`).click(), t.ans[i]);
  }
  await page.waitForFunction(() => document.getElementById("sled-done"), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/sled-done.png` });
  const r = await page.evaluate(id => ({ s: KRPG.sled.state, w: KRPG.wallet.balance(), again: KRPG.sled.ride(id, ["back", "back", "back"]), b1: KRPG.bonds.score(id) }), t.id);
  if (r.s.n !== 1 || r.s.wins !== 1 || r.s.best !== 21 || !r.s.board || t.w0 - r.w !== 8000 || r.b1 - t.b0 !== 3 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  const pl = await page.evaluate(() => [298, 299, 300].map(k => (KRPG.planner?.day?.(k) || []).some(x => x.ic === "🛷")));
  if (pl.join() !== "false,true,true") throw Error("planner " + pl);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
