// 친구 고양이 돌보기: 부탁 수락, 친구 집 동네 버스 도착, 낌새로 찾기, 쪽지대로 밥, 사흘 뒤 우정
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.petsit.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&petsitany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.petSit && KRPG.friendPet && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 30, "t"); Object.assign(KRPG.friendPet.state, { id, cat: "shy", name: 2, day: 0 }); KRPG.petSit.ask(id); KRPG.petSit.open(); document.querySelector("#petsit button[data-accept]").click(); return { id, cur: KRPG.petSit.state.cur, home: KRPG.friendHome(id) || KRPG.homeDinner?.home?.(id), b0: KRPG.bonds.state?.pts?.[id] ?? null }; });
  if (!a.cur || !a.home) throw Error("ask " + JSON.stringify(a));
  let evs = []; await page.exposeFunction("psEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("petSit", e => window.psEv(e)));
  for (let i = 0; i < 3; i++) {
    await page.evaluate(([h, i]) => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); if (i) KRPG.clock.advance(1440); KRPG.emit("busRide", { from: "kaist", to: h, mode: "bus" }); }, [a.home, i]);
    await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#petsit)").forEach(d => d.close()); return document.querySelector("#petsit[open] button[data-spot]"); }, null, { timeout: 20000 });
    if (i === 0) await page.screenshot({ path: `${out}/petsit.png` });
    const r = await page.evaluate(i => { const v = KRPG.petSit.cur(); const ks = Object.keys(KRPG.petSit.SPOTS); const wrong = ks.find(k => k !== v.spot); if (i === 1) document.querySelector(`#petsit button[data-spot="${wrong}"]`).click(); document.querySelector(`#petsit button[data-spot="${v.spot}"]`).click(); const t = document.querySelector("#petsit").innerText; document.querySelector('#petsit button[data-food="right"]').click(); return { t, end: document.querySelector("#petsit").innerText }; }, i);
    if (!/쪽지/.test(r.t) || !/다녀간 날/.test(r.end)) throw Error("visit " + i + JSON.stringify(r));
  }
  await page.waitForTimeout(300);
  const s = await page.evaluate(() => ({ st: KRPG.petSit.state }));
  const v = evs.filter(e => e.step === "visit"), dn = evs.find(e => e.step === "done");
  if (v.length !== 3 || v[1].pts !== 1 || v[0].pts !== 2 || !dn || dn.pts !== 7 || s.st.cur || s.st.n !== 1) throw Error("done " + JSON.stringify({ evs, s }));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
