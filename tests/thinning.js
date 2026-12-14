// 보문산 숲 가꾸기 조사: value(겹침, 보호수), make(큰 나무부터가 손해, 최적 하나), 구획 1은 겹친 채 끝 누르기 거절 뒤 큰 나무부터 답(별 0~1), 구획 2는 친구 힌트 + 최적(별 둘), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.thinning.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&thinningany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.thinning && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.thinning, bad = [];
    const P = { t: [{ x: 10, y: 10, dbh: 20, old: false }, { x: 25, y: 10, dbh: 20, old: false }, { x: 60, y: 60, dbh: 30, old: true }] };
    if (T.value(P, 7) !== -1) bad.push("clash"); if (T.value(P, 5) !== 1300) bad.push("v"); if (T.value(P, 3) !== -1) bad.push("old");
    for (let s = 0; s < 6; s++) { const ps = T.make("t" + s); if (!ps) { bad.push("null"); continue; } ps.forEach(p => { const b = T.best(p), g = T.greedy(p); if (!(g.v < b.v)) bad.push("g" + s); }); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__th = []; KRPG.on("thinning", e => __th.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.thinning.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#thinning button[data-mate="${a.id}"]`);
  await click('#thinning button[data-go="start"]');
  await click('#thinning button[data-go="done"]');
  const s0 = await page.evaluate(() => ({ i: KRPG.thinning.cur().i, say: document.querySelector("#thinning .say")?.textContent || "" }));
  if (s0.i !== 0 || !/겹친|overlap/.test(s0.say)) throw Error("clash " + JSON.stringify(s0));
  const target = async kind => {
    const cut = await page.evaluate(kind => { const T = KRPG.thinning, c = T.cur(), p = c.ps[c.i], k = kind === "g" ? T.greedy(p).keep : T.best(p).keep; return p.t.map((t, i) => i).filter(i => !(k >> i & 1) && c.keep >> i & 1); }, kind);
    for (const i of cut) await click(`#thinning button[data-mark="${i}"]`);
  };
  await target("g");
  await click('#thinning button[data-go="done"]');
  const st1 = await page.evaluate(() => KRPG.thinning.cur().stars);
  await click('#thinning button[data-go="hint"]');
  const hinted = await page.evaluate(() => KRPG.thinning.cur().hinted);
  await target("b");
  await page.screenshot({ path: `${out}/thinning.png` });
  // SVG 나무 누르기도 되는지(눌렀다 되돌림)
  await page.evaluate(() => { const g = [...document.querySelectorAll("#thinning g[data-tree]")].find(g => !KRPG.thinning.cur().ps[1].t[+g.dataset.tree].old); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
  await page.evaluate(() => { const T = KRPG.thinning, c = T.cur(), b = T.best(c.ps[1]).keep; c.ps[1].t.forEach((t, i) => { if (((c.keep ^ b) >> i & 1)) T.mark(i); }); });
  await click('#thinning button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __th.slice(), cur: KRPG.thinning.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#thinning .say")?.textContent }), a.id);
  if (!hinted || r.ev.length !== 1 || r.ev[0].stars !== st1 + 2 || st1 > 1 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ r, st1, hinted }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
