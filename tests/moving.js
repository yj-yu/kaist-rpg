// 친구 이사 돕기: 부탁, 기숙사에서 짐 싸기, 버스로 새 동네, 짐 풀기, 이사 떡
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.moving.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&busfast&meetup=0&dropby=0&sos=0&roommate=0&movenow=1&moveluck=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.moving && KRPG.transit && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.buildings && KRPG.buildings.length, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(10, 0); const s = KRPG.specials.state; s.met.ta = 1; s.aff.ta = 5; KRPG.bonds.add("ta", 50, "test"); });
  await page.waitForFunction(() => KRPG.moving.state.ask, null, { timeout: 30000 });
  await page.evaluate(() => KRPG.moving.open());
  await page.waitForFunction(() => document.querySelector("#mv-accept"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/moving-ask.png` });
  await page.evaluate(() => document.querySelector("#mv-accept").click());
  const who = await page.evaluate(() => KRPG.moving.state.cur && KRPG.moving.state.cur.id);
  if (!who) throw Error("no cur");
  if (await page.evaluate(() => KRPG.moving.pack(0))) throw Error("packed far from dorm");
  const b0 = await page.evaluate(id => KRPG.bonds.score(id), who);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.k === "dorm"); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1] + 2; KRPG.moving.open(); });
  await page.waitForFunction(() => document.querySelector('#moving button[data-mv="1"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#moving button[data-mv="1"]').click());
  // 테트리스처럼 넣기는 짐 퍼즐: 풀어서 상자 닫기
  await page.waitForFunction(() => document.querySelector("#packpuzzle[open] [data-done]"), null, { timeout: 5000 });
  await page.evaluate(() => { const W = 5, H = 4, items = KRPG.packPuzzle.last, g = Array(W * H).fill(-1); const rot = cs => { const t = cs.map(([r, c]) => [c, -r]); const r0 = Math.min(...t.map(x => x[0])), c0 = Math.min(...t.map(x => x[1])); return t.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    const vars = items.map(it => { const v = []; let s = it.cells; for (let k = 0; k < 4; k++) { if (!v.some(x => JSON.stringify(x) === JSON.stringify(s))) v.push(s); s = rot(s); } return v; }), used = [];
    const go = () => { const p = g.indexOf(-1); if (p < 0) return true; const r = Math.floor(p / W), c = p % W; for (let i = 0; i < items.length; i++) { if (used[i]) continue; for (const s of vars[i]) { const R0 = r - s[0][0], C0 = c - s[0][1], cells = s.map(([a, b]) => [R0 + a, C0 + b]); if (!cells.every(([a, b]) => a >= 0 && a < H && b >= 0 && b < W && g[a * W + b] < 0)) continue; cells.forEach(([a, b]) => g[a * W + b] = i); used[i] = 1; items[i].cells = s; items[i].at = [R0, C0]; if (go()) return true; cells.forEach(([a, b]) => g[a * W + b] = -1); used[i] = 0; items[i].at = null; } } return false; };
    go(); document.querySelector("#packpuzzle [data-done]").click(); });
  await page.waitForFunction(() => KRPG.moving.state.cur.step === 1, null, { timeout: 5000 });
  const r = await page.evaluate(async () => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); await KRPG.transit.load(); const H = KRPG.transit.HOME; KRPG.player.pos.x = H.x + 3; KRPG.player.pos.z = H.z; return KRPG.transit.ride(KRPG.moving.state.cur.dest); });
  if (!r.ok) throw Error("ride " + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.clock.setTime(13, 0); KRPG.moving.open(); });
  await page.waitForFunction(() => document.querySelector('#moving button[data-mv="0"]'), null, { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#moving button[data-mv="0"]').click());
  await page.waitForFunction(() => document.querySelector("#mv-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/moving-done.png` });
  const st = await page.evaluate(id => ({ s: KRPG.moving.state, b: KRPG.bonds.score(id), cake: KRPG.bag.state.inv.movecake }), who);
  if (st.s.n !== 1 || st.s.cur || st.cake !== 1 || st.b - b0 !== 10 || st.s.last.ok !== 2) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
