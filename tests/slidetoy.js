// 장난감 수리점 밀기 퍼즐: moves, solve(가장 짧은 길), greedy, make(욕심 수가 손해), 친구 한 수(판마다 한 번), 처음부터, 2수 안이면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.slidetoy.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&slidetoyany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.slideToy && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.slideToy, bad = [];
    if (P.moves("123456780").sort().join() !== "6,8") bad.push("moves");
    if (P.solve("123456708").join() !== "8" || P.solve("123456780").length !== 0) bad.push("solve");
    if (P.solve("213456780") !== null) bad.push("unsolvable");
    if (P.greedy("123456708") !== 1) bad.push("greedy");
    const m = P.make("x1"); if (!m || m[0].best < 8 || m[1].best < 12) bad.push("make");
    else for (const o of m) { const g = P.greedy(o.b); if (g != null && g < o.best + 3) bad.push("greedywins"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("slideToy", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.slideToy.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#slidetoy button[data-mate="${a.id}"]`);
  await click('#slidetoy button[data-go="start"]');
  const b0 = await page.evaluate(() => KRPG.slideToy.cur().b);
  const t0 = await page.evaluate(() => KRPG.slideToy.moves(KRPG.slideToy.cur().b)[0]);
  await click(`#slidetoy button[data-tile="${t0}"]`);
  await click('#slidetoy button[data-go="reset"]');
  const r0 = await page.evaluate(() => ({ b: KRPG.slideToy.cur().b, n: KRPG.slideToy.cur().moves }));
  if (r0.b !== b0 || r0.n !== 0) throw Error("reset " + JSON.stringify(r0));
  await click('#slidetoy button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.slideToy.cur().moves, hb: !!document.querySelector('#slidetoy button[data-go="hint"]'), say: document.querySelector("#slidetoy .say")?.textContent }));
  if (h.n !== 1 || h.hb || !/돌아가야/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/slidetoy.png` });
  for (let k = 0; k < 2; k++) {
    const p = await page.evaluate(() => KRPG.slideToy.solve(KRPG.slideToy.cur().b));
    for (const x of p) await click(`#slidetoy button[data-tile="${x}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.slideToy.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#slidetoy .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 16000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
