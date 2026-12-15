// 중앙시장 나눔 장터(최대 닫힌 집합): value, best, greedy 손해, 부스 열고 닫기, 장비 저절로, 덜 남는 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fairbooths.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fairboothsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fairBooths && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const booth = a => click(`#fairbooths button[data-booth="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.fairBooths, bad = [];
    // 장비 0(값 10)을 부스 둘(6, 6)이 같이 쓰면 2 남음, 하나만이면 손해. 부스 2(5)는 장비 1(값 3)
    const P = { bs: [{ p: 6, need: 1, nm: 0 }, { p: 6, need: 1, nm: 1 }, { p: 5, need: 2, nm: 2 }], eq: [{ c: 10, g: 0 }, { c: 3, g: 1 }] };
    if (T.value(P, 1).v !== -4 || T.value(P, 3).v !== 2 || T.value(P, 7).v !== 4 || T.best(P).v !== 4 || T.greedy(P) !== 2) bad.push("small " + T.greedy(P));
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).v !== p.opt || T.greedy(p) >= p.opt || T.value(p, p.sol).v !== p.opt) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fb = []; KRPG.on("fairBooths", e => __fb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fairBooths.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#fairbooths button[data-mate="${a.id}"]`);
  await click('#fairbooths button[data-go="start"]');
  await booth(0);
  const g = await page.evaluate(() => { const c = KRPG.fairBooths.cur(), P = c.ps[0]; return { lit: document.querySelectorAll("#fairbooths span[data-gear]").length, on: [...document.querySelectorAll("#fairbooths span[data-gear]")].filter(s => s.style.background.includes("251")).length, need: P.bs[0].need, sel: c.sel }; });
  const nb = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
  if (g.sel !== 1 || g.on !== nb(g.need)) throw Error("gear " + JSON.stringify(g));
  await click('#fairbooths button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.fairBooths.cur().miss, say: document.querySelector("#fairbooths .say")?.textContent }));
  if (c1.miss !== 1 || !/남길 수 있어요/.test(c1.say || "")) throw Error("miss " + JSON.stringify(c1));
  await click('#fairbooths button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.fairBooths.cur(); return { hb: !!document.querySelector('#fairbooths button[data-go="hint"]'), say: document.querySelector("#fairbooths .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/같이 쓰면 남아/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/fairbooths.png` });
  for (let k = 0; k < 2; k++) {
    await click('#fairbooths button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.fairBooths.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 9; i++) if (sol >> i & 1) await booth(i);
    if (k === 1) await page.screenshot({ path: `${out}/fairbooths2.png` });
    await click('#fairbooths button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __fb.slice(), cur: KRPG.fairBooths.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#fairbooths .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
