// 탁구: N3 카드, 상대 고르기, 공이 칸에 올 때 치기, 5점 승리, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pingpong.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&pongluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pingpong && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; const B = KRPG.buildings.find(b => b.b.d === "N3"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 30; KRPG.openCard(B, {}); KRPG.emit("visit", { B }); });
  await page.waitForFunction(() => document.querySelector("#pong-open"), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector("#pong-open").click());
  await page.waitForFunction(() => document.querySelector('#pingpong button[data-foe="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => KRPG.bonds.score("ta"));
  await page.evaluate(() => document.querySelector('#pingpong button[data-foe="ta"]').click());
  await page.waitForFunction(() => KRPG.pingpong.game && document.querySelector("#pingpong canvas"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/pingpong.png` });
  await page.waitForFunction(() => { const g = KRPG.pingpong.game; if (!g || g.over) return true; if (g.toMe && !g.hitDone && (performance.now() - g.t0) / g.dur > 0.75) KRPG.pingpong.hit(); return false; }, null, { timeout: 60000, polling: 40 });
  const st = await page.evaluate(() => ({ s: KRPG.pingpong.state, g: KRPG.pingpong.game && { me: KRPG.pingpong.game.me, foe: KRPG.pingpong.game.foe }, ta: KRPG.bonds.score("ta") }));
  if (st.s.n !== 1 || st.s.w !== 1 || st.ta - b0 !== 3) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, score: st.g };
};
