// 식혜 나누기: pour/solve 순수(가장 짧은 붓기), 통 두 번 눌러 붓기, 처음부터, 친구 첫 수, 판 셋, 별, 가방 식혜, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sikhye.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sikhyeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sikhye && KRPG.bag && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const Sk = KRPG.sikhye, bad = [];
    if (Sk.solve([8, 5, 3]).length !== 7 || Sk.solve([12, 8, 5]).length !== 7 || Sk.solve([10, 7, 3]).length !== 9) bad.push("solve");
    if (Sk.pour([8, 5, 3], [8, 0, 0], 0, 1) + "" !== "3,5,0" || Sk.pour([8, 5, 3], [3, 5, 0], 1, 2) + "" !== "3,2,3" || Sk.pour([8, 5, 3], [8, 0, 0], 1, 2) !== null) bad.push("pour");
    for (const c of Sk.SETS) if (!Sk.solve(c)) bad.push(c);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sk = []; KRPG.on("sikhye", e => __sk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sikhye.open();
    return { id, p0: KRPG.bonds.score(id), b0: KRPG.bag.state.inv.sikhye || 0 };
  });
  await click(`#sikhye button[data-mate="${a.id}"]`);
  await click("#sikhye button[data-go]");
  const hint = await page.evaluate(() => !!document.querySelector("#sikhye p.letter"));
  for (let r = 0; r < 3; r++) {
    const cap = await page.evaluate(() => KRPG.sikhye.cur().cap);
    if (r === 0) { await click('#sikhye button[data-jug="0"]'); await click('#sikhye button[data-jug="2"]'); await click("#sikhye button[data-reset]"); const s = await page.evaluate(() => KRPG.sikhye.cur()); if (s.s + "" !== cap[0] + ",0,0" || s.moves !== 1) throw Error("reset " + JSON.stringify(s)); }
    const plan = await page.evaluate(c => KRPG.sikhye.solve(c), cap);
    for (const [i, j] of plan) { await click(`#sikhye button[data-jug="${i}"]`); await click(`#sikhye button[data-jug="${j}"]`); }
    if (r === 0) await page.screenshot({ path: `${out}/sikhye.png` });
  }
  const r = await page.evaluate(id => ({ ev: __sk.slice(), cur: KRPG.sikhye.cur(), p: KRPG.bonds.score(id), bag: KRPG.bag.state.inv.sikhye || 0, again: KRPG.sikhye.start(null), say: document.querySelector("#sikhye .say")?.textContent }), a.id);
  // 첫 판은 붓기 하나 더 들어 별 2(최소+1), 나머지 둘은 별 3 → 8/9
  if (r.ev.length !== 1 || r.ev[0].stars !== 8 || r.ev[0].of !== 9 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.bag !== a.b0 + 1 || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hint, say: r.say };
};
