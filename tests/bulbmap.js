// 세종관 구근 지도(지뢰 찾기 추리): ring, valid, solve, make, 칸 누르기(구근, 빈 흙, 지움), 팻말 칸 잠김, 빈 판, 틀림, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bulbmap.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bulbmapany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bulbMap && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#bulbmap g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.bulbMap, bad = [], c = [1, -1, 0, -1, -1, -1, -1, -1, -1];
    // 3x3: 왼쪽 위 1, 오른쪽 위 0이면 구근 하나는 왼쪽 가운데뿐, 둘이면 아래 줄 셋 중 하나가 더
    if (F.ring(3, 4).length !== 8 || F.ring(3, 0).join() !== "1,3,4") bad.push("ring");
    const r = F.solve({ n: 3, clue: c, total: 1 });
    if (r.cnt !== 1 || r.first.join() !== "0,0,0,1,0,0,0,0,0" || F.solve({ n: 3, clue: c, total: 2 }, 9).cnt !== 3) bad.push("solve");
    if (!F.valid({ n: 3, clue: c, total: 1 }, [0, 0, 0, 1, 0, 0, 0, 0, 0]) || F.valid({ n: 3, clue: c, total: 1 }, [0, 1, 0, 0, 0, 0, 0, 0, 0])) bad.push("valid");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || m[1].total !== 11 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("bulbMap", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bulbMap.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bulbmap button[data-mate="${a.id}"]`);
  await click('#bulbmap button[data-go="start"]');
  await click('#bulbmap button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.bulbMap.cur().miss, say: document.querySelector("#bulbmap .say")?.textContent }));
  if (r0.miss || !/하나도 표시 안 했어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const c = KRPG.bulbMap.cur(), P = c.ps[0]; return { f: P.clue.findIndex(x => x < 0), box: P.clue.findIndex(x => x >= 0), w: P.sol.findIndex((s, q) => !s && P.clue[q] < 0) }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(t.f); seq.push(await page.evaluate(p => KRPG.bulbMap.cur().g[p], t.f)); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  if (await page.evaluate(p => KRPG.bulbMap.tap(p), t.box) !== null) throw Error("box locked");
  await sq(t.w);
  await click('#bulbmap button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.bulbMap.cur().miss, say: document.querySelector("#bulbmap .say")?.textContent }));
  if (r0.miss !== 1 || !/구근 자리가 다르다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#bulbmap button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.bulbMap.cur(); return { hb: !!document.querySelector('#bulbmap button[data-go="hint"]'), say: document.querySelector("#bulbmap .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/내가 확인해 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/bulbmap.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.bulbMap.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => P.clue[q] < 0 && (v === 1) !== !!P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/bulbmap2.png` });
    await click('#bulbmap button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.bulbMap.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bulbmap .say")?.textContent, st: KRPG.bulbMap.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
