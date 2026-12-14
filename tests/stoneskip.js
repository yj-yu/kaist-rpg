// 물수제비: skips/stonesOf 순수(각도 20, 무게별 힘), 돌 고르기, 슬라이더, 세 번 던지기, 친구와 견주기, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stoneskip.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stoneskipany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stoneSkip && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.stoneSkip, bad = [], st = { f: 1, w: 2 };
    if (T.skips(st, 20, 5, 0) !== 12 || T.skips(st, 45, 5, 0) !== 0 || !(T.skips(st, 20, 10, 0) < 6) || T.skips({ f: 0.5, w: 2 }, 20, 5, 1) !== 7) bad.push("skips");
    const s = T.stonesOf("x"); if (s.length !== 5 || s.some(o => o.f < 0.3 || o.f > 1 || o.w < 1 || o.w > 5)) bad.push(s);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ss = []; KRPG.on("stoneSkip", e => __ss.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stoneSkip.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stoneskip button[data-mate="${a.id}"]`);
  await click("#stoneskip button[data-go]");
  for (let t = 0; t < 3; t++) {
    await page.evaluate(() => {
      const c = KRPG.stoneSkip.cur(); let bi = -1, bf = -1; c.stones.forEach((s, i) => { if (!c.used.includes(i) && s.f > bf) { bf = s.f; bi = i; } });
      document.querySelector(`#stoneskip button[data-stone="${bi}"]`).click();
      const st = c.stones[bi], set = (id, v) => { const i = document.getElementById(id); i.value = v; i.dispatchEvent(new Event("input")); };
      set("sk-angle", 20); set("sk-power", Math.round(2 + st.w * 1.5));
    });
    if (t === 1) await page.screenshot({ path: `${out}/stoneskip.png` });
    await click("#stoneskip button[data-throw]");
  }
  const r = await page.evaluate(id => ({ ev: __ss.slice(), last: KRPG.stoneSkip.state.last, cur: KRPG.stoneSkip.cur(), p: KRPG.bonds.score(id), again: KRPG.stoneSkip.start(null), say: document.querySelector("#stoneskip .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || !(r.ev[0].best >= 5) || r.ev[0].friend !== a.id || typeof r.ev[0].win !== "boolean" || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.last, say: r.say };
};
