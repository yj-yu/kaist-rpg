// 이번 주 캠퍼스 사건: 특수 인물 대화로 단서를 모으고 지목한다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mystery.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mystery && KRPG.specials, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const c = await page.evaluate(() => KRPG.mystery.current());
  const got = await page.evaluate(ids => { ids.forEach(id => KRPG.emit("specialTalk", { id })); KRPG.emit("specialTalk", { id: "nobody" }); return Object.keys(KRPG.mystery.state.clues); }, c.clues);
  if (got.length !== 3) throw Error("clues " + JSON.stringify(got));
  await page.evaluate(() => KRPG.mystery.open());
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/mystery.png` });
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  const wrong = await page.evaluate(a => KRPG.mystery.accuse((a + 1) % 3), c.ans);
  if (!wrong || wrong.ok) throw Error("wrong accepted " + JSON.stringify(wrong));
  const right = await page.evaluate(a => KRPG.mystery.accuse(a), c.ans);
  if (!right?.ok || right.xp !== 40) throw Error("right " + JSON.stringify(right));
  const xp1 = await page.evaluate(() => KRPG.rpg.state.xp);
  if (!(xp1 > xp0)) throw Error("xp " + xp0 + " " + xp1);
  if (await page.evaluate(a => KRPG.mystery.accuse(a), c.ans)) throw Error("double solve");
  await page.evaluate(() => KRPG.mystery.open());
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/mystery-solved.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
