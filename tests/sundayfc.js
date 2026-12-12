// 관평 조기축구 승부차기: 차기, 막기, 끝, 해장국, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sundayfc.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&fcany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sundayFC && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.sundayFC.open(); });
  await page.waitForFunction(() => document.querySelector('#sundayfc button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelector('#sundayfc button[data-mate="ta"]').click(); document.querySelector("#fc-go").click(); });
  for (let n = 0; n < 14; n++) {
    const r = await page.evaluate(n => { if (document.querySelector("#fc-done")) return "done"; const g = KRPG.sundayFC.cur; if (!g) return "nog";
      if (g.phase === "kick") { document.querySelector(`#sundayfc button[data-kick="${["l","c","r"][n % 3]}"]`).click(); return "k"; }
      const want = KRPG.sundayFC.KICKERS[g.i][2]; document.querySelector(`#sundayfc button[data-save="${want}"]`).click(); return "s"; }, n);
    if (n === 3) await page.screenshot({ path: `${out}/sundayfc.png` });
    if (r === "done") break;
  }
  await page.waitForFunction(() => document.querySelector("#fc-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.sundayFC.state, inv: KRPG.bag.state.inv, again: KRPG.sundayFC.start(null), txt: document.querySelector("#fc-done").textContent }));
  if (st.s.n !== 1 || !st.inv.haejang || st.again) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, txt: st.txt };
};
