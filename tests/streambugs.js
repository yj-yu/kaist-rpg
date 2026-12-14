// 대전천 물속 생물 조사: 검색표가 생물마다 제자리, gradeOf, 1번은 틀린 길(오답), 2번은 친구, 나머지는 검색표대로, 등급 정답 → 별(맞힌 수 5, 등급 맞음 → 2), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.streambugs.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&streambugsany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.streamBugs && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const B = KRPG.streamBugs, bad = [];
    for (const id in B.TAXA) if (B.walk(id).leaf !== id) bad.push(id);
    if (B.gradeOf(["mayfly", "stonefly", "caddis"]) !== 0 || B.gradeOf(["leech", "midge", "dragon"]) !== 2 || B.gradeOf(["dragon", "crane"]) !== 1) bad.push("grade");
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__sb = []; KRPG.on("streamBugs", e => __sb.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.streamBugs.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#streambugs button[data-mate="${a.id}"]`);
  await click('#streambugs button[data-go="start"]');
  const path = () => page.evaluate(() => { const B = KRPG.streamBugs, c = B.cur(); return B.walk(c.bugs[c.i].id).path; });
  // 1번: 첫 질문을 반대로 답하고 끝까지
  const p0 = await path();
  await click(`#streambugs button[data-ans="${p0[0] ? 0 : 1}"]`);
  for (let k = 0; k < 6; k++) { const i = await page.evaluate(() => KRPG.streamBugs.cur().i); if (i > 0) break; await click('#streambugs button[data-ans="0"]'); }
  const s1 = await page.evaluate(() => ({ i: KRPG.streamBugs.cur().i, ok: KRPG.streamBugs.cur().ok, say: document.querySelector("#streambugs .say")?.textContent || "" }));
  if (s1.i !== 1 || s1.ok !== 0 || !/다시 보면|Look again/.test(s1.say)) throw Error("wrong " + JSON.stringify(s1));
  await click('#streambugs button[data-go="hint"]');
  for (let k = 2; k < 6; k++) { const p = await path(); for (const y of p) await click(`#streambugs button[data-ans="${y ? 1 : 0}"]`); if (k === 3) await page.screenshot({ path: `${out}/streambugs.png` }); }
  const g = await page.evaluate(() => { const B = KRPG.streamBugs, c = B.cur(); return { step: c.step, ok: c.ok, g: B.gradeOf(c.bugs.map(b => b.id)) }; });
  if (g.step !== "grade" || g.ok !== 5) throw Error("ids " + JSON.stringify(g));
  await click(`#streambugs button[data-grade="${g.g}"]`);
  const r = await page.evaluate(id => ({ ev: __sb.slice(), cur: KRPG.streamBugs.cur(), p: KRPG.bonds.score(id), found: Object.keys(KRPG.streamBugs.state.found).length, say: document.querySelector("#streambugs .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2 || !r.found) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
