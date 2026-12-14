// 감독 자리(퀸즈): verdict(붙음, 줄, 열, 구역), count 답 하나, 칸 돌리기(감독, ✕, 빈칸), 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.proctorseat.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&proctorseatany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.proctorSeat && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.proctorSeat, bad = [];
    // 4x4 구역 = 줄. 1,3,0,2 열이면 맞음
    const reg = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3];
    if (!T.verdict(reg, 4, [1, 7, 8, 14]).ok) bad.push("ok " + JSON.stringify(T.verdict(reg, 4, [1, 7, 8, 14])));
    if (T.verdict(reg, 4, [0, 5, 11, 14]).touch == null) bad.push("touch");
    const m = T.make("x1"); if (!m || m.some(p => T.count(p.reg, p.n).sols !== 1 || !T.verdict(p.reg, p.n, p.sol).ok)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ps = []; KRPG.on("proctorSeat", e => __ps.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.proctorSeat.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#proctorseat button[data-mate="${a.id}"]`);
  await click('#proctorseat button[data-go="start"]');
  const wrong = await page.evaluate(() => { const P = KRPG.proctorSeat.cur().ps[0]; return [...Array(36).keys()].find(i => !P.sol.includes(i)); });
  await click(`#proctorseat button[data-cell="${wrong}"]`);
  const m1 = await page.evaluate(i => KRPG.proctorSeat.cur().mark[i], wrong);
  await click('#proctorseat button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.proctorSeat.cur().miss, say: document.querySelector("#proctorseat .say")?.textContent }));
  if (m1 !== 1 || c1.miss !== 1 || !c1.say) throw Error("check " + JSON.stringify([m1, c1]));
  await click('#proctorseat button[data-go="hint"]');
  const h = await page.evaluate(i => ({ m: KRPG.proctorSeat.cur().mark[i], hb: !!document.querySelector('#proctorseat button[data-go="hint"]'), say: document.querySelector("#proctorseat .say")?.textContent }), wrong);
  if (h.m !== 0 || h.hb || !/좁은 구역/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await click(`#proctorseat button[data-cell="${wrong}"]`); await click(`#proctorseat button[data-cell="${wrong}"]`);
  const m2 = await page.evaluate(i => KRPG.proctorSeat.cur().mark[i], wrong);
  if (m2 !== 2) throw Error("x mark " + m2);
  await page.screenshot({ path: `${out}/proctorseat.png` });
  await click('#proctorseat button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.proctorSeat.cur(); return c.ps[c.i].sol; });
    for (const i of sol) await click(`#proctorseat button[data-cell="${i}"]`);
    await click('#proctorseat button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ps.slice(), cur: KRPG.proctorSeat.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#proctorseat .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
