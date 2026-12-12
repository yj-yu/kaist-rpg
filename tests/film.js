// 서른 해 묵은 필름: 시작, 현상, 찍은 곳 맞히기(틀림, 맞음), 같은 자리 다시 찍기, 앨범 드리기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.film.v1"); localStorage.removeItem("kaist.bag.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&filmany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.film && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.film.open(); });
  await page.waitForFunction(() => document.querySelector("#film-start"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#film-start").click());
  await page.waitForFunction(() => document.querySelector("#film-dev"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#film-dev").click());
  await page.waitForFunction(() => document.querySelector('#film button[data-guess="0:noeun"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/film.png` });
  await page.evaluate(() => document.querySelector('#film button[data-guess="0:noeun"]').click());
  const wrong = await page.evaluate(() => KRPG.film.state.got[0]);
  for (const g of ["0:pond", "1:station-market", "2:dunsan-tanbang"]) {
    await page.waitForFunction(s => document.querySelector(`#film button[data-guess="${s}"]`), g, { timeout: 5000 });
    await page.evaluate(s => document.querySelector(`#film button[data-guess="${s}"]`).click(), g);
  }
  await page.waitForFunction(() => KRPG.film.state.step === 3, null, { timeout: 30000 });
  const b0 = await page.evaluate(() => { KRPG.film.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#film button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => { document.querySelector('#film button[data-mate="ta"]').click(); document.querySelector("#film-give").click(); });
  await page.waitForFunction(() => document.querySelector("#film-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.film.state, inv: KRPG.bag.state.inv, ta: KRPG.bonds.score("ta") }));
  if (wrong || st.s.step !== 4 || st.s.tries !== 4 || !st.inv.oldphoto || st.ta - b0 !== 5) throw Error("state " + JSON.stringify(st) + " b0 " + b0 + " wrong " + wrong);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
