// 3D 프린터 당번: rotN/support/cost/best 순수, 돌리기, 채움, 강도 모자람(별 0), 주문 셋, 수고비, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.maker3d.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&maker3dany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.maker3d && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const M = KRPG.maker3d, bad = [];
    if (M.rotN(["#.", "##"], 4).join() !== "#.,##") bad.push("rot4");
    if (M.support(["###", "#.#"]).length !== 1 || M.support(["#..", "###"]).length !== 0) bad.push("support");
    for (const s of Object.keys(M.SHAPES)) for (const need of [1, 1.5, 2]) { const b = M.best({ shape: s, need }); if (!b || !b.ok) bad.push([s, need]); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__mk = []; KRPG.on("maker3d", e => __mk.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.maker3d.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#maker3d button[data-mate="${a.id}"]`);
  await click('#maker3d button[data-go="start"]');
  await page.screenshot({ path: `${out}/maker3d.png` });
  // 주문 1: 강도 모자라게(15%, 일부러 약한 방향 찾기) → 별 0, 나머지는 best
  await page.evaluate(() => {
    const M = KRPG.maker3d, c = M.cur(), job = c.jobs[0];
    let r = 0; for (; r < 4; r++) if (!M.cost(job, r, 0).ok) break;
    for (let k = 0; k < r % 4; k++) document.querySelector("#maker3d button[data-turn]").click();
    document.querySelector('#maker3d button[data-fill="0"]').click();
    window.__weak = M.cost(job, r % 4, 0).ok;
    document.querySelector('#maker3d button[data-go="print"]').click();
  });
  for (let i = 0; i < 2; i++) await page.evaluate(() => {
    const M = KRPG.maker3d, c = M.cur(), b = M.best(c.jobs[c.i]);
    for (let k = 0; k < b.r; k++) document.querySelector("#maker3d button[data-turn]").click();
    document.querySelector(`#maker3d button[data-fill="${b.f}"]`).click();
    document.querySelector('#maker3d button[data-go="print"]').click();
  });
  const r = await page.evaluate(id => ({ ev: __mk.slice(), weak: __weak, cur: KRPG.maker3d.cur(), p: KRPG.bonds.score(id), last: KRPG.maker3d.state.last, say: document.querySelector("#maker3d .say")?.textContent }), a.id);
  const expect = r.weak ? 9 : 6;
  if (r.ev.length !== 1 || r.ev[0].stars !== expect || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 2 || r.last.pay !== 12000 + 1000 * expect) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, weak: r.weak, say: r.say };
};
