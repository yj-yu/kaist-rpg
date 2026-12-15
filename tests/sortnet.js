// IT융합 빌딩 정렬 회로(정렬망): best(4줄 5개, 5줄 9개), naive가 손해, make, 선 누르기, 빼기, 빈 판, 틀림, 예산 초과, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sortnet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sortnetany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sortNet && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = i => page.evaluate(i => { const g = document.querySelector(`#sortnet g[data-wire="${i}"]`); if (!g) throw Error("no wire " + i); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, i);
  const v = await page.evaluate(() => {
    const F = KRPG.sortNet, bad = [];
    if (F.best(4, []).k !== 5 || F.best(5, []).k !== 9 || F.naive(4, []).length !== 6) bad.push("best");
    if (!F.sortsAll(4, [], [[0, 1], [2, 3], [0, 2], [1, 3], [1, 2]]) || F.sortsAll(4, [], [[0, 1], [2, 3], [0, 2], [1, 3]])) bad.push("sorts");
    if (!F.sortsAll(2, [[0, 1]], [])) bad.push("group");
    const m = F.make("x1"); if (!m || m.some(P => !F.sortsAll(P.n, P.groups, P.net) || P.net.length !== P.k || F.naive(P.n, P.groups).length <= P.k)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sn = []; KRPG.on("sortNet", e => __sn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sortNet.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#sortnet button[data-mate="${a.id}"]`);
  await click('#sortnet button[data-go="start"]');
  await click('#sortnet button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.sortNet.cur().miss, say: document.querySelector("#sortnet .say")?.textContent }));
  if (s.miss || !/꽂은 칩이 없어요/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  await tap(1); await tap(0); await tap(2); await tap(2);
  s = await page.evaluate(() => ({ net: KRPG.sortNet.cur().net, sel: KRPG.sortNet.cur().sel }));
  if (JSON.stringify(s.net) !== "[[0,1]]" || s.sel !== -1) throw Error("wire " + JSON.stringify(s));
  await click('#sortnet button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.sortNet.cur().miss, say: document.querySelector("#sortnet .say")?.textContent }));
  if (s.miss !== 1 || !/순서가 틀리게/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await click('#sortnet button[data-go="undo"]');
  await click('#sortnet button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.sortNet.cur(), P = c.ps[0]; return { hb: !!document.querySelector('#sortnet button[data-go="hint"]'), say: document.querySelector("#sortnet .say")?.textContent, hinted: c.hinted, n: c.net.length, want: Math.ceil(P.k / 2) }; });
  if (h.hb || h.hinted !== 0 || h.n !== h.want || !/내가 꽂았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/sortnet.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.sortNet.cur(), P = c.ps[c.i]; return { net: P.net, have: c.net.length, i: c.i, n: P.n }; });
    if (k === 1) {
      // 예산 초과: 정답 + 쓸모없는 칩 하나
      for (const [x, y] of st.net) { await tap(y); await tap(x); }
      await tap(0); await tap(1);
      await click('#sortnet button[data-go="check"]');
      const t = await page.evaluate(() => document.querySelector("#sortnet .say")?.textContent);
      if (!/예산보다 많아요/.test(t || "")) throw Error("over " + t);
      await click('#sortnet button[data-go="undo"]');
      await page.screenshot({ path: `${out}/sortnet2.png` });
    } else for (const [x, y] of st.net.slice(st.have)) { await tap(x); await tap(y); }
    await click('#sortnet button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sn.slice(), cur: KRPG.sortNet.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#sortnet .say")?.textContent, st: KRPG.sortNet.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
