// 새해 카운트다운: 0에 맞춰 누르기, 걸어서 귀가, 우정 3+1+1, 해마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.countdown.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&countany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.countdown && KRPG.bonds && KRPG.specials?.list?.().length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    KRPG.countdown.open(); return { id, b0: KRPG.bonds.score(id) };
  });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  await click(`#countdown button[data-mate="${t.id}"]`);
  await click("#countdown-go");
  await page.waitForFunction(() => { if (document.getElementById("countdown-num")?.textContent !== "0") return false; document.getElementById("countdown-now").click(); return true; }, null, { timeout: 10000, polling: 50 });
  await page.waitForSelector('#countdown button[data-word="1"]', { timeout: 8000 });
  await page.screenshot({ path: `${out}/countdown.png` });
  await click('#countdown button[data-word="1"]');
  await click('#countdown button[data-way="walk"]');
  await page.waitForSelector("#countdown-done", { timeout: 8000 });
  const r = await page.evaluate(id => ({ s: KRPG.countdown.state, b: KRPG.bonds.score(id), again: KRPG.countdown.run([], 0, 0, "bus") }), t.id);
  if (r.s.n !== 1 || r.s.perfect !== 1 || r.b - t.b0 !== 5 || r.again !== null) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
