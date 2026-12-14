// 순위 투표 개표: tally/step/run, make(1순위 최다 ≠ 당선), 개표 1은 첫 라운드에 1순위 최다를 당선으로 잘못(실수 1) 뒤 바르게(별 하나), 개표 2는 친구 세기 + 다 맞게(별 둘), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.rankvote.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&rankvoteany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.rankVote && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const V = KRPG.rankVote, bad = [];
    const g = [[4, [0, 1, 2, 3]], [3, [1, 2, 0, 3]], [2, [2, 1, 0, 3]], [1, [3, 1, 2, 0]]];
    if (JSON.stringify(V.tally(g, [])) !== "[4,3,2,1]" || JSON.stringify(V.tally(g, [3])) !== "[4,4,2,0]") bad.push("tally");
    const r = V.run(g); if (r.winner !== 1) bad.push("run" + r.winner); // 3 탈락 → [4,4,2], 2 탈락 → 1이 6표로 과반
    for (let s = 0; s < 10; s++) V.make("t" + s).forEach(c => { if (V.plurality(c.groups) === V.run(c.groups).winner) bad.push("mk" + s); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__rv = []; KRPG.on("rankVote", e => __rv.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.rankVote.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#rankvote button[data-mate="${a.id}"]`);
  await click('#rankvote button[data-go="start"]');
  const right = () => page.evaluate(() => { const V = KRPG.rankVote, c = V.cur(); return V.step(c.cs[c.i].groups, c.out); });
  // 개표 1: 첫 라운드에 1순위 최다를 당선이라 함(틀림)
  const pl = await page.evaluate(() => { const V = KRPG.rankVote, c = V.cur(); return V.plurality(c.cs[0].groups); });
  await click(`#rankvote button[data-win="${pl}"]`);
  const m = await page.evaluate(() => ({ miss: KRPG.rankVote.cur().miss, out: KRPG.rankVote.cur().out.length, say: document.querySelector("#rankvote .say")?.textContent || "" }));
  if (m.miss !== 1 || m.out !== 1 || !/아니에요|No,/.test(m.say)) throw Error("miss " + JSON.stringify(m));
  for (let k = 0; k < 4; k++) { const s = await right(); await click(`#rankvote button[data-${s.kind}="${s.opt}"]`); if (s.kind === "win") break; }
  const st1 = await page.evaluate(() => KRPG.rankVote.cur().stars);
  if (st1 !== 1) throw Error("st1 " + st1);
  await click('#rankvote button[data-go="hint"]');
  const shown = await page.evaluate(() => !!KRPG.rankVote.cur().shown && /1순위 표|First choices/.test(document.querySelector("#rankvote").textContent));
  if (!shown) throw Error("hint");
  await page.screenshot({ path: `${out}/rankvote.png` });
  for (let k = 0; k < 4; k++) { const s = await right(); await click(`#rankvote button[data-${s.kind}="${s.opt}"]`); if (s.kind === "win") break; }
  const r = await page.evaluate(id => ({ ev: __rv.slice(), cur: KRPG.rankVote.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#rankvote .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
