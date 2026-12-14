// 교신 복구(카쿠로): runs, verdict(빈칸, 겹침, 합), count 답 하나, 칸 고르고 숫자, 고정 칸, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.downlink.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&downlinkany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.downLink && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.downLink, bad = [];
    const t = ["..", ".."], R = T.runs(t); if (R.length !== 4) bad.push("runs " + R.length);
    // 1 2 / 2 1 -> 가로 3,3 세로 3,3: 답 둘
    if (T.count(t, [3, 3, 3, 3]).sols !== 2) bad.push("count2");
    if (T.count(t, [3, 3, 3, 3], [1, 0, 0, 0]).sols !== 1) bad.push("count1");
    const P = { t, sums: [3, 3, 3, 3] };
    if (T.verdict(P, [1, 2, 2, 0]).empty !== 3) bad.push("empty");
    if (T.verdict(P, [1, 1, 2, 2]).dup == null) bad.push("dup");
    if (!T.verdict(P, [1, 2, 2, 1]).ok) bad.push("ok");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.count(p.t, p.sums, p.given).sols !== 1 || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__dl = []; KRPG.on("downLink", e => __dl.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.downLink.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#downlink button[data-mate="${a.id}"]`);
  await click('#downlink button[data-go="start"]');
  const P0 = await page.evaluate(() => { const c = KRPG.downLink.cur(), P = c.ps[0]; return { free: P.sol.findIndex((x, i) => x && !P.given[i]), fixed: P.given.findIndex(x => x) }; });
  if (P0.fixed >= 0) { const r = await page.evaluate(c => KRPG.downLink.pick(c), P0.fixed); if (r !== null) throw Error("fixed pick"); }
  await click(`#downlink button[data-cell="${P0.free}"]`); await click('#downlink button[data-d="7"]');
  const p1 = await page.evaluate(c => KRPG.downLink.cur().v[c], P0.free);
  await click('#downlink button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.downLink.cur().miss, say: document.querySelector("#downlink .say")?.textContent }));
  if (p1 !== 7 || c1.miss !== 1 || !/빈 칸/.test(c1.say || "")) throw Error("put " + JSON.stringify([p1, c1]));
  await click('#downlink button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#downlink button[data-go="hint"]'), say: document.querySelector("#downlink .say")?.textContent }));
  if (h.hb || !/그런 데부터/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/downlink.png` });
  for (let g = 0; g < 2; g++) {
    const st = await page.evaluate(() => { const c = KRPG.downLink.cur(), P = c.ps[c.i]; return { sol: P.sol, given: P.given, v: c.v.slice() }; });
    for (let c = 0; c < st.sol.length; c++) if (st.sol[c] && !st.given[c] && st.v[c] !== st.sol[c]) { await click(`#downlink button[data-cell="${c}"]`); await click(`#downlink button[data-d="${st.sol[c]}"]`); }
    if (g === 1) await page.screenshot({ path: `${out}/downlink2.png` });
    await click('#downlink button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __dl.slice(), cur: KRPG.downLink.cur(), p: KRPG.bonds.score(id), st: KRPG.downLink.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || r.st.earned !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
