// 중앙시장 야시장 매대 나누기(Palisade): fences, regions, valid, solve, make, 줄 치고 걷기, 빈 판, 틀림, 친구 한 번(매대 하나), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stallplan.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stallplanany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stallPlan && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const edge = e => page.evaluate(e => { const g = document.querySelector(`#stallplan g[data-edge="${e}"]`); if (!g) throw Error("no edge" + e); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, e);
  const v = await page.evaluate(() => {
    const F = KRPG.stallPlan, bad = [];
    // 2x2를 가로 둘로: 0 0 / 1 1. 칸마다 줄 셋(바깥 둘 + 가운데 하나)
    const reg = [0, 0, 1, 1];
    if (F.fences(2, reg, 0) !== 3 || F.fences(2, [0, 0, 0, 0], 0) !== 2) bad.push("fences");
    const r = F.regions(2, ["v0", "v1"]); if (r.reg.join() !== "0,0,1,1" || r.stray.length) bad.push("regions");
    if (F.regions(2, ["v0"]).stray.join() !== "v0") bad.push("stray");
    if (!F.valid(2, 2, reg, [3, -1, -1, -1]) || F.valid(2, 2, [0, 1, 0, 1], [3, -1, -1, -1].map((c, i) => i ? -1 : 2)) || F.valid(2, 2, [0, 0, 0, 1], [-1, -1, -1, -1])) bad.push("valid");
    // 2x2를 두 칸씩: 가로, 세로 두 가지. 4x4 네 칸 조각 깔기는 117가지
    if (F.solve(2, 2, [-1, -1, -1, -1], 9).length !== 2 || F.solve(4, 4, new Array(16).fill(-1), 999).length !== 117) bad.push("solve");
    const m = F.make("x1");
    if (!m || m[0].n !== 5 || m[0].k !== 5 || m[1].n !== 6 || m[1].k !== 4 || F.solve(6, 4, m[1].clue, 2).length !== 1 || !F.valid(6, 4, m[1].sol, m[1].clue)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("stallPlan", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stallPlan.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stallplan button[data-mate="${a.id}"]`);
  await click('#stallplan button[data-go="start"]');
  await click('#stallplan button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.stallPlan.cur().miss, say: document.querySelector("#stallplan .say")?.textContent }));
  if (r0.miss || !/줄을 하나도 안 쳤어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  await edge("h0"); await edge("v0"); await edge("h0");
  r0 = await page.evaluate(() => KRPG.stallPlan.cur().E.join());
  if (r0 !== "v0") throw Error("edge " + r0);
  if (await page.evaluate(() => KRPG.stallPlan.tapEdge("h4")) !== null) throw Error("edge range");
  await click('#stallplan button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.stallPlan.cur().miss, say: document.querySelector("#stallplan .say")?.textContent }));
  if (r0.miss !== 1 || !/고개를 젓는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#stallplan button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.stallPlan.cur(); return { n: c.E.length, hb: !!document.querySelector('#stallplan button[data-go="hint"]'), say: document.querySelector("#stallplan .say")?.textContent, hinted: c.hinted }; });
  if (h.n < 2 || h.hb || h.hinted !== 0 || !/매대 하나는 내가 둘러 쳤어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/stallplan.png` });
  for (let k = 0; k < 2; k++) {
    const want = await page.evaluate(() => { const c = KRPG.stallPlan.cur(), P = c.ps[c.i], n = P.n, out = []; for (let p = 0; p < n * n; p++) { if (p % n < n - 1 && P.sol[p] !== P.sol[p + 1]) out.push("h" + p); if (p < n * n - n && P.sol[p] !== P.sol[p + n]) out.push("v" + p); } return { want: out, have: c.E.slice() }; });
    for (const e of want.have) if (!want.want.includes(e)) await edge(e);
    for (const e of want.want) if (!want.have.includes(e)) await edge(e);
    if (k === 1) await page.screenshot({ path: `${out}/stallplan2.png` });
    await click('#stallplan button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.stallPlan.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stallplan .say")?.textContent, st: KRPG.stallPlan.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
