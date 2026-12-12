// 정월대보름: 부럼, 더위팔기(친구 눈치), 보름달 소원 친구, 날짜표(2026년 3월 3일)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.daeboreum.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&boreumany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.daeboreum && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.daeboreum.open(); return KRPG.bonds.score("ta"); });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  await page.waitForFunction(() => document.querySelector('#daeboreum button[data-nut="walnut"]'), null, { timeout: 8000 });
  await click('#daeboreum button[data-nut="walnut"]');
  await page.waitForFunction(() => document.querySelector('#daeboreum button[data-heat="ta"]'), null, { timeout: 8000 });
  await click('#daeboreum button[data-heat="ta"]');
  await page.waitForFunction(() => document.querySelector('#daeboreum button[data-mate="ta"]'), null, { timeout: 8000 });
  await click('#daeboreum button[data-mate="ta"]');
  await page.screenshot({ path: `${out}/daeboreum.png` });
  await click('#daeboreum button[data-wish="friends"]');
  await page.waitForFunction(() => document.getElementById("daeboreum-done"), null, { timeout: 8000 });
  const r = await page.evaluate(() => ({ y: Object.values(KRPG.daeboreum.state.years)[0], b: KRPG.bonds.score("ta"), sharp: KRPG.daeboreum.sharp("ta"), d26: KRPG.daeboreum.DATES[2026].join("/") }));
  if (r.y.nut !== "walnut" || r.y.heat.sold === r.sharp || r.y.moon.wish !== "friends" || r.b - b0 !== 5 || r.d26 !== "3/3") throw Error("done " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
