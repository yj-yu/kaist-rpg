// 고기 굽기: good/likes 순수, 친구 고르고 시작, 1분 손질 둘, 뒤집어 알맞게 굽고 입맛대로 올리기, 탄 건 감점, 한 주 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.grill.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&grillany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.grill && KRPG.specials?.list?.().length > 5 && KRPG.wallet, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => { const G = KRPG.grill; return [G.good({ k: "belly", a: 3, b: 4 }), G.good({ k: "belly", a: 5, b: 4 }), G.good({ k: "neck", a: 3, b: 4 }), G.likes({ k: "belly", a: 4, b: 4 }, 0), G.likes({ k: "belly", a: 3, b: 3 }, 1), G.likes({ k: "belly", a: 3, b: 4 }, 0)]; });
  if (JSON.stringify(v) !== "[true,false,false,true,true,false]") throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__gr = []; KRPG.on("grill", e => __gr.push(e));
    const ids = KRPG.specials.list().slice(1, 3).map(s => s.id); for (const id of ids) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); }
    KRPG.wallet.earn(50000, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.grill.open();
    return { ids, p0: ids.map(id => KRPG.bonds.score(id)) };
  });
  for (const id of a.ids) await click(`#grill button[data-mate="${id}"]`);
  await click("#grill button[data-go]");
  await click("#grill button[data-tick]");
  await click('#grill button[data-flip="0"]');
  await page.screenshot({ path: `${out}/grill.png` });
  // 남은 건 API로 알맞게: 조각마다 맡을 친구와 목표 익힘
  const r = await page.evaluate(ids => {
    const G = KRPG.grill, c = G.cur(), tg = c.ps.map((p, i) => { const who = ids[i % ids.length], k = G.KINDS[p.k]; return { who, t: G.pref(who) === 0 ? k[2] : k[1] }; });
    let out = null;
    for (let m = 0; m < 20 && G.cur(); m++) {
      const cc = G.cur();
      cc.ps.forEach((p, i) => { if (p.to || cc.acts <= 0) return; const up = p.down === "a" ? "b" : "a"; if (p.a === tg[i].t && p.b === tg[i].t) { const x = G.serve(i, tg[i].who); if (x?.done) out = x.done; } });
      if (!G.cur()) break;
      cc.ps.forEach((p, i) => { if (p.to || cc.acts <= 0) return; const up = p.down === "a" ? "b" : "a"; if (p[p.down] >= tg[i].t && p[up] < tg[i].t) G.flip(i); });
      if (!G.cur()) break;
      const t = G.tick(); if (t?.done) out = t.done;
    }
    return { out, s: G.state, ev: __gr.slice(), p: ids.map(id => KRPG.bonds.score(id)), again: G.start(ids) };
  }, a.ids);
  if (!r.out || r.s.last.good < 3 || r.s.last.pref < 1 || r.ev.length !== 1 || r.ev[0].mates.length !== 2 || r.again !== null || r.p.some((x, i) => x <= a.p0[i])) throw Error("play " + JSON.stringify({ a, r }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, last: r.s.last };
};
