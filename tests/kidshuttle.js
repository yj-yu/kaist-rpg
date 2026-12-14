// 학원 차 동승: run(도착, 기다림, 늦음), make(가까운 곳부터, 먼저 나오는 아이부터 손해), 늦는 순서 → 거절, 친구가 다음 단지, 가장 좋은 순서 → 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.kidshuttle.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&kidshuttleany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.kidShuttle && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const stop = i => page.evaluate(i => document.querySelector(`#kidshuttle circle[data-stop="${i}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), i);
  const v = await page.evaluate(() => {
    const Q = KRPG.kidShuttle, bad = [];
    const P = { garage: { x: 0, y: 0 }, school: { x: 5, y: 0 }, due: 30, stops: [{ x: 2, y: 0, r: 10 }, { x: 0, y: 3, r: 0 }, { x: 1, y: 1, r: 0 }, { x: 3, y: 3, r: 0 }, { x: 4, y: 0, r: 20 }] };
    const r = Q.run(P, [2, 1, 0, 3, 4]); // 2: 2분(기다림 2), 1: 5분(5), 0: 10분, 차가 기다림(0), 3: 14분(14), 4: 20분(0), 학원 21
    if (r.end !== 21 || r.wait !== 21 || r.late) bad.push("run " + JSON.stringify(r));
    if (!Q.run({ ...P, due: 20 }, [2, 1, 0, 3, 4]).late) bad.push("late");
    for (let s = 0; s < 4; s++) { const M = Q.make("t" + s); if (!M || Q.best(M).wait !== M.best) { bad.push("mk" + s); continue; } const f = o => { const x = Q.run(M, o); return x.late || x.wait > M.best; }; if (!f(Q.nearest(M)) || !f(Q.byReady(M))) bad.push("mkg" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ks = []; KRPG.on("kidShuttle", e => __ks.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.kidShuttle.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#kidshuttle button[data-mate="${a.id}"]`);
  await click('#kidshuttle button[data-go="start"]');
  // 늦는 순서가 있으면 거절 확인
  const lateOrd = await page.evaluate(() => { const Q = KRPG.kidShuttle, P = Q.cur().P, all = []; const pm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => pm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); return pm([0, 1, 2, 3, 4]).find(o => Q.run(P, o).late) || null; });
  if (lateOrd) {
    for (const i of lateOrd) await stop(i);
    await click('#kidshuttle button[data-go="done"]');
    const s1 = await page.evaluate(() => ({ cur: !!KRPG.kidShuttle.cur(), say: document.querySelector("#kidshuttle .say")?.textContent || "" }));
    if (!s1.cur || !/늦었어요|late/.test(s1.say)) throw Error("late " + JSON.stringify(s1));
    await click('#kidshuttle button[data-go="reset"]');
  }
  await click('#kidshuttle button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.kidShuttle.cur(); return { ord: c.ord.slice(), ans: c.P.ans, best: KRPG.kidShuttle.best(c.P) }; });
  if (h.ord.length !== 1) throw Error("hint " + JSON.stringify(h));
  const rest = await page.evaluate(() => { const Q = KRPG.kidShuttle, c = Q.cur(); const pm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => pm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); const left = [0, 1, 2, 3, 4].filter(i => !c.ord.includes(i)); return pm(left).map(p => [...c.ord, ...p]).find(o => { const r = Q.run(c.P, o); return !r.late && r.wait === c.P.best; }).slice(c.ord.length); });
  for (const i of rest) await stop(i);
  await page.screenshot({ path: `${out}/kidshuttle.png` });
  await click('#kidshuttle button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __ks.slice(), cur: KRPG.kidShuttle.cur(), p: KRPG.bonds.score(id), st: KRPG.kidShuttle.state, say: document.querySelector("#kidshuttle .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 20000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
