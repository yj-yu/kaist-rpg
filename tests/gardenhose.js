// 텃밭 호스 잇기(격자 슈타이너 나무): steiner, greedy 손해, linked, 칸 눌러 깔고 걷기, 끊긴 점검, 친구 한 번, 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gardenhose.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&gardenhoseany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gardenHose && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#gardenhose button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.gardenHose, bad = [];
    // 3x3 십자 끝 네 칸: 가운데 하나면 됨
    const s = T.steiner(3, new Set(), [1, 3, 5, 7]);
    if (s.k !== 1 || s.cells.join() !== "4") bad.push("steiner");
    if (!T.linked(3, new Set(), [1, 3, 5, 7], [4]) || T.linked(3, new Set(), [1, 3, 5, 7], [0])) bad.push("linked");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (!(p.greedy > p.best) || T.greedy(p.n, new Set(p.rock), p.ts) !== p.greedy || p.sol.length !== p.best || !T.linked(p.n, new Set(p.rock), p.ts, p.sol)) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gh = []; KRPG.on("gardenHose", e => __gh.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.gardenHose.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#gardenhose button[data-mate="${a.id}"]`);
  await click('#gardenhose button[data-go="start"]');
  const P = await page.evaluate(() => KRPG.gardenHose.cur().ps[0]);
  const free = [...Array(P.n * P.n).keys()].filter(x => !P.rock.includes(x) && !P.ts.includes(x) && !P.sol.includes(x));
  await cell(free[0]); await cell(free[1]); await cell(free[1]);
  const o = await page.evaluate(() => KRPG.gardenHose.cur().hose.join());
  await click('#gardenhose button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.gardenHose.cur().miss, say: document.querySelector("#gardenhose .say")?.textContent }));
  if (o !== String(free[0]) || c1.miss !== 1 || !/끊겼어요/.test(c1.say || "")) throw Error("tap " + JSON.stringify([o, c1]));
  await click('#gardenhose button[data-go="hint"]');
  const h = await page.evaluate(() => ({ hb: !!document.querySelector('#gardenhose button[data-go="hint"]'), say: document.querySelector("#gardenhose .say")?.textContent, hinted: KRPG.gardenHose.cur().hinted, n: KRPG.gardenHose.cur().hose.length }));
  if (h.hb || h.hinted !== 0 || h.n !== 0 || !/가운데서 갈라지게/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  for (const x of P.sol.slice(0, 3)) await cell(x);
  await page.screenshot({ path: `${out}/gardenhose.png` });
  await click('#gardenhose button[data-go="reset"]');
  for (let g = 0; g < 2; g++) {
    const sol = await page.evaluate(() => { const c = KRPG.gardenHose.cur(); return c.ps[c.i].sol; });
    for (const x of sol) await cell(x);
    if (g === 1) await page.screenshot({ path: `${out}/gardenhose2.png` });
    await click('#gardenhose button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __gh.slice(), cur: KRPG.gardenHose.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#gardenhose .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
