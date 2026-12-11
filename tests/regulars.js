// 단골 얼굴: pedTalk idx로 친숙도, 이름 보이기, 단톡방, 밥 약속
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.regulars.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.regulars && KRPG.combat?.pedestrians?.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  // 진짜 말 걸기 한 번: 첫 보행자 옆으로
  const idx = await page.evaluate(() => {
    const list = KRPG.combat.pedestrians, i = list.findIndex(p => !p.driver && p.hp > 0), p = list[i], P = KRPG.player.pos;
    P.x = p.position.x + 1; P.z = p.position.z; return i;
  });
  await page.waitForTimeout(600);
  const talked = await page.evaluate(i => { const p = KRPG.combat.pedestrians[i], P = KRPG.player.pos; P.x = p.position.x + 1; P.z = p.position.z; return new Promise(r => setTimeout(() => r(KRPG.chatter.near() && KRPG.chatter.talk()), 400)); }, idx);
  const n1 = await page.evaluate(() => Object.values(KRPG.regulars.state.fam).reduce((a, f) => a + f.n, 0));
  if (!talked || n1 !== 1) throw Error("talk " + [talked, n1]);
  // 날마다 이야기한 것처럼 친숙도 6
  await page.evaluate(i => { for (let k = 0; k < 5; k++) KRPG.regulars.bump(i, 1); }, idx);
  const s = await page.evaluate(i => ({ lv: KRPG.regulars.level(i), label: KRPG.regulars.label(i), p: KRPG.regulars.persona(i) }), idx);
  if (s.lv !== 3 || !s.label) throw Error("level " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.clock.setTime(12, 0); KRPG.regulars.open("chat"); });
  await page.waitForSelector("#regulars[open]");
  await page.screenshot({ path: `${out}/regulars-chat.png` });
  const meal = await page.$("#regulars button[data-meal]");
  if (!meal) throw Error("no meal invite");
  await meal.click();
  await page.click("#regulars button[data-react]");
  await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach(d => d.close()));
  const before = await page.evaluate(i => KRPG.regulars.state.fam[i].n, idx);
  await page.evaluate(() => { const B = KRPG.buildings.find(B => B.b.k === "food"); KRPG.emit("visit", { B, first: false }); });
  const after = await page.evaluate(() => ({ meals: KRPG.regulars.state.meals, meal: KRPG.regulars.state.meal }));
  if (after.meals !== 1 || after.meal) throw Error("meal " + JSON.stringify(after));
  await page.evaluate(() => KRPG.regulars.open("faces"));
  await page.screenshot({ path: `${out}/regulars-faces.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
