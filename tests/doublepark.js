// 이중 주차 빼기(러시 아워): decode, solve(BFS)가 판의 가장 적은 수와 같음, 차 고르기, 막힘, 같은 차 이어 밀면 한 수, 무르기, 처음부터, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.doublepark.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&doubleparkany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.doublePark && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.doublePark, bad = [];
    // 빨간 차 앞을 세로 차 하나가 막음: 두 수
    const P = T.decode("202h142v:2");
    if (T.solve(P.cs).length !== 2) bad.push("tiny " + JSON.stringify(T.solve(P.cs)));
    const m = T.make("x1"); if (!m || m.length !== 2 || m.some(p => T.solve(p.cs).length !== p.best) || m[1].best < 13) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dp = []; KRPG.on("doublePark", e => __dp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.doublePark.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#doublepark button[data-mate="${a.id}"]`);
  await click('#doublepark button[data-go="start"]');
  // 한 칸 갈 수 있는 차와 방향 찾기
  const mv = await page.evaluate(() => { const T = KRPG.doublePark, c = T.cur(); for (let k = 0; k < c.cs.length; k++) for (const d of [1, -1]) { T.pick(k); const z = T.push(d); if (!z?.blocked) { T.undo(); return { k, d }; } } return null; });
  await click(`#doublepark button[data-car="${mv.k}"]`);
  await click(`#doublepark button[data-dir="${mv.d}"]`);
  const s1 = await page.evaluate(() => KRPG.doublePark.cur().moves);
  const again = await page.evaluate(d => { const z = KRPG.doublePark.push(d); return z; }, mv.d);
  const s2 = await page.evaluate(() => KRPG.doublePark.cur().moves);
  if (s1 !== 1 || (!again.blocked && s2 !== 1)) throw Error("same car " + JSON.stringify([s1, s2, again]));
  await click('#doublepark button[data-go="undo"]');
  if (!again.blocked) await click('#doublepark button[data-go="undo"]');
  const s3 = await page.evaluate(() => KRPG.doublePark.cur().moves);
  if (s3 !== 0) throw Error("undo " + s3);
  await click(`#doublepark button[data-car="${mv.k}"]`);
  await click(`#doublepark button[data-dir="${mv.d}"]`);
  await click('#doublepark button[data-go="reset"]');
  const r0 = await page.evaluate(() => KRPG.doublePark.cur().moves);
  if (r0 !== 0) throw Error("reset " + r0);
  await click('#doublepark button[data-go="hint"]');
  const h = await page.evaluate(() => ({ m: KRPG.doublePark.cur().moves, hb: !!document.querySelector('#doublepark button[data-go="hint"]'), say: document.querySelector("#doublepark .say")?.textContent }));
  if (h.m !== 1 || h.hb || !/막은 차/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/doublepark.png` });
  for (let g = 0; g < 60; g++) {
    const s = await page.evaluate(() => { const c = KRPG.doublePark.cur(); if (!c) return null; return KRPG.doublePark.solve(c.cs)[0]; });
    if (!s) break;
    await click(`#doublepark button[data-car="${s[0]}"]`);
    for (let k = 0; k < Math.abs(s[1]); k++) await click(`#doublepark button[data-dir="${s[1] > 0 ? 1 : -1}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __dp.slice(), cur: KRPG.doublePark.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#doublepark .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 19000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
