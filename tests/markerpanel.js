// 미생물 실습 균주 가르기(시험 덮개): best, greedy 손해, verdict, 검사 켜기, 안 갈림 점검, 친구 한 번, 별 둘, 이벤트, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.markerpanel.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&markerpanelany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.markerPanel && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.markerPanel, bad = [];
    // 균주 4: 검사0 {0,1}, 검사1 {0,2}, 검사2 {0} → 0,1 두 개로 다 갈림
    const P = { n: 4, t: [0b0011, 0b0101, 0b0001] };
    if (T.best(P).k !== 2 || T.patterns(P, 0b011).join() !== "++,+-,-+,--") bad.push("best");
    if (!T.verdict(P, 0b011).ok || !T.verdict(P, 0b001).same || T.verdict(P, 0b111).more !== 3) bad.push("verdict");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || !T.verdict(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mk = []; KRPG.on("markerPanel", e => __mk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.markerPanel.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash?.() ?? null };
  });
  await click(`#markerpanel button[data-mate="${a.id}"]`);
  await click('#markerpanel button[data-go="start"]');
  // 검사 하나만 켜고 점검: 균주가 다 갈릴 수 없음
  await click('#markerpanel button[data-test="0"]');
  await click('#markerpanel button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ sel: KRPG.markerPanel.cur().sel, miss: KRPG.markerPanel.cur().miss, say: document.querySelector("#markerpanel .say")?.textContent }));
  if (c1.sel !== 1 || c1.miss !== 1 || !/똑같아요/.test(c1.say || "")) throw Error("same " + JSON.stringify(c1));
  await click('#markerpanel button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.markerPanel.cur(); return { hb: !!document.querySelector('#markerpanel button[data-go="hint"]'), say: document.querySelector("#markerpanel .say")?.textContent, hinted: c.hinted, sel: c.sel }; });
  if (h.hb || h.hinted !== 0 || h.sel === 1 || !/마지막에 남는 쌍/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/markerpanel.png` });
  await click('#markerpanel button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.markerPanel.cur(); return c.ps[c.i].sol; });
    for (let j = 0; j < 9; j++) if (sol >> j & 1) await click(`#markerpanel button[data-test="${j}"]`);
    if (g === 1) await page.screenshot({ path: `${out}/markerpanel2.png` });
    await click('#markerpanel button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __mk.slice(), cur: KRPG.markerPanel.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#markerpanel .say")?.textContent, st: KRPG.markerPanel.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
