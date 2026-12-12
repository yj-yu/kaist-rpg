// 명예 대전 시민: 이야기 넷 끝냄 → 잔치, 친구 우정, 시민증(카드 칸)
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.citizen.v1"); localStorage.removeItem("kaist.bag.v1");
    localStorage.setItem("kaist.gukbap.v1", JSON.stringify({ step: 5, done: 1 })); localStorage.setItem("kaist.film.v1", JSON.stringify({ step: 4, done: 1, got: [1, 1, 1], snap: [1, 1, 1] }));
    localStorage.setItem("kaist.busdriver.v1", JSON.stringify({ ch: 5, done: 1, rides: 10 })); localStorage.setItem("kaist.bridgeletters.v1", JSON.stringify({ step: 6, done: 1 })); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&citizenany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.citizen && KRPG.bag && KRPG.specials && KRPG.specials.ready && KRPG.bonds, null, { timeout: 90000 });
  const pre = await page.evaluate(() => { KRPG.closeCard(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.specials.state.met.ta = 1; for (let i = 0; i < 6 && KRPG.bonds.level("ta") < 1; i++) KRPG.bonds.add("ta", 5); KRPG.citizen.open(); return { st: KRPG.citizen.stories(), ready: KRPG.citizen.ready() }; });
  if (!pre.ready || pre.st.length !== 4) throw Error("pre " + JSON.stringify(pre));
  await page.waitForFunction(() => document.querySelector('#citizen button[data-mate="ta"]'), null, { timeout: 5000 });
  const b0 = await page.evaluate(() => { const b = KRPG.bonds.score("ta"); document.querySelector('#citizen button[data-mate="ta"]').click(); document.querySelector("#citizen-go").click(); return b; });
  await page.waitForFunction(() => document.querySelector("#citizen-done"), null, { timeout: 5000 });
  await page.screenshot({ path: `${out}/citizen.png` });
  const st = await page.evaluate(() => ({ s: KRPG.citizen.state, inv: { ...KRPG.bag.state.inv }, b: KRPG.bonds.score("ta"), eq: KRPG.bag.equip("citizen"), card: KRPG.bag.state.eq.card, again: KRPG.citizen.party([]) }));
  if (!st.s.done || !st.inv.citizen || st.b - b0 !== 5 || st.card !== "citizen" || st.again) throw Error("state " + JSON.stringify(st) + " b0 " + b0);
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
