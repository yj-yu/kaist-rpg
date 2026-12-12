// 가방 물건 나눠 주기: 가방 창 🎁 단추, 친구 고르기, 우정, 개수 줄기, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.baggift.v1"); localStorage.setItem("kaist.bag.v1", JSON.stringify({ inv: { milk: 2 } })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bagGift && KRPG.bag && KRPG.bag.__gift && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.bag.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#bag button[data-gift="milk"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#bag button[data-gift="milk"]').click());
  await page.waitForFunction(() => document.querySelector('#baggift button[data-to="ta"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/baggift.png` });
  await page.evaluate(() => document.querySelector('#baggift button[data-to="ta"]').click());
  const st = await page.evaluate(() => { const a = { inv: KRPG.bag.state.inv.milk, b: KRPG.bonds.score("ta"), saved: JSON.parse(localStorage.getItem("kaist.bag.v1")).inv.milk }; const r2 = KRPG.bagGift.give("ta", "milk"); return { ...a, r2first: r2 && r2.first, b2: KRPG.bonds.score("ta"), inv2: KRPG.bag.state.inv.milk, none: KRPG.bagGift.give("ta", "milk") }; });
  if (st.inv !== 1 || st.saved !== 1 || st.b - b0 !== 3 || st.r2first !== false || st.b2 !== st.b || st.inv2 !== undefined || st.none) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
