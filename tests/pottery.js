// 도자기 공방: 네 단계 빚기(묻기 포함), 유약, 이틀 뒤 찾기, 선물 색 보너스, 금 간 그릇
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pottery.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&potteryany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pottery && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bagGift && KRPG.bag && KRPG.bag.ITEMS.pottery_mug, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.pottery.open(); return { b: KRPG.bonds.score("ta") }; });
  await page.waitForFunction(() => document.querySelector('#pottery button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#pottery button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#pottery button[data-kind="mug"]').click());
  // 첫 단계는 선생님께 묻고 그대로, 나머지는 정답(흙 모양 → 손놀림)을 시험에서 알고 고른다
  await page.waitForFunction(() => document.querySelector('#pottery button[data-ask]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#pottery button[data-ask]').click());
  await page.screenshot({ path: `${out}/pottery.png` });
  for (let s = 0; s < 4; s++) {
    await page.waitForFunction(() => document.querySelector('#pottery button[data-act]'), null, { timeout: 5000 });
    await page.evaluate(() => { const R = KRPG.pottery.run; const i = R.hint != null ? R.hint : [0, 1, 0, 1].indexOf(-1); const want = R.hint != null ? R.hint : (R.v[R.stage] === 0 ? 0 : 1); document.querySelector(`#pottery button[data-act="${want}"]`).click(); });
  }
  await page.waitForFunction(() => document.querySelector('#pottery button[data-glaze]'), null, { timeout: 5000 });
  const fav = await page.evaluate(() => KRPG.pottery.favGlaze("ta"));
  await page.evaluate(f => document.querySelector(`#pottery button[data-glaze="${f}"]`).click(), fav);
  await page.waitForFunction(() => document.getElementById("pot-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.pottery.state, b: KRPG.bonds.score("ta"), early: KRPG.pottery.pick() }));
  if (r.s.kiln.length !== 1 || r.s.kiln[0].stars !== 4 || r.b - s0.b !== 3 || r.early !== null) throw Error("throw " + JSON.stringify(r));
  const r2 = await page.evaluate(() => { KRPG.clock.advance(60 * 24 * 2); const got = KRPG.pottery.pick(); const inv = KRPG.bag.state.inv.pottery_mug; const b0 = KRPG.bonds.score("ta"); const g = KRPG.bagGift.give("ta", "pottery_mug"); return { got, inv, d: KRPG.bonds.score("ta") - b0, made: g && g.made }; });
  if (!r2.got || !r2.got[0].ok || r2.inv !== 1 || !r2.made || r2.d !== 7) throw Error("pick/gift " + JSON.stringify(r2));
  // 다음 날: 다 틀리면 별 0, 이틀 뒤 금
  const r3 = await page.evaluate(() => { const P = KRPG.pottery; P.state.day = -1; P.start("plate"); for (let s = 0; s < 4; s++) { const R = P.run; P.act(R.v[R.stage] === 0 ? 2 : 2); } const e = P.glaze("navy"); KRPG.clock.advance(60 * 24 * 2); const got = P.pick(); return { e, got, cracked: P.state.cracked }; });
  if (r3.e.stars !== 0 || r3.got[0].ok || r3.cracked !== 1) throw Error("crack " + JSON.stringify(r3));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
