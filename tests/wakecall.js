// 시험날 모닝콜: 너무 이르면 끊김, 맞으면 +2(이른 전화 뒤), 늦으면 +1, 아주 늦으면 지각 소식
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.wakecall.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&wakeany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.wakeCall && KRPG.specials && KRPG.bonds && KRPG.specials.list().length > 5, null, { timeout: 90000 });
  let evs = []; await page.exposeFunction("wkEv", e => { evs.push(e); });
  const a = await page.evaluate(() => {
    KRPG.on("wakeCall", e => window.wkEv(e));
    const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30);
    const mod = () => Math.floor(KRPG.clock.minutes) % 1440;
    const s0 = KRPG.bonds.score(id);
    const r = KRPG.wakeCall.ask(id, mod() + 30); const e1 = KRPG.wakeCall.call();
    KRPG.clock.advance(26); const e2 = KRPG.wakeCall.call();
    const s1 = KRPG.bonds.score(id);
    KRPG.wakeCall.ask(id, mod() - 20); const e3 = KRPG.wakeCall.call();
    const s2 = KRPG.bonds.score(id);
    KRPG.wakeCall.ask(id, mod() - 60);
    return { id, r: !!r, e1, e2, e3, d1: s1 - s0, d2: s2 - s1, ok: KRPG.wakeCall.state.ok };
  });
  if (!a.r || a.e1?.early !== 1 || !a.e2?.ok || a.e2.pts !== 2 || !a.e3?.late || a.e3.pts !== 1 || a.d1 !== 2 || a.d2 !== 1 || a.ok !== 1) throw Error("calls " + JSON.stringify(a));
  await page.waitForFunction(() => !KRPG.wakeCall.cur(), null, { timeout: 30000, polling: 300 });
  const last = evs[evs.length - 1];
  if (evs.length !== 3 || !last.missed || evs[0].early !== 1) throw Error("events " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
