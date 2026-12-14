// 무장애 길 지도: cost, best(다익스트라), fewest(칸 수) 손해, 계단 못 지남, 되돌리기, 친구 세 칸, 가장 빠른 길 → 별 둘, 이벤트, 우정, 봉사
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rampmap.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&rampmapany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rampMap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = i => page.evaluate(i => document.querySelector(`#rampmap rect[data-cell="${i}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), i);
  const v = await page.evaluate(() => {
    const Q = KRPG.rampMap, bad = [];
    const g = Array(49).fill(0); g[1] = 1; const P = { g, s: 0, e: 2 };
    if (Q.cost(P, [0, 1, 2]) !== 4 || Q.best(P).mins !== 4) bad.push("cost"); // 0→1(3)→2(1)
    g[8] = 0; g[9] = 0; if (Q.best({ g, s: 0, e: 2 }).mins !== 4) bad.push("best");
    for (let s = 0; s < 4; s++) { const M = Q.make("t" + s); if (!M || Q.best(M).mins !== M.best || Q.cost(M, Q.fewest(M)) <= M.best) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rm = []; KRPG.on("rampMap", e => __rm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rampMap.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#rampmap button[data-mate="${a.id}"]`);
  await click('#rampmap button[data-go="start"]');
  // 계단이나 공사 칸은 안 눌림, 옆 칸 하나 눌렀다 지우기
  const t = await page.evaluate(() => { const c = KRPG.rampMap.cur(), P = c.P, s = P.s, W = 7; const nb = [s - 1, s + 1, s - W, s + W].filter(i => i >= 0 && i < 49 && (Math.abs((i % W) - (s % W)) + Math.abs(Math.floor(i / W) - Math.floor(s / W)) === 1)); return { blocked: nb.find(i => P.g[i] >= 2), open: nb.find(i => P.g[i] < 2) }; });
  if (t.blocked != null) { await cell(t.blocked); if ((await page.evaluate(() => KRPG.rampMap.cur().path.length)) !== 1) throw Error("stairs"); }
  await cell(t.open); await cell(t.open);
  if ((await page.evaluate(() => KRPG.rampMap.cur().path.length)) !== 1) throw Error("undo");
  await click('#rampmap button[data-go="hint"]');
  const st = await page.evaluate(() => { const c = KRPG.rampMap.cur(); return { path: c.path.slice(), rest: KRPG.rampMap.best(c.P, c.path[c.path.length - 1]).path.slice(1) }; });
  if (st.path.length < 2) throw Error("hint " + JSON.stringify(st));
  for (const i of st.rest) await cell(i);
  await page.screenshot({ path: `${out}/rampmap.png` });
  await click('#rampmap button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __rm.slice(), cur: KRPG.rampMap.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#rampmap .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
