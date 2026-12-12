// 우암사적공원 해설 봉사: 질문 셋, 안내판(인내심), 친구 귓속말, 탁본
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.setItem("kaist.uam.v1", JSON.stringify({ good: 2 })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&uamany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.uam && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.uam.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector('#uam button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#uam button[data-mate="ta"]').click());
  // 첫 곳: 안내판 읽기, 귓속말, 정답
  await page.evaluate(() => document.querySelector("#uam-read").click());
  await page.waitForFunction(() => document.querySelector("#uam-plaque"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#uam-hint").click());
  await page.screenshot({ path: `${out}/uam.png` });
  const c1 = await page.evaluate(() => ({ heart: KRPG.uam.cur.heart, n: document.querySelectorAll("#uam button[data-a]").length }));
  if (c1.heart !== 2 || c1.n !== 2) throw Error("stop1 " + JSON.stringify(c1));
  const click = ok => page.evaluate(ok => { const st = KRPG.uam.cur.stops[KRPG.uam.cur.at]; const i = st.opts.findIndex((o, k) => o.ok === ok && k !== st.gone); document.querySelector(`#uam button[data-a="${i}"]`).click(); }, ok);
  await click(true); await click(false); await click(true);
  await page.waitForFunction(() => document.querySelector("#uam-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.uam.state, b: KRPG.bonds.score("ta"), inv: KRPG.bag.state?.inv?.uam_rubbing ?? JSON.parse(localStorage.getItem("kaist.bag.v1") || "{}")?.inv?.uam_rubbing, again: KRPG.uam.start(), t: document.querySelector("#uam").textContent }));
  if (st.s.n !== 1 || st.s.good !== 3 || !st.s.rubbing || st.b - b0 !== 3 || st.again || !/탁본|rubbing/.test(st.t)) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  await page.screenshot({ path: `${out}/uam-done.png` });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
