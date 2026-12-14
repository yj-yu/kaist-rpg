// 외주 접수: lay/feas(마감 순서), best(전수), 욕심 셋 다 손해, 의뢰 고르기, 넘기면 접수 안 됨, 친구 한 번, 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.dueboard.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&dueboardany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.dueBoard && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.dueBoard, bad = [];
    // 이틀짜리 9(마감 2) 대 하루짜리 5+5(마감 1, 2): 둘 다 되면 10이 낫다
    const J = [{ kind: 0, len: 2, due: 2, pay: 9 }, { kind: 1, len: 1, due: 1, pay: 5 }, { kind: 2, len: 1, due: 2, pay: 5 }];
    if (T.best(J).pay !== 10 || T.feas(J, 0b011) || !T.feas(J, 0b110)) bad.push("tiny " + JSON.stringify(T.best(J)));
    const m = T.make("x1"); if (!m || m.some(p => T.best(p.J).pay !== p.best || T.naive(p.J).some(x => x >= p.best))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__db = []; KRPG.on("dueBoard", e => __db.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.dueBoard.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#dueboard button[data-mate="${a.id}"]`);
  await click('#dueboard button[data-go="start"]');
  // 다 받으면 마감을 넘김 → 접수 안 됨
  const n = await page.evaluate(() => KRPG.dueBoard.cur().ps[0].J.length);
  for (let k = 0; k < n; k++) await click(`#dueboard button[data-job="${k}"]`);
  await click('#dueboard button[data-go="submit"]');
  const s1 = await page.evaluate(() => ({ i: KRPG.dueBoard.cur().i, say: document.querySelector("#dueboard .say")?.textContent, set: KRPG.dueBoard.cur().set }));
  if (s1.i !== 0 || !/마감을 넘기는/.test(s1.say || "") || s1.set !== (1 << n) - 1) throw Error("late " + JSON.stringify(s1));
  await click('#dueboard button[data-go="hint"]');
  const h = await page.evaluate(() => ({ set: KRPG.dueBoard.cur().set, hb: !!document.querySelector('#dueboard button[data-go="hint"]'), say: document.querySelector("#dueboard .say")?.textContent }));
  if (h.set === (1 << n) - 1 || h.hb || !/여유 있는 날/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/dueboard.png` });
  await click('#dueboard button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.dueBoard.cur(); return [c.ps[c.i].sol, c.ps[c.i].J.length]; });
    for (let k = 0; k < sol[1]; k++) if (sol[0] >> k & 1) await click(`#dueboard button[data-job="${k}"]`);
    await click('#dueboard button[data-go="submit"]');
  }
  const r = await page.evaluate(id => ({ ev: __db.slice(), cur: KRPG.dueBoard.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#dueboard .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
