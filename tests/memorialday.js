// 국경일: 태극기 기숙사 카드 단추(한 해 한 번), 현충일 묵념(움직이면 다시, 가만히 있으면 기록)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.memorialday.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&nightorder=0&dormlaundry=0&summernight=0&windowplant=0&chores=0&memorialany=1&memorialhol=aug15", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.memorialDay && KRPG.buildings?.length, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const B = KRPG.buildings.find(x => x.b?.k === "dorm"); KRPG.openCard(B, {}); KRPG.emit("visit", { B });
    return { btn: !!document.querySelector("#memorialday-card button"), hol: KRPG.memorialDay.holiday() };
  });
  if (!f.btn || f.hol !== "aug15") throw Error("flag btn " + JSON.stringify(f));
  await page.evaluate(() => document.querySelector("#memorialday-card button").click());
  await page.evaluate(() => document.querySelector("#memorialday-flag").click());
  await page.waitForSelector("#memorialday-say");
  const a = await page.evaluate(() => ({ again: KRPG.memorialDay.flag(), n: Object.keys(KRPG.memorialDay.state.done).length }));
  if (a.again !== null || a.n !== 1) throw Error("flag " + JSON.stringify(a));
  // 현충일
  await page.close();
  const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p2.on("pageerror", e => errs.push(e.message));
  await p2.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.memorialday.v1"); } catch (_) {} });
  await p2.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&memorialany=1&memorialhol=jun6&silencesec=2", { waitUntil: "commit" });
  await p2.waitForFunction(() => window.KRPG && KRPG.memorialDay && KRPG.player?.pos, null, { timeout: 90000 });
  await p2.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.memorialDay.open(); });
  await p2.evaluate(() => document.querySelector("#memorialday-silence").click());
  await p2.evaluate(() => { KRPG.player.pos.x += 3; });
  await p2.waitForFunction(() => /움직였다/.test(document.querySelector("#memorialday-bar")?.textContent || ""), null, { timeout: 8000, polling: 300 });
  await p2.evaluate(() => document.querySelector("#memorialday-silence").click());
  await p2.waitForSelector("#memorialday-say", { timeout: 10000 });
  await p2.screenshot({ path: `${out}/memorialday.png` });
  const b = await p2.evaluate(() => ({ done: Object.keys(KRPG.memorialDay.state.done), again: KRPG.memorialDay.silence() }));
  if (b.done.length !== 1 || !/jun6/.test(b.done[0]) || b.again !== null) throw Error("silence " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
