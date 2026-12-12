// 시험 전날 야식: 연락, 건네기, 취향
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.examcare.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&careany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.examCare && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const c = KRPG.examCare.ask("ta"); return { c, s0: KRPG.bonds.score("ta"), fave: KRPG.examCare.fave("ta") }; });
  if (!r0.c) throw Error("ask");
  await page.waitForFunction(() => document.querySelector("#examcare button[data-snack]"), null, { timeout: 20000, polling: 200 });
  await page.screenshot({ path: `${out}/examcare.png` });
  await page.evaluate(k => document.querySelector(`#examcare button[data-snack="${k}"]`).click(), r0.fave);
  await page.waitForFunction(() => document.getElementById("care-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.examCare.state, b: KRPG.bonds.score("ta"), again: KRPG.examCare.ask("ta") }));
  if (st.s.n !== 1 || st.s.cur || st.b - r0.s0 !== 5 || st.again || !st.s.thank) throw Error("state " + JSON.stringify(st) + " " + JSON.stringify(r0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
