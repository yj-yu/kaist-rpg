// 공구실 작업대: opt(벨라디), lru와 fifo가 손해인 판, 꽉 차면 돌려놓을 공구 고르기, 무르기, 처음부터, 친구 한 번, 가장 적으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.toolbench.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&toolbenchany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.toolBench && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.toolBench, bad = [], P = { k: 3, seq: [0, 1, 2, 3, 0, 1, 4, 0, 1, 2, 3, 4] };
    if (T.opt(P) !== 7 || T.lru(P) !== 10 || T.fifo(P) !== 9) bad.push("classic " + [T.opt(P), T.lru(P), T.fifo(P)]);
    const m = T.make("x1"); if (!m || m.some(p => T.lru(p) <= p.best || T.fifo(p) <= p.best || p.best !== T.opt(p))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tb = []; KRPG.on("toolBench", e => __tb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.toolBench.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#toolbench button[data-mate="${a.id}"]`);
  await click('#toolbench button[data-go="start"]');
  const s0 = await page.evaluate(() => { const c = KRPG.toolBench.cur(); return { pos: c.pos, trips: c.trips, bench: c.bench.slice(), k: c.ps[0].k, n: document.querySelectorAll("#toolbench button[data-slot]").length }; });
  if (s0.bench.length !== s0.k || s0.trips !== s0.k || s0.n !== s0.k) throw Error("start " + JSON.stringify(s0));
  await click('#toolbench button[data-slot="0"]');
  const s1 = await page.evaluate(() => { const c = KRPG.toolBench.cur(); return { pos: c.pos, trips: c.trips }; });
  await click('#toolbench button[data-go="undo"]');
  const s2 = await page.evaluate(() => { const c = KRPG.toolBench.cur(); return { pos: c.pos, trips: c.trips, bench: c.bench.slice() }; });
  if (s1.trips !== s0.trips + 1 || s1.pos <= s0.pos || s2.pos !== s0.pos || s2.trips !== s0.trips || s2.bench.join() !== s0.bench.join()) throw Error("undo " + JSON.stringify([s0, s1, s2]));
  await click('#toolbench button[data-slot="1"]');
  await click('#toolbench button[data-go="reset"]');
  const s3 = await page.evaluate(() => KRPG.toolBench.cur().trips);
  if (s3 !== s0.trips) throw Error("reset " + s3);
  await click('#toolbench button[data-go="hint"]');
  const hh = await page.evaluate(() => ({ t: KRPG.toolBench.cur().trips, hb: !!document.querySelector('#toolbench button[data-go="hint"]'), say: document.querySelector("#toolbench .say")?.textContent }));
  if (hh.t !== s0.trips + 1 || hh.hb || !/한참 뒤/.test(hh.say || "")) throw Error("hint " + JSON.stringify(hh));
  await page.screenshot({ path: `${out}/toolbench.png` });
  for (let g = 0; g < 60; g++) {
    const s = await page.evaluate(() => { const c = KRPG.toolBench.cur(); if (!c) return null; const P = c.ps[c.i]; let bi = 0, bv = -1; c.bench.forEach((t, i) => { let n = Infinity; for (let j = c.pos + 1; j < P.seq.length; j++) if (P.seq[j] === t) { n = j; break; } if (n > bv) { bv = n; bi = i; } }); return bi; });
    if (s == null) break;
    await click(`#toolbench button[data-slot="${s}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __tb.slice(), cur: KRPG.toolBench.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#toolbench .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 19000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
