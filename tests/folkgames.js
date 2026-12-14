// 전통 놀이 마당: hit/plan 순수, 세 판(투호 5, 딱지 3, 비석 3x두 단계), 점수, 상대, 우정, 눈금 tick
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.folkgames.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&folkgamesany=1&folkspeed=0&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.folkGames && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.folkGames, bad = [];
    if (!F.hit(0.5, 0.52, 0.1) || F.hit(0.5, 0.6, 0.1)) bad.push("hit");
    for (let i = 0; i < 20; i++) { const p = F.plan("t" + i); if (p.rival < 12 || p.rival > 22 || p.tgt[0].length !== 5 || p.tgt[2][0].length !== 2) bad.push(i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fg = []; KRPG.on("folkGames", e => __fg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.folkGames.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#folkgames button[data-mate="${a.id}"]`);
  await click('#folkgames button[data-go="start"]');
  // 눈금 tick이 움직이는지
  const m = await page.evaluate(() => { KRPG.folkGames.tick(400); return document.querySelector('#folkgames [data-mark]')?.style.left; });
  if (!m || m === "0%") throw Error("tick " + m);
  await page.screenshot({ path: `${out}/folkgames.png` });
  // 투호 첫 화살만 일부러 빗나가고 나머지는 다 맞힘: 28 - 2 = 26
  const r0 = await page.evaluate(() => {
    let k = 0;
    while (KRPG.folkGames.cur() && k < 40) { const c = KRPG.folkGames.cur(), want = c.tgt[c.g][c.i][c.ph]; KRPG.folkGames.press(k === 0 ? (want > 0.5 ? 0.02 : 0.98) : want); k++; }
    return k;
  });
  const r = await page.evaluate(id => ({ ev: __fg.slice(), cur: KRPG.folkGames.cur(), p: KRPG.bonds.score(id) }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 26 || !r.ev[0].win || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 3 || r0 !== 14) throw Error("end " + JSON.stringify({ r, r0 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, presses: r0 };
};
