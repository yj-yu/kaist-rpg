// 친구 발표 들어 주기: deck/hit 순수(고칠 점 넷, 결론 없음은 마지막 장만), 포스트잇 셋, 말투, 다음 날 결과 문자
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendpitch.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&friendpitchany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendPitch && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.friendPitch, bad = [];
    for (let i = 0; i < 100; i++) { const dk = F.deck("t" + i), fl = dk.slides.map(s => s.flaw);
      if (fl.filter(Boolean).length !== 4 || fl.some((f, k) => f === "noend" && k !== 5) || fl.some((f, k) => f === "order" && k !== 2 && k !== 3)) bad.push(i);
      const best = [0, 1, 2, 3, 4, 5].filter(k => fl[k]).sort((a, b) => F.FLAWS[fl[b]][0] - F.FLAWS[fl[a]][0]).slice(0, 3);
      const r = F.hit(dk, best); if (r.got !== r.best || r.misses) bad.push("h" + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fp = []; KRPG.on("friendPitch", e => __fp.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 50, "t");
    const o = KRPG.friendPitch.offer(id);
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.friendPitch.open();
    return { id, o, p0: KRPG.bonds.score(id), tone: KRPG.friendPitch.tone(id) };
  });
  if (!a.o || a.o.id !== a.id) throw Error("offer " + JSON.stringify(a));
  // 가장 무거운 셋에 포스트잇
  const best = await page.evaluate(() => { const F = KRPG.friendPitch, dk = F.deck(F.state.cur.seed), fl = dk.slides.map(s => s.flaw); return [0, 1, 2, 3, 4, 5].filter(k => fl[k]).sort((a, b) => F.FLAWS[fl[b]][0] - F.FLAWS[fl[a]][0]).slice(0, 3); });
  for (const k of best) await click(`#friendpitch button[data-slide="${k}"]`);
  // 넷째는 붙지 않음
  const other = [0, 1, 2, 3, 4, 5].find(k => !best.includes(k));
  await click(`#friendpitch button[data-slide="${other}"]`);
  if ((await page.evaluate(() => KRPG.friendPitch.state.cur.notes.length)) !== 3) throw Error("notes");
  await page.screenshot({ path: `${out}/friendpitch.png` });
  await click(`#friendpitch button[data-tone="${a.tone}"]`);
  const r = await page.evaluate(id => ({ s: KRPG.friendPitch.state, ev: __fp.slice(), p: KRPG.bonds.score(id) }), a.id);
  if (r.ev.length !== 1 || !r.ev[0].fit || r.ev[0].got !== r.ev[0].best || !r.ev[0].first || !r.s.pending?.ok || r.s.cur || r.p < a.p0 + 2) throw Error("say " + JSON.stringify({ a, r }));
  await page.evaluate(() => KRPG.clock.advance(1440));
  await page.waitForFunction(() => !KRPG.friendPitch.state.pending, null, { timeout: 20000 });
  const r2 = await page.evaluate(id => ({ p: KRPG.bonds.score(id), s: KRPG.friendPitch.state }), a.id);
  if (r2.p < r.p + 2 || r2.s.good !== 1) throw Error("result " + JSON.stringify({ r, r2 }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r2.s.last };
};
