// 첫 수업: 지난 학기 수강신청 결과로 첫 이틀 계획, 제시간 도착, 지각, 놓침, 친구 자리
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.sugang.v1"); localStorage.removeItem("kaist.firstclass.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&sugangany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.firstClass && KRPG.sugang && KRPG.buildings?.length && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => {
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t");
    const G = KRPG.sugang, list = G.offer(); G.basket([G.state.want, ...list.filter(c => c !== G.state.want).slice(0, 2)]);
    G.tryAt(10); G.tryAt(20); G.tryAt(30);
    const got = G.state.got.slice();
    KRPG.clock.advance(1440 * (28 - KRPG.clock.day % 28)); KRPG.clock.setTime(9, 50);
    const p = KRPG.firstClass.plan();
    return { id, got, p, lec: KRPG.buildings.filter(B => B.b?.k === "lecture").length, p0: KRPG.bonds.score(id), goal: JSON.stringify(KRPG.goalHooks.map(f => { try { return f(); } catch (e) { return null; } }).filter(Boolean).map(g => g.t)) };
  });
  if (a.got.length !== 3 || a.p.length !== 3 || !a.lec || !/첫 수업/.test(a.goal)) throw Error("plan " + JSON.stringify(a));
  // 첫 과목(친구 과목): 건물로 순간이동해 제시간
  let evs = []; await page.exposeFunction("fcEv", e => { evs.push(e); });
  await page.evaluate(code => { KRPG.on("firstClass", e => window.fcEv(e)); const B = KRPG.buildings.find(B => B.b?.d === code); KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1]; }, a.p[0].code);
  await page.waitForFunction(() => KRPG.firstClass.state.res[0], null, { timeout: 20000 });
  // 둘째: 14시 40분에 가면 지각
  await page.evaluate(code => { KRPG.player.pos.x = 0; KRPG.player.pos.z = 0; KRPG.clock.setTime(14, 40); const B = KRPG.buildings.find(B => B.b?.d === code); setTimeout(() => { KRPG.player.pos.x = B.c[0]; KRPG.player.pos.z = B.c[1]; }, 1500); }, a.p[1].code);
  await page.waitForFunction(() => KRPG.firstClass.state.res[1], null, { timeout: 20000 });
  // 셋째: 다음 날 12시까지 안 가면 놓침
  await page.evaluate(() => { KRPG.player.pos.x = 0; KRPG.player.pos.z = 0; KRPG.clock.advance(1440); KRPG.clock.setTime(12, 0); });
  await page.waitForFunction(() => KRPG.firstClass.state.res[2], null, { timeout: 20000 });
  const b = await page.evaluate(id => ({ res: KRPG.firstClass.state.res, p1: KRPG.bonds.score(id), next: KRPG.firstClass.next() }), a.id);
  if (b.res[0] !== 1 || b.res[1] !== 2 || b.res[2] !== 3 || b.p1 - a.p0 < 1 || b.next !== null) throw Error("res " + JSON.stringify({ b, evs, a }));
  if (!evs[0].mate || evs[0].late || !evs[1].late || !evs[2].missed) throw Error("ev " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
