// A/B 실험 읽기: zval과 judge, make(사람 적은 큰 차이는 모름, 사람 많은 작은 차이는 확실), 친구 계산, 하나 틀리고 셋 맞힘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.abtest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&abtestany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.abTest && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const A = KRPG.abTest, bad = [];
    if (A.judge({ na: 30, nb: 30, ca: 6, cb: 10 }) !== "?") bad.push("small");
    if (A.judge({ na: 5000, nb: 5000, ca: 1000, cb: 1120 }) !== "B") bad.push("big");
    if (A.judge({ na: 5000, nb: 5000, ca: 1120, cb: 1000 }) !== "A") bad.push("bigA");
    for (let s = 0; s < 20; s++) { const e = A.make("t" + s); if (!e || e.length !== 4) { bad.push("mk" + s); continue; } const big = e.filter(x => x.na < 80 && A.judge(x) === "?").length, many = e.filter(x => x.na > 2500 && A.judge(x) !== "?").length; if (!big || !many) bad.push("kind" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ab2 = []; KRPG.on("abTest", e => __ab2.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.abTest.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#abtest button[data-mate="${a.id}"]`);
  await click('#abtest button[data-go="start"]');
  await click('#abtest button[data-hint="1"]');
  const h = await page.evaluate(() => ({ z: /z = -?\d/.test(document.querySelector("#abtest .letter")?.textContent || ""), btn: !!document.querySelector('#abtest button[data-hint]') }));
  if (!h.z || h.btn) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/abtest.png` });
  for (let i = 0; i < 4; i++) {
    const k = await page.evaluate(i => { const A = KRPG.abTest, c = A.cur(), j = A.judge(c.exps[c.i]); return i === 0 ? ["A", "B", "?"].find(x => x !== j) : j; }, i);
    await click(`#abtest button[data-ans="${k}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __ab2.slice(), cur: KRPG.abTest.cur(), p: KRPG.bonds.score(id), last: KRPG.abTest.state.last, say: document.querySelector("#abtest .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].right !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
