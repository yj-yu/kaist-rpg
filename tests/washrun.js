// 빨래방 대행: span(세탁, 건조), johnson이 가장 빠름, make(맡은 순서, 세탁 짧은 순 손해), 하나 빼기, 친구 다음 보따리, 존슨 순서 → 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.washrun.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&washrunany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.washRun && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const Q = KRPG.washRun, bad = [];
    const P = { j: [{ w: 30, d: 10 }, { w: 10, d: 40 }] };
    if (Q.span(P, [0, 1]).end !== 80 || Q.span(P, [1, 0]).end !== 60 || Q.johnson({ j: [...P.j, { w: 20, d: 20 }, { w: 20, d: 20 }, { w: 20, d: 20 }, { w: 20, d: 20 }] })[0] !== 1) bad.push("span"); // 0: 세탁 0~30 건조 30~40, 1: 세탁 30~40 건조 40~80
    const pm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => pm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
    for (let s = 0; s < 3; s++) { const M = Q.make("t" + s); if (!M || Math.min(...pm([0, 1, 2, 3, 4, 5]).map(o => Q.span(M, o).end)) !== M.best || Q.span(M, [0, 1, 2, 3, 4, 5]).end < M.best + 20) bad.push("mk" + s); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__wr = []; KRPG.on("washRun", e => __wr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.washRun.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#washrun button[data-mate="${a.id}"]`);
  await click('#washrun button[data-go="start"]');
  await click('#washrun button[data-go="hint"]');
  const J = await page.evaluate(() => { const c = KRPG.washRun.cur(); return { ord: c.ord.slice(), j: KRPG.washRun.johnson(c.P) }; });
  if (J.ord.length !== 1 || J.ord[0] !== J.j[0]) throw Error("hint " + JSON.stringify(J));
  if (await page.evaluate(() => KRPG.washRun.undo())) throw Error("undo friend");
  const wrong = J.j.slice(1).reverse()[0];
  await click(`#washrun button[data-job="${wrong}"]`); await click('#washrun button[data-go="undo"]');
  for (const j of J.j.slice(1)) await click(`#washrun button[data-job="${j}"]`);
  await page.screenshot({ path: `${out}/washrun.png` });
  await click('#washrun button[data-go="done"]');
  const r = await page.evaluate(id => ({ ev: __wr.slice(), cur: KRPG.washRun.cur(), p: KRPG.bonds.score(id), st: KRPG.washRun.state, say: document.querySelector("#washrun .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 19000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
