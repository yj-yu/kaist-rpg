// 칩 금선 본딩(가장 긴 증가 부분 수열): cross, best, greedy 손해, 패드 눌러 잇고 떼기, 엇갈림 점검, 덜 이음 점검, 친구 한 번, 별, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wirebond.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&wirebondany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.wireBond && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const pad = a => click(`#wirebond button[data-pad="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.wireBond, bad = [];
    // p = [1,2,3,0]: 짧은 것부터면 0 하나 못 잇고... 최선 3(A,B,C)
    const P = { p: [1, 2, 3, 0] };
    if (T.cross(P, 0b1001).n !== 1 || T.cross(P, 0b0111).n !== 0 || T.best(P).k !== 3) bad.push("small");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) >= p.opt || T.cross(p, p.sol).n) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wb = []; KRPG.on("wireBond", e => __wb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wireBond.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#wirebond button[data-mate="${a.id}"]`);
  await click('#wirebond button[data-go="start"]');
  const n = await page.evaluate(() => KRPG.wireBond.cur().ps[0].p.length);
  for (let i = 0; i < n; i++) await pad(i);
  await click('#wirebond button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.wireBond.cur().miss, say: document.querySelector("#wirebond .say")?.textContent, red: document.querySelectorAll('#wirebond path[stroke="#ef4444"]').length }));
  if (c1.miss !== 1 || !/엇갈린 금선/.test(c1.say || "") || !c1.red) throw Error("cross " + JSON.stringify(c1));
  await click('#wirebond button[data-go="reset"]');
  await pad(0);
  await click('#wirebond button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ miss: KRPG.wireBond.cur().miss, say: document.querySelector("#wirebond .say")?.textContent }));
  if (c2.miss !== 2 || !/이을 수 있어요/.test(c2.say || "")) throw Error("few " + JSON.stringify(c2));
  await click('#wirebond button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.wireBond.cur(); return { hb: !!document.querySelector('#wirebond button[data-go="hint"]'), say: document.querySelector("#wirebond .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/가장 긴 줄/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/wirebond.png` });
  for (let g = 0; g < 2; g++) {
    await click('#wirebond button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.wireBond.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 11; i++) if (sol >> i & 1) await pad(i);
    if (g === 1) await page.screenshot({ path: `${out}/wirebond2.png` });
    await click('#wirebond button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __wb.slice(), cur: KRPG.wireBond.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#wirebond .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 1 || e.pay !== 15000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
