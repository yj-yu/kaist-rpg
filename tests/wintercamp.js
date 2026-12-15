// 지역아동센터 겨울 교실(집합 덮개): covered, best, greedy 손해, 신청자 모시고 빼기, 빈 수업 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wintercamp.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&wintercampany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.winterCamp && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const who = a => click(`#wintercamp button[data-who="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.winterCamp, bad = [];
    // 수업 4개: 0번이 1,2,3, 1번이 0,1, 2번이 2,3을 맡으면 둘이면 됨
    const P = { cls: [0, 1, 2, 3], ppl: [{ w: 0, can: 14 }, { w: 1, can: 3 }, { w: 2, can: 12 }] };
    if (T.covered(P, 3) !== 15 || T.best(P).k !== 2 || T.greedy(P) !== 2) bad.push("small " + T.greedy(P));
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || T.covered(p, p.sol) !== (1 << p.cls.length) - 1) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wc = []; KRPG.on("winterCamp", e => __wc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.winterCamp.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#wintercamp button[data-mate="${a.id}"]`);
  await click('#wintercamp button[data-go="start"]');
  await who(0);
  await click('#wintercamp button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.winterCamp.cur().miss, say: document.querySelector("#wintercamp .say")?.textContent }));
  if (c1.miss !== 1 || !/선생님 없는 수업/.test(c1.say || "")) throw Error("miss " + JSON.stringify(c1));
  await click('#wintercamp button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.winterCamp.cur(); return { hb: !!document.querySelector('#wintercamp button[data-go="hint"]'), say: document.querySelector("#wintercamp .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/적은 수업부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/wintercamp.png` });
  for (let k = 0; k < 2; k++) {
    await click('#wintercamp button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.winterCamp.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 9; i++) if (sol >> i & 1) await who(i);
    if (k === 1) await page.screenshot({ path: `${out}/wintercamp2.png` });
    await click('#wintercamp button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __wc.slice(), cur: KRPG.winterCamp.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#wintercamp .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
