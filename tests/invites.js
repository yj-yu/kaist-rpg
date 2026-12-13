// 친구 초대: 초대 받기, 그 친구와 빵집 가기, 우정 보너스, 기한 지나면 사라짐
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.invites.v1"); localStorage.removeItem("kaist.bakery.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&bakeryany=1&invitenow=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.invites && KRPG.bakery && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.wallet?.earn?.(20000, "test"); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.clock.setTime(10, 0); });
  // invitenow: 친구가 하나뿐이니 곧 ta가 연락
  await page.waitForFunction(() => KRPG.invites.cur, null, { timeout: 30000 });
  const r = await page.evaluate(() => {
    KRPG.invites.state.cur = null; const c = KRPG.invites.make("ta", "bakery");
    const goal = (KRPG.goalHooks || []).map(f => { try { return f(); } catch (e) { return null; } }).find(g => g && /초대/.test(g.t));
    const b0 = KRPG.bonds.score("ta");
    KRPG.bakery.queue("ta"); for (let i = 0; i < 3; i++) KRPG.bakery.talk("study");
    KRPG.bakery.buy(["redbean"]);
    return { c, goal: goal && goal.t, b0, b1: KRPG.bonds.score("ta"), st: KRPG.invites.state, fave: KRPG.bakery.faveTopic("ta") };
  });
  const talkGain = r.fave === "study" ? 6 : 3;
  if (!r.c || !r.goal || r.st.done !== 1 || r.st.cur || r.b1 - r.b0 !== talkGain + 2 + 4) throw Error("state " + JSON.stringify(r));
  // 밤 타슈 초대: tashuRide가 19시 넘어 나면 같이 탄 것으로
  const tz = await page.evaluate(() => { KRPG.invites.state.cur = null; KRPG.clock.setTime(20, 0); KRPG.invites.make("ta", "tashu"); const b = KRPG.bonds.score("ta"); KRPG.emit("tashuRide", { to: "noeun", km: 3 }); return { b, b1: KRPG.bonds.score("ta"), cur: KRPG.invites.cur, done: KRPG.invites.state.done }; });
  if (tz.cur || tz.done !== 2 || tz.b1 - tz.b !== 4) throw Error("tashu " + JSON.stringify(tz));
  const bw = await page.evaluate(() => { KRPG.invites.state.cur = null; KRPG.invites.make("ta", "bowl"); const b = KRPG.bonds.score("ta"); KRPG.emit("bowling", { ids: ["freshman"], score: 50 }); const mid = !!KRPG.invites.cur; KRPG.emit("bowling", { ids: ["ta"], score: 60 }); return { mid, b, b1: KRPG.bonds.score("ta"), cur: KRPG.invites.cur, done: KRPG.invites.state.done }; });
  if (!bw.mid || bw.cur || bw.done !== 3 || bw.b1 - bw.b !== 4) throw Error("bowl " + JSON.stringify(bw));
  const pt = await page.evaluate(() => { KRPG.invites.state.cur = null; KRPG.invites.make("ta", "pot"); const b = KRPG.bonds.score("ta"); KRPG.emit("hotpot", { ids: ["ta"], liked: [], disliked: [], items: [] }); return { b, b1: KRPG.bonds.score("ta"), cur: KRPG.invites.cur, done: KRPG.invites.state.done }; });
  const pl = await page.evaluate(() => { KRPG.invites.state.cur = null; KRPG.invites.make("ta", "plog"); const b = KRPG.bonds.score("ta"); KRPG.emit("plog", { ids: ["ta"], score: 3, n: 1 }); return { b, b1: KRPG.bonds.score("ta"), cur: KRPG.invites.cur }; });
  if (pl.cur || pl.b1 <= pl.b) throw Error("plog " + JSON.stringify(pl));
  if (pt.cur || pt.done !== 4 || pt.b1 - pt.b !== 4) throw Error("pot " + JSON.stringify(pt));
  // 기한 지나기
  const exp = await page.evaluate(async () => { KRPG.invites.make("ta", "pingpong"); KRPG.clock.advance(60 * 24); await new Promise(res => setTimeout(res, 5000)); return { cur: KRPG.invites.cur, d: KRPG.clock.day }; });
  if (exp.cur && exp.cur.until < exp.d) throw Error("not expired " + JSON.stringify(exp));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true, goal: r.goal };
};
