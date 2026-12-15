// 자동차 실험동 감속기(기어비): rpm, ways(답 하나), make, 고르기, 걸기, 빼기, 빈 자리, 헛돎, 틀린 속도, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gearbox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gearboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gearBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.gearBox, bad = [];
    if (G.rpm([[20, 40], [15, 45]]) !== 120 || G.ways([20, 40, 15, 45], 2, 120).size !== 1 || G.ways([20, 40, 15, 45], 2, 100).size) bad.push("rpm");
    const m = G.make("x1"); if (!m || m[0].k !== 2 || m[1].k !== 3 || G.ways(m[1].tray, 3, m[1].target).size !== 1 || m[1].sol.some(([a, b]) => a === b)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gb = []; KRPG.on("gearBox", e => __gb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gearBox.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#gearbox button[data-mate="${a.id}"]`);
  await click('#gearbox button[data-go="start"]');
  await click('#gearbox button[data-tray="0"]'); await click('#gearbox button[data-slot="0"]');
  let b = await page.evaluate(() => KRPG.gearBox.cur().b);
  if (b.at[0] !== 0) throw Error("on " + JSON.stringify(b));
  await click('#gearbox button[data-slot="0"]');
  b = await page.evaluate(() => KRPG.gearBox.cur().b);
  if (b.at[0] !== -1) throw Error("off " + JSON.stringify(b));
  await click('#gearbox button[data-go="check"]');
  let s = await page.evaluate(() => ({ miss: KRPG.gearBox.cur().miss, say: document.querySelector("#gearbox .say")?.textContent }));
  if (s.miss || !/빈 자리/.test(s.say || "")) throw Error("blank " + JSON.stringify(s));
  // 틀린 배치: 바구니 순서대로 다 걸기(맞으면 앞뒤 바꿈)
  await page.evaluate(() => { const c = KRPG.gearBox.cur(), P = c.ps[0]; c.b.at = P.tray.slice(0, 4).map((_, j) => j); const st = [[P.tray[0], P.tray[1]], [P.tray[2], P.tray[3]]]; if (st.every(([x, y]) => x + y === 60) && Math.abs(KRPG.gearBox.rpm(st) - P.target) < 1e-6) c.b.at = [1, 0, 2, 3]; KRPG.gearBox.open(); });
  await page.screenshot({ path: `${out}/gearbox.png` });
  await click('#gearbox button[data-go="check"]');
  s = await page.evaluate(() => ({ miss: KRPG.gearBox.cur().miss, say: document.querySelector("#gearbox .say")?.textContent }));
  if (s.miss !== 1 || !/헛돈다|목표랑 다르다/.test(s.say || "")) throw Error("wrong " + JSON.stringify(s));
  await click('#gearbox button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.gearBox.cur(); return { hb: !!document.querySelector('#gearbox button[data-go="hint"]'), hinted: c.hinted, say: document.querySelector("#gearbox .say")?.textContent }; });
  if (h.hb || h.hinted !== 0 || !/단은 내가 걸었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let r = 0; r < 2; r++) {
    await click('#gearbox button[data-go="reset"]');
    const P = await page.evaluate(() => { const c = KRPG.gearBox.cur(); return c.ps[c.i]; });
    const used = new Set();
    for (let s2 = 0; s2 < P.k; s2++) for (let q = 0; q < 2; q++) { const t = P.sol[s2][q], j = P.tray.findIndex((x, k) => x === t && !used.has(k)); used.add(j); await click(`#gearbox button[data-tray="${j}"]`); await click(`#gearbox button[data-slot="${s2 * 2 + q}"]`); }
    if (r === 1) await page.screenshot({ path: `${out}/gearbox2.png` });
    await click('#gearbox button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __gb.slice(), cur: KRPG.gearBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#gearbox .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
