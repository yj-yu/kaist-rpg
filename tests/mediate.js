// 이웃 조정 모임: 건 둘, 질문 대답이 속사정과 맞음, consistent로 좁히기, 친구 질문 하나 더, 조정안 별(둘/하나), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mediate.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mediateany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mediate && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.mediate, bad = [];
    M.CASES.forEach((C, ci) => C.side.forEach((sd, s) => { if (sd.fix.length !== 3 || sd.q.length !== 2 || sd.q[0][1] === sd.q[1][1]) bad.push("shape" + ci + s);
      // 두 질문 다 물으면 하나로 좁혀짐
      for (let t = 0; t < 3; t++) if (M.consistent(ci, s, t, [[s, 0], [s, 1]]).length !== 1) bad.push("narrow" + ci + s + t); }));
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__md = []; KRPG.on("mediate", e => __md.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mediate.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mediate button[data-mate="${a.id}"]`);
  await click('#mediate button[data-go="start"]');
  // 건 1: 네 질문 다(친구 덕) 묻고 맞는 조정안
  for (const q of ["0:0", "0:1", "1:0", "1:1"]) await click(`#mediate button[data-ask="${q}"]`);
  const left = await page.evaluate(() => document.querySelectorAll("#mediate button[data-ask]").length);
  if (left) throw Error("cap");
  await page.screenshot({ path: `${out}/mediate.png` });
  const k1 = await page.evaluate(() => { const M = KRPG.mediate, c = M.cur(), z = c.cases[0]; const t0 = M.consistent(z.ci, 0, z.truth[0], c.asked), t1 = M.consistent(z.ci, 1, z.truth[1], c.asked); if (t0.length !== 1 || t1.length !== 1) return -1; return z.props.findIndex(p => p[0] === t0[0] && p[1] === t1[0]); });
  if (k1 < 0) throw Error("narrow1");
  await click(`#mediate button[data-prop="${k1}"]`);
  // 건 2: 한쪽만 맞는 조정안
  const k2 = await page.evaluate(() => { const c = KRPG.mediate.cur(), z = c.cases[1]; return z.props.findIndex(p => (p[0] === z.truth[0]) !== (p[1] === z.truth[1])); });
  await click(`#mediate button[data-prop="${k2}"]`);
  const r = await page.evaluate(id => ({ ev: __md.slice(), cur: KRPG.mediate.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mediate .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
