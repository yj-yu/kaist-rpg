// 학생대제전: 시작 알림, 퀴즈 하나는 화면으로, 나머지는 API로 다 맞혀서 4승 먼저 나면 끝
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sciencewar.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&sciencewarany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scienceWar && KRPG.scienceWar.state.d0 >= 0, null, { timeout: 90000 });
  const ans = await page.evaluate(() => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.scienceWar.open("quiz"); return KRPG.scienceWar.EVENTS.map(e => [e[0], e[6].map(q => q[2])]); });
  const click = async sel => { await page.waitForSelector(sel, { timeout: 15000 }); await page.evaluate(s => document.querySelector(s).click(), sel); };
  for (let k = 0; k < 3; k++) { if (k === 1) await page.screenshot({ path: `${out}/sciencewar.png` }); await click(`#sciencewar button[data-a="${ans[0][1][k]}"]`); }
  await page.waitForSelector("#sciencewar-result", { timeout: 8000 });
  const r = await page.evaluate(ans => {
    const W = KRPG.scienceWar, log = [];
    for (const [id, a] of ans.slice(1)) { if (W.state.end) break; log.push([id, W.play(id, a)]); }
    return { s: W.state, log, again: W.play("quiz", [0, 0, 0]), hook: (KRPG.goalHooks || []).map(f => f()).filter(Boolean).some(g => g.ic === "🏆") };
  }, ans);
  const v = Object.values(r.s.res), us = v.filter(x => x).length, them = v.length - us;
  if (!r.s.end || (us < 4 && them < 4) || r.s.res.quiz !== 1 || r.s.res.ai !== 1 || r.s.res.hack !== 1 || r.again !== null || r.hook) throw Error(JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, score: `${us}:${them}` };
};
