// 보드게임 카페: 족보 점수, 굴리기와 남기기, 네 라운드, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dicecafe.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&diceany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.diceCafe && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const sc = await page.evaluate(() => { const s = KRPG.diceCafe.score; return [s([2, 2, 3, 3, 3], "full"), s([1, 2, 3, 4, 6], "small"), s([1, 2, 3, 4, 6], "large"), s([2, 3, 4, 5, 6], "large"), s([4, 4, 4, 4, 4], "yacht"), s([4, 4, 4, 1, 2], "three"), s([4, 4, 1, 1, 2], "three"), s([1, 2, 3, 4, 5], "chance")]; });
  if (JSON.stringify(sc) !== JSON.stringify([25, 30, 0, 40, 50, 15, 0, 15])) throw Error("score " + sc);
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.diceCafe.open(); });
  await page.waitForFunction(() => document.querySelector('#dicecafe button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => { const b = KRPG.bonds.score("ta"); document.querySelector('#dicecafe button[data-mate="ta"]').click(); document.querySelector("#dice-go").click(); return b; });
  for (let r = 0; r < 4; r++) {
    await page.waitForFunction(() => document.querySelector("#dice-roll"), null, { timeout: 5000 });
    await page.evaluate(() => document.querySelector("#dice-roll").click());
    await page.waitForFunction(() => document.querySelector('#dicecafe button[data-die="0"]'), null, { timeout: 5000 });
    if (r === 1) { await page.evaluate(() => document.querySelector('#dicecafe button[data-die="0"]').click()); await page.evaluate(() => document.querySelector("#dice-roll").click()); await page.screenshot({ path: `${out}/dicecafe.png` }); }
    await page.waitForFunction(() => document.querySelector("#dicecafe button[data-cat]"), null, { timeout: 5000 });
    await page.evaluate(() => document.querySelector("#dicecafe button[data-cat]").click());
  }
  await page.waitForFunction(() => document.querySelector("#dice-done"), null, { timeout: 5000 });
  const st = await page.evaluate(() => ({ s: KRPG.diceCafe.state, b: KRPG.bonds.score("ta"), g: KRPG.diceCafe.game && { me: KRPG.diceCafe.game.me, used: KRPG.diceCafe.game.used } }));
  const gain = st.b - b0;
  if (st.s.n !== 1 || (gain !== 2 && gain !== 3) || (gain === 3) !== (st.s.w === 1) || st.g.used.length !== 4) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, me: st.g.me, win: st.s.w };
};
