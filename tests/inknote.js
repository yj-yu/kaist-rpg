// 냉장고 쪽지 주인 찾기: makeCase 조건(물 한 번, 다른 전개액 하나, 두 번 엮기), 친구 한 번 더, 펼친 띠와 겹침, 둘 맞히고 하나 틀림, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.inknote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&inknoteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.inkNote && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const I = KRPG.inkNote, bad = [], one = (c, sv) => I.left(c.pens, c.ans, [sv]).length === 1;
    for (let s = 0; s < 15; s++) {
      const w = I.makeCase("t" + s, "w"), x = I.makeCase("t" + s, "x"), t = I.makeCase("t" + s, "2");
      if (!w || !one(w, "w") || one(w, "e") || one(w, "m")) bad.push("w" + s);
      if (!x || one(x, "w") || !(one(x, "e") || one(x, "m"))) bad.push("x" + s);
      if (!t || ["w", "e", "m"].some(sv => one(t, sv)) || I.left(t.pens, t.ans, ["w", "e", "m"]).length !== 1) bad.push("2" + s);
      if (t && new Set(t.pens).size !== 4) bad.push("dup" + s);
    }
    if (JSON.stringify(I.makeCase("q", "2")) !== JSON.stringify(I.makeCase("q", "2"))) bad.push("pure");
    // A, E, F는 물에서 0.8에 겹침
    const b = I.bands(1 | 16, "w"); if (b.length !== 1 || !b[0].blot) bad.push("blot");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__in = []; KRPG.on("inkNote", e => __in.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.inkNote.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#inknote button[data-mate="${a.id}"]`);
  await click('#inknote button[data-go="start"]');
  // 쪽지 1: 물 → 띠가 그려지는지
  await click('#inknote button[data-sv="w"]');
  const s1 = await page.evaluate(() => ({ lanes: document.querySelectorAll('#inknote div[data-sv="w"] > div').length, spots: document.querySelectorAll('#inknote [data-rf]').length }));
  await page.screenshot({ path: `${out}/inknote-strip.png` });
  if (s1.lanes !== 6 || s1.spots < 5) throw Error("strip " + JSON.stringify(s1));
  await click('#inknote button[data-ans]:nth-child(1)');
  const r1 = await page.evaluate(() => KRPG.inkNote.cur().right);
  // 쪽지 2, 3: 세 전개액 다 펼쳐(친구 덕에 셋) 하나로 좁혀 맞힘
  for (let k = 0; k < 2; k++) {
    for (const sv of ["w", "e", "m"]) await click(`#inknote button[data-sv="${sv}"]`);
    const n = await page.evaluate(() => ({ btn: !!document.querySelector('#inknote button[data-sv]'), runs: KRPG.inkNote.cur().runs.length }));
    if (n.btn || n.runs !== 3) throw Error("cap " + JSON.stringify(n));
    const ans = await page.evaluate(() => { const I = KRPG.inkNote, c = I.cur(), z = c.cases[c.i], L = I.left(z.pens, z.ans, c.runs); return L.length === 1 ? L[0] : -1; });
    if (ans < 0) throw Error("not narrowed");
    await click(`#inknote button[data-ans="${ans}"]`);
  }
  await page.screenshot({ path: `${out}/inknote.png` });
  const r = await page.evaluate(id => ({ ev: __in.slice(), cur: KRPG.inkNote.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#inknote .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].right !== r1 + 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ r, r1 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, r1, say: r.say };
};
