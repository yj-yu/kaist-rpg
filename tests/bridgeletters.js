// 다리 밑 편지: 시작, 단서 틀리고 맞히기, 자동으로 찾기 넷, 졸업생에게 건네기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bridgeletters.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&lettersany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bridgeLetters && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; KRPG.bridgeLetters.open(); });
  await page.waitForFunction(() => document.querySelector("#letters-start"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#letters-start").click());
  const ans = await page.evaluate(() => KRPG.bridgeLetters.LETTERS.map(l => l[1]));
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(a => document.querySelector(`#bridgeletters button[data-guess="${a}"]`), ans[i], { timeout: 5000 });
    if (i === 0) { await page.screenshot({ path: `${out}/bridgeletters.png` }); await page.evaluate(() => document.querySelector('#bridgeletters button[data-guess="noeun"]').click()); }
    await page.evaluate(a => document.querySelector(`#bridgeletters button[data-guess="${a}"]`).click(), ans[i]);
    await page.waitForFunction(k => KRPG.bridgeLetters.state.step === k + 2, i, { timeout: 15000 });
    await page.evaluate(() => { if (KRPG.bridgeLetters.state.step <= 4) KRPG.bridgeLetters.open(); });
  }
  const who = await page.evaluate(() => KRPG.bridgeLetters.state.who);
  await page.waitForFunction(() => document.querySelector("#letters-give"), null, { timeout: 5000 });
  const b0 = await page.evaluate(w => { const b = KRPG.bonds.score(w); document.querySelector("#letters-give").click(); return b; }, who);
  await page.waitForFunction(() => document.querySelector("#letters-done"), null, { timeout: 5000 });
  const st = await page.evaluate(w => ({ s: KRPG.bridgeLetters.state, b: KRPG.bonds.score(w) }), who);
  if (st.s.step !== 6 || st.s.tries !== 5 || !who || st.b - b0 !== 10) throw Error("state " + JSON.stringify(st) + " who " + who + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, who };
};
