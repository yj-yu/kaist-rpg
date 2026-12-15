// 화학 반응식 계수 맞추기: parse(괄호), tally, solve, make, − + 단추, 안 맞는 원소 점검, 배수 점검, 친구 한 번, 별, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.eqbalance.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&eqbalanceany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.eqBalance && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.eqBalance, bad = [];
    if (JSON.stringify(T.parse("Ca3(PO4)2")) !== '{"Ca":3,"P":2,"O":8}') bad.push("parse");
    const Q = [["CH4", "O2"], ["CO2", "H2O"]], t = T.tally(Q, [1, 2, 1, 2]);
    if (t.O.join() !== "4,4" || t.H.join() !== "4,4" || T.solve(Q).join() !== "1,2,1,2") bad.push("tally");
    if (T.solve([["C4H10", "O2"], ["CO2", "H2O"]]).join() !== "2,13,8,10") bad.push("butane");
    const m = T.make("x1"); if (!m || m.some(p => !p.sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__eq = []; KRPG.on("eqBalance", e => __eq.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.eqBalance.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#eqbalance button[data-mate="${a.id}"]`);
  await click('#eqbalance button[data-go="start"]');
  // 정답의 두 배로 맞추면 배수 점검
  const sol0 = await page.evaluate(() => KRPG.eqBalance.cur().ps[0].sol);
  for (let k = 0; k < sol0.length; k++) for (let t = 1; t < sol0[k] * 2; t++) await click(`#eqbalance button[data-up="${k}"]`);
  await click('#eqbalance button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.eqBalance.cur().miss, co: KRPG.eqBalance.cur().co.join(), say: document.querySelector("#eqbalance .say")?.textContent }));
  if (c1.miss !== 1 || c1.co !== sol0.map(x => x * 2).join() || !/2로 나뉘어요/.test(c1.say || "")) throw Error("double " + JSON.stringify(c1));
  await click('#eqbalance button[data-go="reset"]');
  await click('#eqbalance button[data-dn="0"]');
  await click('#eqbalance button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.eqBalance.cur(); return { hb: !!document.querySelector('#eqbalance button[data-go="hint"]'), say: document.querySelector("#eqbalance .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/한 군데에만 나오는/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/eqbalance.png` });
  await click('#eqbalance button[data-go="reset"]');
  for (let k = 0; k < sol0.length; k++) for (let t = 1; t < sol0[k]; t++) await click(`#eqbalance button[data-up="${k}"]`);
  await click('#eqbalance button[data-go="check"]');
  // 둘째 식: 하나 틀리게 점검 두 번(별 없음) 뒤 정답
  const sol1 = await page.evaluate(() => KRPG.eqBalance.cur().ps[1].sol);
  await click('#eqbalance button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ i: KRPG.eqBalance.cur().i, miss: KRPG.eqBalance.cur().miss, say: document.querySelector("#eqbalance .say")?.textContent }));
  if (c2.i !== 1 || c2.miss !== 1 || !/안 맞는 원소/.test(c2.say || "")) throw Error("off " + JSON.stringify(c2));
  for (let k = 0; k < sol1.length; k++) for (let t = 1; t < sol1[k]; t++) await click(`#eqbalance button[data-up="${k}"]`);
  await page.screenshot({ path: `${out}/eqbalance2.png` });
  await click('#eqbalance button[data-go="check"]');
  const r = await page.evaluate(id => ({ ev: __eq.slice(), cur: KRPG.eqBalance.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#eqbalance .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
