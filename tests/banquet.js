// 연회장 큐시트: check(같은 팀 연달아, 만찬 40~60분), score, make(차근차근, 욕심 손해), 규칙 어김 → 거절, 친구 고정, 가장 좋은 순서 → 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.banquet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&banquetany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.banquetOrder && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.banquetOrder, bad = [];
    const P = { it: [{ e: 1, len: 10, t: [0] }, { e: 1, len: 40, t: [], meal: true }, { e: 3, len: 20, t: [0] }, { e: 2, len: 20, t: [1] }] };
    if (B.check(P, [0, 2, 3, 1]).map(b => b.k).join() !== "team") bad.push("team"); // 만찬 50분: 통과, 0-2 같은 팀
    if (B.check(P, [0, 3, 1, 2]).map(b => b.k).join() !== "meal") bad.push("meal"); // 만찬 30분
    if (B.score(P, [0, 3, 2, 1]) !== 1 + 1 + 2 + 2) bad.push("score");
    for (let s = 0; s < 4; s++) { const Q = B.make("t" + s), b = Q && B.best(Q).score; if (!Q || b !== Q.best || (B.check(Q, B.greedy(Q)).length === 0 && B.score(Q, B.greedy(Q)) >= b)) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bq = []; KRPG.on("banquetOrder", e => __bq.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.banquetOrder.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#banquet button[data-mate="${a.id}"]`);
  await click('#banquet button[data-go="start"]');
  // 처음 순서(번호순)가 규칙에 걸리면 거절되는지
  const bad0 = await page.evaluate(() => { const B = KRPG.banquetOrder, c = B.cur(); return B.check(c.P, c.ord).length; });
  if (bad0) { await click('#banquet button[data-go="done"]'); const s1 = await page.evaluate(() => ({ cur: !!KRPG.banquetOrder.cur(), say: document.querySelector("#banquet .say")?.textContent || "" })); if (!s1.cur || !/행사 팀장/.test(s1.say)) throw Error("bad " + JSON.stringify(s1)); }
  await click('#banquet button[data-go="hint"]');
  const lk = await page.evaluate(() => KRPG.banquetOrder.cur().lock.slice());
  if (lk.length !== 1) throw Error("hint " + lk);
  // 고정된 자리를 지키는 가장 좋은 순서로 ▲ 단추만 써서 맞추기(선택 정렬)
  const target = await page.evaluate(() => { const B = KRPG.banquetOrder, c = B.cur(); return B.best(c.P).sols.find(s => c.lock.every(i => s[i] === c.ord[i])); });
  if (!target) throw Error("no target");
  for (let i = 1; i < 7; i++) {
    if (lk.includes(i)) continue;
    for (let guard = 0; guard < 8; guard++) {
      const pos = await page.evaluate(x => KRPG.banquetOrder.cur().ord.indexOf(x), target[i]);
      if (pos === i) break;
      if (lk.includes(pos - 1)) { await page.evaluate(([p, l]) => { const c = KRPG.banquetOrder.cur(); [c.ord[p], c.ord[p - 2]] = [c.ord[p - 2], c.ord[p]]; }, [pos, lk[0]]); continue; } // 고정 칸 건너뛰기
      await click(`#banquet button[data-mv="${pos}:-1"]`);
    }
  }
  await page.evaluate(() => KRPG.banquetOrder.open());
  await page.screenshot({ path: `${out}/banquet.png` });
  await click('#banquet button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __bq.slice(), cur: KRPG.banquetOrder.cur(), p: KRPG.bonds.score(id), st: KRPG.banquetOrder.state, say: document.querySelector("#banquet .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
