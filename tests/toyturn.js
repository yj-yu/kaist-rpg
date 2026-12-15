// 용전 장난감 도서관 회전 퍼즐(Twiddle): rot, dist, next, greedy, make, 손잡이 돌리기, 처음부터, 친구 한 번(다음 한 번), 가장 짧은 길로 두 판, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.toyturn.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&toyturnany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.toyTurn && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const knob = b => page.evaluate(b => { const g = document.querySelector(`#toyturn g[data-blk="${b}"]`); if (!g) throw Error("no blk" + b); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, b);
  const v = await page.evaluate(() => {
    const F = KRPG.toyTurn, bad = [], G = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    // 왼위 묶음 시계 방향: 0,1,4,3 자리가 3,0,1,4 값
    if (F.rot(G, 0).join() !== "3,0,2,4,1,5,6,7,8" || F.rot(G, 3).join() !== "0,1,2,3,7,4,6,8,5") bad.push("rot");
    // 한 번 돌리면 세 번 더 돌려야 제자리, 다음 수는 같은 묶음
    const s1 = F.rot(G, 2); if (F.dist(G) !== 0 || F.dist(s1) !== 3 || F.next(s1) !== 2 || F.greedy(G, 5) !== 0) bad.push("dist");
    const m = F.make("x1");
    if (!m || m[0].opt < 5 || m[0].opt > 6 || m[1].opt < 8 || m[1].opt > 9 || F.greedy(m[1].s, 30) <= m[1].opt + 2) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("toyTurn", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.toyTurn.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#toyturn button[data-mate="${a.id}"]`);
  await click('#toyturn button[data-go="start"]');
  const s0 = await page.evaluate(() => KRPG.toyTurn.cur().s.join());
  await knob(1);
  let r0 = await page.evaluate(() => ({ s: KRPG.toyTurn.cur().s.join(), m: KRPG.toyTurn.cur().moves, e: KRPG.toyTurn.rot(KRPG.toyTurn.cur().ps[0].s, 1).join() }));
  if (r0.m !== 1 || r0.s !== r0.e) throw Error("turn " + JSON.stringify(r0));
  await click('#toyturn button[data-go="reset"]');
  r0 = await page.evaluate(() => ({ s: KRPG.toyTurn.cur().s.join(), m: KRPG.toyTurn.cur().moves }));
  if (r0.m !== 0 || r0.s !== s0) throw Error("reset " + JSON.stringify(r0));
  if (await page.evaluate(() => KRPG.toyTurn.turn(4)) !== null) throw Error("range");
  await click('#toyturn button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.toyTurn.cur(); return { m: c.moves, d: KRPG.toyTurn.dist(c.s), opt: c.ps[0].opt, hb: !!document.querySelector('#toyturn button[data-go="hint"]'), say: document.querySelector("#toyturn .say")?.textContent, hinted: c.hinted }; });
  if (h.m !== 1 || h.d !== h.opt - 1 || h.hb || h.hinted !== 0 || !/한 번은 내가 돌렸어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/toyturn.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 20; guard++) {
      const b = await page.evaluate(k => { const c = KRPG.toyTurn.cur(); if (!c || c.i !== k) return null; return KRPG.toyTurn.next(c.s); }, k);
      if (b == null) break;
      if (k === 1 && guard === 3) await page.screenshot({ path: `${out}/toyturn2.png` });
      await knob(b);
    }
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.toyTurn.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#toyturn .say")?.textContent, st: KRPG.toyTurn.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || !/처음 그림으로 돌아왔다/.test(r.say || "")) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
