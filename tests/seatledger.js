// 소극장 예매 장부(가쿠라스): clues, count 답 하나, verdict, 칸 세 상태, 합 틀림 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seatledger.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seatledgerany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seatLedger && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#seatledger button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.seatLedger, bad = [];
    const c = T.clues(2, [1, 0, 1, 1]); if (c.rows.join() !== "1,3" || c.cols.join() !== "3,2") bad.push("clues");
    // 2x2 줄 합 1,2 칸 합 1,2 → 대각선 하나(왼위, 오른아래)
    if (T.count({ n: 2, rows: [1, 2], cols: [1, 2] }).n !== 1 || T.count({ n: 2, rows: [3, 3], cols: [3, 3] }).n !== 1) bad.push("count");
    if (!T.verdict({ n: 2, rows: [1, 3], cols: [3, 2] }, [1, 2, 1, 1]).ok || T.verdict({ n: 2, rows: [1, 3], cols: [3, 2] }, [0, 0, 1, 1]).row !== 0) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.count(p).n !== 1 || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sl = []; KRPG.on("seatLedger", e => __sl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.seatLedger.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#seatledger button[data-mate="${a.id}"]`);
  await click('#seatledger button[data-go="start"]');
  await cell(0); await cell(1); await cell(1);
  await click('#seatledger button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ g: KRPG.seatLedger.cur().g.slice(0, 2).join(), miss: KRPG.seatLedger.cur().miss, say: document.querySelector("#seatledger .say")?.textContent }));
  if (c1.g !== "1,2" || c1.miss !== 1 || !/자리 번호 합: 지금/.test(c1.say || "")) throw Error("sum " + JSON.stringify(c1));
  await click('#seatledger button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.seatLedger.cur(); return { hb: !!document.querySelector('#seatledger button[data-go="hint"]'), say: document.querySelector("#seatledger .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/아주 크거나 아주 작은/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/seatledger.png` });
  await click('#seatledger button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.seatLedger.cur(); return c.ps[c.i].sol; });
    for (let x = 0; x < sol.length; x++) if (sol[x]) await cell(x); else if (x % 3 === 0) { await cell(x); await cell(x); }
    if (g === 1) await page.screenshot({ path: `${out}/seatledger2.png` });
    await click('#seatledger button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sl.slice(), cur: KRPG.seatLedger.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#seatledger .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
