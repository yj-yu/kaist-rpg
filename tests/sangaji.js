// 산가지 놀이: nimSum, winMove, make(먼저 두는 쪽이 이기는 판, 큰 무더기 통째로는 지는 수), 이기는 수로 두 판 이김, 한 판은 큰 무더기 통째로 → 짐, 친구 귓속말, 떡, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sangaji.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sangajiany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sangaji && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.sangaji, bad = [];
    if (G.nimSum([3, 5, 6]) !== 0 || G.winMove([3, 5, 6]) !== null) bad.push("zero");
    const w = G.winMove([3, 4, 5]); if (!w || G.nimSum([3, 4, 5].map((x, i) => i === w[0] ? x - w[1] : x)) !== 0) bad.push("win");
    for (let s = 0; s < 5; s++) { const g = G.make("t" + s); if (!g || g.some(p => !G.nimSum(p) || !G.nimSum([p[0], p[1], 0]))) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sg = []; KRPG.on("sangaji", e => __sg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sangaji.open();
    return { id, p0: KRPG.bonds.score(id), cake: KRPG.bag?.state?.inv?.sangajicake || 0 };
  });
  await click(`#sangaji button[data-mate="${a.id}"]`);
  await click('#sangaji button[data-go="start"]');
  // 판 1: 큰 무더기 통째로 → 할아버지가 이김
  const big = await page.evaluate(() => KRPG.sangaji.cur().p[2]);
  await click(`#sangaji button[data-take="2:${big}"]`);
  for (let k = 0; k < 40; k++) { const g = await page.evaluate(() => KRPG.sangaji.cur().g); if (g > 0) break; const p = await page.evaluate(() => KRPG.sangaji.cur().p); const i = p.findIndex(x => x > 0); await click(`#sangaji button[data-take="${i}:1"]`); }
  const s1 = await page.evaluate(() => ({ g: KRPG.sangaji.cur().g, won: KRPG.sangaji.cur().won }));
  if (s1.g !== 1 || s1.won !== 0) throw Error("lose " + JSON.stringify(s1));
  // 판 2: 친구 귓속말 한 번 + 이기는 수
  await click('#sangaji button[data-go="hint"]');
  const say = await page.evaluate(() => document.querySelector("#sangaji .say")?.textContent || "");
  if (!/가져가/.test(say)) throw Error("hint " + say);
  await page.screenshot({ path: `${out}/sangaji.png` });
  for (let k = 0; k < 80; k++) {
    const c = await page.evaluate(() => { const c = KRPG.sangaji.cur(); return c ? { g: c.g, w: KRPG.sangaji.winMove(c.p), p: c.p } : null; });
    if (!c) break;
    const m = c.w || [c.p.findIndex(x => x > 0), 1];
    await click(`#sangaji button[data-take="${m[0]}:${m[1]}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __sg.slice(), cur: KRPG.sangaji.cur(), p: KRPG.bonds.score(id), cake: KRPG.bag?.state?.inv?.sangajicake || 0, say: document.querySelector("#sangaji .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.cake !== a.cake + 1) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
