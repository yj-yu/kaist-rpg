// 지오센트리퓨지 지반 모형(크리크): valid(숫자, 빈 칸 이어짐), around, solve, make, 칸 차례, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.soilcreek.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&soilcreekany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.soilCreek && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = p => page.evaluate(p => { const g = document.querySelector(`#soilcreek g[data-cell="${p}"]`); if (!g) throw Error("no cell " + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.soilCreek, bad = [], none = new Array(9).fill(-1);
    // 2x2: 가운데 기둥(4번)이 2면 흙 둘. 대각선 둘을 채우면 빈 칸이 끊김
    const c = none.slice(); c[4] = 2;
    if (!F.valid(2, c, [1, 1, 0, 0]) || F.valid(2, c, [1, 0, 0, 1]) || F.valid(2, c, [1, 0, 0, 0])) bad.push("valid");
    if (F.around(2, 0).length !== 1 || F.around(2, 4).length !== 4) bad.push("around");
    if (F.solve(2, c).cnt !== 2 || F.solve(2, c, 9).cnt !== 4) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].clue).cnt !== 1 || !F.valid(6, m[1].clue, m[1].sol)) bad.push("make");
    else { const k = m[0].clue.findIndex(x => x >= 0), c2 = m[0].clue.slice(); c2[k] = -1; if (F.solve(5, c2).cnt < 2) bad.push("need"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sc = []; KRPG.on("soilCreek", e => __sc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.soilCreek.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#soilcreek button[data-mate="${a.id}"]`);
  await click('#soilcreek button[data-go="start"]');
  const seq = []; for (let k = 0; k < 3; k++) { await tap(0); seq.push(await page.evaluate(() => KRPG.soilCreek.cur().g[0])); }
  if (seq.join(",") !== "1,0,-1") throw Error("cycle " + seq);
  await click('#soilcreek button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.soilCreek.cur().miss, say: document.querySelector("#soilcreek .say")?.textContent }));
  if (s.miss || !/흙을 채운 칸이 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.soilCreek.cur(), P = c.ps[0]; c.g = P.sol.map(() => 1); KRPG.soilCreek.open(); });
  await click('#soilcreek button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.soilCreek.cur().miss, say: document.querySelector("#soilcreek .say")?.textContent }));
  if (s.miss !== 1 || !/갇히거나 흙 양이/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.soilCreek.reset(); KRPG.soilCreek.open(); });
  await click('#soilcreek button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.soilCreek.cur(); return { hb: !!document.querySelector('#soilcreek button[data-go="hint"]'), say: document.querySelector("#soilcreek .say")?.textContent, hinted: c.hinted, set: c.g.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || h.set !== 5 || !/줄은 내가 채웠어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/soilcreek.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.soilCreek.cur(), P = c.ps[c.i]; return { sol: P.sol, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { let x = st.g[p], g = 0; while (x !== st.sol[p] && g++ < 3) { await tap(p); x = x < 0 ? 1 : x === 1 ? 0 : -1; } }
    if (k === 1) await page.screenshot({ path: `${out}/soilcreek2.png` });
    await click('#soilcreek button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sc.slice(), cur: KRPG.soilCreek.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#soilcreek .say")?.textContent, st: KRPG.soilCreek.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
