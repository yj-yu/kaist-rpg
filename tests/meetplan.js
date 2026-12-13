// 단톡방 약속 잡기: 친구 셋, 셋 다 되는 칸과 좋은 동네를 골라 정하고, 그 시각에 가면 모두 우정 +3
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.meetplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&meetplanany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.meetPlan && KRPG.specials?.list?.().length > 5 && KRPG.transit, null, { timeout: 90000 });
  await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(4, 7).map(s => s.id);
    for (const id of ids) { KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t"); }
    KRPG.meetPlan.ask();
  });
  await page.waitForFunction(() => KRPG.meetPlan.state.cur && KRPG.transit.places()?.length, null, {timeout:15000});
  const f = await page.evaluate(() => {
    const c = KRPG.meetPlan.state.cur;
    const free = KRPG.meetPlan.free(), best = c.places.slice().sort((a, b) => KRPG.meetPlan.worst(a) - KRPG.meetPlan.worst(b))[0];
    const s0 = Object.fromEntries(c.ids.map(id => [id, KRPG.bonds.score(id)]));
    KRPG.meetPlan.open();
    return { ids: c.ids, free, best, s0, busy0: free.length ? null : 1 };
  });
  if (!f.free.length) throw Error("no free slot " + JSON.stringify(f));
  // 셋 중 하나라도 안 되는 칸은 거절
  const bad = await page.evaluate(() => { const fr = KRPG.meetPlan.free(); const s = [...Array(12).keys()].find(x => !fr.includes(x)); return s == null ? "none" : KRPG.meetPlan.set(s, KRPG.meetPlan.state.cur.places[0]); });
  await page.screenshot({ path: `${out}/meetplan.png` });
  await page.click(`#meetplan button[data-slot="${f.free[0]}"]`);
  await page.click(`#meetplan button[data-place="${f.best}"]`);
  await page.click("#meetplan-go");
  const p = await page.evaluate(() => KRPG.meetPlan.state.cur.plan);
  if (!p || !p.best || bad !== null && bad !== "none") throw Error(JSON.stringify({ p, bad }));
  // 약속 시각으로
  await page.evaluate(p => { const C = KRPG.clock; const want = p.day * 1440 + p.h * 60 + 10; C.advance(want - C.day * 1440 - C.hour * 60); }, p);
  await page.waitForFunction(() => !KRPG.meetPlan.state.cur, null, { timeout: 15000 });
  const r = await page.evaluate(ids => ({ st: KRPG.meetPlan.state, s: Object.fromEntries(ids.map(id => [id, KRPG.bonds.score(id)])) }), f.ids);
  const gain = f.ids.map(id => r.s[id] - f.s0[id]);
  if (r.st.met !== 1 || gain.some(g => g < 2)) throw Error(JSON.stringify({ gain, st: r.st, p }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, gain, wishOk: p.wishOk };
};
