// 주말 해커톤: N1 카드, 팀원 둘, 주제, 고비 다섯, 대상 상금, 주마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.hackathon.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&hackluck=1&hackany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hackathon && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rpg.addXP(600, "test"); KRPG.clock.setTime(10, 0); const s = KRPG.specials.state; for (const id of ["ta", "grad7"]) { s.met[id] = 1; s.aff[id] = 5; KRPG.bonds.add(id, 30, "test"); } const B = KRPG.buildings.find(b => b.b.d === "N1"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#hack-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#hack-open").click());
  await page.waitForFunction(() => document.querySelector('#hackathon button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => ({ ta: KRPG.bonds.score("ta"), bal: KRPG.wallet.balance(), lv: KRPG.rpg.level() }));
  await page.evaluate(() => { document.querySelector('#hackathon button[data-mate="ta"]').click(); document.querySelector('#hackathon button[data-mate="grad7"]').click(); document.querySelector("#hack-go").click(); });
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction(() => document.querySelector('#hackathon button[data-hack="0"]'), null, { timeout: 5000 });
    if (i === 2) await page.screenshot({ path: `${out}/hackathon-stage.png` });
    await page.evaluate(() => document.querySelector('#hackathon button[data-hack="0"]').click());
  }
  await page.waitForFunction(() => document.querySelector("#hack-result"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/hackathon-end.png` });
  const st = await page.evaluate(() => ({ s: KRPG.hackathon.state, ta: KRPG.bonds.score("ta"), bal: KRPG.wallet.balance(), h: KRPG.clock.hour, again: KRPG.hackathon.start(["ta", "grad7"]) }));
  if (st.s.n !== 1 || st.s.last.rank !== 1 || st.s.last.score !== 15 || st.ta - b0.ta !== 6 || st.bal - b0.bal !== 100000 || st.again || Math.floor(st.h) !== 10) throw Error("state " + JSON.stringify(st) + JSON.stringify(b0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
