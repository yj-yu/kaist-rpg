// 뭐 타고 가?: plan 규칙(지하철은 역 있는 곳만, 밤엔 버스 타슈 없음, 비면 타슈 없음, 싸게면 7km 안 타슈), 맞히면 정 +1, 틀리면 친구가 알려 줌
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.routeadvice.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&routeadviceany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.routeAdvice && KRPG.subway?.LINE && KRPG.transit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  await page.waitForFunction(() => { KRPG.transit.load?.(); return (KRPG.transit.places?.() || []).length > 5; }, null, { timeout: 30000 });
  const p = await page.evaluate(() => {
    const R = KRPG.routeAdvice;
    const a = R.plan({ from: "noeun", to: "station-market", kind: "fast", hm: 600, rain: false });
    const b = R.plan({ from: "kaist", to: "doryong-sinseong", kind: "cheap", hm: 600, rain: false });
    const c = R.plan({ from: "kaist", to: "doryong-sinseong", kind: "cheap", hm: 600, rain: true });
    const n = R.plan({ from: "noeun", to: "dunsan-tanbang", kind: "cheap", hm: 23 * 60 + 40, rain: false });
    const g = R.plan({ from: "noeun", to: "station-market", kind: "budget", hm: 600, rain: false });
    return { a, b, c, n, g };
  });
  if (!p.a.opts.subway || p.b.opts.subway || p.b.best[0] !== "tashu" || p.c.opts.tashu || p.n.opts.bus || p.n.opts.tashu || p.n.best[0] !== "subway" || p.g.best.some(k => p.g.opts[k].cost > 10000)) throw Error("plan " + JSON.stringify(p));
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const s = KRPG.specials.list()[0]; KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(s.id) < 1) KRPG.bonds.add(s.id, 3, "t");
    const c = KRPG.routeAdvice.ask(s.id, { from: "kaist", to: "doryong-sinseong", kind: "cheap", hm: 600, rain: false }); KRPG.routeAdvice.open();
    return { id: s.id, ok: !!c, s0: KRPG.bonds.score(s.id) };
  });
  await page.evaluate(() => document.querySelector('#routeadvice button[data-mode="tashu"]').click());
  await page.waitForSelector("#routeadvice-say");
  await page.screenshot({ path: `${out}/routeadvice.png` });
  const r = await page.evaluate(id => { const st = { ...KRPG.routeAdvice.state }; const s1 = KRPG.bonds.score(id); KRPG.routeAdvice.ask(id, { from: "noeun", to: "station-market", kind: "fast", hm: 600, rain: false }); const w = KRPG.routeAdvice.answer("bus"); return { st, s1, w: { ok: w.ok }, st2: { ...KRPG.routeAdvice.state } }; }, f.id);
  if (!f.ok || r.st.ok !== 1 || r.st.cur || !(r.s1 >= f.s0 + 1) || r.w.ok || r.st2.n !== 2 || r.st2.ok !== 1) throw Error("end " + JSON.stringify({ r, f }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
