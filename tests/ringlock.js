// 다솜관 고리 자물쇠(구연환): legal, dist, next, make, 움직일 수 없는 고리 무시, 무르기, 손 너무 씀, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.ringlock.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&ringlockany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.ringLock && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const R = KRPG.ringLock, bad = [];
    if (R.dist([1, 1, 1, 1, 1]) !== 21 || R.dist([0, 0, 1]) !== 7 || R.dist([1]) !== 1) bad.push("dist");
    if (!R.legal([0, 1, 0], 2) || R.legal([1, 1, 0], 2) || R.legal([0, 0, 0], 2)) bad.push("legal");
    if (R.next([1, 1]) !== 1) bad.push("next");
    const m = R.make("x1"); if (!m || m[0].r.length !== 5 || m[1].r.length !== 6 || m[1].lim !== m[1].opt + 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rl = []; KRPG.on("ringLock", e => __rl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.ringLock.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#ringlock button[data-mate="${a.id}"]`);
  await click('#ringlock button[data-go="start"]');
  const r0 = await page.evaluate(() => KRPG.ringLock.cur().b.r.slice());
  const stuck = r0.findIndex((_, k) => !KRPG_legal(r0, k));
  function KRPG_legal(r, k) { if (k === 0) return true; if (!r[k - 1]) return false; for (let j = 0; j < k - 1; j++) if (r[j]) return false; return true; }
  if (stuck >= 0) { await click(`#ringlock button[data-ring="${stuck}"]`); const r1 = await page.evaluate(() => KRPG.ringLock.cur().b.r.join("")); if (r1 !== r0.join("")) throw Error("illegal"); }
  await click('#ringlock button[data-ring="0"]');
  await click('#ringlock button[data-go="undo"]');
  let b = await page.evaluate(() => KRPG.ringLock.cur().b);
  if (b.log.length || b.r.join("") !== r0.join("")) throw Error("undo " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/ringlock.png` });
  for (let k = 0; k < 40; k++) { const miss = await page.evaluate(() => KRPG.ringLock.cur().miss); if (miss) break; await click('#ringlock button[data-ring="0"]'); }
  const t1 = await page.evaluate(() => ({ miss: KRPG.ringLock.cur().miss, n: KRPG.ringLock.cur().b.log.length, say: document.querySelector("#ringlock .say")?.textContent }));
  if (t1.miss !== 1 || t1.n || !/손이 꼬였어요/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#ringlock button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.ringLock.cur(); return { hb: !!document.querySelector('#ringlock button[data-go="hint"]'), say: document.querySelector("#ringlock .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/거꾸로 풀어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 40; k++) {
      const j = await page.evaluate(gi => { const c = KRPG.ringLock.cur(); if (!c || c.i !== gi) return -1; return KRPG.ringLock.next(c.b.r); }, g);
      if (j < 0) break; if (g === 1 && k === 6) await page.screenshot({ path: `${out}/ringlock2.png` });
      await click(`#ringlock button[data-ring="${j}"]`);
    }
  }
  const r = await page.evaluate(id => ({ ev: __rl.slice(), cur: KRPG.ringLock.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#ringlock .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
