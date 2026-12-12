// 복날: 날짜 셈(2026 초복 7/15, 중복 7/25, 말복 8/14), 친구 한 그릇씩, 돈, +3, 같은 복날 두 번 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.boknal.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&boknalany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.boknal && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.wallet.earn(50000, "test"); const ds = KRPG.boknal.days(2026); KRPG.boknal.open(); return { b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), ds: [ds.cho, ds.jung, ds.mal].map(x => x.join("/")).join(" ") }; });
  if (r0.ds !== "7/15 7/25 8/14") throw Error("days " + r0.ds);
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#boknal button[data-mate="ta"]'), null, { timeout: 8000 });
  await click('#boknal button[data-mate="ta"]');
  await page.screenshot({ path: `${out}/boknal.png` });
  await click('#boknal button[data-when="late"]');
  await page.waitForFunction(() => document.getElementById("boknal-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.boknal.state, b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), again: KRPG.boknal.eat([], "open") }));
  const y = Object.values(r.s.years)[0];
  if (!y.cho || y.cho.when !== "late" || r.b - r0.b !== 3 || r0.w - r.w < 24000 || r.again !== null) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
