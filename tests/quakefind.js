// 지진 진앙 찾기: lag(0.5초), make(관측소 떨어짐, 시각 차 범위), 지진 1은 친구 원 + 원 그리기 + 정확한 칸(별 둘), 지진 2는 한 칸 옆(5km, 별 하나), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.quakefind.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&quakefindany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.quakeFind && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, sel);
  const v = await page.evaluate(() => {
    const Q = KRPG.quakeFind, bad = [];
    if (Q.lag(40) !== 5 || Q.lag(42) !== 5.5) bad.push("lag");
    for (let s = 0; s < 20; s++) { const qs = Q.make("t" + s); if (!qs) { bad.push("null" + s); continue; } qs.forEach(q => { if (q.lags.some(l => l < 1.5 || l > 9)) bad.push("l" + s); }); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__qf = []; KRPG.on("quakeFind", e => __qf.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.quakeFind.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#quakefind button[data-mate="${a.id}"]`);
  await click('#quakefind button[data-go="start"]');
  await click('#quakefind button[data-go="hint"]');
  const q = await page.evaluate(() => { const c = KRPG.quakeFind.cur(), q = c.qs[0]; return { r: c.r, lags: q.lags, ep: [Math.floor(q.ep.x / 5), Math.floor(q.ep.y / 5)] }; });
  if (!q.r.some((r, i) => r === q.lags[i] * 8)) throw Error("hint " + JSON.stringify(q));
  for (let i = 0; i < 3; i++) { if (q.r[i]) continue; const want = Math.round(q.lags[i] * 8 / 5) * 5; for (let k = 0; k < want / 5; k++) await click(`#quakefind button[data-ring="${i}:5"]`); }
  const circles = await page.evaluate(() => document.querySelectorAll("#quakefind circle").length);
  if (circles !== 3) throw Error("circles " + circles);
  await page.screenshot({ path: `${out}/quakefind.png` });
  await click(`#quakefind rect[data-cell="${q.ep[0]}:${q.ep[1]}"]`);
  const q2 = await page.evaluate(() => { const c = KRPG.quakeFind.cur(), q = c.qs[1]; return { stars: c.stars, ep: [Math.floor(q.ep.x / 5), Math.floor(q.ep.y / 5)] }; });
  if (q2.stars !== 2) throw Error("q1 " + JSON.stringify(q2));
  const nx = q2.ep[0] > 0 ? q2.ep[0] - 1 : 1;
  await click(`#quakefind rect[data-cell="${nx}:${q2.ep[1]}"]`);
  const r = await page.evaluate(id => ({ ev: __qf.slice(), cur: KRPG.quakeFind.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#quakefind .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
