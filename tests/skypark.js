// 하늘공원: 친구 고르기, 갈림길 틀리면 10분과 헤맴, 불빛 셋, 점수와 우정, 하루 한 번, 시내 목록 줄
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.skypark.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&skyparkany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.skyPark && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.skyPark.open();
    return { id, p0: KRPG.bonds.score(id), hub: !!KRPG.cityHub && JSON.stringify(KRPG.cityHub.list?.() || "").includes("skypark") };
  });
  await page.evaluate(id => document.querySelector(`#skypark button[data-mate="${id}"]`).click(), a.id);
  const m0 = await page.evaluate(() => KRPG.clock.minutes ?? 0);
  await page.evaluate(() => document.querySelector('#skypark button[data-fork="1"]').click());
  const m1 = await page.evaluate(() => KRPG.clock.minutes ?? 0);
  for (const f of [0, 1, 0]) await page.evaluate(f => document.querySelector(`#skypark button[data-fork="${f}"]`).click(), f);
  await page.screenshot({ path: `${out}/skypark.png` });
  let got = null; await page.exposeFunction("spEv", e => { got = e; });
  await page.evaluate(() => KRPG.on("skyPark", e => window.spEv(e)));
  for (let i = 0; i < 3; i++) await page.evaluate(() => { const c = KRPG.skyPark.state.cur; const want = KRPG.skyPark.LIGHTS[c.order[c.gi]][0]; document.querySelector(`#skypark button[data-light="${want}"]`).click(); });
  await page.waitForTimeout(300);
  const z = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), again: KRPG.skyPark.go(id) }), a.id);
  if (!got || got.lost !== 1 || got.right !== 3 || got.score !== 5 || z.p1 !== a.p0 + 3 || z.again !== null || !(m1 - m0 >= 9) || !a.hub) throw Error(JSON.stringify({ got, z, a, m0, m1 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
