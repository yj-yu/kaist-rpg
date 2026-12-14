// 입욕 소금 공방: can/apply(같은 색만, 들어갈 만큼), solve(가장 적은 붓기), 병 눌러 붓기, 무르기, 처음부터, 친구 한 번, 2번 안이면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.saltsort.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&saltsortany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.saltSort && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const S = KRPG.saltSort, bad = [];
    const B = [[0, 1, 1], [0, 1], []];
    const a = S.apply(B, 0, 1); if (!a || a[0].join() !== "0" || a[1].join() !== "0,1,1,1") bad.push("pour2");
    if (S.can(B, 0, 0) || S.can([[0], [1]], 0, 1)) bad.push("rule");
    const s = S.solve([[0, 1, 0, 1], [1, 0, 1, 0], [], []]); if (!s || s.length < 4) bad.push("solve " + JSON.stringify(s));
    const m = S.make("x1"); if (!m || m[0].best < 7 || m[1].best < 9) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ss = []; KRPG.on("saltSort", e => __ss.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.saltSort.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#saltsort button[data-mate="${a.id}"]`);
  await click('#saltsort button[data-go="start"]');
  const b0 = await page.evaluate(() => JSON.stringify(KRPG.saltSort.cur().B));
  const n = await page.evaluate(() => KRPG.saltSort.cur().B.length);
  await click('#saltsort button[data-jar="0"]'); await click(`#saltsort button[data-jar="${n - 1}"]`);
  const m1 = await page.evaluate(() => KRPG.saltSort.cur().moves);
  await click('#saltsort button[data-go="undo"]');
  const u = await page.evaluate(() => ({ b: JSON.stringify(KRPG.saltSort.cur().B), m: KRPG.saltSort.cur().moves }));
  if (m1 !== 1 || u.b !== b0 || u.m !== 0) throw Error("undo " + JSON.stringify([m1, u]));
  await click('#saltsort button[data-jar="0"]'); await click(`#saltsort button[data-jar="${n - 1}"]`);
  await click('#saltsort button[data-go="reset"]');
  if (await page.evaluate(() => JSON.stringify(KRPG.saltSort.cur().B)) !== b0) throw Error("reset");
  await click('#saltsort button[data-go="hint"]');
  const h = await page.evaluate(() => ({ m: KRPG.saltSort.cur().moves, hb: !!document.querySelector('#saltsort button[data-go="hint"]'), say: document.querySelector("#saltsort .say")?.textContent }));
  if (h.m !== 1 || h.hb || !/빈 병/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/saltsort.png` });
  for (let k = 0; k < 2; k++) {
    const p = await page.evaluate(() => KRPG.saltSort.solve(KRPG.saltSort.cur().B));
    for (const [i, j] of p) { await click(`#saltsort button[data-jar="${i}"]`); await click(`#saltsort button[data-jar="${j}"]`); }
  }
  const r = await page.evaluate(id => ({ ev: __ss.slice(), cur: KRPG.saltSort.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#saltsort .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
