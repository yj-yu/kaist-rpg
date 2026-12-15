// 졸업 전시 조명 레일(줄 덮개): dark, best, greedy 손해, 레일 켜기, 어두운 작품 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.raillight.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&raillightany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.railLight && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.railLight, bad = [];
    // 2x3, 작품 (0,0) (0,2) (1,1): 가로 0 + 세로 1 = 2
    const P = { r: 2, c: 3, art: [0, 2, 4] };
    if (T.dark(P, 0) !== 3 || T.dark(P, 0b1) !== 1 || T.best(P).k !== 2 || T.dark(P, 0b1 | 1 << 3) !== 0) bad.push("small");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || T.dark(p, p.sol)) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rl = []; KRPG.on("railLight", e => __rl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.railLight.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#raillight button[data-mate="${a.id}"]`);
  await click('#raillight button[data-go="start"]');
  await click('#raillight button[data-rail="0"]');
  await click('#raillight button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ sel: KRPG.railLight.cur().sel, miss: KRPG.railLight.cur().miss, say: document.querySelector("#raillight .say")?.textContent }));
  if (c1.sel !== 1 || c1.miss !== 1 || !/어두운 작품이/.test(c1.say || "")) throw Error("dark " + JSON.stringify(c1));
  await click('#raillight button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.railLight.cur(); return { hb: !!document.querySelector('#raillight button[data-go="hint"]'), say: document.querySelector("#raillight .say")?.textContent, hinted: c.hinted, sel: c.sel }; });
  if (h.hb || h.hinted !== 0 || h.sel === 1 || !/외톨이/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/raillight.png` });
  await click('#raillight button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.railLight.cur(); return c.ps[c.i].sol; });
    for (let k = 0; k < 13; k++) if (sol >> k & 1) await click(`#raillight button[data-rail="${k}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/raillight2.png` });
    await click('#raillight button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __rl.slice(), cur: KRPG.railLight.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#raillight .say")?.textContent, st: KRPG.railLight.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
