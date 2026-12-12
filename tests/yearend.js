// 한 해 돌아보기: 요약(가까운 친구, 동네, 스크랩북), 내년 다짐, 고맙다는 문자 +2, 새해 창에 작년의 나
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); for (const k of ["yearend", "newyear"]) localStorage.removeItem("kaist." + k + ".v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&yearany=1&nyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.yearEnd && KRPG.newYear && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.scrapbook, null, { timeout: 90000 });
  const b0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; KRPG.bonds.add("ta", 30); KRPG.scrapbook.add("🧪", "시험 장면", "Test page"); KRPG.yearEnd.open(); return KRPG.bonds.score("ta"); });
  await page.waitForFunction(() => document.querySelector("#ye-card") && document.querySelector('#yearend button[data-wish="city"]'), null, { timeout: 10000 });
  const card = await page.evaluate(() => document.querySelector("#ye-card").textContent);
  if (!/조교 선배|ta/.test(card) && !card.includes(KRPG.specials.info("ta").name)) throw Error("card " + card);
  await page.evaluate(() => document.querySelector('#yearend button[data-wish="city"]').click());
  await page.screenshot({ path: `${out}/yearend.png` });
  await page.evaluate(() => document.querySelector("#ye-go").click());
  await page.waitForFunction(() => document.getElementById("ye-done"), null, { timeout: 10000 });
  const r = await page.evaluate(() => ({ s: KRPG.yearEnd.state, b: KRPG.bonds.score("ta"), again: KRPG.yearEnd.finish("study", true) }));
  const y = Object.values(r.s.years)[0];
  if (!y || y.wish !== "city" || r.b - b0 !== 2 || r.again) throw Error("finish " + JSON.stringify(r));
  // 작년 기록으로 옮기고 새해 창 확인
  const nw = await page.evaluate(() => { const S = KRPG.yearEnd.state, k = Object.keys(S.years)[0]; S.years[String(+k - 1)] = S.years[k]; delete S.years[k]; return KRPG.yearEnd.lastWish(); });
  if (!nw) throw Error("lastWish");
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.newYear.open(); });
  const ny = await page.evaluate(() => document.getElementById("newyear").textContent);
  if (!ny.includes(nw)) throw Error("newyear " + ny.slice(0, 200));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
