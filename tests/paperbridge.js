// 종이 다리: load 순수(가장 좋은 답 하나 2.0kg), 종이 14장 넘으면 막힘, 두 번 올리고 끝, 우승과 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.paperbridge.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&paperbridgeany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.paperBridge && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.paperBridge; let best = 0, nbest = 0, bd = null;
    for (let c = 0; c < 4096; c++) { const d = []; let x = c; for (let i = 0; i < 6; i++) { d.push(x % 4); x = Math.floor(x / 4); } if (P.sheets(d) > 14) continue; const l = P.load(d).kg; if (l > best) { best = l; nbest = 1; bd = d; } else if (l === best) nbest++; }
    return { best, nbest, bd, weak: P.load([0, 0, 0, 0, 0, 0]).weak };
  });
  if (v.best !== 2 || v.nbest !== 1 || JSON.stringify(v.bd) !== "[1,1,2,2,1,1]" || ![2, 3].includes(v.weak)) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pb = []; KRPG.on("paperBridge", e => __pb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.paperBridge.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#paperbridge button[data-mate="${a.id}"]`);
  await click("#paperbridge button[data-go]");
  // 첫 판: 가운데만 관(끝이 약해 끝에서 꺾임)
  await click('#paperbridge button[data-span="2"][data-shape="2"]'); await click('#paperbridge button[data-span="3"][data-shape="2"]');
  await click("#paperbridge button[data-test]");
  const t1 = await page.evaluate(() => KRPG.paperBridge.cur().tries[0]);
  if (t1.weak === 2 || t1.weak === 3) throw Error("weak " + JSON.stringify(t1));
  // 종이 넘김 막기
  const over = await page.evaluate(() => KRPG.paperBridge.set(0, 3) && KRPG.paperBridge.set(5, 3) && KRPG.paperBridge.set(1, 3));
  if (!over?.over) throw Error("paper " + JSON.stringify(over));
  for (const [i, s] of [[0, 1], [1, 1], [4, 1], [5, 1]]) await click(`#paperbridge button[data-span="${i}"][data-shape="${s}"]`);
  await page.screenshot({ path: `${out}/paperbridge.png` });
  await click("#paperbridge button[data-test]");
  const r = await page.evaluate(id => ({ ev: __pb.slice(), s: KRPG.paperBridge.state, p: KRPG.bonds.score(id), again: KRPG.paperBridge.start(null) }), a.id);
  if (r.ev.length !== 1 || r.ev[0].kg !== 2 || !r.ev[0].win || r.ev[0].friend !== a.id || r.p < a.p0 + 3 || r.again !== null || r.s.cur) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
