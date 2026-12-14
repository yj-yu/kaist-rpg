// 초파리: offspring 순수(검정 교배 비율), 교배 단추, 유전자형 고르기, 병 둘, 별(한 번 교배), 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.flycross.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&flycrossany=1&mycold=0&abroad=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.flyCross && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const v = await page.evaluate(() => {
    const F = KRPG.flyCross, bad = [];
    const a = F.offspring("RRWW", "rrww", "x", 40); if (a[0] !== 40) bad.push(["RRWW", a]);
    const b = F.offspring("rrww", "rrww", "x", 40); if (b[3] !== 40) bad.push(["rrww", b]);
    const c = F.offspring("RrWw", "rrww", "y", 4000); if (c.some(x => x < 850 || x > 1150)) bad.push(["1111", c]);
    const e = F.offspring("Rrww", "rrww", "z", 4000); if (e[0] || e[2] || e[1] < 1800 || e[3] < 1800) bad.push(["Rrww", e]);
    return bad;
  });
  if (v.length) throw Error("pure " + JSON.stringify(v));
  const a = await page.evaluate(() => {
    window.__fc = []; KRPG.on("flyCross", e => __fc.push(e));
    const id = KRPG.specials.list()[1].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.flyCross.open();
    return { id, p0: KRPG.bonds.score(id) };
  });
  await click(`#flycross button[data-mate="${a.id}"]`);
  await click("#flycross button[data-start]");
  const hint = await page.evaluate(() => !!document.querySelector("#flycross p.letter"));
  for (let k = 0; k < 2; k++) {
    // 병 A는 검정 교배 한 번, 병 B는 RR WW 한 번 더 해 보고(별 없음) 검정 교배
    if (k === 1) await click('#flycross button[data-cross="RW"]');
    await click('#flycross button[data-cross="rw"]');
    const o = await page.evaluate(() => { const l = KRPG.flyCross.cur().log; return l[l.length - 1].o; });
    const red = o[0] + o[1], white = o[2] + o[3], long = o[0] + o[2], short = o[1] + o[3];
    const eye = !white ? "RR" : !red ? "rr" : "Rr", wing = !short ? "WW" : !long ? "ww" : "Ww";
    await click(`#flycross button[data-eye="${eye}"]`);
    await click(`#flycross button[data-wing="${wing}"]`);
    if (k === 0) await page.screenshot({ path: `${out}/flycross.png` });
    await click("#flycross button[data-go]");
  }
  const r = await page.evaluate(id => ({ ev: __fc.slice(), cur: KRPG.flyCross.cur(), p: KRPG.bonds.score(id), again: KRPG.flyCross.start(null), say: document.querySelector("#flycross .say")?.textContent }), a.id);
  if (r.ev.length !== 1 || r.ev[0].pts !== 4 || r.ev[0].stars !== 1 || r.ev[0].friend !== a.id || r.cur || r.again !== null || r.p < a.p0 + 2) throw Error("end " + JSON.stringify(r));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, hint, say: r.say };
};
