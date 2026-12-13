// 세종 BRT: simulate 규칙(월요일 도서관, 해설 시각), 순서 고르기 UI, 친구, 하루 한 번, 지갑
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sejong.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sejongany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sejong && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const sim = await page.evaluate(() => {
    const s = KRPG.sejong.simulate;
    return {
      good: s(["roof", "lake", "lib"], 600, 3),     // 10:00 출발 → 10:30 도착, 11:00 해설(30분 기다림)
      mon: s(["lake", "lib", "roof"], 600, 1),      // 월요일 도서관 쉼
      late: s(["lib", "lake", "roof"], 780, 3)      // 13시 출발이면 옥상정원 14시 넘김
    };
  });
  if (sim.good.seen.length !== 3 || sim.good.wait !== 30) throw Error("good " + JSON.stringify(sim.good));
  if (sim.mon.seen.includes("lib") || sim.mon.log[1][1] !== "closed") throw Error("mon " + JSON.stringify(sim.mon));
  if (sim.late.seen.includes("roof")) throw Error("late " + JSON.stringify(sim.late));
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); KRPG.wallet.earn(20000, "t");
    KRPG.clock.setTime(10, 0); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sejong.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  for (const k of ["roof", "lake", "lib"]) await page.evaluate(k => document.querySelector(`#sejong button[data-spot="${k}"]`).click(), k);
  await page.evaluate(id => document.querySelector(`#sejong button[data-mate="${id}"]`).click(), a.id);
  await page.screenshot({ path: `${out}/sejong.png` });
  let ev = null; await page.exposeFunction("sjEv", e => { ev = e; });
  await page.evaluate(() => { KRPG.on("sejongTrip", e => window.sjEv(e)); document.querySelector('#sejong button[data-go]').click(); });
  await page.waitForTimeout(200);
  const b = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), txt: document.querySelector("#sejong").innerText, again: KRPG.sejong.plan(["lake", "lib", "roof"]) }), a.id);
  if (!ev || ev.mate !== a.id || b.p1 - a.p0 < 3 || a.w0 - b.w1 !== 4000 || b.again !== null || !/점수/.test(b.txt)) throw Error("trip " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
