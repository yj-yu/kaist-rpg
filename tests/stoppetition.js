// 정류장 의자 민원: 버스 8번, 같은 동네 3번이면 시작, 탈 때마다 서명 2, 친구 서명, 창구 글(0점은 다시), 7일 뒤 의자
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.stoppetition.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&stoppetitionany=1&busbuddy=0&busfriend=0&cellist=0&busdriver=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.stopPetition && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const P = KRPG.stopPetition, ride = (to, from = "kaist") => KRPG.emit("busRide", { from, to, mode: "bus", first: false });
    ["doan-gwanjeo", "noeun", "kaist", "noeun", "yuseong-center", "kaist", "noeun"].forEach(t => ride(t));
    const before = P.state.step; ride("doan-gwanjeo"); const notYet = P.state.step;
    ride("noeun"); const started = [P.state.step, P.state.stop, P.state.signs];
    for (let i = 0; i < 4; i++) ride("kaist", "noeun");
    return { before, notYet, started, signs: P.state.signs };
  });
  if (a.before !== "none" || a.notYet !== "none" || a.started.join() !== "sign,noeun,0" || a.signs !== 8) throw Error("start " + JSON.stringify(a));
  const f = await page.evaluate(() => { const id = KRPG.specials.list()[2].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t"); KRPG.stopPetition.open(); return { id, s0: KRPG.bonds.score(id) }; });
  await page.click(`#stoppetition button[data-friend="${f.id}"]`);
  const b = await page.evaluate(id => { const P = KRPG.stopPetition; const again = P.sign(id); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "bus" }); KRPG.emit("busRide", { from: "kaist", to: "noeun", mode: "taxi" }); P.open(); return { signs: P.state.signs, again, s1: KRPG.bonds.score(id) }; }, f.id);
  if (b.signs !== 11 || b.again !== null || !(b.s1 >= f.s0 + 1)) throw Error("sign " + JSON.stringify(b));
  await page.evaluate(() => KRPG.emit("busRide", { from: "noeun", to: "kaist", mode: "bus" }));
  await page.evaluate(() => KRPG.stopPetition.open());
  await page.waitForSelector('#stoppetition button[data-write="2"]');
  await page.screenshot({ path: `${out}/stoppetition.png` });
  await page.click('#stoppetition button[data-write="2"]');
  const c = await page.evaluate(() => KRPG.stopPetition.state.step);
  if (c !== "sign") throw Error("rude petition should be sent back: " + c);
  await page.evaluate(() => document.querySelector('#stoppetition button[data-write="0"]').click());
  const d = await page.evaluate(() => ({ st: KRPG.stopPetition.state, day: KRPG.clock.day }));
  if (d.st.step !== "wait" || d.st.buildDay !== d.day + 7) throw Error("submit " + JSON.stringify(d));
  await page.evaluate(() => KRPG.clock.advance(7 * 1440 + 10));
  await page.waitForFunction(() => KRPG.stopPetition.state.step === "done", null, { timeout: 20000 });
  const e = await page.evaluate(() => { const e0 = KRPG.life?.state?.energy ?? null; return { built: KRPG.stopPetition.state.built }; });
  if (e.built !== 1) throw Error("built " + JSON.stringify(e));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
