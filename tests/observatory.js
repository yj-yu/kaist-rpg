// 시민천문대: 초점 찾기 세 번(흐린 정도로 풀림), 관측 노트, 친구, 실패
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.observatory.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&obsany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.observatory && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.observatory.open(); return { b: KRPG.bonds.score("ta"), t: KRPG.observatory.tonight() }; });
  if (!s0.t.includes("moon") || s0.t.length < 2) throw Error("tonight " + JSON.stringify(s0));
  await page.waitForFunction(() => document.querySelector('#observatory button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#observatory button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#observatory button[data-obj="moon"]').click());
  await page.waitForFunction(() => document.querySelector('#observatory button[data-knob="5"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#observatory button[data-knob="5"]').click());
  // 흐린 정도만 보고 풀기
  const solve = await page.evaluate(() => {
    const R = KRPG.observatory.run; if (!R) return "solved at 5";
    const dist = R.tries[0][1], a = 5 - dist, b = 5 + dist;
    document.querySelector(`#observatory button[data-knob="${a}"]`).click();
    if (KRPG.observatory.run) document.querySelector(`#observatory button[data-knob="${b}"]`).click();
    return dist;
  });
  await page.waitForFunction(() => document.getElementById("obs-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/observatory.png` });
  const r = await page.evaluate(() => ({ s: KRPG.observatory.state, b: KRPG.bonds.score("ta"), again: KRPG.observatory.start("moon") }));
  if (!r.s.log.moon || r.s.n !== 1 || r.b - s0.b !== 3 || r.again !== null) throw Error("solve " + JSON.stringify(r) + " " + solve);
  const r2 = await page.evaluate(t => { const O = KRPG.observatory; O.state.day = -1; const obj = t.find(x => x !== "moon"); O.start(obj); const best = O.run.best, wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => k !== best).slice(0, 3); let e; for (const k of wrong) e = O.turn(k); return { e: e && e.end, log: Object.keys(O.state.log) }; }, s0.t);
  if (!r2.e || r2.e.ok || r2.log.length !== 1) throw Error("miss " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
