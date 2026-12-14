// 광케이블 잇기: mst(크러스컬), star와 chain이 손해, 길 깔고 빼기, 안 이어지면 완료 안 됨, 친구 한 번, 가장 적으면 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.fibernet.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&fibernetany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.fiberNet && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const tap = e => page.evaluate(i => { const g = document.querySelector(`#fibernet g[data-edge="${i}"]`); if (!g) throw Error("no edge " + i); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, e);
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.fiberNet, bad = [];
    // 세모 0-1-2: 0-1 10, 1-2 10, 0-2 15. 최소 20. 별 모양(0에서 따로)은 25
    const G = { pts: [[0, 0], [1, 0], [2, 0]], edges: [[0, 1, 10], [1, 2, 10], [0, 2, 15]] };
    if (F.mst(G).w !== 20 || F.star(G) !== 25) bad.push("mst/star " + F.mst(G).w + " " + F.star(G));
    if (!F.connected(G, [0, 1]) || F.connected(G, [0])) bad.push("conn");
    const m = F.make("x1"); if (!m || m.some(p => F.star(p) <= p.best || F.chain(p) <= p.best)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fn = []; KRPG.on("fiberNet", e => __fn.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.fiberNet.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#fibernet button[data-mate="${a.id}"]`);
  await click('#fibernet button[data-go="start"]');
  await tap(0);
  const on1 = await page.evaluate(() => KRPG.fiberNet.cur().on.slice());
  await click('#fibernet button[data-go="finish"]');
  const op = await page.evaluate(() => ({ i: KRPG.fiberNet.cur().i, say: document.querySelector("#fibernet .say")?.textContent }));
  if (on1.join() !== "0" || op.i !== 0 || !/이어지지/.test(op.say || "")) throw Error("open " + JSON.stringify([on1, op]));
  await tap(0);
  await click('#fibernet button[data-go="hint"]');
  const h = await page.evaluate(() => ({ on: KRPG.fiberNet.cur().on.length, hb: !!document.querySelector('#fibernet button[data-go="hint"]'), say: document.querySelector("#fibernet .say")?.textContent }));
  if (h.on !== 1 || h.hb || !/가까운 건물/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/fibernet.png` });
  for (let k = 0; k < 2; k++) {
    const st = await page.evaluate(() => { const c = KRPG.fiberNet.cur(); return KRPG.fiberNet.mst(c.ps[c.i]).set.filter(x => !c.on.includes(x)); });
    for (const e of st) await tap(e);
    await click('#fibernet button[data-go="finish"]');
  }
  const r = await page.evaluate(id => ({ ev: __fn.slice(), cur: KRPG.fiberNet.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#fibernet .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 19000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
