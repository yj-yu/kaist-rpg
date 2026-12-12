// 한결과 시내 경주: 도전장, 받기, 게임 시각으로 도착, 이기기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cityrace.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&racenow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cityRace && KRPG.transit && KRPG.rpg && KRPG.player, null, { timeout: 90000 });
  await page.evaluate(async () => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); while ((KRPG.rpg.level?.() ?? 1) < 2) KRPG.rpg.addXP(100, "test"); KRPG.clock.setTime(10, 0); await KRPG.transit.ride("__none__").catch(() => null); });
  await page.waitForFunction(() => KRPG.cityRace.state.offer, null, { timeout: 30000 });
  const r = await page.evaluate(() => { const goal = (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).find(g => g && g.ic === "🏁"); goal.go(); const c = KRPG.cityRace.cur; KRPG.clock.advance(10); const q = KRPG.transit.places().find(p => p.id === c.to); KRPG.player.pos.x = q.x + 5; KRPG.player.pos.z = q.z; return { c, t: goal.t }; });
  await page.waitForFunction(() => KRPG.cityRace.state.n === 1, null, { timeout: 15000 });
  const st = await page.evaluate(() => KRPG.cityRace.state);
  if (st.w !== 1 || st.cur || !(r.c.his > 10)) throw Error("state " + JSON.stringify({ st, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, to: r.c.to, his: r.c.his };
};
