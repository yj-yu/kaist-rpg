// 군고구마 노점: step 순수(익는 데 한 칸, 따끈한 것 먼저, 식은 건 반값에 반만), 친구 호객, 생고구마 사기, 열두 칸 끝에 정산
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sweetpotato.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sweetpotatoany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.sweetPotato && KRPG.wallet && KRPG.bag?.ITEMS?.roasted_potato && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.sweetPotato, z = { raw: 10, drum: 0, hot: 0, warm: 0, sold: 0, cash: 0, lost: 0 };
    const a = P.step(z, 8, 5);            // 넣기만, 아직 안 익음
    const b = P.step(a, 0, 5);            // 8개 익음, 5개 팔림, 3개 식음
    const c = P.step(b, 0, 4);            // 식은 3개 중 2개(4명의 반) 팔림, 1개 버림
    const f = [0, 1, 2, 3].map(i => [P.demand("s", i, false), P.demand("s", i, true)]);
    return { a, b, c, f };
  });
  if (v.a.sold || v.a.raw !== 2 || v.a.drum !== 8 || v.b.sold !== 5 || v.b.warm !== 3 || v.b.cash !== 5000 || v.c.sold !== 7 || v.c.lost !== 1 || v.c.cash !== 6000 || v.f.some(([x, y]) => y < x)) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sp = []; KRPG.on("sweetPotato", e => __sp.push(e));
    KRPG.wallet.earn(60000, "t");
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.sweetPotato.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet.balance() };
  });
  await click(`#sweetpotato button[data-mate="${a.id}"]`);
  await click('#sweetpotato button[data-buy="50"]');
  const w1 = await page.evaluate(() => KRPG.wallet.balance());
  if (a.w0 - w1 !== 25000) throw Error("buy " + (a.w0 - w1));
  await page.screenshot({ path: `${out}/sweetpotato.png` });
  // 다음 칸 손님을 보고 넣기
  for (let i = 0; i < 12; i++) {
    const k = await page.evaluate(() => { const P = KRPG.sweetPotato, c = P.cur(); if (c.i >= 11) return 0; const n = P.demand(c.seed, c.i + 1, !!c.friend); const k = n >= 6 ? 8 : n >= 2 ? 4 : 0; return Math.min(k, c.st.raw >= 8 ? k : c.st.raw >= 4 ? Math.min(k, 4) : 0); });
    await click(`#sweetpotato button[data-put="${k}"]`);
  }
  const r = await page.evaluate(id => { const P = KRPG.sweetPotato; return { s: P.state, ev: __sp.slice(), p: KRPG.bonds.score(id), w: KRPG.wallet.balance(), again: P.start(null, 30) }; }, a.id);
  if (r.ev.length !== 1 || !r.ev[0].first || r.ev[0].friend !== a.id || !(r.ev[0].sold > 10) || r.w - w1 !== r.ev[0].profit + 25000 || r.p < a.p0 + 1 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, w1, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
