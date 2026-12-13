// 바래다주기: 직접 만남 뒤 부탁, 같이 가기, 친구 동네 버스 도착에서 걱정 장면, 맞는 대답 +5 / 틀린 대답 +2, 택시는 안 됨
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("kaist.worldLetter.v1", "1"); localStorage.removeItem("kaist.seehome.v1"); } catch (_) {} });
  await page.goto(base + "index.html?gfx=low&daily=0&meetup=0&dropby=0&roommate=0&moving=0&invites=0&busdriver=0&seehomeany=1&busfriend=0&busbuddy=0&snowbus=0", { waitUntil: "commit" });
  await page.waitForFunction(() => window.KRPG && KRPG.seeHome && KRPG.homeDinner && KRPG.bonds && KRPG.specials?.list?.().length > 5, null, { timeout: 90000 });
  const ids = await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); const l = KRPG.specials.list().slice(0, 2).map(s => s.id); for (const id of l) { KRPG.specials.state.met[id] = 1; KRPG.bonds.add(id, 200, "text"); } return l; });
  // 문자(원격)로는 부탁 안 옴, 직접 만남이면 옴
  const a = await page.evaluate(async id => { const c0 = KRPG.seeHome.cur(); KRPG.bonds.add(id, 1, "specialTalk"); await new Promise(r => setTimeout(r, 300)); return { c0, c: KRPG.seeHome.cur(), lv: KRPG.bonds.level(id) }; }, ids[0]);
  if (a.c0 || !a.c || a.c.id !== ids[0] || a.c.step !== "ask") throw Error("offer " + JSON.stringify(a));
  const b = await page.evaluate(() => { KRPG.seeHome.open(); document.querySelector('#seehome button[data-go="1"]').click(); const c = KRPG.seeHome.cur(); const taxi = KRPG.seeHome.arrive(c.hood, "taxi"); const wrong = KRPG.seeHome.arrive("nowhere", "bus"); document.querySelectorAll("dialog[open]").forEach(d => d.close()); KRPG.emit("busRide", { from: "kaist", to: c.hood, mode: "bus" }); return { step: c.step, taxi, wrong, after: KRPG.seeHome.cur().step, want: KRPG.seeHome.want(c.id), s0: KRPG.bonds.score(c.id) }; });
  if (b.taxi || b.wrong || b.after !== "talk") throw Error("ride " + JSON.stringify(b));
  await page.waitForFunction(() => { document.querySelectorAll("dialog[open]:not(#seehome)").forEach(x => x.close()); return !!document.querySelector("#seehome[open] button[data-style]"); }, null, { timeout: 20000, polling: 500 });
  await page.screenshot({ path: `${out}/seehome.png` });
  let evs = []; await page.exposeFunction("shEv", e => { evs.push(e); });
  await page.evaluate(w => { KRPG.on("seeHome", e => window.shEv(e)); document.querySelector(`#seehome button[data-style="${w}"]`).click(); }, b.want);
  await page.waitForTimeout(300);
  const c = await page.evaluate(id => ({ s: KRPG.bonds.score(id), cur: KRPG.seeHome.cur(), know: KRPG.seeHome.state.know[id], txt: document.querySelector("#seehome").innerText }), ids[0]);
  if (evs.length !== 1 || !evs[0].ok || c.s - b.s0 !== 5 || c.cur || !c.know || !/막차/.test(c.txt)) throw Error("answer " + JSON.stringify({ evs, c, b }));
  // 둘째 친구, 같은 날은 다시 안 물음(ANY여도 asked 날짜) → 날 넘기고 틀린 대답
  const d = await page.evaluate(id => { KRPG.clock.advance(1440); document.querySelectorAll("dialog[open]").forEach(x => x.close()); KRPG.seeHome.offer(id); KRPG.seeHome.accept(); const c = KRPG.seeHome.cur(); KRPG.seeHome.arrive(c.hood, "subway"); const s0 = KRPG.bonds.score(id); const r = KRPG.seeHome.answer((KRPG.seeHome.want(id) + 1) % 3); return { r, n: KRPG.bonds.score(id) - s0 }; }, ids[1]);
  if (d.r.ok || d.n !== 2) throw Error("wrong " + JSON.stringify(d));
  if (errs.length) throw Error(errs.join("\n"));
  return { ok: true };
};
