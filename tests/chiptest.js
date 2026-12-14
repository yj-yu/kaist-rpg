// 칩 검사 알바: sim(정상/고장), classes(정상과 같은 고장 뺌), make는 세 번 안에 가려짐, 친구 한 번 더, 측정 표, 하나 틀리고 둘 맞힘, 일당, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.chiptest.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&chiptestany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.chipTest && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const C = KRPG.chipTest, bad = [], chip = [["G1", "a", "b", "AND"], ["G2", "c", "d", "OR"], ["G3", "G1", "G2", "XOR"]];
    if (C.sim(chip, 0b1100, null) !== 1 || C.sim(chip, 0b1101, null) !== 0 || C.sim(chip, 0b1100, ["a", 0]) !== 0) bad.push("sim");
    const cl = C.classes(chip); if (Object.values(cl).flat().length > 14) bad.push("cls");
    for (let s = 0; s < 6; s++) for (let i = 0; i < 3; i++) { const c = C.make("t" + s, i); if (!c || !C.solvable(Object.keys(C.classes(c.chip)), 4)) bad.push("make" + s + i); }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__ct = []; KRPG.on("chipTest", e => __ct.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.chipTest.open();
    return { id, p0: KRPG.bonds.score(id), w0: KRPG.wallet?.state?.cash ?? KRPG.wallet?.cash?.() ?? null };
  });
  await click(`#chiptest button[data-mate="${a.id}"]`);
  await click('#chiptest button[data-go="start"]');
  // 칩 1: 일부러 한 번 재고 엉뚱한 답
  await click('#chiptest button[data-in="a"]');
  await click('#chiptest button[data-go="test"]');
  const t1 = await page.evaluate(() => ({ rows: document.querySelectorAll("#chiptest [data-got]").length, log: KRPG.chipTest.cur().log }));
  if (t1.rows !== 1 || t1.log[0].bits !== 8) throw Error("test " + JSON.stringify(t1));
  await page.screenshot({ path: `${out}/chiptest.png` });
  const wrong = await page.evaluate(() => { const C = KRPG.chipTest, c = C.cur(), z = c.chips[c.i], tf = C.table(z.chip, z.fault); for (const n of C.NETS(z.chip)) for (const v of [0, 1]) if (C.table(z.chip, [n, v]) !== tf) return [n, v]; });
  await click(`#chiptest button[data-net="${wrong[0]}"]`);
  await click(`#chiptest button[data-sa="${wrong[1]}"]`);
  for (let k = 0; k < 2; k++) {
    for (let step = 0; step < 6; step++) {
      const nx = await page.evaluate(() => {
        const C = KRPG.chipTest, c = C.cur(), z = c.chips[c.i], cl = C.classes(z.chip);
        let rem = Object.keys(cl).filter(t => c.log.every(r => +t[r.bits] === r.got));
        if (rem.length === 1) return { done: cl[rem[0]][0] };
        const left = 4 - c.log.length;
        for (let b = 0; b < 16; b++) { const zz = rem.filter(t => t[b] === "0"), o = rem.filter(t => t[b] === "1"); if (zz.length && o.length && C.solvable(zz, left - 1) && C.solvable(o, left - 1)) return { b, sel: c.sel }; }
        return { stuck: rem.length };
      });
      if (nx.stuck) throw Error("stuck " + nx.stuck);
      if (nx.done) { await click(`#chiptest button[data-net="${nx.done.slice(0, -1)}"]`); await click(`#chiptest button[data-sa="${nx.done.slice(-1)}"]`); break; }
      for (const [i, n] of ["a", "b", "c", "d"].entries()) if (((nx.b ^ nx.sel) >> (3 - i)) & 1) await click(`#chiptest button[data-in="${n}"]`);
      await click('#chiptest button[data-go="test"]');
    }
  }
  const r = await page.evaluate(id => ({ ev: __ct.slice(), cur: KRPG.chipTest.cur(), p: KRPG.bonds.score(id), last: KRPG.chipTest.state.last, say: document.querySelector("#chiptest .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].right !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || r.last.pay !== 18000) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
