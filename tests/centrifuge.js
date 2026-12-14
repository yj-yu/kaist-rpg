// 지오센트리퓨지 실험 보조: gOf 공식, make(맞는 rpm 있음), rpm 고르기, 균형추(친구 목표 무게), 시간(N^2), 실험 1은 rpm 틀림, 실험 2는 다 맞힘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.centrifuge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&centrifugeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.centrifuge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.centrifuge, bad = [];
    if (Math.abs(C.gOf(100) - 55.9) > 0.2) bad.push("g");
    for (let s = 0; s < 20; s++) { const ex = C.make("t" + s); if (!ex) { bad.push("null"); continue; } ex.forEach(e => { if (!C.RPMS.some(r => C.gOf(r) >= e.need && C.gOf(r) <= e.need * 1.2)) bad.push("rpm" + s); }); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cf = []; KRPG.on("centrifuge", e => __cf.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.centrifuge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#centrifuge button[data-mate="${a.id}"]`);
  await click('#centrifuge button[data-go="start"]');
  for (let k = 0; k < 2; k++) {
    const rpm = await page.evaluate(k => { const C = KRPG.centrifuge, e = C.cur().ex[C.cur().i]; const ok = C.RPMS.filter(r => C.gOf(r) >= e.need && C.gOf(r) <= e.need * 1.2); return k === 0 ? C.RPMS.find(r => !ok.includes(r)) : ok[0]; }, k);
    await click(`#centrifuge button[data-rpm="${rpm}"]`);
    const plan = await page.evaluate(() => { const C = KRPG.centrifuge, e = C.cur().ex[C.cur().i]; let t = Math.round(e.M * 5 / 4.5 / 10) * 10; const p = {}; for (const w of [200, 100, 50, 10]) { p[w] = Math.min(9, Math.floor(t / w)); t -= p[w] * w; } return { p, hint: /kg/.test(document.querySelector("#centrifuge .letter:last-of-type")?.textContent || "") }; });
    for (const w of [200, 100, 50, 10]) for (let i = 0; i < plan.p[w]; i++) await click(`#centrifuge button[data-plate="${w}:1"]`);
    if (k === 0) await page.screenshot({ path: `${out}/centrifuge.png` });
    await click('#centrifuge button[data-go="lock"]');
    await click('#centrifuge button[data-time="0"]');
  }
  const r = await page.evaluate(id => ({ ev: __cf.slice(), cur: KRPG.centrifuge.cur(), p: KRPG.bonds.score(id), last: KRPG.centrifuge.state.last, say: document.querySelector("#centrifuge .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 5 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
