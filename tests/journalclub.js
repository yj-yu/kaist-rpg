// 과학 기사 허점 찾기: pick 순수(셋, 겹침 없음), 친구 힌트로 틀린 보기 하나 지움, 둘 맞히고 하나 틀림, 이벤트, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.journalclub.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&journalclubany=1&mycold=0&abroad=0&farerefund=0&transitweek=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.journalClub && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const J = KRPG.journalClub, bad = [];
    if (J.STUDIES.length !== 12) bad.push("n");
    for (let i = 0; i < 40; i++) { const p = J.pick("s" + i); if (p.length !== 3 || new Set(p).size !== 3 || p.some(x => x < 0 || x > 11)) bad.push("pick" + i); }
    if (JSON.stringify(J.pick("x")) !== JSON.stringify(J.pick("x"))) bad.push("pure");
    const k = Object.keys(J.FLAWS); J.STUDIES.forEach((s, i) => { if (!k.includes(s[0])) bad.push("flaw" + i); });
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__jc = []; KRPG.on("journalClub", e => __jc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.journalClub.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#journalclub button[data-mate="${a.id}"]`);
  await click('#journalclub button[data-go="start"]');
  await click('#journalclub button[data-hint="1"]');
  const h = await page.evaluate(() => ({ gone: KRPG.journalClub.cur().gone, n: document.querySelectorAll("#journalclub button[data-flaw]").length, hint: !!document.querySelector('#journalclub button[data-hint]') }));
  if (!h.gone || h.n !== 3 || h.hint) throw Error("hint " + JSON.stringify(h));
  await page.screenshot({ path: `${out}/journalclub.png` });
  for (let i = 0; i < 3; i++) {
    const k = await page.evaluate(i => { const J = KRPG.journalClub, c = J.cur(), t = J.STUDIES[c.list[c.i]][0]; return i === 1 ? Object.keys(J.FLAWS).find(x => x !== t && x !== c.gone) : t; }, i);
    await click(`#journalclub button[data-flaw="${k}"]`);
  }
  const r = await page.evaluate(id => ({ ev: __jc.slice(), cur: KRPG.journalClub.cur(), p: KRPG.bonds.score(id), say: document.querySelector("#journalclub .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].right !== 2 || r.ev[0].friend !== a.id || !r.ev[0].first || r.cur || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
