// 방 보러 가기로 방을 고른 친구는 사흘 뒤 그 동네로 이사 부탁을 한다(campus-moving.js)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); ["kaist.roomhunt.v1", "kaist.moving.v1"].forEach(k => localStorage.removeItem(k)); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&invites=0&busdriver=0&roomhuntany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.roomHunt && KRPG.moving && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => { const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 200, "text"); KRPG.moving.state.next = 999; const c = KRPG.roomHunt.ask(id); for (const k of c.hoods) KRPG.roomHunt.arrive(k); const hood = KRPG.roomHunt.best(); KRPG.roomHunt.recommend(hood); const early = KRPG.moving.state.ask; KRPG.clock.advance(1440 * 3); return { id, hood, early }; });
  if (a.early) throw Error("too early " + JSON.stringify(a));
  await page.waitForFunction(() => !!KRPG.moving.state.ask, null, { timeout: 30000, polling: 300 });
  const b = await page.evaluate(() => KRPG.moving.state.ask);
  if (b.id !== a.id || b.dest !== a.hood) throw Error("ask " + JSON.stringify({ a, b }));
  const c = await page.evaluate(id => { KRPG.emit("moving", { id, dest: "junggu-south", ok: 2 }); return { note: KRPG.friendNote?.known?.(id)?.home }; }, a.id);
  if (c.note !== "junggu-south") throw Error("note " + JSON.stringify(c));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
