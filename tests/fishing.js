// 연못 낚시: 연못가에서 E로 던지고, 일찍 당기면 놓치고, 입질 뒤 감으면 도감에 오른다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => {  if (m.type() === "error") errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fishing && KRPG.specials?.ready && KRPG.nature?.ponds?.length, null, { timeout: 90000 });
  const spot = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(13, 0);
    for (const pd of KRPG.nature.ponds) {
      let cx = 0, cz = 0; for (const q of pd.p) { cx += q[0]; cz += q[1]; } cx /= pd.p.length; cz /= pd.p.length;
      for (const v of pd.p) {
        const dx = v[0] - cx, dz = v[1] - cz, l = Math.hypot(dx, dz) || 1;
        for (const off of [1, 2, 3]) {
          const x = v[0] + dx / l * off, z = v[1] + dz / l * off;
          if (KRPG.buildingAt(x, z, true)) continue;
          KRPG.player.pos.x = x; KRPG.player.pos.z = z; KRPG.player.cam.yaw = Math.atan2(-dx, -dz);
          if (KRPG.fishing.canCast()) return { x, z, name: pd.name, n: KRPG.nature.ponds.length };
        }
      }
    }
    return null;
  });
  console.log("spot:", spot);
  if (!spot) throw Error("no shore spot");
  await page.waitForTimeout(400);
  const hint = await page.evaluate(() => { KRPG.closeCard(); KRPG.emit("act"); return KRPG.fishing.game?.phase; });
  if (hint !== "wait") throw Error("cast did not start: " + hint);
  await page.screenshot({ path: `${out}/fishing-wait.png` });
  await page.evaluate(() => { const g = KRPG.fishing.game; clearTimeout(g.tm); g.phase = "wait"; KRPG.fishing.press(true); });
  const missText = await page.textContent("#fishing");
  if (!/일찍/.test(missText)) throw Error("early pull not missed");
  const xp0 = await page.evaluate(() => KRPG.rpg.state.xp);
  await page.evaluate(() => { KRPG.fishing.cast(); const g = KRPG.fishing.game; clearTimeout(g.tm); g.phase = "bite"; KRPG.fishing.press(true); g.prog = .995; g.fight = -9; });
  await page.waitForTimeout(1500);
  const res = await page.evaluate(() => ({ t: document.querySelector("#fishing h2").textContent, dex: Object.keys(KRPG.fishing.state.dex).length, xp: KRPG.rpg.state.xp }));
  console.log("result:", res);
  if (!res.dex || res.xp <= xp0) throw Error("catch not logged " + JSON.stringify(res));
  await page.screenshot({ path: `${out}/fishing-caught.png` });
  // 낚시 선배 부탁: 세 번 낚으면 끝
  const ang = await page.evaluate(() => { const S = KRPG.specials.state; S.q.angler = 0; for (let i = 0; i < 3; i++) KRPG.fishing.land("crucian", 12); return { done: !!S.done.angler, q: S.q.angler }; });
  if (!ang.done) throw Error("angler request not done " + JSON.stringify(ang));
  // 주간 월척 대회: 대상 물고기 기록, 주가 바뀌면 보상
  const cupr = await page.evaluate(() => { const c = KRPG.fishing.cup(), t = c.target; KRPG.fishing.land(t, 33.3); const best = KRPG.fishing.cup().best; const xp = KRPG.rpg.state.xp; KRPG.fishing.state.cup.week -= 1; KRPG.fishing.cup(); return { t, best, gain: KRPG.rpg.state.xp - xp, nb: KRPG.fishing.state.cup.best }; });
  console.log("cup:", cupr);
  if (cupr.best < 33.3 || cupr.gain < 50 || cupr.nb !== 0) throw Error("cup broken " + JSON.stringify(cupr));
  // 하루 상한
  const capped = await page.evaluate(() => { for (let i = 0; i < 60; i++) KRPG.fishing.land("carp", 50); return KRPG.fishing.state.xp; });
  if (capped > 150) throw Error("daily cap broken " + capped);
  await page.evaluate(() => KRPG.fishing.open());
  await page.screenshot({ path: `${out}/fishing-log.png` });
  if (errs.length) throw Error("errors: " + errs.join(" | "));
};
