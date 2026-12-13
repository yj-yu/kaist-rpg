// 계룡산 단풍 산행: simulate 규칙(지침 1.5배, 쉬기 한 번, 해 지기), 창에서 오르내리기, 친구 우정, 하루 한 번, 지갑
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gyeryong.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gyeryongany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gyeryong && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const sim = await page.evaluate(() => {
    const s = KRPG.gyeryong.simulate, full = ["up1", "rest", "up2", "ridge", "down1", "down2"];
    return {
      strong: s(full, 480, 80, 90),                       // 남매탑에서 쉬면 지치지 않음
      norest: s(full.filter(k => k !== "rest"), 480, 80, 90), // 안 쉬면 내 힘이 모자람
      weak: s(full, 480, 80, 60),                         // 친구가 능선에서 지침 → 1.5배
      rest: s(["up1", "rest", "rest"], 480, 80, 60),      // 같은 곳 두 번 쉬기 안 됨
      late: s(full, 780, 80, 90),                         // 13시 출발이면 해 진 뒤
      short: s(["up1", "back1"], 480, 80, null)
    };
  });
  if (sim.strong.seen.length !== 4 || sim.strong.tired || sim.strong.t !== 520 + 330 || sim.strong.score !== 12) throw Error("strong " + JSON.stringify(sim.strong));
  if (!sim.weak.tired || sim.weak.t !== 520 + 330 + 35 || sim.weak.score !== 11) throw Error("weak " + JSON.stringify(sim.weak));
  if (!sim.norest.tired) throw Error("norest " + JSON.stringify(sim.norest));
  if (sim.rest.bad !== "rest") throw Error("rest " + JSON.stringify(sim.rest));
  if (sim.late.back || sim.late.score !== 8 - 3 + 1 || sim.late.t !== 820 + 330) throw Error("late " + JSON.stringify(sim.late));
  if (sim.short.seen.length !== 1 || !sim.short.back) throw Error("short " + JSON.stringify(sim.short));
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); KRPG.wallet.earn(20000, "t");
    KRPG.clock.setTime(8, 0); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gyeryong.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await page.evaluate(id => document.querySelector(`#gyeryong button[data-mate="${id}"]`).click(), a.id);
  await page.evaluate(() => document.querySelector('#gyeryong button[data-start]').click());
  let ev = null; await page.exposeFunction("gyEv", e => { ev = e; });
  await page.evaluate(() => KRPG.on("gyeryong", e => window.gyEv(e)));
  for (const k of ["up1", "rest", "up2", "ridge", "down1", "down2"]) {
    await page.evaluate(k => { const b = document.querySelector(k === "rest" ? '#gyeryong button[data-rest]' : `#gyeryong button[data-go="${k}"]`); if (!b) throw Error("no button " + k + " " + document.querySelector("#gyeryong").innerText); b.click(); }, k);
    if (k === "ridge") await page.screenshot({ path: `${out}/gyeryong.png` });
  }
  await page.waitForTimeout(200);
  const b = await page.evaluate(id => ({ p1: KRPG.bonds.score(id), w1: KRPG.wallet.balance(), txt: document.querySelector("#gyeryong").innerText, again: KRPG.gyeryong.start(), full: KRPG.gyeryong.state.full, rm: KRPG.remarkHooks.map(f => { try { return f(id); } catch (e) { return null; } }).filter(Boolean).join("|") }), a.id);
  if (!/삼불봉|손전등/.test(b.rm)) throw Error("remark " + b.rm);
  if (!ev || ev.mate !== a.id || ev.seen !== 4 || !ev.back || b.p1 - a.p0 < 4 || a.w0 - b.w1 !== 3000 || b.again !== null || !/점수/.test(b.txt) || b.full !== 1) throw Error("hike " + JSON.stringify({ ev, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
