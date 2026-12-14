// 연구실 장비 배치(일렬 최소 배치): cost, best, 목록 순서와 가운데부터 손해, 장비 누르고 자리 눌러 놓기와 바꾸기, 빼기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.labmove.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&labmoveany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.labMove && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const gear = j => click(`#labmove button[data-gear="${j}"]`), slot = s => click(`#labmove div[data-slot="${s}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.labMove, bad = [];
    // 0-2 사이 5번: 0,1,2 순이면 10, 0,2,1 순이면 5
    const w = [[0, 0, 5], [0, 0, 0], [5, 0, 0]];
    if (T.cost(w, [0, 1, 2]) !== 10 || T.cost(w, [0, 2, 1]) !== 5 || T.best(w).k !== 5) bad.push("cost");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.listed(p.w) <= p.best || T.center(p.w) <= p.best || T.cost(p.w, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lm = []; KRPG.on("labMove", e => __lm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.labMove.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#labmove button[data-mate="${a.id}"]`);
  await click('#labmove button[data-go="start"]');
  await gear(0); await slot(0); await gear(1); await slot(1);
  await gear(0); await slot(1); // 바꾸기
  const sw = await page.evaluate(() => JSON.stringify(KRPG.labMove.cur().pos));
  await gear(1); await gear(1); // 빼기
  const rm = await page.evaluate(() => JSON.stringify(KRPG.labMove.cur().pos));
  await click('#labmove button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.labMove.cur().miss, say: document.querySelector("#labmove .say")?.textContent }));
  if (sw !== '{"0":1,"1":0}' || rm !== '{"0":1}' || c1.miss !== 1 || !/자리가 없어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([sw, rm, c1]));
  await click('#labmove button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#labmove button[data-go="hint"]'), say: document.querySelector("#labmove .say")?.textContent, hinted: KRPG.labMove.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/짝을 붙여/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/labmove.png` });
  for (let g = 0; g < 2; g++) {
    await click('#labmove button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.labMove.cur(); return c.ps[c.i].sol; });
    for (let j = 0; j < sol.length; j++) { await gear(j); await slot(sol[j]); }
    if (g === 1) await page.screenshot({ path: `${out}/labmove2.png` });
    await click('#labmove button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __lm.slice(), cur: KRPG.labMove.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#labmove .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || e.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
