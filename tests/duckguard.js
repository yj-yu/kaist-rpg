// 오리 가족 건널목 지킴이: 건너는 동안 10m 안에 서 있으면 끝날 때 XP, 멀리 있으면 없음
module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.duckguard.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.duckGuard && KRPG.waterbirds?.crossing?.center, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    const C = KRPG.waterbirds.crossing, G = KRPG.duckGuard, P = KRPG.player.pos;
    const run = near => { P.set(C.center.x + (near ? 3 : 60), P.y, C.center.z); C.active = true; G.check(); C.active = false; G.check(); return G.state.n; };
    return { far: run(false), near: run(true) };
  });
  if (r.far !== 0 || r.near !== 1) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
