// 팬케이크 정렬: flip/best/hint 순수(알려진 거리), stack은 정렬 안 됨, 세 판 최소 수로 풀면 별 9개, 귀띔 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pancakesort.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pancakesortany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pancakeSort && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.pancakeSort, bad = [];
    if (JSON.stringify(P.flip([3, 2, 1, 4], 3)) !== "[1,2,3,4]" || P.best([3, 2, 1, 4]) !== 1 || P.best([1, 2, 3]) !== 0 || P.best([2, 1, 3]) !== 1) bad.push("fn");
    for (let i = 0; i < 30; i++) for (const n of [5, 6, 7]) { const a = P.stack("t" + i, n); if (a.length !== n || P.best(a) < 1) bad.push("s" + i + n); const k = P.hint(a); if (P.best(P.flip(a, k)) !== P.best(a) - 1) bad.push("h" + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pk = []; KRPG.on("pancakeSort", e => __pk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pancakeSort.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#pancakesort button[data-mate="${a.id}"]`);
  await click("#pancakesort button[data-go]");
  await click("#pancakesort button[data-hint]");
  if (await page.evaluate(() => !!document.querySelector("#pancakesort button[data-hint]"))) throw Error("hint once");
  await page.screenshot({ path: `${out}/pancakesort.png` });
  for (let guard = 0; guard < 40 && await page.evaluate(() => !!KRPG.pancakeSort.cur()); guard++) {
    const k = await page.evaluate(() => { const P = KRPG.pancakeSort; return P.hint(P.cur().a); });
    await click(`#pancakesort button[data-i="${k - 1}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __pk.slice(), p: KRPG.bonds.score(id), again: KRPG.pancakeSort.start(null) }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 9 || r.ev[0].flips !== r.ev[0].par || r.p < a.p0 + 3 || r.again !== null) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, par: r.ev[0].par };
};
