// 라이어 게임: deal 순수(라이어 힌트는 제시어에 안 맞음, 내 선택지 셋), 시민 판 투표, 라이어 판 맞히기, 판 셋, 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.liargame.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&liargameany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.liarGame && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const G = KRPG.liarGame, bad = [];
    for (let i = 0; i < 40; i++) {
      const rs = G.deal("t" + i); if (rs.filter(r => r.liar < 0).length !== 1) bad.push(["meLiar", i]);
      rs.forEach(r => {
        const w = G.CATS[r.ci][2][r.wi][1], fits = h => w.includes(h);
        r.hints.forEach((x, k) => { if (fits(x.h) !== (k !== r.liar)) bad.push(["hint", i, k]); });
        if (r.mine.length !== 3 || r.mine.filter(m => m.kind === "fit").length !== 1 || !fits(r.mine.find(m => m.kind === "fit").h)) bad.push(["mine", i]);
        if (r.liar >= 0 && r.hints.some(x => x.h === r.mine.find(m => m.kind === "fit").h)) bad.push(["dup", i]);
      });
    }
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v.slice(0, 5)));
  const a = await page.evaluate(() => {
    window.__lg = []; KRPG.on("liarGame", e => __lg.push(e));
    const ids = KRPG.specials.list().slice(1, 3).map(s => s.id); ids.forEach(id => { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); });
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.liarGame.open();
    return { ids, p0: ids.map(id => KRPG.bonds.score(id)) };
  });
  await click('#liargame button[data-go="start"]');
  const pl = await page.evaluate(() => KRPG.liarGame.cur().players);
  if (!a.ids.every(id => pl.includes(id)) || pl.length !== 3) throw Error("players " + JSON.stringify(pl));
  for (let r = 0; r < 3; r++) {
    const first = r === 0;
    await page.evaluate(first => {
      const c = KRPG.liarGame.cur(), rd = c.rounds[c.r];
      // 첫 판은 일부러 흐린 힌트(시민 판이면 짐), 나머지는 맞는 힌트
      const want = first ? "vague" : "fit";
      document.querySelector(`#liargame button[data-say="${rd.mine.findIndex(m => m.kind === want)}"]`).click();
      if (rd.liar >= 0) document.querySelector(`#liargame button[data-vote="${rd.liar}"]`).click();
      else document.querySelector(`#liargame button[data-word="${first ? (rd.wi + 1) % 6 : rd.wi}"]`).click();
    }, first);
    if (r === 0) await page.screenshot({ path: `${out}/liargame.png` });
  }
  const r = await page.evaluate(ids => ({ ev: __lg.slice(), cur: KRPG.liarGame.cur(), p: ids.map(id => KRPG.bonds.score(id)), say: document.querySelector("#liargame .say")?.textContent }), a.ids);
  if (r.ev.length !== 1 || r.ev[0].wins !== 2 || r.ev[0].friends.length !== 2 || r.cur || r.p.some((p, i) => p < a.p0[i] + 2)) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, say: r.say };
};
