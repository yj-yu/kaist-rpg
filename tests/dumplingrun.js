// 기말 야식 나눔(가중 완료 시간, 스미스 규칙): cost, best, spt와 heavy 손해, 층 눌러 순서 붙이고 빼기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dumplingrun.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dumplingrunany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dumplingRun && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const fl = i => click(`#dumplingrun button[data-floor="${i}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.dumplingRun, bad = [];
    // 3분 1명, 1분 3명: 1분 쪽 먼저 3x1 + 1x4 = 7, 반대면 1x3 + 3x4 = 15
    const fs = [{ t: 3, w: 1 }, { t: 1, w: 3 }];
    if (T.cost(fs, [1, 0]) !== 7 || T.cost(fs, [0, 1]) !== 15 || T.best(fs) !== 7) bad.push("cost");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.spt(p.fs) <= p.best || T.heavy(p.fs) <= p.best || T.cost(p.fs, T.order(p.fs)) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dr = []; KRPG.on("dumplingRun", e => __dr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dumplingRun.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dumplingrun button[data-mate="${a.id}"]`);
  await click('#dumplingrun button[data-go="start"]');
  await fl(0); await fl(1); await fl(1);
  const o1 = await page.evaluate(() => KRPG.dumplingRun.cur().ord.join());
  await click('#dumplingrun button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.dumplingRun.cur().miss, say: document.querySelector("#dumplingrun .say")?.textContent }));
  if (o1 !== "0" || c1.miss !== 1 || !/순서에 없어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([o1, c1]));
  // 빨리 끝나는 층부터 다 넣으면 손해
  await click('#dumplingrun button[data-go="reset"]');
  const sp = await page.evaluate(() => { const fs = KRPG.dumplingRun.cur().ps[0].fs; return fs.map((_, i) => i).sort((x, y) => fs[x].t - fs[y].t || x - y); });
  for (const i of sp) await fl(i);
  await click('#dumplingrun button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ miss: KRPG.dumplingRun.cur().miss, say: document.querySelector("#dumplingrun .say")?.textContent }));
  if (c2.miss !== 2 || !/줄일 수 있어요/.test(c2.say || "")) throw Error("spt " + JSON.stringify(c2));
  await click('#dumplingrun button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.dumplingRun.cur(), o = KRPG.dumplingRun.order(c.ps[0].fs); return { hb: !!document.querySelector('#dumplingrun button[data-go="hint"]'), say: document.querySelector("#dumplingrun .say")?.textContent, hinted: c.hinted, ord: c.ord.join(), o: o.join() }; });
  if (h.hb || h.hinted !== 0 || !h.o.startsWith(h.ord) || !h.ord || !/한 사람당 몇 분/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/dumplingrun.png` });
  for (let g = 0; g < 2; g++) {
    await click('#dumplingrun button[data-go="reset"]');
    const o = await page.evaluate(() => { const c = KRPG.dumplingRun.cur(); return KRPG.dumplingRun.order(c.ps[c.i].fs); });
    for (const i of o) await fl(i);
    if (g === 1) await page.screenshot({ path: `${out}/dumplingrun2.png` });
    await click('#dumplingrun button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __dr.slice(), cur: KRPG.dumplingRun.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dumplingrun .say")?.textContent }), a.id);
  const e = r.ev[0];
  // 첫 동은 틀림 둘이라 별 없음
  if (r.ev.length !== 1 || !e || e.stars !== 1 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 2 || e.pay !== 15000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
