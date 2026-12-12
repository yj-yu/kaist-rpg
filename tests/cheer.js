// 친구 응원: 부탁, 꽃다발, 장면 셋(좋은 대답은 data-ans로), 우정, 못 가면 서운함
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cheer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&cheerany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cheer && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); KRPG.cheer.state.cur = null; const c = KRPG.cheer.ask("ta", "robot"); KRPG.cheer.open(); return { c, b: KRPG.bonds.score("ta"), lv: KRPG.bonds.level("ta") }; });
  if (!s0.c || s0.c.id !== "ta" || s0.c.kind !== "robot") throw Error("ask " + JSON.stringify(s0));
  await page.waitForFunction(() => document.querySelector('#cheer button[data-go="flowers"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#cheer button[data-go="flowers"]').click());
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction(() => document.querySelector("#cheer button[data-ans]") || document.getElementById("cheer-done"), null, { timeout: 5000 });
    if (i === 1) await page.screenshot({ path: `${out}/cheer-scene.png` });
    // 셋째 장면만 일부러 틀린다
    await page.evaluate(i => { const C = KRPG.cheer, c = C.state.cur, sc = [C.BEFORE, C.KINDS[c.kind][5], c.won ? C.AFTER_WIN : C.AFTER_LOSE][C.run.ans.length]; const good = sc[1].findIndex(a => a[1]); const k = i === 2 ? (good + 1) % 3 : good; document.querySelector(`#cheer button[data-ans="${k}"]`).click(); }, i);
  }
  await page.waitForFunction(() => document.getElementById("cheer-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/cheer-done.png` });
  const a = await page.evaluate(() => ({ s: KRPG.cheer.state, b: KRPG.bonds.score("ta") }));
  if (a.s.cur || a.s.n !== 1 || a.b - s0.b !== 5 + 2 + 2) throw Error("done " + JSON.stringify(a) + JSON.stringify(s0));
  // 플래그 없이: 날이 지나면 서운함 -2
  const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p2.on("pageerror", e => errs.push(e.message));
  await p2.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cheer.v1"); } catch (_) {} });
  await p2.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await p2.waitForFunction(() => window.KRPG && KRPG.cheer && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const m0 = await p2.evaluate(() => { KRPG.specials.state.met.ta = 1; for (let i = 0; i < 12 && KRPG.bonds.level("ta") < 2; i++) KRPG.bonds.add("ta", 5); KRPG.cheer.state.cur = null; const c = KRPG.cheer.ask("ta", "play"); const g = KRPG.cheer.go(false); c.day = KRPG.clock.day - 1; return { b: KRPG.bonds.score("ta"), g }; });
  if (m0.g !== null) throw Error("go too early");
  await p2.waitForFunction(() => !KRPG.cheer.state.cur, null, { timeout: 15000 });
  const m1 = await p2.evaluate(() => ({ b: KRPG.bonds.score("ta"), missed: KRPG.cheer.state.missed }));
  if (m0.b - m1.b !== 2 || m1.missed !== 1) throw Error("miss " + JSON.stringify([m0, m1]));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
