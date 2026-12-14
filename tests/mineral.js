// 광물 감정: test/best 순수(광택 무리마다 하나로 좁혀짐), 시험 돌리기, 공짜 시험, 틀린 감정, 판 셋, 별, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.mineral.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&mineralany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.mineral && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.mineral, bad = [];
    if (M.test("calcite", "acid") !== "yes" || M.test("quartz", "glass") !== "yes" || M.test("gypsum", "nail") !== "yes" || M.test("halite", "nail") !== "no" || M.test("magnetite", "magnet") !== "yes") bad.push("props");
    for (const l of ["m", "g", "p"]) { const b = M.best(M.lusMask(l)); if (!(b >= 0 && b <= 5)) bad.push([l, b]); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mn = []; KRPG.on("mineral", e => __mn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.mineral.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#mineral button[data-mate="${a.id}"]`);
  await click('#mineral button[data-go="start"]');
  // 시료 1: 공짜 시험 하나(조흔판) 뒤 일부러 틀린 감정
  await click('#mineral button[data-test="streak"]');
  const f = await page.evaluate(() => ({ used: KRPG.mineral.cur().used, free: KRPG.mineral.cur().free, log: KRPG.mineral.cur().log.length }));
  if (f.used !== 0 || f.free || f.log !== 1) throw Error("free " + JSON.stringify(f));
  await page.screenshot({ path: `${out}/mineral.png` });
  await page.evaluate(() => { const c = KRPG.mineral.cur(), wrong = KRPG.mineral.MIN.find(m => m[0] !== c.samples[c.r])[0]; document.querySelector(`#mineral button[data-min="${wrong}"]`).click(); });
  // 시료 2, 3: 정답(시험 없이 곧장 → 진주 광택이 아니면 별 없음일 수 있음, 시험 수 0이라 별 조건 used<=par는 늘 참)
  for (let i = 0; i < 2; i++) await page.evaluate(() => { const c = KRPG.mineral.cur(); document.querySelector('#mineral button[data-test="acid"]').click(); document.querySelector(`#mineral button[data-min="${c.samples[c.r]}"]`).click(); });
  const r = await page.evaluate(id => ({ ev: __mn.slice(), cur: KRPG.mineral.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#mineral .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].solved !== 2 || r.ev[0].stars < 1 || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
