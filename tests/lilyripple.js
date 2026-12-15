// 가양동 연못 수련(물결 퍼즐): okCell, valid, solve, make(번호 꼭 필요), 칸 차례, 미리 단 번호 못 바꿈, 빈칸, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lilyripple.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lilyrippleany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lilyRipple && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.lilyRipple, bad = [];
    // 1x? 대신 2x2: 가로 두 칸 묶음 둘. 위 1 2, 아래 2 1 이면 맞음. 위 1 2, 아래 1 2 는 세로로 1 1 붙어 틀림
    const reg = [0, 0, 1, 1], sz = [2, 2];
    if (!F.valid(2, reg, sz, [1, 2, 2, 1]) || F.valid(2, reg, sz, [1, 2, 1, 2]) || F.valid(2, reg, sz, [1, 1, 2, 1])) bad.push("valid");
    // 한 줄 세 칸 묶음 셋(1칸 둘 + 가운데): 1 _ 1 은 사이 1칸이라 됨
    if (!F.okCell(3, [0, 1, 2, 3, 3, 3, 4, 4, 4], [1, 1, 1, 3, 3], [1, 0, 1, 0, 0, 0, 0, 0, 0], 2)) bad.push("gap");
    if (F.solve(2, reg, sz, [1, 0, 0, 0]).cnt !== 1 || F.solve(2, reg, sz, [0, 0, 0, 0]).cnt !== 2) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(6, m[1].reg, m[1].sz, m[1].clue).cnt !== 1 || !F.valid(6, m[1].reg, m[1].sz, m[1].sol)) bad.push("make");
    else { const c = m[1].clue, k = c.findIndex(Boolean), c2 = c.slice(); c2[k] = 0; if (F.solve(6, m[1].reg, m[1].sz, c2).cnt < 2) bad.push("need"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lr = []; KRPG.on("lilyRipple", e => __lr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lilyRipple.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lilyripple button[data-mate="${a.id}"]`);
  await click('#lilyripple button[data-go="start"]');
  const fr = await page.evaluate(() => { const c = KRPG.lilyRipple.cur(), P = c.ps[0]; const e = P.clue.findIndex((x, p) => !x && P.sz[P.reg[p]] >= 2); return { e, f: P.clue.findIndex(Boolean), m: P.sz[P.reg[e]] }; });
  await click(`#lilyripple button[data-sq="${fr.e}"]`); await click(`#lilyripple button[data-sq="${fr.e}"]`);
  let g = await page.evaluate(fr => { const c = KRPG.lilyRipple.cur(); return [c.g[fr.e], KRPG.lilyRipple.cycle(fr.f)]; }, fr);
  if (g[0] !== 2 || g[1] !== null) throw Error("cycle " + g);
  await click('#lilyripple button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.lilyRipple.cur().miss, say: document.querySelector("#lilyripple .say")?.textContent }));
  if (s.miss || !/번호 없는 화분/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await page.evaluate(() => { const c = KRPG.lilyRipple.cur(); c.g = c.g.map(x => x || 1); KRPG.lilyRipple.open(); });
  await click('#lilyripple button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.lilyRipple.cur().miss, say: document.querySelector("#lilyripple .say")?.textContent }));
  if (s.miss !== 1 || !/물결이 겹친다/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await page.evaluate(() => { KRPG.lilyRipple.reset(); KRPG.lilyRipple.open(); });
  await click('#lilyripple button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lilyRipple.cur(); return { hb: !!document.querySelector('#lilyripple button[data-go="hint"]'), say: document.querySelector("#lilyripple .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/묶음 하나는 내가 달았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lilyripple.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.lilyRipple.cur(), P = c.ps[c.i]; return { sol: P.sol, clue: P.clue, g: c.g, m: P.reg.map(r => P.sz[r]) }; });
    for (let p = 0; p < st.sol.length; p++) { if (st.clue[p]) continue; let x = st.g[p], gd = 0; while (x !== st.sol[p] && gd++ < 7) { await click(`#lilyripple button[data-sq="${p}"]`); x = x >= st.m[p] ? 0 : x + 1; } }
    if (k === 1) await page.screenshot({ path: `${out}/lilyripple2.png` });
    await click('#lilyripple button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __lr.slice(), cur: KRPG.lilyRipple.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lilyripple .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
