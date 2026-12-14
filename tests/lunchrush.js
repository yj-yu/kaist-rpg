// 김밥집 점심 러시: johnson은 전수 최적과 같음, 순서 누르기, 하나 빼기, 물결 셋, 별, 일당, 김밥, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lunchrush.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lunchrushany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lunchRush && KRPG.specials?.list?.().length > 5 && KRPG.bag?.state, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const R = KRPG.lunchRush, bad = [], perm = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perm(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
    for (let s = 0; s < 8; s++) { const j = R.make("t" + s, 6), b = Math.min(...perm([...j.keys()]).map(o => R.span(j, o).t)); if (b !== R.johnson(j).t) bad.push(s); }
    return bad;
  });
  if (v.length) throw Error("johnson " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__lr = []; KRPG.on("lunchRush", e => __lr.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lunchRush.open();
    return { id, p0: KRPG.bonds.score(id), g0: KRPG.bag.state.inv.gimbap || 0 };
  });
  await click(`#lunchrush button[data-mate="${a.id}"]`);
  await click('#lunchrush button[data-go="start"]');
  // 물결 1: 하나 눌렀다 빼고, 그다음 존슨 순서로
  await click('#lunchrush button[data-o="0"]'); await click('#lunchrush button[data-undo]');
  if ((await page.evaluate(() => KRPG.lunchRush.cur().order.length)) !== 0) throw Error("undo");
  for (let w = 0; w < 3; w++) {
    await page.evaluate(() => { const c = KRPG.lunchRush.cur(); KRPG.lunchRush.johnson(c.jobs).order.forEach(i => document.querySelector(`#lunchrush button[data-o="${i}"]`).click()); });
    if (w === 1) await page.screenshot({ path: `${out}/lunchrush.png` });
    await click('#lunchrush button[data-go="serve"]');
  }
  const r = await page.evaluate(id => ({ ev: __lr.slice(), cur: KRPG.lunchRush.cur(), p: KRPG.bonds.score(id), g: KRPG.bag.state.inv.gimbap || 0, last: KRPG.lunchRush.state.last, say: document.querySelector("#lunchrush .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 9 || r.ev[0].friend !== a.id || r.cur || r.p < a.p0 + 3 || r.g !== a.g0 + 1 || r.last.pay !== 25000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
