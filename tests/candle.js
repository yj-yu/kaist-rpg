// 향초 공방: 친구 취향 비율(합 10, 가장 좋아하는 향이 하나), 시향지, 만들기와 지갑, 다음 직접 만남에 건네기(우정 +6), 하루 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.candle.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&candleany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.candle && KRPG.specials?.list?.().length > 5 && KRPG.bag?.ITEMS?.candle, null, { timeout: 90000 });
  const v = await page.evaluate(() => { const bad = []; for (const s of KRPG.specials.list()) { const w = KRPG.candle.friendLike(s.id), m = Math.max(...w); if (w.reduce((a, b) => a + b, 0) !== 10 || w.filter(x => x === m).length !== 1 || w.some(x => x < 0)) bad.push(s.id + ":" + w); } return { bad, sc: [KRPG.candle.score([4, 2, 2, 2], [4, 2, 2, 2]), KRPG.candle.score([10, 0, 0, 0], [0, 10, 0, 0])] }; });
  if (v.bad.length || v.sc[0] !== 10 || v.sc[1] !== 0) throw Error("like " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); KRPG.wallet.earn(30000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.candle.open(); return { id, want: KRPG.candle.friendLike(id), w0: KRPG.wallet.balance() };
  });
  await page.evaluate(id => document.querySelector(`#candle button[data-for="${id}"]`).click(), a.id);
  // 일부러 하나 덜 넣고 시향 → 모자란 향을 알려 주는지
  const w = a.want.slice(); const top = w.indexOf(Math.max(...w));
  for (let i = 0; i < 4; i++) for (let k = 0; k < w[i] - (i === top ? 1 : 0); k++) await page.evaluate(i => document.querySelector(`#candle button[data-note="${i}"][data-d="1"]`).click(), i);
  await page.evaluate(() => document.querySelector('#candle button[data-sniff]').click());
  const t1 = await page.evaluate(() => document.querySelector("#candle").innerText);
  if (!t1.includes("조금 더")) throw Error("sniff " + t1);
  await page.evaluate(i => document.querySelector(`#candle button[data-note="${i}"][data-d="1"]`).click(), top);
  await page.screenshot({ path: `${out}/candle.png` });
  await page.evaluate(() => document.querySelector('#candle button[data-make]').click());
  const b = await page.evaluate(() => ({ s: KRPG.candle.state.last, inv: KRPG.bag.state.inv.candle, w1: KRPG.wallet.balance(), again: KRPG.candle.make(KRPG.candle.state.last.id, [4, 2, 2, 2]) }));
  if (b.s.score !== 10 || b.inv !== 1 || a.w0 - b.w1 !== 15000 || b.again !== null) throw Error("make " + JSON.stringify({ a, b }));
  const c = await page.evaluate(id => new Promise(res => { const p0 = KRPG.bonds.score(id); KRPG.bonds.add(id, 1, "meal"); setTimeout(() => res({ d: KRPG.bonds.score(id) - p0, inv: KRPG.bag.state.inv.candle, given: KRPG.candle.state.given, note: KRPG.friendNote?.known?.(id)?.scent }), 100); }), a.id);
  if (c.d < 7 || c.inv !== 0 || c.given !== 1 || c.note == null) throw Error("give " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
