// 기숙사 택배 보관함(k-센터): dist, radius, best, greedy 손해, 놓기와 k개 제한, 덜 놓음 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lockerspot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lockerspotany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lockerSpot && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.lockerSpot, bad = [];
    // 3x3, 가운데 벽: 고리 모양 8칸. 보관함 둘은 마주 보는 모서리에 놓으면 반지름 2
    const P = { n: 3, wall: [0, 0, 0, 0, 1, 0, 0, 0, 0], k: 2 };
    if (T.dist(P)[0][8] !== 4 || T.radius(P, [0]) !== 4 || T.best(P).k !== 2 || T.radius(P, [0, 8]) !== 2) bad.push("ring");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.best || T.greedy(p) <= p.best || T.radius(p, p.sol) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lk = []; KRPG.on("lockerSpot", e => __lk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lockerSpot.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lockerspot button[data-mate="${a.id}"]`);
  await click('#lockerspot button[data-go="start"]');
  const fl = await page.evaluate(() => { const P = KRPG.lockerSpot.cur().ps[0]; return [...P.wall.keys()].filter(i => !P.wall[i]); });
  await click(`#lockerspot button[data-cell="${fl[0]}"]`);
  await click('#lockerspot button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ set: KRPG.lockerSpot.cur().set.length, miss: KRPG.lockerSpot.cur().miss, say: document.querySelector("#lockerspot .say")?.textContent }));
  if (c1.set !== 1 || c1.miss !== 1 || !/1개 더 놓아야/.test(c1.say || "")) throw Error("left " + JSON.stringify(c1));
  await click(`#lockerspot button[data-cell="${fl[1]}"]`); await click(`#lockerspot button[data-cell="${fl[2]}"]`);
  const full = await page.evaluate(() => ({ set: KRPG.lockerSpot.cur().set.length, say: document.querySelector("#lockerspot .say")?.textContent }));
  if (full.set !== 2 || !/2개뿐/.test(full.say || "")) throw Error("full " + JSON.stringify(full));
  await click('#lockerspot button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lockerSpot.cur(); return { hb: !!document.querySelector('#lockerspot button[data-go="hint"]'), say: document.querySelector("#lockerspot .say")?.textContent, hinted: c.hinted, n: c.set.length }; });
  if (h.hb || h.hinted !== 0 || h.n !== 2 || !/끝방들을 둘로/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lockerspot.png` });
  await click('#lockerspot button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.lockerSpot.cur(); return c.ps[c.i].sol; });
    for (const x of sol) await click(`#lockerspot button[data-cell="${x}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/lockerspot2.png` });
    await click('#lockerspot button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __lk.slice(), cur: KRPG.lockerSpot.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lockerspot .say")?.textContent, st: KRPG.lockerSpot.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
