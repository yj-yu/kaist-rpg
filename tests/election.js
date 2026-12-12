// 학생회 선거: 레벨 4, 공약 셋(지력 하나 포함) 출마, 보행자 말 12번(10표), 특수 인물 같은 날 두 번(3표 한 번), 건물 2곳(4표), 토론회 지력 답(+15), 개표
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.election.v1"); localStorage.removeItem("kaist.rival.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.election && KRPG.rpg && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.addXP(3000, "test"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.election.open(); });
  await page.waitForFunction(() => document.querySelector("#el-go"), null, { timeout: 5000 });
  await page.evaluate(() => { for (const i of [0, 4, 6]) document.querySelector(`#election .pick[data-pl="${i}"]`).click(); document.querySelector("#el-go").click(); });
  if (!(await page.evaluate(() => KRPG.election.state.cur))) throw Error("not running");
  await page.evaluate(() => { for (let i = 0; i < 12; i++) KRPG.emit("pedTalk", {}); KRPG.emit("specialTalk", { id: "ta" }); KRPG.emit("specialTalk", { id: "ta" }); for (const d of ["E14", "N11"]) { const B = KRPG.buildings.find(b => b.b.d === d); KRPG.emit("visit", { B }); } });
  const v1 = await page.evaluate(() => KRPG.election.state.cur.votes);
  if (v1 !== 17) throw Error("votes " + v1);
  await page.evaluate(() => { KRPG.election.state.cur.votes = 40; KRPG.clock.advance(1440 * 17); KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.election.open(); });
  await page.waitForFunction(() => document.querySelector('#election button[data-opt="0"]'), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/election.png` });
  await page.evaluate(() => document.querySelector('#election button[data-opt="0"]').click());
  await page.evaluate(() => { KRPG.clock.advance(1440 * 3); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.election.open(); });
  await page.waitForFunction(() => KRPG.election.state.wins === 1 && !KRPG.election.state.cur, null, { timeout: 5000 });
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
