// 지하철 표 고르기(날짜 DP): cost, best, daily와 rush 손해, 날 눌러 표 바꾸기, 비싼 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.passplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&passplanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.passPlan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const day = x => click(`#passplan button[data-day="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.passPlan, bad = [];
    // 4번 타는 날 하나: 한 번씩 5200, 하루권 4500
    if (T.cost([4], [0]) !== 5200 || T.cost([4], [1]) !== 4500 || T.best([4]).k !== 4500) bad.push("cost");
    // 7일 매일 2번: 18200 대신 7일권 16000
    if (T.best([2, 2, 2, 2, 2, 2, 2]).k !== 16000) bad.push("week");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.daily(p.rides) <= p.best || T.rush(p.rides) <= p.best || T.cost(p.rides, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pp = []; KRPG.on("passPlan", e => __pp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.passPlan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#passplan button[data-mate="${a.id}"]`);
  await click('#passplan button[data-go="start"]');
  await day(0); await day(1); await day(1);
  const t1 = await page.evaluate(() => KRPG.passPlan.cur().pick.slice(0, 2).join());
  await click('#passplan button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.passPlan.cur().miss, say: document.querySelector("#passplan .say")?.textContent }));
  if (t1 !== "1,2" || c1.miss !== 1 || !/줄일 수 있어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([t1, c1]));
  await click('#passplan button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#passplan button[data-go="hint"]'), say: document.querySelector("#passplan .say")?.textContent, hinted: KRPG.passPlan.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/바쁜 주가 시작하는 날/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/passplan.png` });
  for (let g = 0; g < 2; g++) {
    await click('#passplan button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.passPlan.cur(); return c.ps[c.i].sol; });
    for (let x = 0; x < sol.length; x++) for (let k = 0; k < sol[x]; k++) await day(x);
    if (g === 1) await page.screenshot({ path: `${out}/passplan2.png` });
    await click('#passplan button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __pp.slice(), cur: KRPG.passPlan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#passplan .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
