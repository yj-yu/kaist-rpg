// 습지 데크(하시): cands와 엇갈림, verdict(엇갈림, 숫자, 끊김), count 답 하나, 점선 눌러 0/1/2, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stepbridge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stepbridgeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stepBridge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = k => page.evaluate(k => { const g = document.querySelector(`#stepbridge g[data-edge="${k}"]`); if (!g) throw Error("no edge " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const T = KRPG.stepBridge, bad = [];
    // 십자: (1,0)-(1,2) 세로, (0,1)-(2,1) 가로는 엇갈림
    const P = { n: 3, isl: [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }], num: [1, 1, 1, 1] };
    const { E, cross } = T.cands(P.isl, 3);
    if (E.length !== 2 || cross[0].length !== 1) bad.push("cands " + JSON.stringify(E));
    if (T.verdict(P, [1, 1]).cross == null) bad.push("cross");
    const m = T.make("x1"); if (!m || m.some(p => T.count(p).sols !== 1 || !T.verdict(p, p.sol).ok)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sb = []; KRPG.on("stepBridge", e => __sb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stepBridge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stepbridge button[data-mate="${a.id}"]`);
  await click('#stepbridge button[data-go="start"]');
  await tap(0); await tap(0);
  const w2 = await page.evaluate(() => KRPG.stepBridge.cur().w[0]);
  await tap(0);
  const w0 = await page.evaluate(() => KRPG.stepBridge.cur().w[0]);
  await click('#stepbridge button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.stepBridge.cur().miss, say: document.querySelector("#stepbridge .say")?.textContent }));
  if (w2 !== 2 || w0 !== 0 || c1.miss !== 1 || !c1.say) throw Error("cycle " + JSON.stringify([w2, w0, c1]));
  await click('#stepbridge button[data-go="hint"]');
  const h = await page.evaluate(() => ({ ok: KRPG.stepBridge.cur().w.some((x, i) => x > 0 && x === KRPG.stepBridge.cur().ps[0].sol[i]), hb: !!document.querySelector('#stepbridge button[data-go="hint"]'), say: document.querySelector("#stepbridge .say")?.textContent }));
  if (!h.ok || h.hb || !/이웃이 하나뿐/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/stepbridge.png` });
  await click('#stepbridge button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.stepBridge.cur(); return c.ps[c.i].sol; });
    for (let k = 0; k < sol.length; k++) for (let t = 0; t < sol[k]; t++) await tap(k);
    await click('#stepbridge button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sb.slice(), cur: KRPG.stepBridge.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stepbridge .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
