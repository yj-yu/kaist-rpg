// 동물센터 사료 수레(열쇠와 문 최단 경로): opt, path, greedy, make, 밀기, 막힘, 무르기, 걸음 넘김, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.feedcart.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&feedcartany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.feedCart && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.feedCart, bad = [];
    // 0 # 2 / 3 # 5 / 6 D 8: 카드(2)는 문(7) 너머라 못 감. 카드를 3에 두면 0->3->6->7->8 네 걸음
    const P = { n: 3, wall: [1, 4], door: { 7: 0 }, key: { 2: 0 }, start: 0, goal: 8 };
    if (isFinite(F.opt(P).d) || F.path(P, 0, 0, 8) || F.path(P, 0, 1, 8).length !== 4) bad.push("path");
    const Q = { ...P, key: { 3: 0 } }; if (F.opt(Q).d !== 4 || F.greedy(Q) !== 4) bad.push("opt");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.greedy(m[0]) <= m[0].lim || F.greedy(m[1]) <= m[1].lim) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fc = []; KRPG.on("feedCart", e => __fc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.feedCart.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#feedcart button[data-mate="${a.id}"]`);
  await click('#feedcart button[data-go="start"]');
  // 갈 수 있는 이웃 칸 하나로
  const n1 = await page.evaluate(() => { const c = KRPG.feedCart.cur(), P = c.ps[0]; for (let i = 0; i < P.n * P.n; i++) if (i !== P.goal && i !== c.b.p) { const r = KRPG.feedCart.path(P, c.b.p, c.b.m, i); if (r && r.length === 1) return i; } });
  await click(`#feedcart button[data-sq="${n1}"]`);
  let b = await page.evaluate(() => KRPG.feedCart.cur().b);
  if (b.steps !== 1 || b.p !== n1) throw Error("go " + JSON.stringify(b));
  // 문 칸은 카드 없으면 막힘
  const dr = await page.evaluate(() => { const c = KRPG.feedCart.cur(), P = c.ps[0]; for (const k in P.door) if (!(c.b.m >> P.door[k] & 1)) return +k; return -1; });
  if (dr >= 0) { await click(`#feedcart button[data-sq="${dr}"]`); const s = await page.evaluate(() => document.querySelector("#feedcart .say")?.textContent); if (!/못 가요/.test(s || "")) throw Error("blocked " + s); }
  await page.screenshot({ path: `${out}/feedcart.png` });
  await click('#feedcart button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.feedCart.cur().b);
  if (b.steps || b.p !== b.trail[0]) throw Error("undo " + JSON.stringify(b));
  // 왔다 갔다 해서 걸음 넘기기
  for (let k = 0; k < 80; k++) {
    const t = await page.evaluate(n1 => { const c = KRPG.feedCart.cur(); if (c.miss) return -1; return c.b.p === n1 ? c.b.trail[0] : n1; }, n1);
    if (t < 0) break; await click(`#feedcart button[data-sq="${t}"]`);
  }
  const t1 = await page.evaluate(() => ({ miss: KRPG.feedCart.cur().miss, n: KRPG.feedCart.cur().b.steps, say: document.querySelector("#feedcart .say")?.textContent }));
  if (t1.miss !== 1 || t1.n || !/식기 전에/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#feedcart button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.feedCart.cur(); return { hb: !!document.querySelector('#feedcart button[data-go="hint"]'), say: document.querySelector("#feedcart .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/거꾸로 따져/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  // 가장 짧은 길로: 한 걸음씩 opt.first 따라가기
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 60; k++) {
      const s = await page.evaluate(gi => { const c = KRPG.feedCart.cur(); if (!c || c.i !== gi) return -1; return KRPG.feedCart.opt(c.ps[c.i], c.b.p, c.b.m).first; }, g);
      if (s < 0) break; if (g === 1 && k === 6) await page.screenshot({ path: `${out}/feedcart2.png` });
      await click(`#feedcart button[data-sq="${s}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __fc.slice(), cur: KRPG.feedCart.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#feedcart .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
