// 학사 상담 수강 계획: best(가장 적은 학기), naive(번호 순)가 손해, 잠긴 과목, 학기당 과목 수, 친구 한 번, 가장 적으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.courseplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&courseplanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.coursePlan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.coursePlan, bad = [];
    // 0 -> 1 -> 2 사슬, 3, 4 따로, 한 학기 2과목: 가장 짧게 3학기, 번호 순(0,1? 1 잠김 -> 0,3 / 1,4 / 2)도 3. 사슬 둘이면 차이
    const P = { n: 5, cap: 2, pre: [0, 1, 2, 0, 0] };
    if (C.best(P).terms !== 3) bad.push("best");
    const Q = { n: 5, cap: 2, pre: [0, 0, 0, 4, 8] }; // 2 -> 3 -> 4 사슬. 번호 순은 0,1 먼저라 4학기
    if (C.best(Q).terms !== 3 || C.naive(Q) !== 4) bad.push("chain " + C.best(Q).terms + " " + C.naive(Q));
    const m = C.make("x1"); if (!m || m.some(p => C.naive(p) <= p.best)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cp = []; KRPG.on("coursePlan", e => __cp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.coursePlan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#courseplan button[data-mate="${a.id}"]`);
  await click('#courseplan button[data-go="start"]');
  const lk = await page.evaluate(() => KRPG.coursePlan.cur().ps[0].pre.findIndex(x => x));
  await click(`#courseplan button[data-course="${lk}"]`);
  const l = await page.evaluate(() => ({ now: KRPG.coursePlan.cur().now, say: document.querySelector("#courseplan .say")?.textContent }));
  if (l.now || !/선수/.test(l.say || "")) throw Error("locked " + JSON.stringify(l));
  await click('#courseplan button[data-go="hint"]');
  const h = await page.evaluate(() => ({ now: KRPG.coursePlan.cur().now, hb: !!document.querySelector('#courseplan button[data-go="hint"]'), say: document.querySelector("#courseplan .say")?.textContent }));
  if (!h.now || h.hb || !/줄줄이/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/courseplan.png` });
  for (let k = 0; k < 12; k++) {
    const st = await page.evaluate(() => { const C = KRPG.coursePlan, c = C.cur(); if (!c) return null; const b = C.best(c.ps[c.i], c.done); const want = [], drop = []; for (let j = 0; j < c.ps[c.i].n; j++) { if ((b.next >> j & 1) && !(c.now >> j & 1)) want.push(j); if ((c.now >> j & 1) && !(b.next >> j & 1)) drop.push(j); } return { want, drop }; });
    if (!st) break;
    for (const j of st.drop) await click(`#courseplan button[data-course="${j}"]`);
    for (const j of st.want) await click(`#courseplan button[data-course="${j}"]`);
    await click('#courseplan button[data-go="end"]');
  }
  const r = await page.evaluate(id => ({ ev: __cp.slice(), cur: KRPG.coursePlan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#courseplan .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
