// 달걀 낙하: drop 순수(빈 장치 깨짐, 테이프 모자라면 흩어짐, 알려진 좋은 장치 버팀), 예산 10, 시험 낙하 둘, 본 낙하 등수와 삶은 달걀
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.eggdrop.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&eggdropany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.eggDrop && KRPG.bag?.ITEMS?.boiled_egg && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const E = KRPG.eggDrop, bad = [], z = { straw: 0, balloon: 0, chute: 0, paper: 0, tape: 0 };
    if (E.drop(z).ok) bad.push("empty");
    if (!E.drop({ ...z, balloon: 2, chute: 1 }).apart) bad.push("apart");
    const good = { ...z, balloon: 2, chute: 1, tape: 1 }, r = E.drop(good);
    if (!r.ok || r.grams !== 71 || E.cost(good) !== 8) bad.push("good " + JSON.stringify(r));
    if (E.drop({ ...z, chute: 1, tape: 1 }).ok) bad.push("chuteonly");
    let ok = 0, all = 0;
    for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 3; c++) for (let p = 0; p <= 3; p++) for (let t = 0; t <= 4; t++) { const d = { straw: a, balloon: b, chute: c, paper: p, tape: t }; if (E.cost(d) > 10) continue; all++; if (E.drop(d).ok) ok++; }
    if (!(ok >= 10 && ok / all < 0.15)) bad.push("ratio " + ok + "/" + all);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__eg = []; KRPG.on("eggDrop", e => __eg.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.eggDrop.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#eggdrop button[data-mate="${a.id}"]`);
  await click("#eggdrop button[data-go]");
  // 시험 낙하: 낙하산만(깨짐)
  await click('#eggdrop button[data-mat="chute"][data-n="1"]'); await click('#eggdrop button[data-mat="tape"][data-n="1"]');
  await click("#eggdrop button[data-test]");
  // 예산 넘기기 막힘
  const over = await page.evaluate(() => KRPG.eggDrop.set("chute", 4));
  if (!over?.over) throw Error("budget");
  await click('#eggdrop button[data-mat="balloon"][data-n="1"]'); await click('#eggdrop button[data-mat="balloon"][data-n="1"]');
  await click("#eggdrop button[data-test]");
  const t = await page.evaluate(() => KRPG.eggDrop.cur().tests.map(x => x.ok));
  if (JSON.stringify(t) !== "[false,true]" || await page.evaluate(() => !!document.querySelector("#eggdrop button[data-test]"))) throw Error("tests " + JSON.stringify(t));
  await page.screenshot({ path: `${out}/eggdrop.png` });
  await click("#eggdrop button[data-final]");
  const r = await page.evaluate(id => ({ ev: __eg.slice(), s: KRPG.eggDrop.state, p: KRPG.bonds.score(id), egg: KRPG.bag.state.inv.boiled_egg || 0, again: KRPG.eggDrop.start(null) }), a.id);
  const e = r.ev[0];
  if (r.ev.length !== 1 || !e.ok || e.grams !== 71 || e.of !== 4 || !(e.rank >= 1) || e.friend !== a.id || r.p < a.p0 + 3 || (e.rank === 1) !== (r.egg === 1) || r.again !== null) throw Error("end " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, rank: e.rank };
};
