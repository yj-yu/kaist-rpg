// 송촌동 공원 평상(배틀십): boats, valid, solve, make, 칸 누르기(평상, 빈 땅, 지움), 정해진 칸 잠김, 빈 판, 틀림, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.parkdeck.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&parkdeckany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.parkDeck && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#parkdeck g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.parkDeck, bad = [];
    // 3x3: 위 두 칸 가로, 왼쪽 아래 하나, 오른쪽 아래 하나 / 2x2 ㄱ자는 곧지 않음
    if (F.boats(3, [1, 1, 0, 0, 0, 0, 1, 0, 1]).join() !== "2,1,1" || F.boats(2, [1, 1, 1, 0]).join() !== "-1") bad.push("boats");
    const m = F.make("x1"), P = m && m[0];
    if (!m || P.n !== 6 || m[1].n !== 7 || !F.valid(P, P.sol) || F.solve(P).cnt !== 1 || F.solve(m[1]).cnt !== 1) bad.push("make");
    else { const g = P.sol.slice(), q = g.indexOf(0); g[q] = 1; if (F.valid(P, g)) bad.push("valid"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("parkDeck", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.parkDeck.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#parkdeck button[data-mate="${a.id}"]`);
  await click('#parkdeck button[data-go="start"]');
  await click('#parkdeck button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.parkDeck.cur().miss, say: document.querySelector("#parkdeck .say")?.textContent }));
  if (r0.miss || !/하나도 안 놓았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const c = KRPG.parkDeck.cur(), P = c.ps[0], lk = new Set(P.show.map(s => s[0])); let f = -1, w = -1; for (let p = 0; p < P.n * P.n; p++) { if (lk.has(p)) continue; if (f < 0) f = p; if (w < 0 && !P.sol[p]) w = p; } return { f, w, show: P.show.length ? P.show[0][0] : -1 }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(t.f); seq.push(await page.evaluate(p => KRPG.parkDeck.cur().g[p], t.f)); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  if (t.show >= 0) { const r = await page.evaluate(p => KRPG.parkDeck.tap(p), t.show); if (r !== null) throw Error("locked"); }
  await sq(t.w);
  await click('#parkdeck button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.parkDeck.cur().miss, say: document.querySelector("#parkdeck .say")?.textContent }));
  if (r0.miss !== 1 || !/줄 숫자가 다르거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#parkdeck button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.parkDeck.cur(); return { hb: !!document.querySelector('#parkdeck button[data-go="hint"]'), say: document.querySelector("#parkdeck .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/평상 하나는 내가 놓고/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/parkdeck.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.parkDeck.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !!P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/parkdeck2.png` });
    await click('#parkdeck button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.parkDeck.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#parkdeck .say")?.textContent, st: KRPG.parkDeck.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
