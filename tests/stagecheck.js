// 노천극장 음향 점검(구간 찌르기): hit, best, greedy 손해, 시각 넣고 빼기, 빠진 팀 점검, 많이 한 점검, 친구 한 번, 별, 이벤트, 우정, 수고비
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stagecheck.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&stagecheckany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stageCheck && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const slot = a => click(`#stagecheck button[data-slot="${a}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.stageCheck, bad = [];
    // [0,1] [1,4] [3,4] [5,6]: 끝이 이른 순서로 1, 4, 6에 점검하면 셋
    const P = { iv: [[0, 1, 0], [1, 4, 1], [3, 4, 2], [5, 6, 3]] };
    if (T.hit(P, 1 << 1 | 1 << 4 | 1 << 5).join() !== "true,true,true,true" || T.best(P).k !== 3 || T.greedy(P) !== 3) bad.push("small " + T.best(P).k + T.greedy(P));
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (T.best(p).k !== p.opt || T.greedy(p) <= p.opt || !T.hit(p, p.sol).every(Boolean)) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sc = []; KRPG.on("stageCheck", e => __sc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.stageCheck.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#stagecheck button[data-mate="${a.id}"]`);
  await click('#stagecheck button[data-go="start"]');
  for (let t = 0; t < 16; t++) await slot(t);
  await click('#stagecheck button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.stageCheck.cur().miss, say: document.querySelector("#stagecheck .say")?.textContent }));
  if (c1.miss !== 1 || !/다 받았지만 16번/.test(c1.say || "")) throw Error("many " + JSON.stringify(c1));
  await click('#stagecheck button[data-go="reset"]');
  await slot(0);
  await click('#stagecheck button[data-go="check"]');
  const c2 = await page.evaluate(() => ({ miss: KRPG.stageCheck.cur().miss, say: document.querySelector("#stagecheck .say")?.textContent }));
  if (c2.miss !== 2 || !/점검 못 받은 팀/.test(c2.say || "")) throw Error("left " + JSON.stringify(c2));
  await click('#stagecheck button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.stageCheck.cur(); return { hb: !!document.querySelector('#stagecheck button[data-go="hint"]'), say: document.querySelector("#stagecheck .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/가장 먼저 떠나는 팀/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/stagecheck.png` });
  for (let g = 0; g < 2; g++) {
    await click('#stagecheck button[data-go="reset"]');
    const sol = await page.evaluate(() => { const c = KRPG.stageCheck.cur(); return c.ps[c.i].sol; });
    for (let t = 0; t < 16; t++) if (sol >> t & 1) await slot(t);
    if (g === 1) await page.screenshot({ path: `${out}/stagecheck2.png` });
    await click('#stagecheck button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __sc.slice(), cur: KRPG.stageCheck.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#stagecheck .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 1 || e.pay !== 15000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
