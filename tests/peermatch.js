// 멘토링 짝짓기: blocking, gs(안정), 욕심 둘 다 불안정인 판, 멘토 고르고 아이 누르기, 빈 짝 확인, 틀린 확인, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.peermatch.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&peermatchany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.peerMatch && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.peerMatch, bad = [];
    // 둘 다 서로를 첫손에 꼽는데 엇갈려 묶으면 블로킹
    const P = { n: 2, mp: [[0, 1], [1, 0]], ep: [[0, 1], [1, 0]] };
    if (!T.blocking(P, [1, 0]) || T.blocking(P, [0, 1]) || T.gs(P).join() !== "0,1") bad.push("tiny");
    const m = T.make("x1"); if (!m || m.some(p => T.blocking(p, T.gs(p)) || !T.blocking(p, T.greedyE(p)) || !T.blocking(p, T.greedyM(p)))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pm = []; KRPG.on("peerMatch", e => __pm.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.peerMatch.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#peermatch button[data-mate="${a.id}"]`);
  await click('#peermatch button[data-go="start"]');
  await click('#peermatch button[data-m="0"]');
  await click('#peermatch button[data-e="2"]');
  await click('#peermatch button[data-m="1"]');
  await click('#peermatch button[data-e="2"]');
  const p1 = await page.evaluate(() => KRPG.peerMatch.cur().pair.slice());
  await click('#peermatch button[data-go="check"]');
  const o = await page.evaluate(() => ({ miss: KRPG.peerMatch.cur().miss, say: document.querySelector("#peermatch .say")?.textContent }));
  if (p1.join() !== "-1,2,-1,-1" || o.miss !== 0 || !/짝 없는/.test(o.say || "")) throw Error("link " + JSON.stringify([p1, o]));
  // 아이 차례 욕심 짝은 불안정: 확인하면 틀림 하나
  const ge = await page.evaluate(() => { const c = KRPG.peerMatch.cur(); return KRPG.peerMatch.greedyE(c.ps[0]); });
  for (let m = 0; m < ge.length; m++) { await click(`#peermatch button[data-m="${m}"]`); await click(`#peermatch button[data-e="${ge[m]}"]`); }
  await click('#peermatch button[data-go="check"]');
  const b = await page.evaluate(() => ({ miss: KRPG.peerMatch.cur().miss, i: KRPG.peerMatch.cur().i, say: document.querySelector("#peermatch .say")?.textContent }));
  if (b.miss !== 1 || b.i !== 0 || !/서로가 더 좋대요/.test(b.say || "")) throw Error("block " + JSON.stringify(b));
  await click('#peermatch button[data-go="reset"]');
  await click('#peermatch button[data-go="hint"]');
  const h = await page.evaluate(() => ({ pair: KRPG.peerMatch.cur().pair.slice(), miss: KRPG.peerMatch.cur().miss, hb: !!document.querySelector('#peermatch button[data-go="hint"]'), say: document.querySelector("#peermatch .say")?.textContent }));
  if (h.pair.filter(x => x >= 0).length !== 1 || h.miss !== 1 || h.hb || !/아이들이 먼저/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/peermatch.png` });
  for (let g = 0; g < 2; g++) {
    const gs = await page.evaluate(() => { const c = KRPG.peerMatch.cur(); return KRPG.peerMatch.gs(c.ps[c.i]); });
    for (let m = 0; m < gs.length; m++) { await click(`#peermatch button[data-m="${m}"]`); const now = await page.evaluate(m => KRPG.peerMatch.cur().pair[m], m); if (now === gs[m]) { await click(`#peermatch button[data-m="${m}"]`); continue; } await click(`#peermatch button[data-e="${gs[m]}"]`); }
    await click('#peermatch button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __pm.slice(), cur: KRPG.peerMatch.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#peermatch .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
