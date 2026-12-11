// 메인 이야기 3부: 13장부터 18장까지 걸음을 모두 밟아 끝까지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.setItem("kaist.mainstory.v1", JSON.stringify({ ch: 12, i: 0, started: false, cnt: 0, done: {} })); localStorage.removeItem("kaist.rpg.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&roommate=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mainstory && KRPG.specials?.state && KRPG.clock, null, { timeout: 90000 });
  await page.evaluate(() => KRPG.mainstory.load());
  const closeAll = () => page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); });
  await closeAll();
  if (await page.evaluate(() => KRPG.mainstory.start())) throw Error("lv lock");
  await page.evaluate(() => KRPG.rpg.addXP(200000, "test")); await closeAll();
  const setHour = h => page.evaluate(h => { const C = KRPG.clock; C.advance(((h * 60) - (C.minutes % 1440) + 1440) % 1440); }, h);
  for (let guard = 0; guard < 30; guard++) {
    const s = await page.evaluate(() => { const c = KRPG.mainstory.cur(); return { ch: KRPG.mainstory.state.ch, started: KRPG.mainstory.state.started, st: c.step }; });
    if (s.ch >= 18) break;
    if (!s.started) { if (!await page.evaluate(() => KRPG.mainstory.start())) throw Error("start " + s.ch); await closeAll(); continue; }
    const st = s.st, before = JSON.stringify([s.ch, await page.evaluate(() => KRPG.mainstory.state.i)]);
    if (st.k === "talk") await page.evaluate(id => KRPG.emit("specialTalk", { id }), st.npc);
    else if (st.k === "visit") await page.evaluate(code => { const B = KRPG.buildings.find(B => B.b.d === code); KRPG.emit("visit", { B, first: false }); }, st.code);
    else if (st.k === "home") await page.evaluate(() => KRPG.emit("busRide", { to: "kaist" }));
    else if (st.k === "ev") await page.evaluate(([ev, n]) => { for (let i = 0; i < n; i++) KRPG.emit(ev, { pass: true, id: "x", kind: "mock", grade: "A" }); }, [st.ev, st.n || 1]);
    else if (st.k === "go") {
      if (st.after) await setHour(st.after + 1);
      await page.evaluate(to => KRPG.emit("busRide", { to }), st.to);
      if (st.opts) { await page.waitForSelector('#mainstory[open] button[data-opt="1"]', { timeout: 5000 }); await page.click('#mainstory button[data-opt="1"]'); }
    }
    await page.waitForFunction(b => JSON.stringify([KRPG.mainstory.state.ch, KRPG.mainstory.state.i]) !== b, before, { timeout: 6000 }).catch(() => { throw Error("stuck at " + before + " " + JSON.stringify(st)); });
    if (await page.evaluate(() => KRPG.mainstory.state.ch) === 18) await page.screenshot({ path: out + "/mainstory-c18.png" });
    await closeAll();
  }
  if (await page.evaluate(() => KRPG.mainstory.state.ch) !== 18) throw Error("not finished");
  if (await page.evaluate(() => KRPG.goalHooks[0]?.()?.ic === "🌟")) throw Error("goal after end");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
