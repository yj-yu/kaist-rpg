// 수능 응원: 날짜, 수험생 셋에게 맞는 도움, 친구 +3, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.suneung.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&suneungany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.suneung && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.suneung.open(); return { b: KRPG.bonds.score("ta"), acts: KRPG.suneung.today().map(k => k[2]), d26: KRPG.suneung.date(2026).join("/"), d27: KRPG.suneung.date(2027).join("/") }; });
  if (r0.d26 !== "11/19" || r0.d27 !== "11/18") throw Error("date " + JSON.stringify(r0));
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#suneung button[data-mate="ta"]'), null, { timeout: 8000 });
  await click('#suneung button[data-mate="ta"]');
  for (let i = 0; i < 3; i++) { await page.waitForFunction(a => document.querySelector(`#suneung button[data-act="${a}"]`), r0.acts[i], { timeout: 8000 }); if (i === 1) await page.screenshot({ path: `${out}/suneung.png` }); await click(`#suneung button[data-act="${r0.acts[i]}"]`); }
  await page.waitForFunction(() => document.getElementById("suneung-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ s: KRPG.suneung.state, b: KRPG.bonds.score("ta"), again: KRPG.suneung.cheer([], ["tea", "tea", "tea"]) }));
  const y = Object.values(r.s.years)[0];
  if (!y || y.score !== 3 || r.b - r0.b !== 3 || r.again !== null) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
