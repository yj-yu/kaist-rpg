// 숫자 상자 퍼즐: make/check 순수(답 하나, 라틴, 상자 셈), 친구 칸, 칸 눌러 숫자, 틀린 확인, 세 판, 점수와 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kenken.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&kenkenany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kenken && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const Kk = KRPG.kenken, bad = [];
    for (let i = 0; i < 40; i++) { const z = Kk.make("s" + i); if (!z || !Kk.check(z, z.sol)) { bad.push(i); continue; } const cov = z.cages.flatMap(c => c.cells).sort((a, b) => a - b).join(","); if (cov !== [...Array(16).keys()].join(",")) bad.push(["cover", i]); }
    const z = Kk.make("s0"), g = z.sol.slice(); [g[0], g[1]] = [g[1], g[0]]; if (Kk.check(z, g)) bad.push("swap");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__kk = []; KRPG.on("kenken", e => __kk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.kenken.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#kenken button[data-mate="${a.id}"]`);
  await click("#kenken button[data-go]");
  const c0 = await page.evaluate(() => JSON.parse(JSON.stringify(KRPG.kenken.cur())));
  if (c0.fixed.length !== 1 || !c0.grid[c0.fixed[0]]) throw Error("hint " + JSON.stringify(c0));
  await click("#kenken button[data-check]");
  if (await page.evaluate(() => KRPG.kenken.cur().i) !== 0) throw Error("empty passed");
  for (let r = 0; r < 3; r++) {
    const st = await page.evaluate(() => { const c = KRPG.kenken.cur(); return { sol: KRPG.kenken.make(c.seed + ":" + c.i).sol, grid: c.grid, fixed: c.fixed }; });
    for (let i = 0; i < 16; i++) { if (st.fixed.includes(i)) continue; const n = (st.sol[i] - st.grid[i] + 5) % 5; for (let t = 0; t < n; t++) await click(`#kenken button[data-i="${i}"]`); }
    if (r === 1) await page.screenshot({ path: `${out}/kenken.png` });
    await click("#kenken button[data-check]");
  }
  const r = await page.evaluate(id => ({ ev: __kk.slice(), cur: KRPG.kenken.cur(), p: KRPG.bonds.score(id), again: KRPG.kenken.start(null), say: document.querySelector("#kenken .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 5 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
