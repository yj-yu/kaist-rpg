// 경로당 숫자판 닫기(Shut the Box): ways, solve, greedy, make, 고르기, 합이 다름, 막히면 틀림과 처음으로, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dicebox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&diceboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.diceBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tile = v => page.evaluate(v => { const g = document.querySelector(`#dicebox g[data-tile="${v}"]`); if (!g) throw Error("no tile" + v); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, v);
  const bitsOf = m => { const r = []; for (let i = 0; m >> i; i++) if ((m >> i) & 1) r.push(i + 1); return r; };
  const v = await page.evaluate(() => {
    const F = KRPG.diceBox, bad = [];
    // 1, 2, 3 열림: 합 3은 {3} 또는 {1,2}. [3,3]은 다 닫을 수 있고 [4,2]는 1+3 다음 2
    if (F.ways(7, 3).sort().join() !== "3,4" || F.solve(7, [3, 3], 0) == null || F.solve(7, [4, 2], 0) !== 5 || F.solve(7, [5, 2], 0) !== null) bad.push("solve");
    // 쉬운 길은 3을 {3}, 다음 3을 {1,2}로 닫아 성공. 1~5에 [7,2,6]은 7을 {2,5}로 닫아 2를 못 만듦(답은 {3,4}, {2}, {1,5})
    if (!F.greedy(3, [3, 3]) || F.greedy(5, [7, 2, 6]) || F.solve(31, [7, 2, 6], 0) !== 12) bad.push("greedy");
    const m = F.make("x1");
    if (!m || m[0].n !== 9 || m[1].n !== 10 || m[0].rolls.reduce((a, b) => a + b, 0) !== 45 || m[1].rolls.reduce((a, b) => a + b, 0) !== 55 || F.greedy(10, m[1].rolls) || F.solve(1023, m[1].rolls, 0) == null) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("diceBox", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.diceBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dicebox button[data-mate="${a.id}"]`);
  await click('#dicebox button[data-go="start"]');
  await click('#dicebox button[data-go="shut"]');
  let r0 = await page.evaluate(() => document.querySelector("#dicebox .say")?.textContent);
  if (!/숫자를 먼저 골라요/.test(r0 || "")) throw Error("blank " + r0);
  // 합이 다른 고르기
  const r = await page.evaluate(() => KRPG.diceBox.cur().ps[0].rolls[0]);
  const off = r === 9 ? 8 : 9;
  await tile(off);
  await click('#dicebox button[data-go="shut"]');
  r0 = await page.evaluate(() => ({ k: KRPG.diceBox.cur().k, say: document.querySelector("#dicebox .say")?.textContent }));
  if (r0.k !== 0 || !/주사위 합\(\d+\)과 달라요/.test(r0.say || "")) throw Error("off " + JSON.stringify(r0));
  await tile(off);
  // 쉬운 길로 막히기
  for (let guard = 0; guard < 12; guard++) {
    const pick = await page.evaluate(() => { const F = KRPG.diceBox, c = F.cur(); if (c.miss) return null; const P = c.ps[c.i]; const ws = F.ways(c.open, P.rolls[c.k]); const bt = m => { const r = []; for (let i = 0; m >> i; i++) if ((m >> i) & 1) r.push(i + 1); return r; }; ws.sort((a, b) => bt(a).length - bt(b).length || Math.max(...bt(b)) - Math.max(...bt(a))); return ws[0]; });
    if (pick == null) break;
    for (const t of bitsOf(pick)) await tile(t);
    await click('#dicebox button[data-go="shut"]');
  }
  r0 = await page.evaluate(() => ({ c: KRPG.diceBox.cur(), say: document.querySelector("#dicebox .say")?.textContent }));
  if (r0.c.miss !== 1 || r0.c.k !== 0 || r0.c.i !== 0 || r0.c.open !== 511 || !/처음부터/.test(r0.say || "")) throw Error("stuck " + JSON.stringify(r0.say));
  await click('#dicebox button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.diceBox.cur(); return { k: c.k, ok: KRPG.diceBox.solve(c.open, c.ps[0].rolls, c.k) != null, hb: !!document.querySelector('#dicebox button[data-go="hint"]'), say: document.querySelector("#dicebox .say")?.textContent, hinted: c.hinted }; });
  if (h.k !== 1 || !h.ok || h.hb || h.hinted !== 0 || !/이번 합은 내가 닫았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/dicebox.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 12; guard++) {
      const s = await page.evaluate(k => { const c = KRPG.diceBox.cur(); if (!c || c.i !== k) return null; return KRPG.diceBox.solve(c.open, c.ps[c.i].rolls, c.k); }, k);
      if (s == null) break;
      for (const t of bitsOf(s)) await tile(t);
      if (k === 1 && guard === 2) await page.screenshot({ path: `${out}/dicebox2.png` });
      await click('#dicebox button[data-go="shut"]');
    }
  }
  const rr = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.diceBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dicebox .say")?.textContent, st: KRPG.diceBox.state }), a.id);
  const e = rr.ev[0];
  if (rr.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || rr.cur || rr.p < a.p0 + 3 || rr.st.stars !== 2) throw Error("end " + JSON.stringify(rr));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: rr.say };
};
