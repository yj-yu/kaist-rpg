// 동아리 압축 챌린지: opt(작은 둘부터), make(같은 길이와 큰 것부터가 손해), 두 묶음 눌러 합치기, 되돌리기, 처음부터, 친구 한 번, 가장 적으면 별 둘, 상금, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.huffzip.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&huffzipany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.huffZip && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const H = KRPG.huffZip, bad = [];
    if (H.opt([5, 9, 12, 13, 16, 45]) !== 224) bad.push("opt");
    if (H.opt([1, 1]) !== 2) bad.push("two");
    const m = H.make("x1"); if (!m || m.some(p => p.flat - p.best < 4)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__hz = []; KRPG.on("huffZip", e => __hz.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.huffZip.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#huffzip button[data-mate="${a.id}"]`);
  await click('#huffzip button[data-go="start"]');
  const n0 = await page.evaluate(() => KRPG.huffZip.cur().g.length);
  await click('#huffzip button[data-g="0"]'); await click('#huffzip button[data-g="1"]');
  const n1 = await page.evaluate(() => KRPG.huffZip.cur().g.length);
  await click('#huffzip button[data-go="undo"]');
  const n2 = await page.evaluate(() => KRPG.huffZip.cur().g.length);
  if (n1 !== n0 - 1 || n2 !== n0) throw Error("merge/undo " + [n0, n1, n2]);
  await click('#huffzip button[data-g="0"]'); await click('#huffzip button[data-g="1"]');
  await click('#huffzip button[data-go="reset"]');
  if (await page.evaluate(() => KRPG.huffZip.cur().g.length) !== n0) throw Error("reset");
  await click('#huffzip button[data-go="hint"]');
  const h = await page.evaluate(() => ({ n: KRPG.huffZip.cur().g.length, hb: !!document.querySelector('#huffzip button[data-go="hint"]'), say: document.querySelector("#huffzip .say")?.textContent }));
  if (h.n !== n0 - 1 || h.hb || !/드문/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/huffzip.png` });
  for (let k = 0; k < 20; k++) {
    const pr = await page.evaluate(() => { const c = KRPG.huffZip.cur(); if (!c) return null; const o = c.g.map((x, j) => [x.w, j]).sort((p, q) => p[0] - q[0]); return [o[0][1], o[1][1]]; });
    if (!pr) break;
    await click(`#huffzip button[data-g="${pr[0]}"]`); await click(`#huffzip button[data-g="${pr[1]}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __hz.slice(), cur: KRPG.huffZip.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#huffzip .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.prize !== 10000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
