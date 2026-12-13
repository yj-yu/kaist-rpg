// 강아지 산책 알바: 일 셋 가운데 둘 맞히고 하나 틀림, 돈, 하루 한 번, 간식은 완벽할 때만
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dogwalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&dogany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dogWalk && KRPG.wallet, null, { timeout: 90000 });
  const t = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const t = KRPG.dogWalk.today(); t.ans = t.ev.map(i => KRPG.dogWalk.answer(i, t.dog)); t.w0 = KRPG.wallet.balance(); KRPG.dogWalk.open(); return t; });
  for (let i = 0; i < 3; i++) {
    const want = i === 1 ? (t.ans[i] + 1) % 3 : t.ans[i];
    await page.waitForFunction(k => document.querySelector(`#dogwalk button[data-pick="${k}"]`), want, { timeout: 8000 });
    if (i === 0) await page.screenshot({ path: `${out}/dogwalk.png` });
    await page.evaluate(k => document.querySelector(`#dogwalk button[data-pick="${k}"]`).click(), want);
  }
  await page.waitForFunction(() => document.getElementById("dogwalk-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.dogWalk.state, w: KRPG.wallet.balance(), again: KRPG.dogWalk.walk([0, 0, 0]), bag: (KRPG.bag?.list?.() || []).some(x => x.id === "dog_treats") }));
  if (r.s.n !== 1 || r.s.perfect !== 0 || r.s.treat || r.w - t.w0 !== 16000 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (!["gentle", "shy", "rascal"].includes(t.dog) || new Set(t.ev).size !== 3) throw Error("today " + JSON.stringify(t));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
