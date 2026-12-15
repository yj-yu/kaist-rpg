// 과학 토론 대회 편 가르기(가중 최대 절단): cut, best, greedy 손해, 학생 눌러 편 바꾸기, 덜 맞붙는 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.debatesplit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&debatesplitany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.debateSplit && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const who = a => click(`#debatesplit button[data-who="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.debateSplit, bad = [];
    // 세모 0-1-2(1점씩)와 2-3(3점): 2만 반대면 5점이 최선
    const P = { n: 4, e: [[0, 1, 1], [1, 2, 1], [0, 2, 1], [2, 3, 3]] };
    if (T.cut(P, 0b0100) !== 5 || T.best(P).v !== 5) bad.push("small " + T.best(P).v);
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).v !== p.opt || T.greedy(p) >= p.opt || T.cut(p, p.sol) !== p.opt) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ds = []; KRPG.on("debateSplit", e => __ds.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.debateSplit.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#debatesplit button[data-mate="${a.id}"]`);
  await click('#debatesplit button[data-go="start"]');
  await click('#debatesplit button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.debateSplit.cur().miss, say: document.querySelector("#debatesplit .say")?.textContent }));
  if (c1.miss !== 1 || !/지금 0\./.test(c1.say || "")) throw Error("zero " + JSON.stringify(c1));
  await who(0);
  const s1 = await page.evaluate(() => ({ side: KRPG.debateSplit.cur().side, red: document.querySelector('#debatesplit button[data-who="0"]').style.background }));
  if (s1.side !== 1 || !/220, 38, 38|dc2626/.test(s1.red)) throw Error("flip " + JSON.stringify(s1));
  await click('#debatesplit button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.debateSplit.cur(); return { hb: !!document.querySelector('#debatesplit button[data-go="hint"]'), say: document.querySelector("#debatesplit .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/하나씩 뒤집어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/debatesplit.png` });
  for (let g = 0; g < 2; g++) {
    await click('#debatesplit button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.debateSplit.cur(); return c.ps[c.i].sol; });
    for (let i = 0; i < 10; i++) if (sol >> i & 1) await who(i);
    if (g === 1) await page.screenshot({ path: `${out}/debatesplit2.png` });
    await click('#debatesplit button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ds.slice(), cur: KRPG.debateSplit.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#debatesplit .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
