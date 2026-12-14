// PCR 프라이머 고르기: tm(월리스), solo, 이합체, make(쌍 하나, 혼자 맞는 쌍이 짝 규칙으로 떨어짐), 판 1은 틀린 쌍 → 이유 → 정답(별 하나), 판 2는 친구 Tm + 첫 번 정답(별 둘), 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.pcrprimer.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&pcrprimerany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.pcrPrimer && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const P = KRPG.pcrPrimer, bad = [];
    if (P.tm("AATTGGCC") !== 24 || P.gc("AATTGGCC") !== 4) bad.push("tm");
    if (P.solo("ATGCATGCATGCATGCATGC").length) bad.push("solo"); // GC 50%, Tm 60, 끝 C
    if (!P.solo("ATGCATGCATGCATGCATGA").includes("clamp")) bad.push("clamp");
    if (!P.dimer("AAAAGCTA", "CCCCTAGC")) bad.push("dimer"); // GCTA 와 TAGC: 거꾸로 짝
    for (let s = 0; s < 4; s++) P.make("t" + s).forEach(q => { let n = 0; q.F.forEach(f => q.R.forEach(r => { if (P.pairOk(f, r)) n++; })); if (n !== 1 || !P.pairOk(q.F[q.ans[0]], q.R[q.ans[1]])) bad.push("mk" + s); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__pc = []; KRPG.on("pcrPrimer", e => __pc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.pcrPrimer.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#pcrprimer button[data-mate="${a.id}"]`);
  await click('#pcrprimer button[data-go="start"]');
  const ans = () => page.evaluate(() => { const c = KRPG.pcrPrimer.cur(); return c.ps[c.i].ans; });
  let q = await ans();
  await click(`#pcrprimer button[data-pick="f:${(q[0] + 1) % 5}"]`); await click(`#pcrprimer button[data-pick="r:${q[1]}"]`);
  await click('#pcrprimer button[data-go="submit"]');
  const s1 = await page.evaluate(() => ({ t: KRPG.pcrPrimer.cur().tries, say: document.querySelector("#pcrprimer .say")?.textContent || "" }));
  if (s1.t !== 1 || !/띠가 안|No band/.test(s1.say)) throw Error("again " + JSON.stringify(s1));
  await click(`#pcrprimer button[data-pick="f:${q[0]}"]`);
  await click('#pcrprimer button[data-go="submit"]');
  await click('#pcrprimer button[data-go="hint"]');
  q = await ans();
  await click(`#pcrprimer button[data-pick="f:${q[0]}"]`); await click(`#pcrprimer button[data-pick="r:${q[1]}"]`);
  await page.screenshot({ path: `${out}/pcrprimer.png` });
  await click('#pcrprimer button[data-go="submit"]');
  const r = await page.evaluate(id => ({ ev: __pc.slice(), cur: KRPG.pcrPrimer.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#pcrprimer .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].stars !== 3 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
