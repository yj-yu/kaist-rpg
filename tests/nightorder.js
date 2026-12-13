// 기숙사 야식: 친구 셋 단톡방, 모두 당기는 메뉴 고르면 받으러 가서 다 같이 먹기, 우정 +2씩
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.nightorder.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&abroad=0&nightorderany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.nightOrder && KRPG.specials?.list?.().length && KRPG.buildings?.length, null, { timeout: 90000 });
  const t = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    for (const id of ["barista", "jogger", "goose"]) { KRPG.specials.state.met[id] = 1; for (let i = 0; i < 40 && KRPG.bonds.level(id) < 1; i++) KRPG.bonds.add(id, 5); }
    const c = KRPG.nightOrder.crew(), W = c.map(id => KRPG.nightOrder.wants(id));
    let best = 0, bs = -1; for (let m = 0; m < 5; m++) { const s = W.filter(w => w.includes(m)).length; if (s > bs) { bs = s; best = m; } }
    const dorm = KRPG.buildings.find(B => B.b?.k === "dorm" && B.box);
    KRPG.player.pos.set(dorm.c[0] + 300, 0, dorm.c[1] + 300);
    KRPG.nightOrder.open(null, dorm.b.d);
    return { crew: c, best, bs, b0: c.map(id => KRPG.bonds.score(id)), dorm: dorm.c, code: dorm.b.d };
  });
  await page.screenshot({ path: `${out}/nightorder.png` });
  await page.evaluate(m => document.querySelector(`#nightorder button[data-menu="${m}"]`).click(), t.best);
  await page.waitForFunction(() => KRPG.nightOrder.state.cur, null, { timeout: 8000 });
  await page.evaluate(c => KRPG.player.pos.set(c[0], 0, c[1]), t.dorm);
  await page.waitForFunction(() => !KRPG.nightOrder.state.cur, null, { timeout: 10000 });
  const r = await page.evaluate(c => ({ n: KRPG.nightOrder.state.n, b: c.map(id => KRPG.bonds.score(id)) }), t.crew);
  const gain = r.b.map((x, i) => x - t.b0[i]);
  if (t.crew.length !== 3 || r.n !== 1 || gain.reduce((a, b) => a + b, 0) !== 3 + t.bs) throw Error(JSON.stringify({ t, r, gain }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
