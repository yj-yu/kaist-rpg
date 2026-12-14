// 옥상 태양광 배선: power 규칙(구간, 추위, 전류 잘림), make(추위 빼면 틀리는 판, 정답 하나), 옥상 1은 추위 무시 답(0), 옥상 2는 최적, 친구 계산, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pvarray.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pvarrayany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pvArray && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.pvArray, bad = [];
    const r = { vmp: 30, imp: 10, voc: 36, lo: 200, hi: 400, vmax: 420, imax: 25, n: 24 };
    if (P.power(r, 6, 2) !== 0) bad.push("lo");
    if (P.power(r, 11, 2) !== 0) bad.push("cold"); // 11 x 36 x 1.105 = 437.6 > 420
    if (P.power(r, 10, 2) !== 6000) bad.push("ok");
    if (P.power(r, 8, 3) !== 6000) bad.push("clip"); // 240V x 25A
    if (P.power(r, 10, 3) !== 0) bad.push("n");
    for (let s = 0; s < 30; s++) { const ex = P.make("t" + s); if (!ex) { bad.push("null" + s); continue; } ex.forEach(x => { const b = P.best(x), nv = P.naive(x); if (!b.w || nv.w <= b.w || P.power(x, nv.s, nv.p)) bad.push("mk" + s); }); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pv = []; KRPG.on("pvArray", e => __pv.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pvArray.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#pvarray button[data-mate="${a.id}"]`);
  await click('#pvarray button[data-go="start"]');
  for (let k = 0; k < 2; k++) {
    const t = await page.evaluate(k => { const P = KRPG.pvArray, r = P.cur().rs[P.cur().i]; return k === 0 ? P.naive(r) : P.best(r); }, k);
    for (let i = 1; i < t.s; i++) await click('#pvarray button[data-s="1"]');
    for (let i = 1; i < t.p; i++) await click('#pvarray button[data-p="1"]');
    const st = await page.evaluate(() => ({ s: KRPG.pvArray.cur().s, p: KRPG.pvArray.cur().p, hint: /1\.105/.test(document.querySelector("#pvarray").textContent) }));
    if (st.s !== t.s || st.p !== t.p || !st.hint) throw Error("set " + JSON.stringify([st, t]));
    if (k === 0) await page.screenshot({ path: `${out}/pvarray.png` });
    await click('#pvarray button[data-go="wire"]');
    if (k === 0) { const say = await page.evaluate(() => document.querySelector("#pvarray .say")?.textContent || ""); if (!/인버터|inverter/i.test(say)) throw Error("burn " + say); }
  }
  const r = await page.evaluate(id => ({ ev: __pv.slice(), cur: KRPG.pvArray.cur(), p: KRPG.bonds.score(id), last: KRPG.pvArray.state.last, say: document.querySelector("#pvarray .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
