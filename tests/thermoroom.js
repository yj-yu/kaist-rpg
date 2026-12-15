// 경로당 난방 기록(온도계 퍼즐): counts, solve 하나뿐, make, 칸 눌러 채우기와 내리기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.thermoroom.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&thermoroomany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.thermoRoom && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#thermoroom button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.thermoRoom, bad = [];
    // 2x2: 온도계 [0,1] 가로, [3,2] 가로(오른쪽 구)
    const P = { n: 2, th: [[0, 1], [3, 2]], rows: [1, 2], cols: [2, 1] };
    const z = T.counts(P, [1, 2]); if (z.r.join() !== "1,2" || z.c.join() !== "2,1") bad.push("counts");
    const s = T.solve(P); if (s.count !== 1 || s.sol.join() !== "1,2") bad.push("solve " + JSON.stringify(s));
    if (T.solve({ n: 2, th: [[0], [1], [2], [3]], rows: [1, 1], cols: [1, 1] }).count !== 2) bad.push("two");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { const q = T.counts(p, p.sol); if (q.r.join() !== p.rows.join() || q.c.join() !== p.cols.join() || T.solve(p).count !== 1) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tr = []; KRPG.on("thermoRoom", e => __tr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.thermoRoom.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#thermoroom button[data-mate="${a.id}"]`);
  await click('#thermoroom button[data-go="start"]');
  const t = await page.evaluate(() => { const P = KRPG.thermoRoom.cur().ps[0]; const i = P.th.findIndex(x => x.length >= 3); return P.th[i].concat([i]); });
  const ti = t.pop();
  await cell(t[2]);
  const l1 = await page.evaluate(i => KRPG.thermoRoom.cur().lv[i], ti);
  await cell(t[2]);
  const l2 = await page.evaluate(i => KRPG.thermoRoom.cur().lv[i], ti);
  await cell(t[0]); await cell(t[0]);
  const l3 = await page.evaluate(i => KRPG.thermoRoom.cur().lv[i], ti);
  if (l1 !== 3 || l2 !== 2 || l3 !== 0) throw Error("tap " + [l1, l2, l3]);
  await cell(t[1]);
  const bad = await page.evaluate(() => { const c = KRPG.thermoRoom.cur(), P = c.ps[0], z = KRPG.thermoRoom.counts(P, c.lv); return z.r.join() === P.rows.join() && z.c.join() === P.cols.join(); });
  if (bad) throw Error("lucky");
  await click('#thermoroom button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.thermoRoom.cur().miss, say: document.querySelector("#thermoroom .say")?.textContent }));
  if (c1.miss !== 1 || !/안 맞는 줄/.test(c1.say || "")) throw Error("miss " + JSON.stringify(c1));
  await click('#thermoroom button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.thermoRoom.cur(); return { hb: !!document.querySelector('#thermoroom button[data-go="hint"]'), say: document.querySelector("#thermoroom .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/0인 줄부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/thermoroom.png` });
  for (let g = 0; g < 2; g++) {
    await click('#thermoroom button[data-go="reset"]');
    const P = await page.evaluate(() => { const c = KRPG.thermoRoom.cur(); return c.ps[c.i]; });
    for (let i = 0; i < P.th.length; i++) if (P.sol[i]) await cell(P.th[i][P.sol[i] - 1]);
    if (g === 1) await page.screenshot({ path: `${out}/thermoroom2.png` });
    await click('#thermoroom button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __tr.slice(), cur: KRPG.thermoRoom.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#thermoroom .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
