// 나 어디게: 실마리, 틀린 동네 한 번 봐주기, 맞는 동네 버스 도착, 실마리 수 점수, 두 번 틀리면 끝
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.whereami.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&whereamiany=1", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.whereAmI && KRPG.bonds && KRPG.titles && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  let evs = []; await page.exposeFunction("waEv", e => { evs.push(e); });
  await page.evaluate(() => KRPG.on("whereAmI", e => window.waEv(e)));
  const a = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const id = KRPG.specials.list()[0].id; KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 20, "t"); const b0 = KRPG.bonds.score(id); KRPG.whereAmI.ask(id, "station-market"); KRPG.whereAmI.open(); const t = document.querySelector("#whereami").innerText; const w = KRPG.whereAmI.arrive("noeun"); return { id, b0, t, w, cur: KRPG.whereAmI.state.cur }; });
  if (!/기차 안내 방송/.test(a.t) || !a.w?.wrong || a.cur?.wrong !== 1) throw Error("ask " + JSON.stringify(a));
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: "station-market", mode: "subway" }); });
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#whereami)").forEach(d => d.close()); return document.querySelector("#whereami[open]"); }, null, { timeout: 20000 });
  await page.screenshot({ path: `${out}/whereami.png` });
  const b = await page.evaluate(id => ({ t: document.querySelector("#whereami").innerText, b: KRPG.bonds.score(id), st: KRPG.whereAmI.state, ti: KRPG.titles.count("whereOne") }), a.id);
  if (!/찾았다/.test(b.t) || b.b - a.b0 !== 4 || b.st.cur || b.st.found !== 1 || b.ti !== 1) throw Error("found " + JSON.stringify(b));
  // 실마리 셋 보고 두 번 틀리기
  const c = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.whereAmI.ask(KRPG.specials.list()[0].id, "yuseong-center"); KRPG.whereAmI.more(); KRPG.whereAmI.more(); KRPG.whereAmI.open(); const t = document.querySelector("#whereami").innerText; KRPG.whereAmI.arrive("noeun"); const r = KRPG.whereAmI.arrive("doan-gwanjeo"); return { t, r, st: KRPG.whereAmI.state }; });
  if (!/온천 동네/.test(c.t) || !c.r?.miss || c.st.cur || c.st.n !== 2) throw Error("miss " + JSON.stringify(c));
  await page.waitForTimeout(300);
  if (!evs.some(e => e.step === "found" && e.clues === 1) || !evs.some(e => e.step === "miss")) throw Error("evs " + JSON.stringify(evs));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
