// 계수기: srcOf/count 순수(거리 제곱 반비례), 칸 눌러 재기 여섯 번, 자리 고르기, 별, 친구 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.geiger.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&geigerany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.geiger && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.geiger, bad = [], cells = new Set();
    for (let i = 0; i < 200; i++) { const s = G.srcOf("s" + i); cells.add(s + ""); if (!(s[0] >= 0 && s[0] < 7 && s[1] >= 0 && s[1] < 7)) bad.push(s); }
    if (cells.size < 40) bad.push("spread " + cells.size);
    const src = [3, 3], at = G.count(src, 3, 3, "x"), near = G.count(src, 4, 3, "x"), far = G.count(src, 0, 0, "x");
    if (!(at > 360 && near > 180 && near < 230 && far < 30)) bad.push([at, near, far]);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gg = []; KRPG.on("geiger", e => __gg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.geiger.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#geiger button[data-mate="${a.id}"]`);
  await click("#geiger button[data-go]");
  const hint = await page.evaluate(() => !!document.querySelector("#geiger p.letter"));
  for (const [x, y] of [[0, 0], [6, 0], [0, 6], [6, 6]]) await click(`#geiger button[data-x="${x}"][data-y="${y}"]`);
  const reads = await page.evaluate(() => KRPG.geiger.cur().reads);
  if (reads.length !== 4 || reads.some(r => !(r.n > 0))) throw Error("reads " + JSON.stringify(reads));
  const shown = await page.evaluate(() => document.querySelector('#geiger button[data-x="0"][data-y="0"]').textContent);
  if (shown !== String(reads[0].n)) throw Error("shown " + shown);
  // 네 모서리로 맞추기
  const g = await page.evaluate(rs => { let best, be = 1e9; for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) { let e = 0; for (const r of rs) { const p = 400 / ((r.x - x) ** 2 + (r.y - y) ** 2 + 1) + 3; e += ((r.n - p) / p) ** 2; } if (e < be) { be = e; best = [x, y]; } } return best; }, reads);
  await page.screenshot({ path: `${out}/geiger.png` });
  await click("#geiger button[data-mode]");
  await click(`#geiger button[data-x="${g[0]}"][data-y="${g[1]}"]`);
  const r = await page.evaluate(id => ({ ev: __gg.slice(), cur: KRPG.geiger.cur(), p: KRPG.bonds.score(id), again: KRPG.geiger.start(null), say: document.querySelector("#geiger .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 2 || !r.ev[0].star || r.ev[0].used !== 4 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 3) throw Error("end " + JSON.stringify({ g, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hint, g, say: r.say };
};
