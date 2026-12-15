// 메타융합관2 천장 별 조명(스타 배틀 2별): valid, solve, make, 칸 누르기(별, 빈 패널, 지움), 빈 판, 틀림, 친구 한 번(구역), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.starceiling.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&starceilingany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.starCeiling && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#starceiling g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.starCeiling, bad = [];
    const m = F.make("x1"); if (!m || m[0].n !== 8 || m[1].n !== 8) return ["make"];
    for (const P of m) {
      const ids = new Set(P.reg); if (ids.size !== 8 || P.sol.filter(Boolean).length !== 16) bad.push("reg");
      if (!F.valid(P, P.sol) || F.solve(P).cnt !== 1 || F.solve(P).first.join() !== P.sol.join()) bad.push("solve");
      const g = P.sol.slice(), s0 = g.indexOf(1); g[s0] = 0; if (F.valid(P, g)) bad.push("valid-missing");
      const g2 = P.sol.slice(); const s1 = g2.findIndex((v, p) => v && p % 8 < 7 && !g2[p + 1]); g2[s1] = 0; g2[s1 + 1] = 1; if (F.valid(P, g2)) bad.push("valid-moved");
    }
    // 같은 판을 다른 시드로 다시 만들면 달라짐
    const m2 = F.make("x2"); if (!m2 || m2[0].reg.join() === m[0].reg.join()) bad.push("seed");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("starCeiling", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.starCeiling.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#starceiling button[data-mate="${a.id}"]`);
  await click('#starceiling button[data-go="start"]');
  await click('#starceiling button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.starCeiling.cur().miss, say: document.querySelector("#starceiling .say")?.textContent }));
  if (r0.miss || !/하나도 안 달았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const t = await page.evaluate(() => { const c = KRPG.starCeiling.cur(), P = c.ps[0]; return { f: 0, w: P.sol.findIndex(s => !s) }; });
  const seq = [];
  for (let i = 0; i < 3; i++) { await sq(t.f); seq.push(await page.evaluate(p => KRPG.starCeiling.cur().g[p], t.f)); }
  if (seq.join() !== "1,2,0") throw Error("tap " + seq);
  await sq(t.w);
  await click('#starceiling button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.starCeiling.cur().miss, say: document.querySelector("#starceiling .say")?.textContent }));
  if (r0.miss !== 1 || !/둘이 아니거나 붙어/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#starceiling button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.starCeiling.cur(), P = c.ps[0]; const ok = [...Array(8).keys()].some(k => P.reg.every((r, p) => r !== k || (c.g[p] === 1) === !!P.sol[p])); return { ok, hb: !!document.querySelector('#starceiling button[data-go="hint"]'), say: document.querySelector("#starceiling .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/구역 하나는 내가 달았어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/starceiling.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const p = await page.evaluate(() => { const c = KRPG.starCeiling.cur(), P = c.ps[c.i]; return c.g.findIndex((v, q) => (v === 1) !== !!P.sol[q]); });
      if (p < 0) break;
      await sq(p);
    }
    if (k === 1) await page.screenshot({ path: `${out}/starceiling2.png` });
    await click('#starceiling button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.starCeiling.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#starceiling .say")?.textContent, st: KRPG.starCeiling.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
