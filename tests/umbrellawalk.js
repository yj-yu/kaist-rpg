// 우산 같이 쓰기: 비, 우산, 친구 연락 → 데리러 가기 → 같이 걸어 도착(안 뜀) 우정 +4, 다음 날 사라짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.umbrellawalk.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&popupcafe=0&weather=rain&umbrellawalkany=1&rainyday=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.umbrellaWalk && KRPG.bonds && KRPG.specials?.list?.().length && KRPG.bag?.state && KRPG.buildings?.length, null, { timeout: 90000 });
  // 친구 하나만, 우산 주기
  const id = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const id = "barista"; KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5);
    KRPG.bag.state.inv.umbrella = 1; return id;
  });
  await page.waitForFunction(() => KRPG.umbrellaWalk.state.step === 1, null, { timeout: 20000 });
  const t = await page.evaluate(() => { const s = KRPG.umbrellaWalk.state; return { who: s.who, b0: KRPG.bonds.score(s.who), f: KRPG.umbrellaWalk.from().c, to: KRPG.umbrellaWalk.to().c, goal: (KRPG.goalHooks || []).map(f => f()).filter(Boolean).find(g => g.ic === "☂️")?.t }; });
  if (!t.goal) throw Error("goal " + JSON.stringify(t));
  await page.evaluate(([x, z]) => KRPG.player.pos.set(x, 0, z), t.f);
  await page.waitForFunction(() => KRPG.umbrellaWalk.state.step === 2, null, { timeout: 15000 });
  await page.screenshot({ path: `${out}/umbrellawalk.png` });
  await page.evaluate(([x, z]) => KRPG.player.pos.set(x, 0, z), t.to);
  await page.waitForFunction(() => KRPG.umbrellaWalk.state.step === 3, null, { timeout: 15000 });
  const r = await page.evaluate(w => ({ s: KRPG.umbrellaWalk.state, b: KRPG.bonds.score(w) }), t.who);
  if (r.s.n !== 1 || r.s.dry !== 1 || r.b - t.b0 !== 4) throw Error("done " + JSON.stringify({ r, t }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, who: t.who };
};
