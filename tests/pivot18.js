// 열여덟 번째 피벗: 연락, 아이디어(+2, 명함), 발표 심사 셋(3점, 지원금, +5)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pivot18.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&pivot18any=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pivot18 && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag && KRPG.wallet, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.pivot = 1; for (let i = 0; i < 80 && KRPG.bonds.level("pivot") < 2; i++) KRPG.bonds.add("pivot", 5);
    return { b0: KRPG.bonds.score("pivot"), w0: KRPG.wallet.balance() };
  });
  await page.waitForFunction(() => KRPG.pivot18.state.at >= 0, null, { timeout: 20000 });
  const o = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pivot18.open(); return KRPG.pivot18.opts(); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#pivot18 button[data-w="${o.who[1]}"]`);
  await click(`#pivot18 button[data-t="${o.what[0]}"]`);
  await click(`#pivot18 button[data-hw="${o.how[2]}"]`);
  await page.waitForSelector("#pivot18-idea", { timeout: 8000 });
  const i = await page.evaluate(() => ({ s: KRPG.pivot18.state, b: KRPG.bonds.score("pivot"), bag: KRPG.bag.state.inv.pivot18_card || 0, item: !!KRPG.bag.ITEMS.pivot18_card, demo: KRPG.pivot18.demoDay(), d: KRPG.clock.day }));
  if (!i.s.idea || i.s.idea.w !== o.who[1] || i.s.idea.hw !== o.how[2] || i.b - t.b0 !== 2 || i.bag !== 1 || !i.item || i.demo <= i.d || i.demo - i.d > 7) throw Error("idea " + JSON.stringify({ i, o }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pivot18.open(); });
  await click("#pivot18-go");
  for (const a of [0, 1, 1]) await click(`#pivot18 button[data-a="${a}"]`);
  await page.waitForSelector("#pivot18-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/pivot18.png` });
  const r = await page.evaluate(() => ({ s: KRPG.pivot18.state, b: KRPG.bonds.score("pivot"), w: KRPG.wallet.balance(), again: KRPG.pivot18.pitch([0, 1, 1]) }));
  if (!r.s.done || r.s.score !== 3 || r.b - t.b0 !== 7 || r.w - t.w0 !== 50000 || r.again !== null) throw Error("pitch " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, idea: i.s.idea.name };
};
