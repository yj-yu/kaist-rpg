// 동네 잔치: 우리 동네가 되면 초대, 친구, 직접 만든 것, 할 일, 이웃 마음
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); for (const k of ["hoodparty", "hoods"]) localStorage.removeItem("kaist." + k + ".v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&partyany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.hoodParty && KRPG.hoods && KRPG.specials && KRPG.specials.ready && KRPG.bonds && KRPG.bag && KRPG.bag.ITEMS, null, { timeout: 90000 });
  const s0 = await page.evaluate(() => {
    KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close());
    KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5);
    KRPG.bag.state.inv.veg_potato = 2;
    KRPG.hoods.add("noeun", 30, "test");
    const T = KRPG.townfolk && KRPG.townfolk.state;
    KRPG.hoodParty.open();
    return { due: KRPG.hoodParty.state.due, b: KRPG.bonds.score("ta"), heart: T ? (T.heart.noeun || 0) : null, fav: KRPG.hoodParty.favFun("ta") };
  });
  if (s0.due.noeun == null) throw Error("invite " + JSON.stringify(s0));
  await page.waitForFunction(() => document.querySelector('#hoodparty button[data-mate="ta"]'), null, { timeout: 5000 });
  await page.evaluate(() => document.querySelector('#hoodparty button[data-mate="ta"]').click());
  await page.evaluate(() => document.querySelector('#hoodparty button[data-dish="veg_potato"]').click());
  await page.evaluate(f => document.querySelector(`#hoodparty button[data-fun="${f}"]`).click(), s0.fav);
  await page.screenshot({ path: `${out}/hoodparty.png` });
  await page.evaluate(() => document.querySelector("#party-go").click());
  await page.waitForFunction(() => document.getElementById("party-done"), null, { timeout: 5000 });
  const r = await page.evaluate(() => ({ s: KRPG.hoodParty.state, b: KRPG.bonds.score("ta"), pot: KRPG.bag.state.inv.veg_potato, heart: KRPG.townfolk ? (KRPG.townfolk.state.heart.noeun || 0) : null, again: KRPG.hoodParty.join([], null, "yut") }));
  if (!r.s.done.noeun || r.s.n !== 1 || r.b - s0.b !== 4 || r.pot !== 1 || (s0.heart != null && r.heart !== s0.heart + 1) || r.again) throw Error("party " + JSON.stringify(r) + JSON.stringify(s0));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
