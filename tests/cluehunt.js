// 보물찾기: 주간 코스 다섯 곳, 쪽지 찾기, 암호 보기 고르기(틀림, 맞음), 보물 상자
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cluehunt && KRPG.rpg, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  const course = await page.evaluate(() => KRPG.cluehunt.course());
  console.log("course", course.join(" "));
  if (course.length !== 5 || new Set(course).size !== 5) throw Error("bad course " + course);
  const visit = code => page.evaluate(code => { KRPG.closeCard(); KRPG.rpg.visit(KRPG.buildings.find(B => B.b.in && B.b.d === code)); }, code);
  await visit(course[1]); // 순서가 아니면 아무 일 없음
  if (await page.evaluate(() => KRPG.cluehunt.state.solved)) throw Error("wrong place counted");
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  for (let i = 0; i < 4; i++) {
    await visit(course[i]);
    await page.waitForFunction(() => document.getElementById("cluehunt")?.open, null, { timeout: 5000 });
    if (i === 0) await page.screenshot({ path: `${out}/cluehunt-note.png` });
    const names = await page.$$eval("#cluehunt .opts button", bs => bs.map(b => b.textContent));
    const right = await page.evaluate(i => { const B = KRPG.buildings.find(B => B.b.in && B.b.d === KRPG.cluehunt.course()[i + 1]); return document.querySelector("#cluehunt .note").textContent.includes("건물 번호:") ? B.b.d + " " + B.b.n : B.b.n; }, i);
    if (names.length !== 3 || !names.includes(right)) throw Error("options " + names + " missing " + right);
    if (i === 0) { const wrong = names.find(n => n !== right); await page.click(`#cluehunt .opts button:text-is("${wrong}")`); if (await page.evaluate(() => KRPG.cluehunt.state.miss) !== 1) throw Error("miss not counted"); }
    await page.click(`#cluehunt .opts button:text-is("${right}")`);
    await page.evaluate(() => document.getElementById("cluehunt").close());
  }
  await visit(course[4]);
  await page.waitForFunction(() => KRPG.cluehunt.state.done, null, { timeout: 5000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/cluehunt-done.png` });
  const xp = await page.evaluate(() => KRPG.rpg.state.xp);
  if (xp - xp0 < 4 * 25 + 160) throw Error("xp " + (xp - xp0));
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
