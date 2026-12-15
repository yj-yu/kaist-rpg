// 작은도서관 책 수레 정리(볼 소트): solve, naive, make, 집기, 내려놓기, 못 올림, 되돌리기, 횟수 넘김, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bookstack.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bookstackany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bookStack && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const mv = async (a, b) => { await click(`#bookstack button[data-col="${a}"]`); await click(`#bookstack button[data-col="${b}"]`); };
  const v = await page.evaluate(() => {
    const B = KRPG.bookStack, bad = [];
    if (B.solve([[0, 1], [1, 0], []], 2)?.opt !== 3) bad.push("solve3");
    if (B.solve([[0, 0], [1, 1], []], 2)?.opt !== 0) bad.push("solve0");
    const m = B.make("x1"); if (!m || m[0].T.length !== 5 || m[1].T.length !== 6 || m[1].lim !== m[1].opt + 2 || B.naive(m[0].T, 4, m[0].lim) <= m[0].lim) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bs = []; KRPG.on("bookStack", e => __bs.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bookStack.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bookstack button[data-mate="${a.id}"]`);
  await click('#bookstack button[data-go="start"]');
  // 다른 색 위에는 못 올림
  const T0 = await page.evaluate(() => KRPG.bookStack.cur().b.T);
  const pair = (() => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j && T0[i].at(-1) !== T0[j].at(-1)) return [i, j]; })();
  await mv(...pair);
  let b = await page.evaluate(() => KRPG.bookStack.cur().b);
  if (b.log.length || b.hold !== -1 || !/못 올려요/.test(await page.evaluate(() => document.querySelector("#bookstack .say")?.textContent || ""))) throw Error("bad " + JSON.stringify(b));
  await mv(0, 3);
  b = await page.evaluate(() => KRPG.bookStack.cur().b);
  if (b.log.length !== 1 || b.T[3].length !== 1) throw Error("move " + JSON.stringify(b));
  await page.screenshot({ path: `${out}/bookstack.png` });
  await click('#bookstack button[data-go="undo"]');
  b = await page.evaluate(() => KRPG.bookStack.cur().b);
  if (b.log.length || b.T[3].length) throw Error("undo " + JSON.stringify(b));
  // 빈 칸 둘 사이를 오가다 횟수를 넘긴다
  await mv(0, 3);
  for (let k = 0; k < 30; k++) {
    const miss = await page.evaluate(() => KRPG.bookStack.cur().miss); if (miss) break;
    const T = await page.evaluate(() => KRPG.bookStack.cur().b.T);
    if (T[3].length) await mv(3, 4); else await mv(4, 3);
  }
  const t1 = await page.evaluate(() => ({ miss: KRPG.bookStack.cur().miss, n: KRPG.bookStack.cur().b.log.length, say: document.querySelector("#bookstack .say")?.textContent }));
  if (t1.miss !== 1 || t1.n || !/팔이 후들/.test(t1.say || "")) throw Error("tired " + JSON.stringify(t1));
  await click('#bookstack button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.bookStack.cur(); return { hb: !!document.querySelector('#bookstack button[data-go="hint"]'), say: document.querySelector("#bookstack .say")?.textContent, hinted: c.hinted, hold: c.b.hold }; });
  if (h.hb || h.hinted !== 0 || h.hold < 0 || !/빈 칸은 아껴/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.evaluate(() => { KRPG.bookStack.cur().b.hold = -1; });
  for (let g = 0; g < 2; g++) {
    for (let k = 0; k < 30; k++) {
      const m = await page.evaluate(gi => { const c = KRPG.bookStack.cur(); if (!c || c.i !== gi) return null; return KRPG.bookStack.solve(c.b.T, c.ps[c.i].cap).first; }, g);
      if (!m) break;
      if (g === 1 && k === 5) await page.screenshot({ path: `${out}/bookstack2.png` });
      await mv(m[0], m[1]);
    }
  }
  const r = await page.evaluate(id => ({ ev: __bs.slice(), cur: KRPG.bookStack.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bookstack .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
