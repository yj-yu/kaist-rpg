// 마라톤 급수대: serve/wave 순수(더운 날 스펀지 두 배, 쌀쌀하면 0), 따르기 세 번(친구 네 번), 탁자 30컵, 다음 무리 맞춰 따르면 90% 이상, 봉사 시간 3
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.waterstation.v1"); localStorage.removeItem("kaist.volunteer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&waterstationany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.waterStation && KRPG.volunteer?.addHours && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const W = KRPG.waterStation, r = W.serve([5, 2, 0], [3, 4, 1]);
    let hot = null, cold = null; for (let i = 0; i < 40 && (!hot || !cold); i++) { const s = "s" + i, t = W.temp(s)[1]; if (t === 2 && !hot) hot = W.wave(s, 2); if (t === 0 && !cold) cold = W.wave(s, 2); }
    return [r.got, r.left, r.miss, hot[2], cold[2]]; });
  if (JSON.stringify(v) !== "[[3,2,0],[2,0,0],[0,2,1],8,0]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ws = []; KRPG.on("waterStation", e => __ws.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.waterStation.open();
    return { id, p0: KRPG.bonds.score(id), h0: KRPG.volunteer.state.hours };
  });
  await click(`#waterstation button[data-mate="${a.id}"]`);
  await page.screenshot({ path: `${out}/waterstation.png` });
  // 다음 무리 바람에서 모자란 것부터 따르기
  for (let n = 0; n < 6; n++) {
    for (let p = 0; p < 4; p++) {
      const k = await page.evaluate(() => { const W = KRPG.waterStation, c = W.cur(); if (!c || c.pours <= 0) return -1; const w = W.wave(c.seed, c.i), need = w.map((x, k) => x - c.stock[k]); const k = need.indexOf(Math.max(...need)); return need[k] > 0 ? k : -1; });
      if (k < 0) break; await click(`#waterstation button[data-pour="${k}"]`);
    }
    await click("#waterstation button[data-pass]");
  }
  await page.waitForTimeout(300);
  const r = await page.evaluate(id => { const W = KRPG.waterStation; return { s: W.state, ev: __ws.slice(), p: KRPG.bonds.score(id), h: KRPG.volunteer.state.hours, again: W.start(null) }; }, a.id);
  if (r.s.last.rate < 90 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 2 || r.h !== a.h0 + 3 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
