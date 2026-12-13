// 뜸한 친구: 연락 오기, 밥 약속, 직접 만나면 +5, 문자는 안 침, 어기면 -2
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.missyou.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&texts=0&missyounow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.missYou && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.clock, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.clock.setTime(12, 0); const S = KRPG.missYou.state; S.cur = null; S.asked = {}; S.seen = {};
    for (const s of KRPG.specials.list()) if (s.id !== "ta") delete KRPG.specials.state.met[s.id];
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    S.cur = null; S.asked = {}; S.seen = {};
    const c = KRPG.missYou.check(); KRPG.missYou.open(); return { c, b: KRPG.bonds.score("ta") };
  });
  if (!r0.c || r0.c.id !== "ta") throw Error("no ask " + JSON.stringify(r0));
  await page.waitForFunction(() => document.querySelector('#missyou button[data-how="meal"]'), null, { timeout: 8000 });
  await page.screenshot({ path: `${out}/missyou.png` });
  await page.evaluate(() => document.querySelector('#missyou button[data-how="meal"]').click());
  await page.waitForFunction(() => document.getElementById("missyou-done"), null, { timeout: 8000 });
  const r1 = await page.evaluate(() => { const b0 = KRPG.bonds.score("ta"); KRPG.bonds.add("ta", 1, "text"); const still = !!KRPG.missYou.state.cur; KRPG.bonds.add("ta", 2, "hangout"); return { still, gain: KRPG.bonds.score("ta") - b0, cur: KRPG.missYou.state.cur, kept: KRPG.missYou.state.kept }; });
  if (!r1.still || r1.cur || r1.kept !== 1 || r1.gain !== 8) throw Error("kept " + JSON.stringify(r1));
  // 약속 어기기
  const r2 = await page.evaluate(() => { const S = KRPG.missYou.state; S.asked = {}; S.seen = {}; KRPG.missYou.check(); KRPG.missYou.reply("meal"); const b0 = KRPG.bonds.score("ta"); KRPG.clock.advance(1440 * 6); KRPG.clock.setTime(12, 0); KRPG.missYou.check(); return { drop: KRPG.bonds.score("ta") - b0, broke: S.broke, cur: S.cur }; });
  if (r2.drop !== -2 || r2.broke !== 1 || r2.cur) throw Error("broke " + JSON.stringify(r2));
  const r3 = await page.evaluate(() => { const S = KRPG.missYou.state; S.asked = {}; S.seen = {}; S.cur = null; KRPG.missYou.check(); const had = !!S.cur; KRPG.emit("specialTalk", { id: "ta" }); const after = S.cur; return { had, after, seen: S.seen.ta === KRPG.clock.day }; });
  if (!r3.had || r3.after || !r3.seen) throw Error("talk " + JSON.stringify(r3));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
