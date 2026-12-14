// 관평천 정화 구간 나누기(linear partition): loads, best, greedy 손해, 칸막이 놓기와 개수 제한, 덜 놓음 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.trailsplit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&trailsplitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.trailSplit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.trailSplit, bad = [];
    const P = { w: [1, 2, 3, 4, 5], k: 2 };
    if (T.loads(P, [2]).join() !== "6,9" || T.best(P).k !== 9) bad.push("best");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.best || T.greedy(p) - p.best < 2 || Math.max(...T.loads(p, p.sol)) !== p.best) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tr = []; KRPG.on("trailSplit", e => __tr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.trailSplit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#trailsplit button[data-mate="${a.id}"]`);
  await click('#trailsplit button[data-go="start"]');
  await click('#trailsplit button[data-gap="0"]');
  await click('#trailsplit button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ cut: KRPG.trailSplit.cur().cut.join(), miss: KRPG.trailSplit.cur().miss, say: document.querySelector("#trailsplit .say")?.textContent }));
  if (c1.cut !== "0" || c1.miss !== 1 || !/1개 더 놓아야/.test(c1.say || "")) throw Error("need " + JSON.stringify(c1));
  await click('#trailsplit button[data-gap="1"]'); await click('#trailsplit button[data-gap="2"]');
  const full = await page.evaluate(() => ({ n: KRPG.trailSplit.cur().cut.length, say: document.querySelector("#trailsplit .say")?.textContent }));
  if (full.n !== 2 || !/2개뿐/.test(full.say || "")) throw Error("full " + JSON.stringify(full));
  await click('#trailsplit button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.trailSplit.cur(); return { hb: !!document.querySelector('#trailsplit button[data-go="hint"]'), say: document.querySelector("#trailsplit .say")?.textContent, hinted: c.hinted, n: c.cut.length }; });
  if (h.hb || h.hinted !== 0 || h.n !== 2 || !/거꾸로 맞춰/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/trailsplit.png` });
  await click('#trailsplit button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.trailSplit.cur(); return c.ps[c.i].sol; });
    for (const j of sol) await click(`#trailsplit button[data-gap="${j}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/trailsplit2.png` });
    await click('#trailsplit button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __tr.slice(), cur: KRPG.trailSplit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#trailsplit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
