// fMRI 실험 순서 짜기: 윌리엄스 방진 규칙, make(답 하나, 정답 규칙 0), 표 1은 틀린 제출 뒤 친구 한 칸 + 바로잡아 별 하나, 표 2는 첫 제출에 별 둘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.counterbal.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&counterbalany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.counterBal && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.counterBal, bad = [];
    if (P.check(P.williams(4)) || P.check(P.williams(6))) bad.push("w");
    if (P.check([[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]]) === 0) bad.push("cyclic"); // 순환 방진은 짝이 겹침
    for (let s = 0; s < 8; s++) P.make("t" + s).forEach(q => { if (P.check(q.sol) || P.count(q.given, 3) !== 1) bad.push("mk" + s); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__cb = []; KRPG.on("counterBal", e => __cb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.counterBal.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#counterbal button[data-mate="${a.id}"]`);
  await click('#counterbal button[data-go="start"]');
  const fill = async () => {
    const todo = await page.evaluate(() => { const C = KRPG.counterBal.cur(), q = C.qs[C.i], out = []; for (let i = 0; i < q.n; i++) for (let j = 0; j < q.n; j++) if (!C.fixed[i][j]) { const x = C.g[i][j], want = q.sol[i][j]; const steps = ((want - (x == null ? -1 : x)) + q.n + 1) % (q.n + 1); out.push([i + ":" + j, steps]); } return out; });
    for (const [cell, k] of todo) for (let t = 0; t < k; t++) await click(`#counterbal button[data-cell="${cell}"]`);
  };
  // 표 1: 빈칸 하나에 틀린 값으로 제출 → 다시
  await page.evaluate(() => { const C = KRPG.counterBal.cur(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!C.fixed[i][j]) C.g[i][j] = C.qs[0].sol[i][j]; });
  await page.evaluate(() => { const C = KRPG.counterBal.cur(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!C.fixed[i][j]) { C.g[i][j] = (C.g[i][j] + 1) % 4; return; } });
  await click('#counterbal button[data-go="submit"]');
  const s1 = await page.evaluate(() => ({ say: document.querySelector("#counterbal .say")?.textContent || "", tries: KRPG.counterBal.cur().tries, i: KRPG.counterBal.cur().i }));
  if (s1.tries !== 1 || s1.i !== 0 || !/규칙|rule/.test(s1.say)) throw Error("again " + JSON.stringify(s1));
  await click('#counterbal button[data-go="hint"]');
  await fill();
  await click('#counterbal button[data-go="submit"]');
  await fill();
  await page.screenshot({ path: `${out}/counterbal.png` });
  await click('#counterbal button[data-go="submit"]');
  const r = await page.evaluate(id => ({ ev: __cb.slice(), cur: KRPG.counterBal.cur(), p: KRPG.bonds.score(id), last: KRPG.counterBal.state.last, say: document.querySelector("#counterbal .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 18500) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
