// 기숙사 세탁실: 하루 한 번, 청결 오름, 시간 지남, '곱게 꺼내기'면 다음 날 쪽지와 초콜릿
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dormlaundry.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dormLaundry && KRPG.life && KRPG.bag?.state, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.life.add("clean", -80); KRPG.dormLaundry.open(); });
  const c0 = await page.evaluate(() => ({ clean: KRPG.life.need("clean"), m: KRPG.clock.minutes, kind: KRPG.dormLaundry.today()[0] }));
  await page.screenshot({ path: `${out}/dormlaundry.png` });
  await page.evaluate(() => document.querySelector('#dormlaundry button[data-pick="1"]').click());
  await page.waitForSelector("#dormlaundry-done", { timeout: 8000 });
  const r = await page.evaluate(() => ({ clean: KRPG.life.need("clean"), m: KRPG.clock.minutes, again: KRPG.dormLaundry.wash(0), st: KRPG.dormLaundry.state }));
  if (!(r.clean > c0.clean + 50) || !(r.m - c0.m >= 40) || r.again !== null || r.st.n !== 1) throw Error(JSON.stringify({ c0, r }));
  // 쪽지: 상황이 done이 아니면 직접 만들어 본다
  const t = await page.evaluate(async () => { const S = KRPG.dormLaundry.state; S.thanks = KRPG.clock.day; const c = KRPG.bag.state.inv.choco || 0; document.querySelectorAll("dialog[open]").forEach(d => d.close()); await new Promise(r => setTimeout(r, 4500)); return { c, c1: KRPG.bag.state.inv.choco || 0, gave: S.gave }; });
  if (t.c1 !== t.c + 1 || t.gave !== 1) throw Error("thanks " + JSON.stringify(t));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, kind: c0.kind };
};
