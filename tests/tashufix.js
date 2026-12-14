// 타슈 재배치: make는 숨은 풀이로 늘 여섯 곳 다 맞춤, run 규칙(트럭 10대, 칸 12대), 출발 짐 정하기, 일당
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tashufix.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&tashufixany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tashuFix && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.tashuFix, bad = []; let needStart = 0;
    for (let i = 0; i < 200; i++) {
      const m = T.make("s" + i); if (!m) { bad.push("m" + i); continue; }
      const r = T.run(m.st, m.start, m.d); if (r.ok !== 6 || r.bad !== null) bad.push("solve" + i);
      if (m.st.some(s => s.b < 0 || s.b > 12)) bad.push("dock" + i);
      if (T.run(m.st, 0, m.d).bad !== null) needStart++;
    }
    const st = [{ b: 5, t: 5 }, { b: 2, t: 5 }];
    if (T.run(st, 0, [0, 3]).bad !== 1 || T.run(st, 3, [0, 3]).ok !== 2 || T.run([{ b: 11, t: 12 }], 5, [2]).bad !== 0) bad.push("rules");
    return { bad, needStart };
  });
  if (v.bad.length || v.needStart < 50) throw Error("pure " + JSON.stringify(v));
  const w0 = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); window.__tf = []; KRPG.on("tashuFix", e => __tf.push(e)); KRPG.tashuFix.open(); return KRPG.wallet.balance(); });
  await click("#tashufix button[data-go]");
  // 숨은 풀이를 단추로 따라가기
  const plan = await page.evaluate(() => { const c = KRPG.tashuFix.cur(), m = KRPG.tashuFix.make("tf" + "any" + (KRPG.clock.day ?? 0)); return { start: m.start, d: m.d, same: JSON.stringify(m.st) === JSON.stringify(c.st) }; });
  if (!plan.same) throw Error("seed");
  for (let k = 0; k < plan.start; k++) await click('#tashufix button[data-load="1"]');
  await page.screenshot({ path: `${out}/tashufix-start.png` });
  await click("#tashufix button[data-next]");
  for (let i = 0; i < 6; i++) {
    let m = plan.d[i];
    while (m !== 0) { const s = m >= 2 ? 2 : m <= -2 ? -2 : m; await click(`#tashufix button[data-move="${s}"]`); m -= s; }
    if (i === 2) await page.screenshot({ path: `${out}/tashufix-mid.png` });
    await click("#tashufix button[data-next]");
  }
  const r = await page.evaluate(() => ({ ev: __tf.slice(), s: KRPG.tashuFix.state, w: KRPG.wallet.balance(), again: KRPG.tashuFix.start() }));
  if (r.ev.length !== 1 || r.ev[0].ok !== 6 || r.ev[0].pay !== 8000 + 9000 + 3000 || r.w - w0 !== 20000 || r.again !== null || r.s.cur || r.s.perfect !== 1) throw Error("end " + JSON.stringify({ r, w0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, needStart: v.needStart };
};
