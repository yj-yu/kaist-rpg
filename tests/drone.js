// 드론 사진: step/wind 순수, 친구 바람 보기, 방향 단추로 날아 셋 찍고 돌아와 착륙, 비행 금지 호루라기, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.drone.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&droneany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.drone && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const D = KRPG.drone; const w = D.wind("x", 3); return [D.step([50, 50], 0, [0, 0]), D.step([50, 50], null, [1, 2]), D.step([2, 50], 6, [0, 0]), Math.hypot(w[0], w[1]) <= 4.01, w[2] <= 4]; });
  if (JSON.stringify(v) !== "[[50,42],[51,52],[0,50],true,true]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dr = []; KRPG.on("droneShot", e => __dr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.drone.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#drone button[data-mate="${a.id}"]`);
  if (!(await page.evaluate(() => /다음 칸 바람/.test(document.querySelector("#drone").innerText)))) throw Error("spotter");
  await page.screenshot({ path: `${out}/drone.png` });
  // 바람을 알고 가장 가까워지는 방향(금지 구역 피함)으로 날고, 찍을 수 있으면 찍기
  for (let n = 0; n < 40; n++) {
    const act = await page.evaluate(() => {
      const D = KRPG.drone, c = D.cur(); if (!c) return { end: true };
      const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const rem = c.tg.filter(i => c.got[i] == null);
      if (rem.some(i => dist(c.pos, D.SPOTS[i][2]) < 8)) return { shoot: true };
      if (!rem.length && dist(c.pos, [50, 90]) < 8) return { land: true };
      const G = rem.length ? rem.map(i => D.SPOTS[i][2]).sort((p, q) => dist(c.pos, p) - dist(c.pos, q))[0] : [50, 90];
      const w = D.wind(c.seed, c.t); let best = "hold", bd = 1e9;
      for (let k = -1; k < 8; k++) { const p = D.step(c.pos, k < 0 ? null : k, w), bad = D.NOFLY.some(z => dist(p, z[1]) < z[2]), dd = dist(p, G) + (bad ? 100 : 0); if (dd < bd) { bd = dd; best = k < 0 ? "hold" : k; } }
      return { dir: best };
    });
    if (act.end) break;
    if (act.shoot) await click("#drone button[data-shoot]");
    else if (act.land) await click("#drone button[data-land]");
    else await click(`#drone button[data-dir="${act.dir}"]`);
  }
  const r = await page.evaluate(id => { const D = KRPG.drone; return { s: D.state, ev: __dr.slice(), p: KRPG.bonds.score(id), again: D.start(null) }; }, a.id);
  if (!r.s.last || r.s.last.photos !== 3 || !r.s.last.safe || r.s.last.whistle !== 0 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 1 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  // 비행 금지: 새 주로 넘겨 잔디밭으로 곧장
  const z = await page.evaluate(() => { const D = KRPG.drone; D.state.week = -1; const c = D.start(null); c.pos = [35, 47]; let k = null; for (let i = 0; i < 2 && D.cur(); i++) { D.cur().pos = [35, 47]; k = D.move(4); } return { k, last: D.state.last }; });
  if (!z.k?.done || z.last.whistle !== 2 || z.last.safe) throw Error("nofly " + JSON.stringify(z));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
