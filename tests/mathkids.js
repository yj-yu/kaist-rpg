// 아동센터 수학 놀이: solve(규칙 안 풀이), make(더하기 빼기로는 안 됨), 카드 둘과 셈, 규칙 밖 셈 거절, 다시 하기, 넘기기, 친구 한 번, 셋 다 풀면 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mathkids.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mathkidsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mathKids && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.mathKids, bad = [];
    if (!M.solve([4, 6, 1, 1], 24)) bad.push("24");
    if (M.solve([1, 1, 1, 1], 24)) bad.push("no");
    const m = M.make("x1"); if (!m || m.some(p => !M.solve(p.cards, p.T) || M.solve(p.cards, p.T, ["+", "-"]))) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mk = []; KRPG.on("mathKids", e => __mk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mathKids.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mathkids button[data-mate="${a.id}"]`);
  await click('#mathkids button[data-go="start"]');
  // 작은 수에서 큰 수 빼기는 거절
  const pr = await page.evaluate(() => { const c = KRPG.mathKids.cur().cards; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (c[i] < c[j]) return [i, j]; return null; });
  if (pr) {
    await click(`#mathkids button[data-card="${pr[0]}"]`); await click(`#mathkids button[data-card="${pr[1]}"]`); await click('#mathkids button[data-op="-"]');
    const b = await page.evaluate(() => ({ n: KRPG.mathKids.cur().cards.length, say: document.querySelector("#mathkids .say")?.textContent }));
    if (b.n !== 4 || !/규칙/.test(b.say || "")) throw Error("bad " + JSON.stringify(b));
  }
  await click('#mathkids button[data-card="0"]'); await click('#mathkids button[data-card="1"]'); await click('#mathkids button[data-op="+"]');
  await click('#mathkids button[data-go="redo"]');
  if (await page.evaluate(() => KRPG.mathKids.cur().cards.length) !== 4) throw Error("redo");
  await click('#mathkids button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.mathKids.cur().cards.length, hb: !!document.querySelector('#mathkids button[data-go="hint"]'), say: document.querySelector("#mathkids .say")?.textContent }));
  if (h.n !== 3 || h.hb || !/더하기만/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/mathkids.png` });
  for (let k = 0; k < 3; k++) {
    const p = await page.evaluate(() => { const c = KRPG.mathKids.cur(); return KRPG.mathKids.solve(c.cards, c.ps[c.i].T); });
    for (const [x, y, o] of p) { await click(`#mathkids button[data-card="${x}"]`); await click(`#mathkids button[data-card="${y}"]`); await click(`#mathkids button[data-op="${o}"]`); }
  }
  const r = await page.evaluate(id => ({ ev: __mk.slice(), cur: KRPG.mathKids.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mathkids .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.solved !== 3 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
