// 나눔 바자회 거스름: best(깊이 우선), greedy(큰 것부터, 막히면 null), make(욕심이 손해), 쟁반 넣고 빼기, 처음부터, 친구 한 번, 가장 적게면 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.bazaarchange.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&bazaarchangeany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.bazaarChange && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.bazaarChange, bad = [];
    if (B.best([5, 5, 5], [6]).n !== 2 || B.greedy([5, 5, 5], [6]) !== 3) bad.push("six");
    if (B.greedy([1, 0, 1], [4, 2]) !== null || B.best([1, 1, 1], [3, 4]).n !== 2) bad.push("stock");
    if (B.best([0, 0, 1], [2]) !== null) bad.push("none");
    const m = B.make("x1"); if (!m || !B.best(m.st, m.amts)) bad.push("make");
    else { const g = B.greedy(m.st, m.amts); if (g != null && g < m.best + 2) bad.push("greedywins"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__bz = []; KRPG.on("bazaarChange", e => __bz.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.bazaarChange.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#bazaarchange button[data-mate="${a.id}"]`);
  await click('#bazaarchange button[data-go="start"]');
  await click('#bazaarchange button[data-coin="1"]');
  const t1 = await page.evaluate(() => KRPG.bazaarChange.cur().tray.join());
  await click('#bazaarchange button[data-go="undo"]');
  const t2 = await page.evaluate(() => KRPG.bazaarChange.cur().tray.length);
  if (t1 !== "1" || t2 !== 0) throw Error("tray " + t1 + " " + t2);
  // 큰 것부터 주다가 막히거나 손해 보면 처음부터
  await page.evaluate(() => { const B = KRPG.bazaarChange; for (let k = 0; k < 2; k++) { const c = B.cur(); let r = c.P.amts[c.i]; for (const v of [4, 3, 1]) while (r >= v && B.put(v)) r -= v; if (r) break; B.give(); } });
  await click('#bazaarchange button[data-go="reset"]');
  const r0 = await page.evaluate(() => { const c = KRPG.bazaarChange.cur(); return { i: c.i, used: c.used, st: c.st.join(), p: c.P.st.join() }; });
  if (r0.i !== 0 || r0.used !== 0 || r0.st !== r0.p) throw Error("reset " + JSON.stringify(r0));
  await page.evaluate(() => KRPG.bazaarChange.open());
  await click('#bazaarchange button[data-go="hint"]');
  const h = await page.evaluate(() => ({ i: KRPG.bazaarChange.cur().i, hb: !!document.querySelector('#bazaarchange button[data-go="hint"]'), say: document.querySelector("#bazaarchange .say")?.textContent }));
  if (h.i !== 1 || h.hb || !/뒷사람/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/bazaarchange.png` });
  for (let k = 1; k < 5; k++) {
    const w = await page.evaluate(() => { const B = KRPG.bazaarChange, c = B.cur(); return B.best(c.st, c.P.amts.slice(c.i)).first; });
    for (let j = 0; j < 3; j++) for (let n = 0; n < w[j]; n++) await click(`#bazaarchange button[data-coin="${[4, 3, 1][j]}"]`);
    await click('#bazaarchange button[data-go="give"]');
  }
  const r = await page.evaluate(id => ({ ev: __bz.slice(), cur: KRPG.bazaarChange.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#bazaarchange .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.used !== e.best || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
