// 호수공원 전구 줄(넘버링크): judge, make, 소켓으로 시작, 옆 칸 늘리기, 되돌리기, 다른 줄 칸 거절, 덜 이음 점검, 친구 한 번, 별, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lightstrand.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lightstrandany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lightStrand && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const cell = x => click(`#lightstrand button[data-cell="${x}"]`);
  const v = await page.evaluate(() => {
    const T = KRPG.lightStrand, bad = [];
    const P = { n: 2, ends: [[0, 2], [1, 3]] };
    if (!T.judge(P, [[0, 2], [1, 3]]).ok || T.judge(P, [[0, 2], [1]]).open !== 1 || T.judge(P, [[0, 2], []]).dark !== 2) bad.push("judge");
    const m = T.make("x1"); if (!m) bad.push("null"); else m.forEach(p => { if (!T.judge(p, p.sol).ok) bad.push("make"); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ls = []; KRPG.on("lightStrand", e => __ls.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lightStrand.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lightstrand button[data-mate="${a.id}"]`);
  await click('#lightstrand button[data-go="start"]');
  const lay = async k => { const s = await page.evaluate(k => { const c = KRPG.lightStrand.cur(); return c.ps[c.i].sol[k]; }, k); for (const x of s) await cell(x); };
  const s0 = await page.evaluate(() => KRPG.lightStrand.cur().ps[0].sol[0]);
  await cell(s0[0]); await cell(s0[1]); await cell(s0[2]); await cell(s0[2]);
  const t1 = await page.evaluate(() => KRPG.lightStrand.cur().paths[0].join());
  if (t1 !== s0.slice(0, 2).join()) throw Error("back " + t1);
  await cell(s0[0]);
  await lay(0);
  // 1번 색으로 0번 줄 칸에 들어가기: 거절
  const s1 = await page.evaluate(() => KRPG.lightStrand.cur().ps[0].sol[1]);
  await cell(s1[0]);
  await click('#lightstrand button[data-go="check"]');
  const c1 = await page.evaluate(() => ({ miss: KRPG.lightStrand.cur().miss, p0: KRPG.lightStrand.cur().paths[0].length, say: document.querySelector("#lightstrand .say")?.textContent }));
  if (c1.miss !== 1 || c1.p0 !== s0.length || !/덜 이은 색/.test(c1.say || "")) throw Error("miss " + JSON.stringify(c1));
  await click('#lightstrand button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lightStrand.cur(); return { hb: !!document.querySelector('#lightstrand button[data-go="hint"]'), say: document.querySelector("#lightstrand .say")?.textContent, hinted: c.hinted }; });
  if (h.hb || h.hinted !== 0 || !/벽을 따라/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lightstrand.png` });
  for (let g = 0; g < 2; g++) {
    const n = await page.evaluate(() => KRPG.lightStrand.cur().ps[KRPG.lightStrand.cur().i].sol.length);
    for (let k = 0; k < n; k++) {
      const done = await page.evaluate(k => { const c = KRPG.lightStrand.cur(), s = c.ps[c.i].sol[k], p = c.paths[k]; return p.length === s.length; }, k);
      if (!done) await lay(k);
    }
    if (g === 1) await page.screenshot({ path: `${out}/lightstrand2.png` });
    await click('#lightstrand button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __ls.slice(), cur: KRPG.lightStrand.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lightstrand .say")?.textContent }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
