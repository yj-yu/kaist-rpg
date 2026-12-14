// 숫자판 칠하기(히토리): solve 답 하나, verdict, 칸 눌러 칠함/동그라미/비움, 맞닿음 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.numbershade.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&numbershadeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.numberShade && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#numbershade button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.numberShade, bad = [];
    // 2x2 [1,1 / 2,1]: 오른쪽 위 1을 칠하는 답 하나뿐
    const a = [1, 1, 2, 1], r = T.solve(2, a);
    if (r.n !== 1 || r.sol.join() !== "0,1,0,0") bad.push("solve");
    if (!T.verdict(2, a, [0, 1, 0, 0]).ok || T.verdict(2, a, [0, 0, 0, 0]).ok || !T.verdict(2, a, [1, 1, 0, 0]).touch) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.solve(p.n, p.a).n !== 1 || !T.verdict(p.n, p.a, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ns = []; KRPG.on("numberShade", e => __ns.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.numberShade.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#numbershade button[data-mate="${a.id}"]`);
  await click('#numbershade button[data-go="start"]');
  // 맞닿은 두 칸 칠하기, 셋째 칸은 동그라미
  await cell(0); await cell(1); await cell(2); await cell(2);
  const t1 = await page.evaluate(() => KRPG.numberShade.cur().g.slice(0, 3).join());
  await click('#numbershade button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.numberShade.cur().miss, say: document.querySelector("#numbershade .say")?.textContent }));
  if (t1 !== "1,1,2" || c1.miss !== 1 || !/맞닿아/.test(c1.say || "")) throw Error("tap " + JSON.stringify([t1, c1]));
  await click('#numbershade button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#numbershade button[data-go="hint"]'), say: document.querySelector("#numbershade .say")?.textContent, hinted: KRPG.numberShade.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/동그라미야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/numbershade.png` });
  for (let g = 0; g < 2; g++) {
    await click('#numbershade button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.numberShade.cur(); return c.ps[c.i].sol; });
    for (let x = 0; x < sol.length; x++) if (sol[x]) await cell(x);
    if (g === 1) await page.screenshot({ path: `${out}/numbershade2.png` });
    await click('#numbershade button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ns.slice(), cur: KRPG.numberShade.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#numbershade .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
