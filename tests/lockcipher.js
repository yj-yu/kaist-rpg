// 지혜관 사물함 기호 덧셈(복면산): valid, solve(SEND+MORE), make, 기호 고르고 숫자 정하기, 같은 숫자 다시 누르면 지움, 겹치면 옮김, 주어진 기호 잠김, 빈 판, 틀림, 친구 한 번(둘), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lockcipher.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lockcipherany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lockCipher && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sym = s => page.evaluate(s => { const g = document.querySelector(`#lockcipher g[data-sym="${s}"]`); if (!g) throw Error("no sym" + s); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, s);
  const dg = v => click(`#lockcipher button[data-dig="${v}"]`);
  const v = await page.evaluate(() => {
    const F = KRPG.lockCipher, bad = [];
    // SEND + MORE = MONEY: S0 E1 N2 D3 M4 O5 R6 Y7
    const P = { a: [0, 1, 2, 3], b: [4, 5, 6, 1], c: [4, 5, 2, 1, 7], m: 8, giv: {} };
    const r = F.solve(P, 9); if (r.cnt !== 1 || r.first.join() !== "9,5,6,7,1,0,8,2") bad.push("solve " + r.cnt);
    if (!F.valid(P, [9, 5, 6, 7, 1, 0, 8, 2]) || F.valid(P, [9, 5, 6, 7, 1, 0, 8, 3]) || F.valid(P, [9, 5, 6, 7, 1, 0, 8, 8])) bad.push("valid");
    const m = F.make("x1"); if (!m || m[0].c.length !== 4 || m[1].c.length !== 5 || F.solve(m[1]).cnt !== 1 || !F.valid(m[1], m[1].sol)) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("lockCipher", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lockCipher.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lockcipher button[data-mate="${a.id}"]`);
  await click('#lockcipher button[data-go="start"]');
  await click('#lockcipher button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.lockCipher.cur().miss, say: document.querySelector("#lockcipher .say")?.textContent }));
  if (r0.miss || !/하나도 안 정했어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const f = await page.evaluate(() => { const P = KRPG.lockCipher.cur().ps[0], fr = [...Array(P.m).keys()].filter(s => P.giv[s] == null), gv = Object.keys(P.giv).map(Number); const used = new Set(Object.values(P.giv)); const free = [...Array(10).keys()].filter(d => !used.has(d)); return { s1: fr[0], s2: fr[1], gv: gv[0] ?? -1, gd: gv.length ? P.giv[gv[0]] : -1, d: free[0] }; });
  await sym(f.s1); await dg(f.d);
  let st = await page.evaluate(s => KRPG.lockCipher.cur().val[s], f.s1);
  await sym(f.s1); await dg(f.d);
  const st2 = await page.evaluate(s => KRPG.lockCipher.cur().val[s], f.s1);
  await sym(f.s1); await dg(f.d); await sym(f.s2); await dg(f.d);
  const st3 = await page.evaluate(x => { const c = KRPG.lockCipher.cur(); return [c.val[x.s1], c.val[x.s2]]; }, f);
  if (st !== f.d || st2 !== -1 || st3.join() !== `-1,${f.d}`) throw Error("dig " + [st, st2, st3]);
  if (f.gv >= 0 && (await page.evaluate(s => KRPG.lockCipher.sel(s), f.gv) !== null || await page.evaluate(d => KRPG.lockCipher.dig(d), f.gd) !== null)) throw Error("locked");
  await click('#lockcipher button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.lockCipher.cur().miss, say: document.querySelector("#lockcipher .say")?.textContent }));
  if (r0.miss !== 1 || !/자물쇠가 꿈쩍 않는다/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#lockcipher button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lockCipher.cur(), P = c.ps[0]; return { ok: c.val.filter((x, s) => P.giv[s] == null && x === P.sol[s]).length >= 2, hb: !!document.querySelector('#lockcipher button[data-go="hint"]'), say: document.querySelector("#lockcipher .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/기호 둘은 내가 풀었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lockcipher.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 60; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.lockCipher.cur(), P = c.ps[c.i]; const s = [...Array(P.m).keys()].find(s => P.giv[s] == null && c.val[s] !== P.sol[s]); return s == null ? null : { s, d: P.sol[s] }; });
      if (!q) break;
      await sym(q.s); await dg(q.d);
    }
    if (k === 1) await page.screenshot({ path: `${out}/lockcipher2.png` });
    await click('#lockcipher button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.lockCipher.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lockcipher .say")?.textContent, st: KRPG.lockCipher.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
