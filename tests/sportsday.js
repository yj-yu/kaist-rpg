// 토요 학과 리그: 토요일 11시 동측 운동장, 팀원 둘, ?sportsluck=1로 2선승, 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sportsday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&sportsluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sportsDay && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); while (KRPG.clock.calendar.weekday !== 6) KRPG.clock.advance(1440); KRPG.clock.setTime(11, 0); const s = KRPG.specials.state; for (const id of ["ta", "grad7"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 30, "test"); } });
  if (!(await page.evaluate(() => KRPG.sportsDay.on()))) throw Error("not on Saturday 11");
  if (await page.evaluate(() => KRPG.sportsDay.start([]))) throw Error("started away from the field");
  await page.evaluate(() => { const F = KRPG.sportsDay.FIELD; KRPG.player.pos.x = F.x; KRPG.player.pos.z = F.z; KRPG.sportsDay.open(); });
  await page.waitForFunction(() => document.querySelector("#sd-go"), null, { timeout: 8000 });
  await page.evaluate(() => { document.querySelector('#sportsday .pick[data-mate="ta"]')?.click(); document.querySelector('#sportsday .pick[data-mate="grad7"]')?.click(); document.querySelector("#sd-go").click(); });
  for (let i = 0; i < 2; i++) {
    await page.waitForFunction(n => KRPG.sportsDay.state.cur && KRPG.sportsDay.state.cur.i === n && document.querySelector('#sportsday button[data-opt="0"]'), i, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/sportsday.png` });
    await page.evaluate(() => document.querySelector('#sportsday button[data-opt="0"]').click());
  }
  await page.waitForFunction(() => KRPG.sportsDay.state.games === 1, null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.sportsDay.state, again: KRPG.sportsDay.start([]) }));
  if (st.s.wins !== 1 || st.again || st.s.last.mates.length !== 2) throw Error("state " + JSON.stringify(st));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
