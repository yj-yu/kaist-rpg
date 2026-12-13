// 헬스장 루틴: N3 카드 단추, 하루 한 번, 근육통, 무겁게 실패, 단계 오름, 꾸준한 주, 운동 친구 보조
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.gymroutine.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&gymroutineany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.gymRoutine && KRPG.buildings?.length && KRPG.clock, null, { timeout: 90000 });
  // 카드 단추
  const card = await page.evaluate(async () => { KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); const B = KRPG.buildings.find(b => b.b.d === "N3"); KRPG.openCard(B, {}); KRPG.emit("visit", { B }); await new Promise(r => setTimeout(r, 100)); const ok = !!document.querySelector("#gymroutine-card button"); KRPG.closeCard(); return ok; });
  await page.evaluate(() => KRPG.gymRoutine.open());
  await page.click('#gymroutine button[data-part="upper"]');
  await page.click('#gymroutine button[data-w="2"]');
  await page.waitForSelector("#gymroutine-done", { timeout: 8000 });
  await page.screenshot({ path: `${out}/gymroutine.png` });
  const r = await page.evaluate(() => {
    const G = KRPG.gymRoutine, S = G.state, out = {};
    out.first = { n: S.n, again: G.train("lower", 1) };
    const day = () => KRPG.clock.day, next = () => { S.day = -1; KRPG.clock.advance(1440); };
    // 내일 상체 또 하면 근육통
    next(); out.sore = G.sore("upper"); const s = G.train("upper", 1); out.soreRes = s.sore;
    // 단계 둘 만들기: 이틀 간격으로 알맞게 여섯 번
    for (let i = 0; i < 6; i++) { next(); next(); S.day = -1; G.train("lower", 1); }
    out.lv = S.lv.lower;
    next(); next(); S.day = -1; out.heavy = G.train("lower", 2);
    out.streak = S.streak;
    return out;
  });
  if (!card || r.first.n !== 1 || r.first.again !== null || !r.sore || !r.soreRes || r.lv !== 2 || !r.heavy.ok) throw Error(JSON.stringify({ card, r }));
  // 운동 친구 보조
  const b = await page.evaluate(() => {
    const G = KRPG.gymRoutine, S = G.state;
    const id = KRPG.specials.list()[3].id; KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 1) KRPG.bonds.add(id, 3, "t");
    for (let i = 0; i < 14; i++) { const bd = G.buddy(), wd = KRPG.clock.calendar.weekday; if (bd && G.buddyDays().includes(wd)) { const s0 = KRPG.bonds.score(bd); S.day = -1; const r = G.train("upper", 2); return { bd, r, s0, s1: KRPG.bonds.score(bd) }; } KRPG.clock.advance(1440); }
    return null;
  });
  if (!b || b.r.buddy !== b.bd || !b.r.ok || !(b.s1 >= b.s0 + 1)) throw Error("buddy " + JSON.stringify(b));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, streak: r.streak };
};
