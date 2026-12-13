// 시민 백일장: judge 규칙, 겪은 구절이 후보에 오름, 창에서 네 줄 고르고 내기, 상금, 한 해 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.baekiljang.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&baekiljangany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.baekiljang && KRPG.gyeryong && KRPG.wallet, null, { timeout: 90000 });
  const j = await page.evaluate(() => ({ a: KRPG.baekiljang.judge([15, 17, 18, 3], "bus"), b: KRPG.baekiljang.judge([6, 10, 5, 4], "friend"), day: KRPG.baekiljang.isDay({ month: 10, date: 10, weekday: 6 }), no: KRPG.baekiljang.isDay({ month: 10, date: 3, weekday: 6 }) }));
  if (j.a.total !== 18 || j.a.prize !== 3 || j.a.own !== 3 || j.b.total !== 9 || j.b.prize !== 1 || !j.day || j.no) throw Error("judge " + JSON.stringify(j));
  // 겪은 일 없으면 겪은 구절 없음, 계룡산 다녀오면 구절 16이 후보에
  const p = await page.evaluate(() => {
    const before = KRPG.baekiljang.pool();
    KRPG.gyeryong.state.n = 1;
    const after = KRPG.baekiljang.pool();
    return { before, after };
  });
  if (p.before.includes(16) || !p.after.includes(16) || p.after.length !== 8) throw Error("pool " + JSON.stringify(p));
  const a = await page.evaluate(() => { KRPG.clock.setTime(11, 0); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.baekiljang.open(); const c = KRPG.baekiljang.state.cur; return { theme: c.theme, pool: c.pool, w0: KRPG.wallet.balance() }; });
  // 가장 좋은 차례를 찾아서 누른다
  const best = await page.evaluate(({ pool, theme }) => {
    let top = null; const J = KRPG.baekiljang.judge;
    for (const a of pool) for (const b of pool) for (const c of pool) for (const d of pool) {
      if (new Set([a, b, c, d]).size < 4) continue; const r = J([a, b, c, d], theme); if (!top || r.total > top.r.total) top = { ls: [a, b, c, d], r };
    }
    return top;
  }, a);
  await page.evaluate(() => document.querySelector(`#baekiljang button[data-line]`).click());
  await page.evaluate(() => document.querySelector(`#baekiljang button[data-undo]`).click());
  for (const i of best.ls) await page.evaluate(i => document.querySelector(`#baekiljang button[data-line="${i}"]`).click(), i);
  await page.screenshot({ path: `${out}/baekiljang.png` });
  let ev = null; await page.exposeFunction("bkEv", e => { ev = e; });
  await page.evaluate(() => { KRPG.on("baekiljang", e => window.bkEv(e)); document.querySelector('#baekiljang button[data-submit]').click(); });
  await page.waitForTimeout(200);
  const b = await page.evaluate(() => ({ w1: KRPG.wallet.balance(), txt: document.querySelector("#baekiljang").innerText, again: KRPG.baekiljang.begin(), poems: KRPG.baekiljang.state.poems.length, rm: (() => { const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); return KRPG.remarkHooks.map(f => { try { return f(id); } catch (e) { return null; } }).filter(Boolean).join("|"); })() }));
  if (!/마지막 줄/.test(b.rm)) throw Error("remark " + b.rm);
  const money = [0, 30000, 50000, 100000][best.r.prize];
  if (!ev || ev.score !== best.r.total || b.w1 - a.w0 !== money || b.again !== null || b.poems !== 1 || !/시제/.test(b.txt)) throw Error("submit " + JSON.stringify({ ev, best, b, a }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, theme: a.theme, score: best.r.total };
};
