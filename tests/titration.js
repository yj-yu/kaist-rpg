// 적정: judge/conc 순수, 5/1/0.1mL 넣기, 1mL 앞 분홍 번짐, 넘으면 끝, 농도 고르기, 만점과 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.titration.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&titrationany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.titration && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const T = KRPG.titration, bad = [];
    if (T.judge(10, 12) !== 0 || T.judge(11.2, 12) !== 1 || T.judge(12, 12) !== 2 || T.conc(16) !== 0.08) bad.push("fn");
    for (let i = 0; i < 100; i++) { const e = T.eqOf("s" + i); if (!(e >= 12 && e <= 24.1)) bad.push(e); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ti = []; KRPG.on("titration", e => __ti.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.titration.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#titration button[data-mate="${a.id}"]`);
  await click("#titration button[data-go]");
  const eq = await page.evaluate(() => KRPG.titration.cur().eq);
  // 똑똑하게: 5mL로 eq-5 아래까지, 1mL로 eq-1 아래까지, 그다음 0.1mL
  let added = 0, n = 0;
  while (added + 5 < eq - 1 && n < 20) { await click('#titration button[data-ml="5"]'); added = Math.round((added + 5) * 10) / 10; n++; }
  while (added + 1 < eq - 0.05 && n < 20) { await click('#titration button[data-ml="1"]'); added = Math.round((added + 1) * 10) / 10; n++; }
  const flash = await page.evaluate(() => document.querySelector("#titration").textContent.includes("분홍이 잠깐") || document.querySelector("#titration").textContent.includes("flash of pink"));
  while (n < 20 && await page.evaluate(() => !KRPG.titration.cur().pink)) { await click('#titration button[data-ml="0.1"]'); n++; }
  const c = await page.evaluate(() => KRPG.titration.cur());
  if (!c.pink || c.over == null) throw Error("pink " + JSON.stringify({ eq, added, n, c }));
  await page.screenshot({ path: `${out}/titration.png` });
  const right = await page.evaluate(() => KRPG.titration.cur().choices.findIndex(x => x.ok));
  await click(`#titration button[data-ans="${right}"]`);
  const r = await page.evaluate(id => ({ ev: __ti.slice(), p: KRPG.bonds.score(id), again: KRPG.titration.start(null) }), a.id);
  if (r.ev.length !== 1 || !r.ev[0].right || r.ev[0].pts !== c.pts + 1 || r.ev[0].friend !== a.id || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify({ c, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, over: c.over, flash, steps: n };
};
