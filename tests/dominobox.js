// 나눔관 도미노 상자(도미노사): solve(답 하나), valid(겹친 짝), make, 묶기, 풀기, 틀린 점검, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dominobox.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dominoboxany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dominoBox && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const D = KRPG.dominoBox, bad = [];
    // 0 1 / 1 0 (2x2): 가로 둘이면 0-1 두 번, 세로 둘이면 0-1 두 번 -> 풀이 없음. 0 0 / 1 1: 가로(0-0, 1-1) 하나
    if (D.solve([0, 1, 1, 0], 2, 2, 5).cnt !== 0 || D.solve([0, 0, 1, 1], 2, 2, 5).cnt !== 1) bad.push("solve");
    const w = D.valid([0, 1, 0, 1], [1, 0, 3, 2]); if (w.ok || w.dup.size !== 4 || !w.full) bad.push("valid");
    const m = D.make("x1"); if (!m || m[0].W * m[0].H !== 30 || m[1].W * m[1].H !== 42 || D.solve(m[1].g, 7, 6, 2).cnt !== 1 || !D.valid(m[1].g, m[1].ans).ok) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__db = []; KRPG.on("dominoBox", e => __db.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dominoBox.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.balance?.() ?? KRPG.wallet?.state?.cash ?? null };
  });
  await click(`#dominobox button[data-mate="${a.id}"]`);
  await click('#dominobox button[data-go="start"]');
  await click('#dominobox button[data-cell="0"]');
  await click('#dominobox button[data-cell="1"]');
  let m = await page.evaluate(() => KRPG.dominoBox.cur().mate.slice(0, 2));
  if (m[0] !== 1 || m[1] !== 0) throw Error("pair " + m);
  await page.screenshot({ path: `${out}/dominobox.png` });
  await click('#dominobox button[data-cell="1"]');
  m = await page.evaluate(() => KRPG.dominoBox.cur().mate.slice(0, 2));
  if (m[0] !== -1 || m[1] !== -1) throw Error("unpair " + m);
  await click('#dominobox button[data-go="check"]');
  const t1 = await page.evaluate(() => ({ miss: KRPG.dominoBox.cur().miss, say: document.querySelector("#dominobox .say")?.textContent }));
  if (t1.miss !== 1 || !/안 묶인 칸/.test(t1.say || "")) throw Error("check " + JSON.stringify(t1));
  await click('#dominobox button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.dominoBox.cur(); return { hb: !!document.querySelector('#dominobox button[data-go="hint"]'), n: c.mate.filter(x => x >= 0).length, hinted: c.hinted, say: document.querySelector("#dominobox .say")?.textContent }; });
  if (h.hb || h.n !== 2 || h.hinted !== 0 || !/구석 칸/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (let g = 0; g < 2; g++) {
    const ans = await page.evaluate(() => { const c = KRPG.dominoBox.cur(); return { ans: c.ps[c.i].ans, mate: c.mate }; });
    for (let i = 0; i < ans.ans.length; i++) {
      const j = ans.ans[i]; if (j < i || ans.mate[i] === j) continue;
      await click(`#dominobox button[data-cell="${i}"]`); await click(`#dominobox button[data-cell="${j}"]`);
    }
    if (g === 1) await page.screenshot({ path: `${out}/dominobox2.png` });
    await click('#dominobox button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __db.slice(), cur: KRPG.dominoBox.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dominobox .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || !/이상 없음/.test(r.say || "")) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
