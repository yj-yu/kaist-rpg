// 밸런스 게임: 휴대폰 배지, 하루 한 문제, 같은 쪽 친구 +1, 다음 날 새 문제, 연속
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.balance.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.balance && KRPG.phone && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const s of KRPG.specials.list().slice(0, 5)) { KRPG.specials.state.met[s.id] = 1; while (KRPG.bonds.level(s.id) < 1) KRPG.bonds.add(s.id, 3, "t"); }
    const t = KRPG.balance.today(); return { t, s0: Object.fromEntries(t.ids.map(id => [id, KRPG.bonds.score(id)])) };
  });
  if (f.t.ids.length !== 4 || f.t.done) throw Error("today " + JSON.stringify(f));
  await page.evaluate(() => KRPG.phone.open());
  const badge = await page.evaluate(() => document.querySelector('#phone [data-app="balance"]')?.textContent || "");
  await page.click('#phone [data-app="balance"]');
  await page.click('#balance button[data-pick="0"]');
  await page.screenshot({ path: `${out}/balance.png` });
  const a = await page.evaluate(s0 => { const t = KRPG.balance.today(); const lines = [...document.querySelectorAll("#balance [data-friend]")].map(x => [x.dataset.friend, x.textContent.startsWith("🤝")]); return { t, lines, d: lines.map(([id, same]) => [same, KRPG.bonds.score(id) - s0[id]]), again: KRPG.balance.answer(1) }; }, f.s0);
  if (!a.t.done || a.lines.length !== 4 || a.d.some(([same, dd]) => (same ? dd !== 1 : dd !== 0)) || a.again !== null) throw Error("answer " + JSON.stringify(a));
  const b = await page.evaluate(() => { KRPG.clock.advance(1440); const r = KRPG.balance.answer(1); return { r, st: KRPG.balance.state }; });
  if (!b.r || b.st.streak !== 2 || b.st.n !== 2) throw Error("next day " + JSON.stringify(b));
  if (!/\d|•|●/.test(badge) && !badge) throw Error("no app");
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
