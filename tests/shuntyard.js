// 대전조차장 입환(두 스택 정렬): flow, ways, solve, make(A 먼저면 막힘), A 먼저로 막힘, 처음부터, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.shuntyard.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&shuntyardany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.shuntYard && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.shuntYard, bad = [];
    const G = T.flow({ q: [2, 1, 3], s: [[], []], out: 0 });
    if (G.q.join() !== "2,1,3" || T.ways(G).join() !== "0,1") bad.push("ways");
    G.s[0].push(G.q.shift()); T.flow(G); if (G.out !== 3 || G.q.length || G.s[0].length) bad.push("flow");
    if (T.solve({ q: [3, 1, 2], s: [[], []], out: 0 }) == null) bad.push("solve");
    const m = T.make("x1"); if (!m) bad.push("null");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sy = []; KRPG.on("shuntYard", e => __sy.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.shuntYard.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#shuntyard button[data-mate="${a.id}"]`);
  await click('#shuntyard button[data-go="start"]');
  // 늘 A 먼저(안 되면 B): 막혀야 함
  for (let k = 0; k < 12; k++) {
    const st = await page.evaluate(() => { const c = KRPG.shuntYard.cur(); return { stuck: c.stuck, w: KRPG.shuntYard.ways(c.g) }; });
    if (st.stuck) break; await click(`#shuntyard button[data-go="${"AB"[st.w[0]]}"]`);
  }
  const c1 = await page.evaluate(() => ({ stuck: KRPG.shuntYard.cur().stuck, miss: KRPG.shuntYard.cur().miss, say: document.querySelector("#shuntyard .say")?.textContent, dis: document.querySelector('#shuntyard button[data-go="A"]').disabled }));
  if (!c1.stuck || c1.miss !== 1 || !c1.dis || !/둘 데가 없어요/.test(c1.say || "")) throw Error("stuck " + JSON.stringify(c1));
  await click('#shuntyard button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.shuntYard.cur(); return { hb: !!document.querySelector('#shuntyard button[data-go="hint"]'), say: document.querySelector("#shuntyard .say")?.textContent, hinted: c.hinted, stuck: c.stuck, n: c.g.q.length }; });
  if (h.hb || h.hinted !== 0 || h.stuck || !/다른 선로로 갈라/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/shuntyard.png` });
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 12; k++) {
      const r = await page.evaluate(() => { const c = KRPG.shuntYard.cur(); if (!c) return null; const s = KRPG.shuntYard.solve(c.g); return { i: c.i, s }; });
      if (!r || r.i !== g || !r.s || !r.s.length) break;
      if (g === 1 && k === 3) await page.screenshot({ path: `${out}/shuntyard2.png` });
      await click(`#shuntyard button[data-go="${"AB"[r.s[0]]}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __sy.slice(), cur: KRPG.shuntYard.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#shuntyard .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
