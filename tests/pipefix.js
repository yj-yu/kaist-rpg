// 수도관 잇기: make/solved 순수(늘 풀림, 섞인 판은 안 풀림), 조각 눌러 돌리기, 판 둘, 별, 우정, 봉사 시간
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pipefix.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pipefixany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pipeFix && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.pipeFix, bad = [];
    for (let i = 0; i < 50; i++) for (const n of [4, 5]) { const z = P.make("s" + i, n); if (!P.solved(n, z.sol) || P.solved(n, z.tiles) || z.sol.some(t => !t)) bad.push([i, n]); }
    return bad.slice(0, 5);
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pf = []; KRPG.on("pipeFix", e => __pf.push(e));
    window.__vol = []; KRPG.on("volunteer", e => __vol.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pipeFix.open();
    return { id, p0: KRPG.bonds.score(id), vh0: KRPG.volunteer?.state?.hours ?? null };
  });
  await click(`#pipefix button[data-mate="${a.id}"]`);
  await click("#pipefix button[data-go]");
  const hint = await page.evaluate(() => !!document.querySelector("#pipefix p.letter"));
  for (let r = 0; r < 2; r++) {
    // 한 조각을 헛돌린 뒤(네 번 = 제자리) 나머지를 정답으로
    await page.evaluate(() => { for (let k = 0; k < 4; k++) document.querySelector('#pipefix button[data-i="0"]').click(); });
    if (r === 0) await page.screenshot({ path: `${out}/pipefix.png` });
    await page.evaluate(() => {
      const c = KRPG.pipeFix.cur(), z = KRPG.pipeFix.make(c.seed, c.n), rot = t => ((t << 1) | (t >> 3)) & 15, r0 = c.r;
      for (let i = 0; i < c.n * c.n; i++) { let q = KRPG.pipeFix.cur()?.tiles?.[i], k = 0; if (KRPG.pipeFix.cur()?.r !== r0) break; while (q !== z.sol[i] && k < 4) { document.querySelector(`#pipefix button[data-i="${i}"]`).click(); q = rot(q); k++; if (KRPG.pipeFix.cur()?.r !== r0) break; } }
    });
  }
  const r = await page.evaluate(id => ({ ev: __pf.slice(), cur: KRPG.pipeFix.cur(), p: KRPG.bonds.score(id), again: KRPG.pipeFix.start(null), say: document.querySelector("#pipefix .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hint, say: r.say };
};
