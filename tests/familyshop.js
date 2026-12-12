// 친구네 가게 돕기: 부탁, 손님 셋(하나는 틀림), 인맥, 용돈, 덤, 목표판
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.familyshop.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&familyshopany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.familyShop && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS && KRPG.bag.ITEMS.shop_treat && KRPG.wallet, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 20 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5);
    const F = KRPG.familyShop; if (F.state.cur && F.state.cur.id !== "ta") F.state.cur = null;
    if (!F.state.cur) F.ask("ta");
    const g = (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).some(x => x && x.t && x.t.includes("돕기"));
    F.open();
    return { b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), cur: F.state.cur, g };
  });
  if (!r0.cur || r0.cur.id !== "ta" || !r0.g) throw Error("ask " + JSON.stringify(r0));
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#familyshop button[data-opt]"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/familyshop.png` });
    await page.evaluate(i => document.querySelector(`#familyshop button[data-opt="${i === 0 ? 1 : 0}"]`).click(), i);
  }
  await page.waitForFunction(() => document.getElementById("familyshop-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.familyShop.state, b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), t: KRPG.bag.state.inv.shop_treat }));
  if (r.s.cur || r.s.n !== 1 || r.s.score !== 2 || r.b - r0.b !== 5 || r.w - r0.w !== 10000 || r.t !== 1) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
