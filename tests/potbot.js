// 나들관 화단 로봇(시계 퍼즐): paths, greedy, make, 시작, 갈 수 있는 곳만, 무르기, 막힘, 친구 한 번, 별 둘, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.potbot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&potbotany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.potBot && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.potBot, bad = [];
    if (B.paths([1, 1, 1], [], 50).length !== 6) bad.push("ring");
    if (B.paths([2, 2, 2, 2], [], 50).length !== 0) bad.push("none");
    const m = B.make("x1"); if (!m || m[0].v.length !== 7 || m[1].v.length !== 9 || B.greedy(m[1].v) || !B.paths(m[0].v, [], 9).length) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pb = []; KRPG.on("potBot", e => __pb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.potBot.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#potbot button[data-mate="${a.id}"]`);
  await click('#potbot button[data-go="start"]');
  const P0 = await page.evaluate(() => KRPG.potBot.cur().ps[0]);
  const n = P0.v.length;
  await click('#potbot button[data-pot="0"]');
  // 갈 수 없는 화분은 무시
  const bad = [...Array(n).keys()].find(j => j && j !== (P0.v[0]) % n && j !== (n - P0.v[0] % n) % n);
  await click(`#potbot button[data-pot="${bad}"]`);
  let p = await page.evaluate(() => KRPG.potBot.cur().p);
  if (p.join() !== "0") throw Error("illegal " + p);
  await click('#potbot button[data-go="undo"]');
  p = await page.evaluate(() => KRPG.potBot.cur().p);
  if (p.length) throw Error("undo " + p);
  // 0에서 시계 방향 우선으로 가면 막힌다
  await click('#potbot button[data-pot="0"]');
  for (let k = 0; k < n; k++) {
    const j = await page.evaluate(() => { const c = KRPG.potBot.cur(); if (!c.p.length) return -1; const v = c.ps[0].v, n = v.length, i = c.p.at(-1), a = (i + v[i]) % n, b = (i - v[i] + n * 9) % n; return !c.p.includes(a) ? a : b; });
    if (j < 0) break; await click(`#potbot button[data-pot="${j}"]`);
  }
  const s1 = await page.evaluate(() => ({ miss: KRPG.potBot.cur().miss, p: KRPG.potBot.cur().p, say: document.querySelector("#potbot .say")?.textContent }));
  if (s1.miss !== 1 || s1.p.length || !/멈췄어요/.test(s1.say || "")) throw Error("stuck " + JSON.stringify(s1));
  await click('#potbot button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.potBot.cur(); return { hb: !!document.querySelector('#potbot button[data-go="hint"]'), say: document.querySelector("#potbot .say")?.textContent, hinted: c.hinted, p: c.p }; });
  if (h.hb || h.hinted !== 0 || h.p.length !== 1 || !/시작점/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/potbot.png` });
  for (let g = 0; g < 2; g++) {
    const path = await page.evaluate(() => { const c = KRPG.potBot.cur(); return KRPG.potBot.paths(c.ps[c.i].v, c.p, 1)[0]; });
    const have = await page.evaluate(() => KRPG.potBot.cur().p.length);
    for (let k = have; k < path.length; k++) { if (g === 1 && k === 4) await page.screenshot({ path: `${out}/potbot2.png` }); await click(`#potbot button[data-pot="${path[k]}"]`); }
  }
  const r = await page.evaluate(id => ({ ev: __pb.slice(), cur: KRPG.potBot.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#potbot .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
