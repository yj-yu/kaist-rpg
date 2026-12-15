// 갈마 놀이터 매트(LITS): kind, solve, valid, solve, make, 칸 차례, 빈칸, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.playmat.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&playmatany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.playMat && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = p => click(`#playmat button[data-sq="${p}"]`);
  const v = await page.evaluate(() => {
    const F = KRPG.playMat, bad = [];
    if (F.kind(4, [0, 1, 2, 3]) !== "I" || F.kind(4, [0, 4, 8, 9]) !== "L" || F.kind(4, [0, 1, 2, 5]) !== "T" || F.kind(4, [1, 2, 4, 5]) !== "S" || F.kind(4, [0, 1, 4, 5]) !== null) bad.push("kind");
    // 4x2 두 구역(위 줄, 아래 줄): 둘 다 I라 붙으면 안 되니 답 없음
    if (F.solve(4, [0, 0, 0, 0, 1, 1, 1, 1].concat(new Array(8).fill(2)), 3).cnt !== 0) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].room, m[1].k).cnt !== 1 || !F.valid(6, m[1].room, m[1].k, m[1].sol)) bad.push("make");
    else { const g = m[0].sol.slice(), p = g.findIndex(Boolean); g[p] = 0; if (F.valid(5, m[0].room, m[0].k, g)) bad.push("valid"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pm = []; KRPG.on("playMat", e => __pm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.playMat.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#playmat button[data-mate="${a.id}"]`);
  await click('#playmat button[data-go="start"]');
  const seq = []; for (let k = 0; k < 3; k++) { await tap(0); seq.push(await page.evaluate(() => KRPG.playMat.cur().g[0])); }
  if (seq.join(",") !== "1,0,-1") throw Error("cycle " + seq);
  await click('#playmat button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.playMat.cur().miss, say: document.querySelector("#playmat .say")?.textContent }));
  if (s.miss || !/깐 매트가 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.playMat.cur(), P = c.ps[0]; c.g = P.sol.map(() => 1); KRPG.playMat.open(); });
  await click('#playmat button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.playMat.cur().miss, say: document.querySelector("#playmat .say")?.textContent }));
  if (s.miss !== 1 || !/같은 모양이 붙었나/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.playMat.reset(); KRPG.playMat.open(); });
  await click('#playmat button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.playMat.cur(); return { hb: !!document.querySelector('#playmat button[data-go="hint"]'), say: document.querySelector("#playmat .say")?.textContent, hinted: c.hinted, set: c.g.filter(x => x >= 0).length }; });
  if (h.hb || h.hinted !== 0 || !h.set || !/매트 하나는 내가 깔았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/playmat.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.playMat.cur(), P = c.ps[c.i]; return { sol: P.sol, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { let x = st.g[p], g = 0; while (x !== st.sol[p] && g++ < 3) { await tap(p); x = x < 0 ? 1 : x === 1 ? 0 : -1; } }
    if (k === 1) await page.screenshot({ path: `${out}/playmat2.png` });
    await click('#playmat button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __pm.slice(), cur: KRPG.playMat.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#playmat .say")?.textContent, st: KRPG.playMat.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
