// 지킴이(나무 꼭짓점 덮개): best DP, verdict(빈 골목, 많음), greedy 손해, 갈림길 눌러 세우기, 틀린 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.guardpost.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&guardpostany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.guardPost && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tap = k => page.evaluate(k => { const g = document.querySelector(`#guardpost g[data-node="${k}"]`); if (!g) throw Error("no node " + k); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, k);
  const v = await page.evaluate(() => {
    const T = KRPG.guardPost, bad = [];
    // 3x1 줄: 0-1-2 -> 가운데 하나
    const P = { w: 3, h: 1, E: [[0, 1], [1, 2]] };
    const b = T.best(P); if (b.k !== 1 || b.pick.join() !== "0,1,0") bad.push("best " + JSON.stringify(b));
    if (T.verdict(P, [1, 0, 0]).open !== 1) bad.push("open");
    if (T.verdict(P, [1, 0, 1]).more !== 2) bad.push("more");
    if (!T.verdict(P, [0, 1, 0]).ok) bad.push("ok");
    if (T.best(P, [1, 0, 1]).k !== 1) bad.push("pref");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.greedy(p) <= p.best || p.E.length !== p.w * p.h - 1) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gp = []; KRPG.on("guardPost", e => __gp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.guardPost.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#guardpost button[data-mate="${a.id}"]`);
  await click('#guardpost button[data-go="start"]');
  await tap(0);
  const g1 = await page.evaluate(() => KRPG.guardPost.cur().g[0]);
  await click('#guardpost button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.guardPost.cur().miss, say: document.querySelector("#guardpost .say")?.textContent }));
  if (g1 !== 1 || c1.miss !== 1 || !/빨간 점선/.test(c1.say || "")) throw Error("tap " + JSON.stringify([g1, c1]));
  await click('#guardpost button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#guardpost button[data-go="hint"]'), say: document.querySelector("#guardpost .say")?.textContent, hinted: KRPG.guardPost.cur().hinted }));
  if (h.hb || h.hinted !== 0 || !/한 칸 안쪽/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/guardpost.png` });
  await click('#guardpost button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.guardPost.cur(); return { pick: KRPG.guardPost.best(c.ps[c.i]).pick, g: c.g.slice() }; });
    for (let v = 0; v < st.pick.length; v++) if (st.pick[v] !== st.g[v]) await tap(v);
    if (g === 1) await page.screenshot({ path: `${out}/guardpost2.png` });
    await click('#guardpost button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __gp.slice(), cur: KRPG.guardPost.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#guardpost .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
