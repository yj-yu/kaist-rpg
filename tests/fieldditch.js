// 유성천 주말농장 물길(누리카베): valid, solve(답 하나), make, 칸 바꾸기, 말뚝 못 바꿈, 빈 판, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fieldditch.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fieldditchany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fieldDitch && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.fieldDitch, bad = [];
    // 2x2: 왼쪽 위 2, 오른쪽 아래 물길
    if (!F.valid(2, [2, 0, 0, 0], [0, 0, 1, 1]) || F.valid(2, [2, 0, 0, 0], [0, 1, 1, 1]) || F.valid(2, [1, 0, 0, 1], [0, 1, 1, 0])) bad.push("valid");
    if (F.valid(3, [0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1])) bad.push("pool");
    if (F.solve(2, [2, 0, 0, 1]).cnt !== 0 || F.solve(3, [3, 0, 0, 0, 0, 0, 0, 0, 0]).cnt < 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].clue).cnt !== 1 || !F.valid(6, m[1].clue, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fd = []; KRPG.on("fieldDitch", e => __fd.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fieldDitch.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#fieldditch button[data-mate="${a.id}"]`);
  await click('#fieldditch button[data-go="start"]');
  const fr = await page.evaluate(() => { const c = KRPG.fieldDitch.cur(), P = c.ps[0]; return { e: P.clue.findIndex(x => !x), f: P.clue.findIndex(x => x) }; });
  await click(`#fieldditch button[data-sq="${fr.e}"]`); await click(`#fieldditch button[data-sq="${fr.e}"]`);
  let g = await page.evaluate(fr => { const c = KRPG.fieldDitch.cur(); return [c.g[fr.e], KRPG.fieldDitch.cycle(fr.f)]; }, fr);
  if (g[0] !== 2 || g[1] !== null) throw Error("cycle " + g);
  await click(`#fieldditch button[data-sq="${fr.e}"]`);
  await click('#fieldditch button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.fieldDitch.cur().miss, say: document.querySelector("#fieldditch .say")?.textContent }));
  if (s.miss || !/판 물길이 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.fieldDitch.cur(), P = c.ps[0]; c.g = c.g.map((x, p) => P.clue[p] ? 0 : 1); KRPG.fieldDitch.open(); });
  await click('#fieldditch button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.fieldDitch.cur().miss, say: document.querySelector("#fieldditch .say")?.textContent }));
  if (s.miss !== 1 || !/고이거나 끊긴다/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.fieldDitch.reset(); KRPG.fieldDitch.open(); });
  await click('#fieldditch button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.fieldDitch.cur(); return { hb: !!document.querySelector('#fieldditch button[data-go="hint"]'), say: document.querySelector("#fieldditch .say")?.textContent, hinted: c.hinted, dug: c.g.filter(x => x === 1).length }; });
  if (h.hb || h.hinted !== 0 || !h.dug || !/둘레까지 내가 팠어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/fieldditch.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.fieldDitch.cur(), P = c.ps[c.i]; return { sol: P.sol, clue: P.clue, g: c.g }; });
    for (let p = 0; p < st.sol.length; p++) { if (st.clue[p]) continue; let x = st.g[p], guard = 0; const want = st.sol[p] ? 1 : 2; while (x !== want && guard++ < 4) { await click(`#fieldditch button[data-sq="${p}"]`); x = (x + 1) % 3; } }
    if (k === 1) await page.screenshot({ path: `${out}/fieldditch2.png` });
    await click('#fieldditch button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __fd.slice(), cur: KRPG.fieldDitch.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#fieldditch .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
