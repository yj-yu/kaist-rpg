// 아름관 자갈 정원(Yin-Yang): valid, boxOk, local, solve, make, 누르기 차례, 정해진 칸 잠김, 빈 판, 틀림, 친구 한 번(셋), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pebblepath.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pebblepathany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pebblePath && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#pebblepath g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.pebblePath, bad = [];
    // 3x3: 위 줄 검정, 나머지 흰색은 흰 2x2 뭉침, 가운데 열을 끝까지 내리면 흰 길이 둘로 끊김
    if (F.valid(3, [1, 1, 1, 0, 0, 0, 0, 0, 0]) || !F.valid(3, [0, 1, 0, 0, 1, 0, 0, 0, 0]) || F.valid(3, [0, 1, 0, 0, 1, 0, 0, 1, 0]) || F.valid(3, [1, 0, 1, 0, 1, 0, 1, 0, 1]) || F.valid(3, [0, 1, 0, 0, 1, 0, 0, 1, -1])) bad.push("valid");
    // 엇갈린 2x2는 안 됨, 같은 색 2x2도 안 됨
    if (F.boxOk(2, [1, 0, 0, 1], 3) || F.boxOk(2, [1, 1, 1, 1], 3) || !F.boxOk(2, [1, 1, 0, 1], 3)) bad.push("box");
    // 셋이 검정이면 넷째는 흰색
    if (F.local(2, [1, 1, 1, -1]).join() !== "1,1,1,0") bad.push("local");
    if (F.solve(2, [1, 1, 1, -1], 5).length !== 1 || F.solve(2, [1, 0, 0, 1], 5).length !== 0) bad.push("solve");
    const m = F.make("x1");
    if (!m || m[0].n !== 6 || m[1].n !== 7 || m[0].giv.filter(v => v >= 0).length !== 12 || F.solve(7, m[1].giv, 2).length !== 1 || !F.valid(7, m[1].sol) || F.local(7, m[1].giv).every(v => v >= 0)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("pebblePath", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pebblePath.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#pebblepath button[data-mate="${a.id}"]`);
  await click('#pebblepath button[data-go="start"]');
  await click('#pebblepath button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.pebblePath.cur().miss, say: document.querySelector("#pebblepath .say")?.textContent }));
  if (r0.miss || !/자갈을 하나도 안 깔았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const e0 = await page.evaluate(() => { const P = KRPG.pebblePath.cur().ps[0]; return { free: P.giv.indexOf(-1), fix: P.giv.findIndex(v => v >= 0) }; });
  const seq = [];
  for (let k = 0; k < 3; k++) { await sq(e0.free); seq.push(await page.evaluate(p => KRPG.pebblePath.cur().g[p], e0.free)); }
  if (seq.join() !== "1,0,-1") throw Error("tap " + seq);
  if (await page.evaluate(p => KRPG.pebblePath.tap(p), e0.fix) !== null) throw Error("fixed");
  await sq(e0.free);
  await click('#pebblepath button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.pebblePath.cur().miss, say: document.querySelector("#pebblepath .say")?.textContent }));
  if (r0.miss !== 1 || !/길이 끊겼거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#pebblepath button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.pebblePath.cur(), P = c.ps[0]; return { n: c.g.filter((v, p) => v === P.sol[p] && P.giv[p] < 0).length, hb: !!document.querySelector('#pebblepath button[data-go="hint"]'), say: document.querySelector("#pebblepath .say")?.textContent, hinted: c.hinted }; });
  if (h.n < 3 || h.hb || h.hinted !== 0 || !/세 칸은 내가 깔았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/pebblepath.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.pebblePath.cur(), P = c.ps[c.i]; const p = c.g.findIndex((v, p) => v !== P.sol[p]); return p < 0 ? null : p; });
      if (q == null) break;
      await sq(q);
    }
    if (k === 1) await page.screenshot({ path: `${out}/pebblepath2.png` });
    await click('#pebblepath button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.pebblePath.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#pebblepath .say")?.textContent, st: KRPG.pebblePath.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || e.pay !== 18000 || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
