// 볼링: 레인 힌트대로 고르면 퍼펙트(100), 친구 +3, 게임비, 하루 한 게임, 칭호
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bowling.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&bowlany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bowling && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.wallet && KRPG.titles, null, { timeout: 90000 });
  const r0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.wallet.earn(50000, "test"); KRPG.bowling.open(); const d = KRPG.clock.day; return { b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), lanes: [0, 1, 2, 3, 4].map(i => KRPG.bowling.lane(d, i)) }; });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const wait = sel => page.waitForFunction(s => document.querySelector(s), sel, { timeout: 8000 });
  await wait('#bowling button[data-mate="ta"]'); await click('#bowling button[data-mate="ta"]');
  for (let i = 0; i < 5; i++) {
    const ln = r0.lanes[i];
    await wait(`#bowling button[data-aim="${ln.aim}"]`); await click(`#bowling button[data-aim="${ln.aim}"]`);
    if (i === 2) await page.screenshot({ path: `${out}/bowling.png` });
    await wait(`#bowling button[data-pow="${ln.pow}"]`); await click(`#bowling button[data-pow="${ln.pow}"]`);
  }
  await wait("#bowling-done");
  const r = await page.evaluate(() => ({ s: KRPG.bowling.state, b: KRPG.bonds.score("ta"), w: KRPG.wallet.balance(), has: KRPG.titles.has ? KRPG.titles.has("perfect5") : true, again: KRPG.bowling.play(["ta"], [[0,0],[0,0],[0,0],[0,0],[0,0]]) }));
  if (r.s.best !== 100 || r.s.wins !== 1 || r.s.strikes !== 5 || r.b - r0.b !== 3 || r0.w - r.w < 5000 || r.again !== null || !r.has) throw Error("done " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
