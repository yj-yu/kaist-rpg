// 캠퍼스 초성 퀴즈: 초성 만들기, 정답 판정, 결과와 XP
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.chosung.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.chosung, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  if (await page.evaluate(() => KRPG.chosung.cho("태울관")) !== "ㅌㅇㄱ") throw Error("cho");
  if (await page.evaluate(() => KRPG.chosung.POOL()) < 20) throw Error("pool");
  await page.evaluate(() => KRPG.chosung.start());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/chosung.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const r = await page.evaluate(() => { const out = []; out.push(KRPG.chosung.answer("아무말")); for (let i = 0; i < 5; i++) out.push(KRPG.chosung.answer(KRPG.chosung.game.name)); return out; });
  if (r[0] !== false || r.slice(1).some(x => !x)) throw Error("answers " + r);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/chosung-result.png` });
  const s = await page.evaluate(() => ({ st: KRPG.chosung.state, xp: KRPG.rpg.state.xp }));
  if (s.st.best !== 50 || s.xp - xp0 < 50) throw Error("result " + JSON.stringify(s));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
