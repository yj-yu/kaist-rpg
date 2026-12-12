// 야구 직관: 경기 날 저녁 대흥으로 버스, 목표판 줄로 입장, 응원 세 번, 승리
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.baseball.v1"); localStorage.removeItem("kaist.wallet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&baseballwin=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.baseball && KRPG.transit && KRPG.wallet && KRPG.specials && KRPG.specials.ready, null, { timeout: 90000 });
  // 화요일(게임 1일째) 18시 30분
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); while (KRPG.clock.calendar.weekday !== 2) KRPG.clock.advance(1440); KRPG.clock.setTime(18, 30); const s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 5; await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; });
  if (!(await page.evaluate(() => KRPG.baseball.gameOn()))) throw Error("no game on Tuesday evening");
  const r = await page.evaluate(() => KRPG.transit.ride("daeheung-eunhaeng-seonhwa"));
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { if (KRPG.clock.hour < 18) KRPG.clock.setTime(18, 40); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.baseball.open(); });
  await page.waitForSelector("#bb-go", { timeout: 8000, state: "attached" });
  const b0 = await page.evaluate(() => KRPG.wallet.balance());
  await page.evaluate(() => { document.querySelector('#baseball .pick[data-mate="ta"]')?.click(); document.querySelector("#bb-go").click(); });
  for (let i = 0; i < 3; i++) {
    await page.waitForSelector("#baseball button[data-opt]", { timeout: 5000, state: "attached" });
    if (i === 2) await page.screenshot({ path: `${out}/baseball.png` });
    await page.evaluate(() => document.querySelector('#baseball button[data-opt="0"]').click());
  }
  await page.waitForFunction(() => KRPG.baseball.state.games === 1, null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.baseball.state, bal: KRPG.wallet.balance() }));
  if (st.s.wins !== 1 || b0 - st.bal !== 9000) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
