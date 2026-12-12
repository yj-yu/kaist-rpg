// 고민 상담: 친한 친구 고민, 바라는 대답 맞히기, 이틀 뒤 이야기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.advice.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&advicenow=1&moving=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.advice && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(12, 0); const s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 5; KRPG.bonds.add("ta", 50, "test"); });
  await page.waitForFunction(() => KRPG.advice.state.cur, null, { timeout: 30000 });
  const who = await page.evaluate(() => KRPG.advice.state.cur.id), want = await page.evaluate(id => KRPG.advice.prefers(id), who);
  const b0 = await page.evaluate(id => KRPG.bonds.score(id), who);
  await page.evaluate(() => KRPG.advice.open());
  await page.waitForFunction(w => document.querySelector(`#advice button[data-style="${w}"]`), want, { timeout: 5000 });
  await page.screenshot({ path: `${out}/advice.png` });
  await page.evaluate(w => document.querySelector(`#advice button[data-style="${w}"]`).click(), want);
  await page.waitForFunction(() => document.querySelector("#adv-done"), null, { timeout: 5000 });
  const st = await page.evaluate(id => ({ s: KRPG.advice.state, b: KRPG.bonds.score(id), again: KRPG.advice.answer("ear") }), who);
  if (st.s.n !== 1 || st.s.ok !== 1 || st.b - b0 !== 5 || st.s.know[who] !== want || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  // 이틀 뒤 이야기
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.advance(2 * 1440); KRPG.clock.setTime(12, 0); });
  await page.waitForFunction(() => KRPG.advice.state.after.some(a => a.told), null, { timeout: 30000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, who, want };
};
