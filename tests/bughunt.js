// 친구가 버그 찾아 줌: 연락, 버그 넷 중 셋 맞히기, 커밋 메시지, +5, 스티커
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bughunt.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&bughuntany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bugHunt && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.hacker = 1; for (let i = 0; i < 80 && KRPG.bonds.level("hacker") < 2; i++) KRPG.bonds.add("hacker", 5);
    return { b0: KRPG.bonds.score("hacker"), right: KRPG.bugHunt.BUGS.map(b => b[2]) };
  });
  await page.waitForFunction(() => KRPG.bugHunt.state.at >= 0, null, { timeout: 20000 });
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bugHunt.open(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click("#bughunt-go");
  const picks = t.right.map((r, i) => i === 1 ? (r + 1) % 4 : r);
  for (let k = 0; k < 4; k++) { if (k === 2) await page.screenshot({ path: `${out}/bughunt.png` }); await click(`#bughunt button[data-line="${picks[k]}"]`); }
  await click('#bughunt button[data-msg="1"]');
  await page.waitForSelector("#bughunt-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.bugHunt.state, b: KRPG.bonds.score("hacker"), bag: KRPG.bag.state.inv.hacker_sticker || 0, item: !!KRPG.bag.ITEMS.hacker_sticker, again: KRPG.bugHunt.solve([0, 0, 0, 0], 0) }));
  if (!r.s.done || r.s.hits !== 3 || r.s.msg !== 1 || r.b - t.b0 !== 5 || r.bag !== 1 || !r.item || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
