// 이삿짐 창고 상자 밀기: move(밀기, 두 상자 못 밂, 벽), solve(가장 적은 걸음), make(구석 막힘 있음), 무르기, 처음부터, 친구 한 걸음, 4걸음 안이면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.boxpush.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&boxpushany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.boxPush && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.boxPush, bad = [], W = 7;
    const wall = Array.from({ length: 49 }, (_, i) => { const x = i % W, y = (i / W) | 0; return x === 0 || y === 0 || x === 6 || y === 6 ? 1 : 0; });
    const P = { wall, goals: [10, 12] };
    const t = B.move(P, { p: 23, boxes: [16, 30] }, "U"); if (!t || !t.pushed || t.boxes.join() !== "9,30") bad.push("push");
    if (B.move(P, { p: 22, boxes: [8, 15] }, "U") !== null) bad.push("wall");
    if (B.move(P, { p: 29, boxes: [15, 22] }, "U") !== null) bad.push("two");
    const s = B.solve(P, { p: 24, boxes: [17, 19] }); if (!s || s.length !== 5) bad.push("solve " + JSON.stringify(s));
    const m = B.make("x1"); if (!m || m[0].best < 12 || m[1].best < 16) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bp = []; KRPG.on("boxPush", e => __bp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.boxPush.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#boxpush button[data-mate="${a.id}"]`);
  await click('#boxpush button[data-go="start"]');
  const s0 = await page.evaluate(() => JSON.stringify(KRPG.boxPush.cur().s));
  const d0 = await page.evaluate(() => { const B = KRPG.boxPush, c = B.cur(); return ["U", "D", "L", "R"].find(d => B.move(c.ps[0], c.s, d)); });
  await click(`#boxpush button[data-dir="${d0}"]`);
  await click('#boxpush button[data-go="undo"]');
  const u = await page.evaluate(() => ({ s: JSON.stringify(KRPG.boxPush.cur().s), n: KRPG.boxPush.cur().steps }));
  if (u.s !== s0 || u.n !== 0) throw Error("undo " + JSON.stringify(u));
  await click(`#boxpush button[data-dir="${d0}"]`);
  await click('#boxpush button[data-go="reset"]');
  if (await page.evaluate(() => JSON.stringify(KRPG.boxPush.cur().s)) !== s0) throw Error("reset");
  await click('#boxpush button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.boxPush.cur().steps, hb: !!document.querySelector('#boxpush button[data-go="hint"]'), say: document.querySelector("#boxpush .say")?.textContent }));
  if (h.n !== 1 || h.hb || !/구석/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/boxpush.png` });
  for (let k = 0; k < 2; k++) {
    const p = await page.evaluate(() => { const B = KRPG.boxPush, c = B.cur(); return B.solve(c.ps[c.i], c.s); });
    for (const x of p) await click(`#boxpush button[data-dir="${x}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __bp.slice(), cur: KRPG.boxPush.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#boxpush .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 20000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
