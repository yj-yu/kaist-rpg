// 진리관 숫자 카드 목표 수: apply, reach, make, 카드 기호 카드로 합치기, 안 되는 계산, 되돌리기, 빈 판, 틀림, 친구 한 번(한 수), 별 둘, 수고비, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.targetnum.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&targetnumany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.targetNum && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.targetNum, bad = [];
    if (F.apply(7, 1, 9) !== null || F.apply(9, 3, 2) !== null || F.apply(9, 3, 3) !== 3 || F.apply(4, 2, 6) !== 24 || F.apply(9, 3, 1) !== null) bad.push("apply");
    const r = F.reach([1, 2, 3, 4], 24); if (!r || r.length !== 2 || r[r.length - 1][3] !== 24) bad.push("reach " + JSON.stringify(r));
    if (F.reach([2, 3], 7) !== null || F.reach([5, 5], 5).length !== 0) bad.push("reach2");
    const m = F.make("x1"); if (!m || m[0].nums.length !== 4 || m[1].nums.length !== 5 || m[0].sol.length < 3 || m[1].sol.length < 3 || m[1].target < 101) bad.push("make");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__st = []; KRPG.on("targetNum", e => __st.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.targetNum.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#targetnum button[data-mate="${a.id}"]`);
  await click('#targetnum button[data-go="start"]');
  await click('#targetnum button[data-go="check"]');
  let r0 = await page.evaluate(() => ({ miss: KRPG.targetNum.cur().miss, say: document.querySelector("#targetnum .say")?.textContent }));
  if (r0.miss || !/하나도 안 합쳤어요/.test(r0.say || "")) throw Error("blank " + JSON.stringify(r0));
  // 0번 + 1번 카드 합치기, 되돌리기
  const n0 = await page.evaluate(() => KRPG.targetNum.cur().nums.slice());
  await click('#targetnum button[data-num="0"]'); await click('#targetnum button[data-op="0"]'); await click('#targetnum button[data-num="1"]');
  let st = await page.evaluate(() => KRPG.targetNum.cur().nums.slice());
  if (st.length !== 3 || st[2] !== n0[0] + n0[1]) throw Error("merge " + st);
  await click('#targetnum button[data-go="undo"]');
  st = await page.evaluate(() => KRPG.targetNum.cur().nums.slice());
  if (st.join() !== n0.join()) throw Error("undo " + st);
  // 작은 수에서 큰 수 빼기는 안 됨
  const sm = await page.evaluate(() => { const ns = KRPG.targetNum.cur().nums; let i = 0, j = 1; if (ns[i] >= ns[j]) [i, j] = [j, i]; return ns[i] === ns[j] ? null : [i, j]; });
  if (sm) { await click(`#targetnum button[data-num="${sm[0]}"]`); await click('#targetnum button[data-op="1"]'); await click(`#targetnum button[data-num="${sm[1]}"]`); const z = await page.evaluate(() => ({ n: KRPG.targetNum.cur().nums.length, say: document.querySelector("#targetnum .say")?.textContent })); if (z.n !== 4 || !/그 계산은 안 돼요/.test(z.say || "")) throw Error("bad op " + JSON.stringify(z)); }
  await page.evaluate(() => { const c = KRPG.targetNum.cur(); c.a = -1; c.op = -1; });
  await click('#targetnum button[data-num="0"]'); await click('#targetnum button[data-op="0"]'); await click('#targetnum button[data-num="1"]');
  const hit = await page.evaluate(() => { const c = KRPG.targetNum.cur(); return c.nums.includes(c.ps[0].target); });
  if (!hit) {
    await click('#targetnum button[data-go="check"]');
    r0 = await page.evaluate(() => ({ miss: KRPG.targetNum.cur().miss, say: document.querySelector("#targetnum .say")?.textContent }));
    if (r0.miss !== 1 || !/카드가 없어요/.test(r0.say || "")) throw Error("wrong " + JSON.stringify(r0));
  }
  await click('#targetnum button[data-go="hint"]');
  const h = await page.evaluate(() => { const c = KRPG.targetNum.cur(); return { hist: c.hist.length, hb: !!document.querySelector('#targetnum button[data-go="hint"]'), say: document.querySelector("#targetnum .say")?.textContent, hinted: c.hinted, ok: !!KRPG.targetNum.reach(c.nums, c.ps[0].target) }; });
  if (!h.ok || !h.hist || h.hb || h.hinted !== 0 || !/한 수는 내가 뒀어/.test(h.say || "")) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/targetnum.png` });
  for (let k = 0; k < 2; k++) {
    for (let guard = 0; guard < 10; guard++) {
      const q = await page.evaluate(() => { const c = KRPG.targetNum.cur(), P = c.ps[c.i]; if (c.nums.includes(P.target)) return null; const p = KRPG.targetNum.reach(c.nums, P.target); const [a, op, b] = p[0], i = c.nums.indexOf(a), j = c.nums.findIndex((v, k) => v === b && k !== i); return [i, op, j]; });
      if (!q) break;
      await click(`#targetnum button[data-num="${q[0]}"]`); await click(`#targetnum button[data-op="${q[1]}"]`); await click(`#targetnum button[data-num="${q[2]}"]`);
    }
    if (k === 1) await page.screenshot({ path: `${out}/targetnum2.png` });
    await click('#targetnum button[data-go="check"]');
  }
  const r = await page.evaluate(id => ({ ev: __st.slice(), cur: KRPG.targetNum.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#targetnum .say")?.textContent, st: KRPG.targetNum.state }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e || e.stars !== 2 || e.pay !== 18000 || e.friend !== a.id || !e.first || r.cur || r.p < a.p0 + 3 || r.st.earned !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
