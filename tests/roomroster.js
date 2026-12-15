// 교직원 숙소 택배 명단(논리 표 퍼즐): holds, count(답 하나), make(메모 꼭 필요), 칸 바꾸기, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.roomroster.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&roomrosterany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roomRoster && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const R = KRPG.roomRoster, bad = [], s = [[0, 1, 2, 3], [3, 2, 1, 0]];
    if (!R.holds(["same", 0, 0, 1, 3], s) || R.holds(["same", 0, 0, 1, 0], s) || !R.holds(["left", 0, 0, 0, 1], s) || !R.holds(["before", 1, 3, 1, 0], s) || !R.holds(["at", 1, 2, 1], s)) bad.push("holds");
    if (R.count([], 1, 30) !== 24) bad.push("count");
    const m = R.make("x1"); if (!m || m[0].A !== 2 || m[1].A !== 3 || R.count(m[1].cl, 3) !== 1) bad.push("make");
    else for (let i = 0; i < m[1].cl.length; i++) if (R.count(m[1].cl.filter((_, j) => j !== i), 3) < 2) bad.push("need" + i);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rr = []; KRPG.on("roomRoster", e => __rr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.roomRoster.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#roomroster button[data-mate="${a.id}"]`);
  await click('#roomroster button[data-go="start"]');
  await click('#roomroster button[data-cell="0,0"]'); await click('#roomroster button[data-cell="0,0"]');
  let g = await page.evaluate(() => KRPG.roomRoster.cur().g[0][0]);
  if (g !== 1) throw Error("cycle " + g);
  await click('#roomroster button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.roomRoster.cur().miss, say: document.querySelector("#roomroster .say")?.textContent }));
  if (s.miss || !/빈칸/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  // 다 0으로 채워 틀리게
  await page.evaluate(() => { const c = KRPG.roomRoster.cur(); c.g = c.g.map(r => r.map(() => 0)); KRPG.roomRoster.open(); });
  await page.screenshot({ path: `${out}/roomroster.png` });
  await click('#roomroster button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.roomRoster.cur().miss, say: document.querySelector("#roomroster .say")?.textContent }));
  if (s.miss !== 1 || !/메모랑 안 맞는데/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await click('#roomroster button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.roomRoster.cur(); return { hb: !!document.querySelector('#roomroster button[data-go="hint"]'), ok: c.g[0][0] === c.ps[0].grid[0][0] || c.g[0][1] === c.ps[0].grid[0][1], say: document.querySelector("#roomroster .say")?.textContent }; });
  if (h.hb || !h.ok || !/확실해/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.roomRoster.cur(); return { G: c.ps[c.i].grid, g: c.g }; });
    for (let r = 0; r < 4; r++) for (let at = 0; at < st.G[r].length; at++) { let x = st.g[r][at]; while (x !== st.G[r][at]) { await click(`#roomroster button[data-cell="${r},${at}"]`); x = x >= 3 ? -1 : x + 1; } }
    if (k === 1) await page.screenshot({ path: `${out}/roomroster2.png` });
    await click('#roomroster button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __rr.slice(), cur: KRPG.roomRoster.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#roomroster .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
