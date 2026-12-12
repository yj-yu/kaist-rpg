// 음악분수: 친구와 보기, 처음이면 +6, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fountainshow.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&fountainany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fountainShow && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.fountainShow.open(); });
  await page.waitForFunction(() => document.querySelector('#fountainshow button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => { const b = KRPG.bonds.score("ta"); document.querySelector('#fountainshow button[data-mate="ta"]').click(); return b; });
  await page.waitForFunction(() => document.querySelector("#fountain-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/fountainshow.png` });
  const st = await page.evaluate(() => ({ s: KRPG.fountainShow.state, b: KRPG.bonds.score("ta"), again: KRPG.fountainShow.watch("ta") }));
  if (st.s.n !== 1 || st.s.with.ta !== 1 || st.b - b0 !== 6 || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
