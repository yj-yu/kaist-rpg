// 유등천 벼룩시장(헤야와케): linesOk, valid, solve, solve, make, 칸 차례, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fleamat.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fleamatany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fleaMat && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = p => click(`#fleamat button[data-sq="${p}"]`);
  const v = await page.evaluate(() => {
    const F = KRPG.fleaMat, bad = [];
    // 1x3 줄 세 구역: 빈 땅이 경계 둘을 넘으면 안 됨
    if (F.linesOk(3, [0, 1, 2, 0, 1, 2, 0, 1, 2], [0, 0, 0, 1, 0, 1, 0, 0, 0]) || !F.linesOk(3, [0, 1, 2, 0, 1, 2, 0, 1, 2], [0, 1, 0, 1, 0, 1, 0, 1, 0])) bad.push("lines");
    const room = [0, 0, 1, 1], num = [1, -1];
    if (!F.valid(2, room, num, [1, 0, 0, 0]) || F.valid(2, room, num, [1, 1, 0, 0]) || F.valid(2, room, num, [0, 0, 0, 0])) bad.push("valid");
    if (F.solve(2, room, [0, 2]).cnt !== 0 || F.solve(2, room, num).cnt !== 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].room, m[1].num).cnt !== 1 || !F.valid(6, m[1].room, m[1].num, m[1].sol)) bad.push("make");
    else { const k = m[0].num.findIndex(x => x >= 0), c2 = m[0].num.slice(); c2[k] = -1; if (k >= 0 && F.solve(5, m[0].room, c2).cnt < 2) bad.push("need"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fm = []; KRPG.on("fleaMat", e => __fm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fleaMat.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#fleamat button[data-mate="${a.id}"]`);
  await click('#fleamat button[data-go="start"]');
  const seq = []; for (let k = 0; k < 3; k++) { await tap(0); seq.push(await page.evaluate(() => KRPG.fleaMat.cur().g[0])); }
  if (seq.join(",") !== "1,0,-1") throw Error("cycle " + seq);
  await click('#fleamat button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.fleaMat.cur().miss, say: document.querySelector("#fleamat .say")?.textContent }));
  if (s.miss || !/편 돗자리가 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.fleaMat.cur(), P = c.ps[0]; c.g = P.sol.map(() => 1); KRPG.fleaMat.open(); });
  await click('#fleamat button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.fleaMat.cur().miss, say: document.querySelector("#fleamat .say")?.textContent }));
  if (s.miss !== 1 || !/자전거가 쌩/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.fleaMat.reset(); KRPG.fleaMat.open(); });
  await click('#fleamat button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.fleaMat.cur(); return { hb: !!document.querySelector('#fleamat button[data-go="hint"]'), say: document.querySelector("#fleamat .say")?.textContent, hinted: c.hinted, set: c.g.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || !h.set || !/구역 하나는 내가 폈어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/fleamat.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.fleaMat.cur(), P = c.ps[c.i]; return { sol: P.sol, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { let x = st.g[p], g = 0; while (x !== st.sol[p] && g++ < 3) { await tap(p); x = x < 0 ? 1 : x === 1 ? 0 : -1; } }
    if (k === 1) await page.screenshot({ path: `${out}/fleamat2.png` });
    await click('#fleamat button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __fm.slice(), cur: KRPG.fleaMat.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#fleamat .say")?.textContent, st: KRPG.fleaMat.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
