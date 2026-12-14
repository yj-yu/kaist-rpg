// 연탄 나눔: rate 순수(가장 느린 구간, 친구 옆 1.1배), 처음 줄은 느림, 자리 바꾸기 단추, 좋은 줄이면 성공, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.briquette.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&briquetteany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.briquette && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const B = KRPG.briquette, w = { me: [10, [1, 1, 1]], f: [10, [1, 1, 1]], gran: [8, [0.9, 0.7, 1.5]], teen: [12, [0.7, 1.2, 1]], boss: [14, [1.2, 0.8, 0.8]] };
    return [B.rate(["me", "f", "gran", "teen", "boss"], w), B.rate(["f", "me", "gran", "teen", "boss"], w), B.rate(["teen", "gran", "boss", "me", "f"], w)].map(x => Math.round(x * 100) / 100); });
  if (JSON.stringify(v) !== "[6.55,6.55,3.5]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bq = []; KRPG.on("briquette", e => __bq.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.briquette.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#briquette button[data-mate="${a.id}"]`);
  // 가장 좋은 줄을 찾아 단추로 자리 바꾸기
  const best = await page.evaluate(() => { const B = KRPG.briquette, w = B.crew(); const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); return perms(["me", "f", "gran", "teen", "boss"]).sort((x, y) => B.rate(y, w) - B.rate(x, w))[0]; });
  for (let i = 0; i < 5; i++) {
    const j = await page.evaluate(([b, i]) => KRPG.briquette.cur().order.indexOf(b[i]), [best, i]);
    if (j !== i) { await click(`#briquette button[data-slot="${i}"]`); await click(`#briquette button[data-slot="${j}"]`); }
  }
  await page.screenshot({ path: `${out}/briquette.png` });
  const ord = await page.evaluate(() => KRPG.briquette.cur().order.join());
  if (ord !== best.join()) throw Error("swap " + ord + " vs " + best);
  await click("#briquette button[data-go]");
  const r = await page.evaluate(id => { const B = KRPG.briquette; return { s: B.state, ev: __bq.slice(), p: KRPG.bonds.score(id) }; }, a.id);
  const vh = await page.evaluate(() => KRPG.volunteer?.state?.hours); if (vh !== 3) throw Error("vol " + vh);
  if (!r.s.last.ok || r.s.total !== 300 || r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || r.p < a.p0 + 2 || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
