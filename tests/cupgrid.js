// 성실관 환영회 컵케이크 탁자(Sujiko): sums, valid, solve, greedy, make, 탁자 고르기, 숫자 놓기, 틀림, 처음부터, 친구 한 번(탁자 둘), 두 판, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.cupgrid.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&cupgridany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.cupGrid && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#cupgrid g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.cupGrid, bad = [], G = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    // 1+2+4+5=12, 2+3+5+6=16, 4+5+7+8=24, 5+6+8+9=28
    if (F.sums(G).join() !== "12,16,24,28") bad.push("sums");
    if (!F.valid(G, [12, 16, 24, 28]) || F.valid([1, 1, 3, 4, 5, 6, 7, 8, 9], [11, 16, 24, 28]) || F.valid(G, [12, 16, 24, 27])) bad.push("valid");
    if (F.solve([12, 16, 24, 28], G, 3).length !== 1 || F.solve([12, 16, 24, 28], new Array(9).fill(0), 99).length < 2) bad.push("solve");
    // 다 주어진 판은 쉬운 길도 맞음
    if (!F.greedy([12, 16, 24, 28], G)) bad.push("greedy");
    const m = F.make("x1");
    if (!m || m[0].giv.filter(Boolean).length !== 3 || m[1].giv.filter(Boolean).length !== 2 || m.some(P => F.solve(P.clue, P.giv, 2).length !== 1 || F.greedy(P.clue, P.giv) || !F.valid(P.sol, P.clue))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("cupGrid", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.cupGrid.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#cupgrid button[data-mate="${a.id}"]`);
  await click('#cupgrid button[data-go="start"]');
  const P0 = await page.evaluate(() => KRPG.cupGrid.cur().ps[0]);
  const empty = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(p => !P0.giv[p]);
  // 주어진 탁자는 못 고름
  const gv = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(p => P0.giv[p]);
  if (await page.evaluate(p => KRPG.cupGrid.sel(p), gv) !== false) throw Error("given sel");
  // 빈 칸 남기고 확인
  await click('#cupgrid button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.cupGrid.cur().miss, say: document.querySelector("#cupgrid .say")?.textContent }));
  if (r0.miss !== 0 || !/빈 탁자/.test(r0.say || "")) throw Error("empty " + JSON.stringify(r0));
  // 같은 수를 다른 탁자에 놓으면 앞 탁자가 비워짐
  await sq(empty[0]); await click('#cupgrid button[data-pick="7"]');
  await sq(empty[1]); await click('#cupgrid button[data-pick="7"]');
  r0 = await page.evaluate(e => { const g = KRPG.cupGrid.cur().g; return [g[e[0]], g[e[1]]]; }, empty);
  if (P0.giv.includes(7) ? r0.join() !== "0,0" : r0.join() !== "0,7") throw Error("dup " + JSON.stringify(r0));
  await click('#cupgrid button[data-go="reset"]');
  if (await page.evaluate(() => KRPG.cupGrid.cur().g.filter(Boolean).length) !== 3) throw Error("reset");
  await click('#cupgrid button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.cupGrid.cur(), P = c.ps[0]; return { ok: c.g.filter((v, p) => v && v === P.sol[p]).length, hb: !!document.querySelector('#cupgrid button[data-go="hint"]'), say: document.querySelector("#cupgrid .say")?.textContent, hinted: c.hinted }; });
  if (h.ok !== 5 || h.hb || h.hinted !== 0 || !/내가 맞춰 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/cupgrid.png` });
  // 첫 판: 남은 칸 하나를 틀리게(두 칸 맞바꿈) 놓고 확인해서 틀림 하나
  const fill = async (wrong) => {
    const st = await page.evaluate(() => { const c = KRPG.cupGrid.cur(); return { sol: c.ps[c.i].sol, giv: c.ps[c.i].giv, g: c.g }; });
    const todo = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(p => !st.giv[p]);
    const want = st.sol.slice();
    if (wrong) { const [x, y] = todo.slice(-2); [want[x], want[y]] = [want[y], want[x]]; }
    for (const p of todo) { if (st.g[p] === want[p]) continue; await sq(p); await click(`#cupgrid button[data-pick="${want[p]}"]`); }
    await click('#cupgrid button[data-go="check"]');
  };
  await fill(true);
  r0 = await page.evaluate(() => ({ miss: KRPG.cupGrid.cur().miss, i: KRPG.cupGrid.cur().i, say: document.querySelector("#cupgrid .say")?.textContent }));
  if (r0.miss !== 1 || r0.i !== 0 || !/안 맞는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await fill(false);
  if (await page.evaluate(() => KRPG.cupGrid.cur()?.i) !== 1) throw Error("board2");
  await sq(await page.evaluate(() => KRPG.cupGrid.cur().ps[1].giv.findIndex(v => !v)));
  await page.screenshot({ path: `${out}/cupgrid2.png` });
  await fill(false);
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.cupGrid.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#cupgrid .say")?.textContent, st: KRPG.cupGrid.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || e.pay !== 18000 || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
