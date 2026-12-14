// 학술대회 포스터: urpPoster 뒤 알림, 다섯 방문객 맞는 대답(아이 비유, 대학원생 솔직, 회사 숫자, 교수 놀람, 기자 한 문장)이면 10점, 명함, 발표상, 연구실마다 한 번
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.urpconf.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&urpconfany=1&mycold=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.urpConf && KRPG.urp && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const click = sel => page.evaluate(s => { const b = document.querySelector(s); if (!b) throw Error("no " + s); b.click(); }, sel);
  const a = await page.evaluate(() => {
    window.__uc = []; KRPG.on("urpConf", e => __uc.push(e));
    const m = KRPG.urp.LABS.wind.mentor; KRPG.specials.state.met[m] = 1; KRPG.bonds.add(m, 20, "t");
    const before = KRPG.urpConf.start();
    KRPG.emit("urpPoster", { lab: "wind", award: "gold" });
    document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.urpConf.open();
    return { before, pend: KRPG.urpConf.state.pend, m, p0: KRPG.bonds.score(m) };
  });
  if (a.before !== null || a.pend?.lab !== "wind") throw Error("pend " + JSON.stringify(a));
  await click("#urpconf button[data-go]");
  await page.screenshot({ path: `${out}/urpconf.png` });
  for (let i = 0; i < 5; i++) { const j = await page.evaluate(() => { const C = KRPG.urpConf, v = C.VIS[C.cur().i]; return v.a.findIndex(x => x[1] === 2); }); await click(`#urpconf button[data-ans="${j}"]`); }
  const b = await page.evaluate(m => ({ s: KRPG.urpConf.state, ev: __uc.slice(), p: KRPG.bonds.score(m), txt: document.querySelector("#urpconf").innerText }), a.m);
  if (b.s.cur || b.s.last.score !== 10 || !b.s.last.award || !b.s.last.card || b.ev.length !== 1 || !b.ev[0].first || b.p - a.p0 < 5 || !b.txt.includes("발표상") || b.s.done.wind !== 10) throw Error("end " + JSON.stringify(b));
  // 같은 연구실은 다시 안 열림, 다른 연구실은 열림. 어긋난 대답은 0점
  const c = await page.evaluate(() => { const C = KRPG.urpConf; KRPG.emit("urpPoster", { lab: "wind", award: "gold" }); const p1 = C.state.pend; KRPG.emit("urpPoster", { lab: "sat", award: "bronze" }); C.start(); for (const v of C.VIS) { const r = C.answer(v.a.findIndex(x => x[1] === 0)); if (r?.done) return { p1, r }; } return { p1 }; });
  if (c.p1 !== null || !c.r || c.r.score !== 0 || c.r.award || c.r.card) throw Error("again " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
