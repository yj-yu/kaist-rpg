// 공원 제기차기: judge 칸, 막대 넘기면 떨어짐, 칸 밖에서 차면 끝, 친구 기록과 겨룸, 30점 넘으면 수술 제기
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.jegi.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&jegiany=1&jegispeed=0&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.jegi && KRPG.bag?.ITEMS?.jegi_tassel && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const J = KRPG.jegi, bad = [];
    if (J.judge(70, 0) !== 2 || J.judge(80, 0) !== 1 || J.judge(90, 0) !== 0 || J.judge(74, 2) !== 2 || J.judge(78, 2) !== 1 || J.judge(80, 2) !== 0) bad.push("judge");
    for (let i = 0; i < 40; i++) { const r = J.rival("x" + i); if (!(r >= 10 && r <= 23)) bad.push("r" + r); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__jg = []; KRPG.on("jegi", e => __jg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.jegi.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#jegi button[data-mate="${a.id}"]`);
  await click("#jegi button[data-go]");
  // 헐랭이로 한가운데를 노려 스무 번 다 차기(점수 60 이상)
  const r1 = await page.evaluate(() => {
    const J = KRPG.jegi, log = [];
    for (let k = 0; k < 20; k++) {
      let best = null;
      for (let t = 0; t < 60 && J.cur(); t++) { const c = J.cur(); if (J.judge(c.pos, 2) === 2) { best = 2; break; } if (J.judge(c.pos, 2) === 1 && J.judge(c.pos + c.speed, 2) === 0) { best = 1; break; } J.tick(); }
      if (!J.cur()) { log.push("dropped"); break; }
      const b = document.querySelector('#jegi button[data-move="2"]'); b.click(); log.push(best);
    }
    return { log, cur: !!J.cur(), s: J.state };
  });
  if (r1.cur || r1.s.last.kicks !== 20 || !(r1.s.last.score >= 60)) throw Error("run " + JSON.stringify(r1));
  const r = await page.evaluate(id => ({ ev: __jg.slice(), p: KRPG.bonds.score(id), tassel: KRPG.bag.state.inv.jegi_tassel, again: KRPG.jegi.start(null), txt: document.querySelector("#jegi").textContent }), a.id);
  if (r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.ev[0].win !== true || r.tassel !== 1 || r.p < a.p0 + 3 || r.again !== null) throw Error("end " + JSON.stringify({ a, r }));
  await page.screenshot({ path: `${out}/jegi-end.png` });
  // 새 주: 떨어뜨리기와 칸 밖 차기
  const r2 = await page.evaluate(() => {
    const J = KRPG.jegi; KRPG.clock.advance(1440);
    J.start(null); let n = 0; while (J.cur() && n < 100) { J.tick(); n++; }
    const drop = J.state.last.how;
    KRPG.clock.advance(1440); J.start(null); J.tick(); const z = J.kick(0);
    return { drop, miss: z.miss, how: J.state.last.how, n: J.state.n, ev: __jg.length };
  });
  if (r2.drop !== "drop" || !r2.miss || r2.how !== "miss" || r2.n !== 3 || r2.ev !== 3) throw Error("fail " + JSON.stringify(r2));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r1: r1.log.join("") };
};
