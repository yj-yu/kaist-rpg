// 대흥동 킥보드 교실(마슈): loopOf, valid, solve, make, 토막 누르기(선, X, 지움), 빈 판, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.scootercourse.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&scootercourseany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.scooterCourse && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const seg = e => page.evaluate(e => { const g = document.querySelector(`#scootercourse g[data-seg="${e}"]`); if (!g) throw Error("no seg" + e); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, e);
  const v = await page.evaluate(() => {
    const F = KRPG.scooterCourse, bad = [], z9 = i => { const a = new Array(9).fill(0); for (const [p, k] of i) a[p] = k; return a; };
    // 2x2: 한 바퀴뿐, 모서리라 흰 돌도 빨간 돌도 못 놓음
    if (F.solve(2, [0, 0, 0, 0]).cnt !== 1 || F.solve(2, [2, 0, 0, 0]).cnt !== 0 || F.solve(2, [1, 0, 0, 0]).cnt !== 0) bad.push("two");
    // 3x3 둘레: 모서리 빨강 맞음, 가운데 흰 돌은 안 지남, 변 가운데 흰 돌 맞음
    const per = F.loopOf(3, [1, 1, 1, 1]);
    if (per.reduce((a, b) => a + b, 0) !== 8 || !F.valid(3, z9([[0, 2]]), per) || F.valid(3, z9([[4, 1]]), per) || !F.valid(3, z9([[1, 1]]), per)) bad.push("valid");
    // 모서리 빨강 하나면 둘레와 ㄱ자 둘, 아래 변 흰 돌을 더하면 둘레 하나, 모서리 흰 돌이면 없음
    if (F.solve(3, z9([[0, 2]]), 9).cnt !== 2 || F.solve(3, z9([[0, 2], [7, 1]])).cnt !== 1 || F.solve(3, z9([[0, 2], [8, 1]])).cnt !== 0) bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 6 || m[1].n !== 7 || F.solve(7, m[1].pr).cnt !== 1 || !F.valid(7, m[1].pr, m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("scooterCourse", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.scooterCourse.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#scootercourse button[data-mate="${a.id}"]`);
  await click('#scootercourse button[data-go="start"]');
  await click('#scootercourse button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.scooterCourse.cur().miss, say: document.querySelector("#scootercourse .say")?.textContent }));
  if (r0.miss || !/하나도 안 그렸어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const seq = [];
  for (let i = 0; i < 3; i++) { await seg(2); seq.push(await page.evaluate(() => KRPG.scooterCourse.cur().g[2])); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  await seg(2);
  await click('#scootercourse button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.scooterCourse.cur().miss, say: document.querySelector("#scootercourse .say")?.textContent }));
  if (r0.miss !== 1 || !/끊겼거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#scootercourse button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.scooterCourse.cur(); return { hb: !!document.querySelector('#scootercourse button[data-go="hint"]'), say: document.querySelector("#scootercourse .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/둘레는 내가 그렸어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/scootercourse.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const e = await page.evaluate(() => { const c = KRPG.scooterCourse.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !!P.sol[q]); });
      if (e < 0) break;
      await seg(e);
    }
    if (k === 1) await page.screenshot({ path: `${out}/scootercourse2.png` });
    await click('#scootercourse button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.scooterCourse.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#scootercourse .say")?.textContent, st: KRPG.scooterCourse.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
