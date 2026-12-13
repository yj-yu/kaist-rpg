// 두 친구의 회장 선거: 한쪽만 도우면 +2와 -1, 7일 뒤 화해 +1. 중재 둘이면 둘 다 +1
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.friendrace.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&friendraceany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.friendRace && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const f = await page.evaluate(() => {
    KRPG.closeCard?.(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    const ids = KRPG.specials.list().slice(10, 12).map(s => s.id);
    for (const id of ids) { KRPG.specials.state.met[id] = 1; while (KRPG.bonds.level(id) < 2) KRPG.bonds.add(id, 3, "t"); }
    const r = KRPG.friendRace.start(ids[0], ids[1]); KRPG.friendRace.open();
    return { ids, r, a0: KRPG.bonds.score(ids[0]), b0: KRPG.bonds.score(ids[1]) };
  });
  if (!f.r) throw Error("start " + JSON.stringify(f));
  for (let i = 0; i < 3; i++) await page.click('#friendrace button[data-help="a"]');
  await page.screenshot({ path: `${out}/friendrace.png` });
  await page.click('#friendrace button[data-vote="a"]');
  const a = await page.evaluate(ids => ({ st: KRPG.friendRace.state, a1: KRPG.bonds.score(ids[0]), b1: KRPG.bonds.score(ids[1]), say: document.querySelector("#friendrace-say")?.textContent || "" }), f.ids);
  if (a.st.step !== "after" || a.st.winner !== f.ids[0] || a.a1 !== f.a0 + 2 || a.b1 !== f.b0 - 1 || !a.say) throw Error("vote " + JSON.stringify({ f, a }));
  await page.evaluate(() => KRPG.clock.advance(7 * 1440 + 10));
  await page.waitForFunction(() => KRPG.friendRace.state.step === "done", null, { timeout: 20000 });
  const b = await page.evaluate(ids => KRPG.bonds.score(ids[1]), f.ids);
  if (b !== f.b0) throw Error("mend " + b);
  // 중재 둘
  const m = await page.evaluate(ids => {
    const R = KRPG.friendRace, st = R.state; st.step = "none"; st.done = 0;
    R.start(ids[0], ids[1]); const a0 = KRPG.bonds.score(ids[0]), b0 = KRPG.bonds.score(ids[1]);
    R.help("mid"); R.help("mid"); R.help("b"); const r = R.vote("none");
    return { r, st: R.state.step, da: KRPG.bonds.score(ids[0]) - a0, db: KRPG.bonds.score(ids[1]) - b0 };
  }, f.ids);
  if (m.st !== "done" || m.da !== 1 || m.db !== 1 || m.r.one !== null && m.r.mid < 2) throw Error("mid " + JSON.stringify(m));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
