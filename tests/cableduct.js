// fMRI 센터 케이블 덕트(Tracks): edgeId, toEdges, valid, solve, make, 칸 사이 잇기와 떼기, 깔린 칸 잠김, 빈 칸 표시, 빈 판, 틀림, 친구 한 번(다섯 칸), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cableduct.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&cableductany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cableDuct && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#cableduct g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.cableDuct, bad = [];
    // 2x2: 왼쪽 위로 들어와 오른쪽으로 돌아 왼쪽 아래로 나감
    const P = { n: 2, a: 0, ad: 3, b: 2, bd: 2, rs: [2, 2], cs: [2, 2], gv: [0, 0, 0, 0] };
    if (F.edgeId(2, 0, 1) !== 0 || F.edgeId(2, 1, 2) !== 3 || F.edgeId(2, 3, 3) !== 1 || F.edgeId(2, 0, 3) !== -1 || F.toEdges(2, [0, 1, 3, 2]).join() !== "1,1,0,1") bad.push("edge");
    if (!F.valid(P, [1, 1, 0, 1]) || F.valid(P, [0, 0, 1, 0]) || F.valid(P, [1, 1, 1, 1])) bad.push("valid");
    const r = F.solve(P); if (r.cnt !== 1 || r.first.join() !== "0,1,3,2") bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], F.toEdges(7, m[1].path))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("cableDuct", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cableDuct.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#cableduct button[data-mate="${a.id}"]`);
  await click('#cableduct button[data-go="start"]');
  await click('#cableduct button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.cableDuct.cur().miss, say: document.querySelector("#cableduct .say")?.textContent }));
  if (r0.miss || !/하나도 안 깔았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const ed = e => page.evaluate(e => { const g = document.querySelector(`#cableduct g[data-edge="${e}"]`); if (!g) throw Error("no edge" + e); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, e);
  const info = await page.evaluate(() => { const c = KRPG.cableDuct.cur(), P = c.ps[0], F = KRPG.cableDuct, on = new Set(F.toEdges(P.n, P.path).map((v, e) => v ? e : -1)), lk = c.E.map((v, e) => v ? e : -1).filter(e => e >= 0); return { off: c.E.findIndex((v, e) => !v && !on.has(e)), on: [...on].find(e => e >= 0 && !c.E[e]), lk: lk[0] ?? -1 }; });
  const seq = [];
  await ed(info.off); seq.push(await page.evaluate(e => KRPG.cableDuct.cur().E[e], info.off));
  await ed(info.off); seq.push(await page.evaluate(e => KRPG.cableDuct.cur().E[e], info.off));
  await sq(0); seq.push(await page.evaluate(() => KRPG.cableDuct.cur().x.join()));
  await sq(0); seq.push(await page.evaluate(() => KRPG.cableDuct.cur().x.join()));
  if (seq.join("|") !== "1|0|0|") throw Error("tap " + seq.join("|"));
  if (info.lk >= 0 && await page.evaluate(e => KRPG.cableDuct.tapEdge(e), info.lk) !== null) throw Error("locked");
  await ed(info.on);
  await click('#cableduct button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.cableDuct.cur().miss, say: document.querySelector("#cableduct .say")?.textContent }));
  if (r0.miss !== 1 || !/신호가 안 들어온다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#cableduct button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.cableDuct.cur(); return { n: c.E.filter(Boolean).length, hb: !!document.querySelector('#cableduct button[data-go="hint"]'), say: document.querySelector("#cableduct .say")?.textContent, hinted: c.hinted }; });
  if (h.n < 5 || h.hb || h.hinted !== 0 || !/다섯 칸은 내가 깔았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/cableduct.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const e = await page.evaluate(() => { const c = KRPG.cableDuct.cur(), P = c.ps[c.i], want = KRPG.cableDuct.toEdges(P.n, P.path); return c.E.findIndex((v, e) => v !== want[e]); });
      if (e < 0) break;
      await ed(e);
    }
    if (k === 1) await page.screenshot({ path: `${out}/cableduct2.png` });
    await click('#cableduct button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.cableDuct.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#cableduct .say")?.textContent, st: KRPG.cableDuct.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
