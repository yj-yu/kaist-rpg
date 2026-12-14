// 갑천 캠핑장 텐트 자리: valid(짝, 붙음, 줄 수), solveAll(답 하나), 칸 돌리기, 틀린 확인, 친구 한 칸, 두 번째 확인에 맞으면 별 하나, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.tentplot.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&tentplotany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.tentPlot && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.tentPlot, bad = [];
    // 나무 0, 2 / 텐트 6, 8 (아래)
    const P = { trees: [0, 2], rows: [0, 2, 0, 0, 0, 0], cols: [1, 0, 1, 0, 0, 0] };
    if (!T.valid(P, [6, 8])) bad.push("ok");
    if (T.valid(P, [6, 7])) bad.push("touch");
    if (T.valid({ trees: [0], rows: [0, 0, 0, 0, 0, 1], cols: [1, 0, 0, 0, 0, 0] }, [30])) bad.push("pair");
    const m = T.make("x1"); if (!m || T.solveAll(m, 3).length !== 1 || !T.valid(m, m.ans)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__tp = []; KRPG.on("tentPlot", e => __tp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.tentPlot.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#tentplot button[data-mate="${a.id}"]`);
  await click('#tentplot button[data-go="start"]');
  const ans = await page.evaluate(() => KRPG.tentPlot.cur().P.ans);
  await click('#tentplot button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.tentPlot.cur().mark.filter(m => m === 1).length, hb: !!document.querySelector('#tentplot button[data-go="hint"]'), say: document.querySelector("#tentplot .say")?.textContent }));
  if (h.n !== 1 || h.hb || !/말뚝/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  // 틀린 확인 한 번
  await click('#tentplot button[data-go="check"]');
  const w = await page.evaluate(() => ({ cur: !!KRPG.tentPlot.cur(), say: document.querySelector("#tentplot .say")?.textContent }));
  if (!w.cur || !/틀렸/.test(w.say || "")) throw Error("wrong " + JSON.stringify(w));
  // 텐트를 치고, 잔디 표시 한 칸 돌려 보기
  for (const i of ans.slice(1)) await click(`#tentplot button[data-cell="${i}"]`);
  const free = await page.evaluate(a => { const c = KRPG.tentPlot.cur(); return [...Array(36).keys()].find(i => !c.P.trees.includes(i) && !a.includes(i)); }, ans);
  await click(`#tentplot button[data-cell="${free}"]`); await click(`#tentplot button[data-cell="${free}"]`);
  if (await page.evaluate(i => KRPG.tentPlot.cur().mark[i], free) !== 2) throw Error("grass");
  await page.screenshot({ path: `${out}/tentplot.png` });
  await click('#tentplot button[data-go="check"]');
  const r = await page.evaluate(id => ({ ev: __tp.slice(), cur: KRPG.tentPlot.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#tentplot .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 1 || e.checks !== 2 || e.pay !== 15500 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
