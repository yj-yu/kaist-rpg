// 어린이날: 틀린 부스(단서 더), 맞는 부스, 틀린 어른, 맞는 어른, 풍선, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.childrensday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&kidsany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.childrensDay && KRPG.bag && KRPG.bag.ITEMS.kid_balloon, null, { timeout: 90000 });
  const k = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.childrensDay.open(); const k = KRPG.childrensDay.kid(); return { booth: k.booth, ans: k.ans, wrong: ["balloon", "face", "bubble", "candy"].find(b => b !== k.booth) }; });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const wait = sel => page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 });
  await wait(`#childrensday button[data-booth="${k.wrong}"]`); await click(`#childrensday button[data-booth="${k.wrong}"]`);
  await page.waitForFunction(() => document.querySelectorAll("#childrensday p.say").length >= 3, null, { timeout: 8000 });
  await click(`#childrensday button[data-booth="${k.booth}"]`);
  const wrongA = (k.ans + 1) % 3;
  await wait(`#childrensday button[data-adult="${wrongA}"]`);
  await page.screenshot({ path: `${out}/childrensday.png` });
  await click(`#childrensday button[data-adult="${wrongA}"]`);
  await wait(`#childrensday button[data-adult="${k.ans}"]`); await click(`#childrensday button[data-adult="${k.ans}"]`);
  await wait("#childrensday-done");
  const r = await page.evaluate(() => ({ s: KRPG.childrensDay.state, again: KRPG.childrensDay.booth("candy") }));
  const y = Object.values(r.s.years)[0];
  if (!y || y.miss !== 2 || r.again !== null || r.s.n !== 1) throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
