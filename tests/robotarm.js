// 로봇 팔 실습 조교: fk, hits, make(팔꿈치 아래만이면 손해), 친구 흐린 팔, 허공 집기 1번(+2수) 뒤 DP 최적 경로로 넷 다 → 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.robotarm.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&robotarmany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.robotArm && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const R = KRPG.robotArm, bad = [], f = R.fk(90, 0);
    if (Math.abs(f.g.x) > 0.01 || Math.abs(f.g.y - 90) > 0.01) bad.push("fk");
    if (!R.hits(0, 0, { x0: 20, x1: 30, y0: -5, y1: 5 })) bad.push("hit");
    for (let s = 0; s < 4; s++) { const P = R.make("t" + s); if (!P) { bad.push("null"); continue; } if (!(R.plan(P.tg, P.box, P.start, true) >= P.best + 4)) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ra = []; KRPG.on("robotArm", e => __ra.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.robotArm.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#robotarm button[data-mate="${a.id}"]`);
  await click('#robotarm button[data-go="start"]');
  await click('#robotarm button[data-go="hint"]');
  if (!(await page.evaluate(() => !!KRPG.robotArm.cur().ghost))) throw Error("ghost");
  await click('#robotarm button[data-go="grab"]'); // 허공
  const path = await page.evaluate(() => {
    const R = KRPG.robotArm, P = R.cur().P, c = (p, q) => Math.abs(p[0] - q[0]) / 15 + Math.abs(p[1] - q[1]) / 15;
    let layers = [[{ s: P.start, v: 0, prev: null }]];
    for (const tg of P.tg) { const prevL = layers[layers.length - 1]; layers.push(R.solve(tg, P.box).map(s => { let b = null; for (const p of prevL) { const v = p.v + c(p.s, s); if (!b || v < b.v) b = { s, v, prev: p }; } return b; })); }
    let e = layers[layers.length - 1].reduce((a, b) => b.v < a.v ? b : a), seq = []; while (e.prev) { seq.unshift(e.s); e = e.prev; }
    return { seq, best: P.best };
  });
  let pose = await page.evaluate(() => KRPG.robotArm.cur().pose.slice());
  for (let k = 0; k < path.seq.length; k++) {
    const t = path.seq[k];
    for (const j of [0, 1]) { while (pose[j] !== t[j]) { const d = t[j] - pose[j], step = Math.abs(d) >= 45 ? Math.sign(d) * 45 : Math.sign(d) * 15; await click(`#robotarm button[data-turn="${j}:${step}"]`); pose[j] += step; } }
    if (k === 1) await page.screenshot({ path: `${out}/robotarm.png` });
    await click('#robotarm button[data-go="grab"]');
  }
  const r = await page.evaluate(id => ({ ev: __ra.slice(), cur: KRPG.robotArm.cur(), p: KRPG.bonds.score(id), last: KRPG.robotArm.state.last, say: document.querySelector("#robotarm .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.last.moves !== path.best + 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
