// 어버이날: 방법, 이야기(부모님 다녀가셨으면 대전역 이야기), 친구 도와주기, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.parentsday.v1"); localStorage.setItem("kaist.parents.v1", JSON.stringify({ sem: 0, cur: null, n: 1 })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&pdayany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.parentsDay && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); const m = KRPG.parentsDay.mate(); KRPG.parentsDay.open(); return { m, b: m ? KRPG.bonds.score(m) : 0 }; });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#parentsday button[data-mem="daejeon"]'), null, { timeout: 8000 });
  await click('#parentsday button[data-how="letter"]');
  await click('#parentsday button[data-mem="daejeon"]');
  if (r0.m) await click('#parentsday button[data-mate="1"]');
  await page.screenshot({ path: `${out}/parentsday.png` });
  await click('#parentsday button[data-step="send"]');
  await page.waitForFunction(() => document.getElementById("parentsday-done"), null, { timeout: 8000 });
  const r = await page.evaluate(m => ({ s: KRPG.parentsDay.state, b: m ? KRPG.bonds.score(m) : 0, again: KRPG.parentsDay.send("call", "food", null) }), r0.m);
  const y = Object.values(r.s.years)[0];
  if (!y || y.how !== "letter" || y.memory !== "daejeon" || (r0.m && (y.mate !== r0.m || r.b - r0.b !== 3)) || r.again !== null) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, mate: r0.m };
};
