// 어르신 나들이 길동무: plan(다익스트라, 기다림 7분), 판 하나는 덜 갈아타기가 손해, 하나는 차 안 시간만 보기가 손해, 노선 고르고 내리기, 무르기, 처음부터, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.outingguide.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&outingguideany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.outingGuide && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const tapStop = i => page.evaluate(i => { const g = document.querySelector(`#outingguide g[data-stop="${i}"]`); if (!g) throw Error("no stop " + i); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, i);
  const v = await page.evaluate(() => {
    const T = KRPG.outingGuide, bad = [];
    // 0-1-2 한 줄 느린 노선(20+20) 대신 0-1 빠른 노선(3)과 1-2 빠른 노선(3): 7+3+7+3=20 < 7+40
    const lines = [{ p: [0, 1, 2], t: [20, 20] }, { p: [0, 1], t: [3] }, { p: [1, 2], t: [3] }, { p: [3, 7], t: [5] }];
    const o = T.plan(lines, 0, 2), f = T.fewRides(lines, 0, 2);
    if (o.time !== 20 || o.path.length !== 2 || f.path.length !== 1) bad.push("tiny " + JSON.stringify([o, f]));
    const m = T.make("x1"); if (!m || m[0].kind !== 0 || m[1].kind !== 1 || m.some(p => T.plan(p.lines, p.a, p.b).time !== p.best)) bad.push("make");
    if (m && T.onBoard(m[1].lines, m[1].a, m[1].b).time <= m[1].best) bad.push("onboard");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__og = []; KRPG.on("outingGuide", e => __og.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.outingGuide.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#outingguide button[data-mate="${a.id}"]`);
  await click('#outingguide button[data-go="start"]');
  // 아무 노선이나 타고 한 정거장 가 보기
  const r1 = await page.evaluate(() => { const T = KRPG.outingGuide, c = T.cur(), P = c.ps[0]; const r = T.rides(P.lines, c.at).find(x => x.to !== P.b); return r; });
  await click(`#outingguide button[data-line="${r1.l}"]`);
  await tapStop(r1.to);
  const s1 = await page.evaluate(() => { const c = KRPG.outingGuide.cur(); return { at: c.at, time: c.time, rides: c.rides }; });
  if (s1.at !== r1.to || s1.time !== 7 + r1.t || s1.rides !== 1) throw Error("ride " + JSON.stringify([r1, s1]));
  await click('#outingguide button[data-go="undo"]');
  const s2 = await page.evaluate(() => { const c = KRPG.outingGuide.cur(); return { at: c.at, time: c.time, a: c.ps[0].a }; });
  if (s2.at !== s2.a || s2.time !== 0) throw Error("undo " + JSON.stringify(s2));
  await click(`#outingguide button[data-line="${r1.l}"]`);
  await tapStop(r1.to);
  await click('#outingguide button[data-go="reset"]');
  const r0 = await page.evaluate(() => KRPG.outingGuide.cur().time);
  if (r0 !== 0) throw Error("reset " + r0);
  await click('#outingguide button[data-go="hint"]');
  const h = await page.evaluate(() => ({ r: KRPG.outingGuide.cur()?.rides, hb: !!document.querySelector('#outingguide button[data-go="hint"]'), say: document.querySelector("#outingguide .say")?.textContent }));
  if (h.hb || !/기다리는 시간|도착했어요/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/outingguide.png` });
  for (let g = 0; g < 30; g++) {
    const s = await page.evaluate(() => { const T = KRPG.outingGuide, c = T.cur(); if (!c) return null; const P = c.ps[c.i]; return T.plan(P.lines, c.at, P.b).path[0]; });
    if (!s) break;
    await click(`#outingguide button[data-line="${s.l}"]`);
    await tapStop(s.to);
  }
  const r = await page.evaluate(id => ({ ev: __og.slice(), cur: KRPG.outingGuide.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#outingguide .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
