// 경로당 장기 교실 마 길(마 걸음 히다토): jumps, valid, solve, make, 다음 번호 놓기와 떼기, 주어진 번호 잠김, 빈 판, 틀림, 친구 한 번(넷), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.horsepath.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&horsepathany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.horsePath && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#horsepath g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.horsePath, bad = [];
    if (F.jumps(5, 0).sort((a, b) => a - b).join() !== "7,11" || F.jumps(5, 12).length !== 8) bad.push("jumps");
    // 3x4 마 길: 0 7 2 9 4 11 6 1 8 3 10 5 은 아니어도 valid는 번호 순서만 본다
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6) return ["make"];
    for (const P of m) {
      const g = new Array(P.n * P.n); P.ord.forEach((p, k) => g[p] = k + 1);
      if (!F.valid(P, g) || F.solve(P).cnt !== 1 || F.solve(P).first.join() !== P.ord.join()) bad.push("solve");
      const g2 = g.slice(), a = P.ord[2], b = P.ord[3]; [g2[a], g2[b]] = [g2[b], g2[a]]; if (F.valid(P, g2)) bad.push("valid-swap");
      if (P.giv[P.ord[0]] !== 1 || P.giv.filter(Boolean).length > P.n * P.n * 0.45) bad.push("giv");
    }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("horsePath", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.horsePath.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#horsepath button[data-mate="${a.id}"]`);
  await click('#horsepath button[data-go="start"]');
  await click('#horsepath button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.horsePath.cur().miss, say: document.querySelector("#horsepath .say")?.textContent }));
  if (r0.miss || !/하나도 안 놓았어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const f = await page.evaluate(() => { const c = KRPG.horsePath.cur(), P = c.ps[0]; return { e: P.giv.findIndex(v => !v), gv: P.giv.findIndex(v => v), k: (() => { const has = new Set(c.g); let k = 1; while (has.has(k)) k++; return k; })() }; });
  const seq = [];
  await sq(f.e); seq.push(await page.evaluate(p => KRPG.horsePath.cur().g[p], f.e));
  await sq(f.e); seq.push(await page.evaluate(p => KRPG.horsePath.cur().g[p], f.e));
  if (seq.join() !== f.k + ",0") throw Error("tap " + seq + " k" + f.k);
  if (await page.evaluate(p => KRPG.horsePath.tap(p), f.gv) !== null) throw Error("locked");
  const w = await page.evaluate(() => { const c = KRPG.horsePath.cur(), P = c.ps[0]; const has = new Set(c.g); let k = 1; while (has.has(k)) k++; return P.ord.findIndex((p, i) => i !== k - 1 && !P.giv[p]); });
  await sq(await page.evaluate(i => KRPG.horsePath.cur().ps[0].ord[i], w));
  await click('#horsepath button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.horsePath.cur().miss, say: document.querySelector("#horsepath .say")?.textContent }));
  if (r0.miss !== 1 || !/마 걸음이 아닌/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#horsepath button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.horsePath.cur(), o = c.ps[0].ord; return { ok: [0, 1, 2, 3].every(k => c.g[o[k]] === k + 1), hb: !!document.querySelector('#horsepath button[data-go="hint"]'), say: document.querySelector("#horsepath .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/\d+번부터 넷은 내가 놨어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/horsepath.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.horsePath.cur(), P = c.ps[c.i], o = P.ord;
        const bad = c.g.findIndex((v, p) => v && !P.giv[p] && v !== o.indexOf(p) + 1); if (bad >= 0) return bad;
        const has = new Set(c.g); let k = 1; while (has.has(k)) k++; return k > o.length ? -1 : o[k - 1]; });
      if (q < 0) break;
      await sq(q);
    }
    if (k === 1) await page.screenshot({ path: `${out}/horsepath2.png` });
    await click('#horsepath button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.horsePath.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#horsepath .say")?.textContent, st: KRPG.horsePath.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || "pay" in e || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
