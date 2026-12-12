// MT: 친구 셋, 펜션(중구 남쪽)으로 버스, 네 장면, 다음 날 아침, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mt.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&cityask=0&mtday=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mt && KRPG.transit && KRPG.wallet && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(16, 0); const s = KRPG.specials.state; for (const id of ["ta", "grad7", "satellite"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 30, "test"); } await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  if (!(await page.evaluate(() => KRPG.mt.canGo()))) throw Error("cannot go");
  const r = await page.evaluate(() => KRPG.transit.ride("junggu-south"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  const b0 = await page.evaluate(() => ({ ta: KRPG.bonds.score("ta"), grad7: KRPG.bonds.score("grad7"), day: KRPG.clock.day }));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mt.open(); });
  await page.waitForFunction(() => document.querySelector("#mt-go"), null, { timeout: 8000 });
  await page.evaluate(() => { for (const id of ["ta", "grad7", "satellite"]) document.querySelector(`#mt .pick[data-mate="${id}"]`)?.click(); document.querySelector("#mt-go").click(); });
  for (let i = 0; i < 4; i++) {
    await page.waitForFunction(n => KRPG.mt.state.cur && KRPG.mt.state.cur.i === n && document.querySelector('#mt button[data-opt="0"]'), i, { timeout: 5000 });
    if (i === 3) await page.screenshot({ path: `${out}/mt.png` });
    await page.evaluate(() => document.querySelector('#mt button[data-opt="0"]').click());
  }
  await page.waitForFunction(() => KRPG.mt.state.n === 1, null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.mt.state, ta: KRPG.bonds.score("ta"), grad7: KRPG.bonds.score("grad7"), day: KRPG.clock.day, h: KRPG.clock.hour, can: KRPG.mt.canGo() }));
  if (st.s.last.ids.length !== 3 || st.s.last.talk !== "ta" || st.ta - b0.ta !== 6 || st.grad7 - b0.grad7 !== 3 || st.day !== b0.day + 1 || st.can) throw Error("state " + JSON.stringify(st) + " b0 " + JSON.stringify(b0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
