// 카르노 맵 최소 덮개: primes, term, best, greedy 손해, verdict, 항 고르기, 덜 덮음 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kmapcover.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&kmapcoverany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kmapCover && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.kmapCover, bad = [];
    const P = { on: 0b1011, dc: 0 }; // 민텀 0, 1, 3
    if (T.primes(P).map(T.term).join() !== "A'B'D,A'B'C'" || T.best(P).k !== 2) bad.push("primes");
    if (!T.verdict(P, 3).ok || T.verdict(P, 1).left !== 1) bad.push("verdict");
    // 1과 X를 같이 묶으면 항이 커짐
    if (T.primes({ on: 0b0011, dc: 0b1100 }).map(T.term).join() !== "A'B'") bad.push("dc");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__km = []; KRPG.on("kmapCover", e => __km.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.kmapCover.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#kmapcover button[data-mate="${a.id}"]`);
  await click('#kmapcover button[data-go="start"]');
  await click('#kmapcover button[data-imp="0"]');
  await click('#kmapcover button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ sel: KRPG.kmapCover.cur().sel, miss: KRPG.kmapCover.cur().miss, say: document.querySelector("#kmapcover .say")?.textContent }));
  if (c1.sel !== 1 || c1.miss !== 1 || !/안 덮인 1이/.test(c1.say || "")) throw Error("left " + JSON.stringify(c1));
  await click('#kmapcover button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.kmapCover.cur(); return { hb: !!document.querySelector('#kmapcover button[data-go="hint"]'), say: document.querySelector("#kmapcover .say")?.textContent, hinted: c.hinted, sel: c.sel }; });
  if (h.hb || h.hinted !== 0 || h.sel === 1 || !/하나밖에 못 덮는 1부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/kmapcover.png` });
  await click('#kmapcover button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.kmapCover.cur(); return c.ps[c.i].sol; });
    for (let k = 0; k < 16; k++) if (sol >> k & 1) await click(`#kmapcover button[data-imp="${k}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/kmapcover2.png` });
    await click('#kmapcover button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __km.slice(), cur: KRPG.kmapCover.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#kmapcover .say")?.textContent, st: KRPG.kmapCover.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
