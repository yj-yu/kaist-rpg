// 서가 정리: lis, naive(앞에서부터) 손해, 책 누르고 틈 누르기, 친구 책갈피, 가장 적은 옮김 → 서가마다 별, 이벤트, 우정, 봉사 시간
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.shelfsort.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&shelfsortany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shelfSort && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const Q = KRPG.shelfSort, bad = [];
    if (Q.lis([3, 1, 2, 5, 4]).length !== 3 || Q.naive([3, 1, 2, 5, 4]) !== 3) bad.push("lis");
    for (let s = 0; s < 4; s++) { const g = Q.make("t" + s); if (!g || g.some(p => Q.naive(p.a) <= p.best || p.best !== 9 - Q.lis(p.a).length)) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ss = []; KRPG.on("shelfSort", e => __ss.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shelfSort.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#shelfsort button[data-mate="${a.id}"]`);
  await click('#shelfsort button[data-go="start"]');
  for (let shelf = 0; shelf < 2; shelf++) {
    await click('#shelfsort button[data-go="hint"]');
    const st = await page.evaluate(() => { const c = KRPG.shelfSort.cur(); return { a: c.a.slice(), keep: KRPG.shelfSort.lis(c.a).map(i => c.a[i]), mark: c.mark }; });
    if (!st.keep.includes(st.mark)) throw Error("mark " + JSON.stringify(st));
    if (shelf === 0) await page.screenshot({ path: `${out}/shelfsort.png` });
    const settled = new Set(st.keep);
    for (const vv of st.a.filter(x => !settled.has(x))) {
      const cur = await page.evaluate(() => KRPG.shelfSort.cur().a.slice());
      const from = cur.indexOf(vv), rest = cur.filter(x => x !== vv);
      const left = [...settled].filter(x => x < vv).sort((p, q) => q - p)[0];
      const to = left == null ? rest.indexOf([...settled].sort((p, q) => p - q)[0]) : rest.indexOf(left) + 1;
      const gap = to >= from ? to + 1 : to;
      await click(`#shelfsort button[data-book="${from}"]`);
      await click(`#shelfsort button[data-gap="${gap}"]`);
      settled.add(vv);
    }
  }
  const r = await page.evaluate(id => ({ ev: __ss.slice(), cur: KRPG.shelfSort.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#shelfsort .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
