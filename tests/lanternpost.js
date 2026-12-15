// 유성 등불 행렬 길(Signpost): line, dirTo, valid, solve, make, 고르고 잇기, 다시 눌러 풀기, 빈 판, 틀림, 친구 한 번(네 줄), 별 둘, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.lanternpost.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&lanternpostany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.lanternPost && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const sq = p => page.evaluate(p => { const g = document.querySelector(`#lanternpost g[data-sq="${p}"]`); if (!g) throw Error("no sq" + p); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, p);
  const v = await page.evaluate(() => {
    const F = KRPG.lanternPost, bad = [];
    if (F.line(3, 0, 2).join() !== "1,2" || F.line(3, 4, 7).join() !== "0" || F.dirTo(3, 0, 8) !== 3 || F.dirTo(3, 0, 5) !== -1) bad.push("line");
    // 2x2: 0 오른쪽, 1 아래, 3 왼쪽, 2 끝
    const P = { n: 2, arr: [2, 4, -1, 6], giv: [1, 0, 4, 0], ord: [0, 1, 3, 2] };
    if (!F.valid(P, [1, 3, -1, 2]) || F.valid(P, [1, -1, -1, 2]) || F.valid(P, [3, 3, -1, 2])) bad.push("valid");
    const r = F.solve(P); if (r.cnt !== 1 || r.first.join() !== "0,1,3,2") bad.push("solve");
    const m = F.make("x1"); if (!m || m[0].n !== 5 || m[1].n !== 6 || F.solve(m[1]).cnt !== 1 || m[1].giv[m[1].ord[0]] !== 1 || m[1].giv[m[1].ord[35]] !== 36) bad.push("make");
    else { const nx = new Array(36).fill(-1); m[1].ord.forEach((p, k) => { if (k < 35) nx[p] = m[1].ord[k + 1]; }); if (!F.valid(m[1], nx)) bad.push("make-valid"); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("lanternPost", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.lanternPost.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#lanternpost button[data-mate="${a.id}"]`);
  await click('#lanternpost button[data-go="start"]');
  await click('#lanternpost button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.lanternPost.cur().miss, say: document.querySelector("#lanternpost .say")?.textContent }));
  if (r0.miss || !/하나도 안 이었어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  const o = await page.evaluate(() => KRPG.lanternPost.cur().ps[0].ord);
  await sq(o[0]); await sq(o[1]);
  let st = await page.evaluate(() => { const c = KRPG.lanternPost.cur(); return [c.nx[c.ps[0].ord[0]], c.sel]; });
  if (st[0] !== o[1] || st[1] !== -1) throw Error("link " + st);
  await sq(o[0]); await sq(o[0]);
  st = await page.evaluate(() => { const c = KRPG.lanternPost.cur(); return [c.nx[c.ps[0].ord[0]], c.sel]; });
  if (st[0] !== -1 || st[1] !== -1) throw Error("unlink " + st);
  await sq(o[0]); await sq(o[1]);
  await click('#lanternpost button[data-go="check"]');
  r0 = await page.evaluate(() => ({ miss: KRPG.lanternPost.cur().miss, say: document.querySelector("#lanternpost .say")?.textContent }));
  if (r0.miss !== 1 || !/중간에 끊기거나/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  await click('#lanternpost button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.lanternPost.cur(), o = c.ps[0].ord; return { ok: [0, 1, 2, 3, 4].every(k => c.nx[o[k]] === o[k + 1]), hb: !!document.querySelector('#lanternpost button[data-go="hint"]'), say: document.querySelector("#lanternpost .say")?.textContent, hinted: c.hinted }; });
  if (!h.ok || h.hb || h.hinted !== 0 || !/2번부터 네 개는 내가 이었어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/lanternpost.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 300; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.lanternPost.cur(), o = c.ps[c.i].ord; const k = o.findIndex((p, k) => k < o.length - 1 && c.nx[p] !== o[k + 1]); return k < 0 ? null : [o[k], o[k + 1]]; });
      if (!q) break;
      await sq(q[0]); await sq(q[1]);
    }
    if (k === 1) await page.screenshot({ path: `${out}/lanternpost2.png` });
    await click('#lanternpost button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.lanternPost.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#lanternpost .say")?.textContent, st: KRPG.lanternPost.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || "pay" in e || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.stars !== 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
