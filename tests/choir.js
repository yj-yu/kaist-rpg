// 동네 합창단: parts 순수(빈 음 채우기, 다 차면 으뜸음, 후보 셋 2/1/0점), 친구 허밍이 틀린 음 지움, 네 번째부터 공연
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.choir.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&choirany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.choir && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.choir, bad = [];
    for (let s = 0; s < C.SONGS.length; s++) for (let k = 0; k < 20; k++) { let prev = 64; for (let i = 0; i < 6; i++) {
      const p = C.parts("t" + k, i, prev, s), cov = new Set(p.others.map(m => m % 12)), miss = p.chord[2].find(t => !cov.has(t)), want = miss == null ? p.chord[1] : miss;
      if (want !== p.want || new Set(p.cands).size !== 3 || C.score(p.want, prev, p.good, p.good) !== 2 || C.score(p.want, prev, p.far, p.good) !== 1 || C.score(p.want, prev, p.wrong, p.good) !== 0 || Math.abs(p.far - prev) <= Math.abs(p.good - prev)) bad.push(s + ":" + k + ":" + i);
      prev = p.cands[(k + i) % 3]; } }
    return { bad: bad.slice(0, 5), n: bad.length };
  });
  if (v.n) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ch = []; KRPG.on("choir", e => __ch.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.choir.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#choir button[data-mate="${a.id}"]`);
  await click("#choir button[data-go]");
  const hum = await page.evaluate(() => [...document.querySelectorAll("#choir button[data-sing]")].filter(b => b.disabled).length);
  if (hum !== 1) throw Error("hum " + hum);
  await page.screenshot({ path: `${out}/choir.png` });
  // 늘 가까운 맞는 음을 고르면 12점
  for (let i = 0; i < 6; i++) {
    const k = await page.evaluate(() => { const C = KRPG.choir, c = C.cur(), p = C.parts("ch" + c.key, c.i, c.prev, c.song); return p.cands.indexOf(p.good); });
    await click(`#choir button[data-sing="${k}"]`);
  }
  const r = await page.evaluate(id => { const C = KRPG.choir; return { s: C.state, ev: __ch.slice(), p: KRPG.bonds.score(id), again: C.start(null) }; }, a.id);
  if (r.s.last.pts !== 12 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].concert || r.ev[0].friend !== a.id || r.p < a.p0 + 2 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  // 연습 세 번 더 하면 네 번째가 공연
  for (let w = 0; w < 3; w++) {
    await page.evaluate(() => { KRPG.clock.advance(1440); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.choir.open(); });
    await click("#choir button[data-go]");
    for (let i = 0; i < 6; i++) await click('#choir button[data-sing="0"]');
  }
  const r2 = await page.evaluate(() => ({ s: KRPG.choir.state, ev: __ch.slice(-1)[0] }));
  if (r2.s.n !== 4 || r2.s.concerts !== 1 || !r2.ev.concert) throw Error("concert " + JSON.stringify(r2));
  if (!(await page.evaluate(() => !KRPG.myRoom || (KRPG.myRoom.unlocked("score") && KRPG.myRoom.buy("score"))))) throw Error("myroom score");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r2.s.last };
};
