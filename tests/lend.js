// 빌려주기: 부탁, 빌려주면 +1, 핑계 거절 -1, 성격별 돌려받기, 깜빡 친구 기다리면 이레 뒤 +2, 우산 없을 때 비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lend.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lendany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lend && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const ids = KRPG.specials.list().map(s => s.id), by = {};
    for (const id of ids) { const k = KRPG.lend.kind(id); if (!by[k]) by[k] = id; }
    for (const id of Object.values(by)) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "test"); }
    return { by, p: Object.fromEntries(Object.values(by).map(id => [id, KRPG.bonds.score(id)])) };
  });
  if (!a.by.forget || !a.by.steady) throw Error("kinds " + JSON.stringify(a.by));
  // 깜빡 친구에게 우산 빌려주기(대화창으로)
  await page.evaluate(id => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lend.ask(id, "umbrella"); KRPG.lend.open(); }, a.by.forget);
  await page.evaluate(() => document.querySelector('#lend button[data-act="give"]').click());
  // 꼬박 친구 부탁은 핑계로 거절
  const b = await page.evaluate(id => { const r = KRPG.lend.ask(id, "notes"); KRPG.lend.refuse("excuse"); return { r: !!r }; }, a.by.steady);
  await page.waitForTimeout(4500);
  const c = await page.evaluate(([f, s]) => ({ f: KRPG.bonds.score(f), s: KRPG.bonds.score(s), out: KRPG.lend.out().length }), [a.by.forget, a.by.steady]);
  if (c.f !== a.p[a.by.forget] + 1 || c.s !== a.p[a.by.steady] - 1 || c.out !== 1) throw Error("lend " + JSON.stringify({ a, c }));
  // 닷새 뒤 깜빡 → 목표판 줄, 기다리기 → 이레 뒤 +2
  await page.evaluate(() => { KRPG.clock.advance(1440 * 5); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lend.open(); });
  await page.screenshot({ path: `${out}/lend.png` });
  await page.evaluate(() => document.querySelector('#lend button[data-how="wait"]').click());
  await page.evaluate(() => KRPG.clock.advance(1440 * 7));
  await page.waitForFunction(() => KRPG.lend.out().length === 0, null, { timeout: 60000, polling: 300 });
  const z = await page.evaluate(id => KRPG.bonds.score(id), a.by.forget);
  if (z !== a.p[a.by.forget] + 3) throw Error("wait " + z);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
