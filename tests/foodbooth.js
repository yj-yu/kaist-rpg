// 축제 부스: 날씨 수요, 재료 준비, 친구 자리 배치(잘하는 자리), 여섯 시간대, 이익 = 매출 - 재료, 하루 한 번, 우정 +3, 나쁜 배치는 덜 팖
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.foodbooth.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&foodboothany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.foodBooth && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    const B = KRPG.foodBooth, c = B.demand(2, "cold"), m = B.demand(2, "mild"), hh = B.demand(2, "hot");
    const Ls = KRPG.specials.list(), ids = [Ls[1].id, Ls[2].id, Ls[3].id]; for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); B.open();
    return { cold: c.odeng > m.odeng && hh.sik > m.sik, ids, p0: ids.map(id => KRPG.bonds.score(id)), skills: ids.map(id => B.skill(id)) };
  });
  if (!a.cold) throw Error("demand");
  for (const k of ["jeon", "odeng", "ddeok", "sik"]) await click(`#foodbooth button[data-menu="${k}"][data-prep="2"]`);
  await click("#foodbooth button[data-prepgo]");
  const cost = await page.evaluate(() => KRPG.foodBooth.state.run.cost);
  if (cost !== 30 * (2000 + 2500 + 1500 + 600)) throw Error("cost " + cost);
  for (const id of a.ids) await click(`#foodbooth button[data-mate="${id}"]`);
  await click("#foodbooth button[data-open]");
  const said = await page.evaluate(() => document.querySelector("#foodbooth").innerText);
  if (!/자신 있어|간은|손이 빨라/.test(said)) throw Error("say " + said);
  // 잘하는 자리에 배치, 나는 비어 있는 쪽(국물이 두 메뉴라 국물)
  for (const [i, id] of a.ids.entries()) await click(`#foodbooth button[data-who="${id}"][data-st="${a.skills[i]}"]`);
  await click('#foodbooth button[data-who="me"][data-st="soup"]');
  await page.screenshot({ path: `${out}/foodbooth.png` });
  for (let i = 0; i < 6; i++) await click("#foodbooth button[data-next]");
  const b = await page.evaluate(ids => ({ s: KRPG.foodBooth.state, dp: ids.map(id => KRPG.bonds.score(id)), again: KRPG.foodBooth.begin(), txt: document.querySelector("#foodbooth").innerText }), a.ids);
  if (b.s.run || !b.s.last || b.s.last.sold < 40 || b.again !== null || !b.txt.includes("마감") || b.dp.some((v, i) => v - a.p0[i] < 3)) throw Error("end " + JSON.stringify(b));
  // 다음 날 모두 음료 자리 → 덜 팖
  const c = await page.evaluate(() => { KRPG.clock.advance(1440); const B = KRPG.foodBooth; B.begin(); B.prep({ jeon: 2, odeng: 2, ddeok: 2, sik: 2 }); B.join([]); B.assign("me", "drink"); let x; for (let i = 0; i < 6; i++) x = B.round(); return x; });
  if (!c?.done || c.sold >= b.s.last.sold / 2) throw Error("bad " + JSON.stringify({ c, good: b.s.last }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, good: b.s.last, bad: c };
};
